"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sanitizeMetadata, validateEmbedUrl, type EmbedDraft } from "@/lib/embeds";
import { seedSpaces, seedSubspaces } from "@/lib/seed-data";
import { createServerSupabase } from "@/lib/supabase/server";
import { createPostSchema, createSpaceSchema, joinRequestSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

async function parseEmbedDrafts(raw: string, linkUrl?: string) {
  const drafts: EmbedDraft[] = [];

  if (raw) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        drafts.push(
          ...parsed
            .filter((item): item is EmbedDraft => Boolean(item && typeof item === "object"))
            .slice(0, 6),
        );
      }
    } catch {
      return [];
    }
  }

  if (linkUrl) {
    const checked = await validateEmbedUrl(linkUrl);
    drafts.push({ ...checked, id: `link-${Date.now()}` });
  }

  const unique = new Map<string, EmbedDraft>();
  for (const draft of drafts) {
    const checked = await validateEmbedUrl(draft.normalizedUrl ?? draft.embedUrl ?? draft.thumbnailUrl ?? "", draft.kind);
    const metadata = sanitizeMetadata({
      title: draft.title,
      description: draft.description,
      thumbnailUrl: draft.thumbnailUrl,
      provider: draft.provider,
      type: draft.kind,
    });
    unique.set(`${checked.kind}:${checked.normalizedUrl}`, {
      ...checked,
      id: draft.id,
      title: metadata.title,
      description: metadata.description,
      thumbnailUrl: metadata.thumbnailUrl,
      resourceType: draft.resourceType,
      subject: draft.subject,
      level: draft.level,
    });
  }

  return Array.from(unique.values()).slice(0, 6);
}

export async function createPostAction(formData: FormData) {
  const parsed = createPostSchema.safeParse({
    title: value(formData, "title"),
    postType: value(formData, "postType"),
    subspaceId: value(formData, "subspaceId"),
    flair: value(formData, "flair") || undefined,
    resourceType: value(formData, "resourceType") || undefined,
    body: value(formData, "body"),
    linkUrl: value(formData, "linkUrl") || undefined,
    embeds: value(formData, "embeds") || undefined,
    resourceSubject: value(formData, "resourceSubject") || undefined,
    resourceLevel: value(formData, "resourceLevel") || undefined,
  });

  if (!parsed.success) redirect("/create?error=invalid-post");

  const embeds = await parseEmbedDrafts(parsed.data.embeds ?? "", parsed.data.linkUrl);
  const supabase = await createServerSupabase();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/auth");

    const { data: subspace } = await supabase
      .from("subspaces")
      .select("posting_mode")
      .eq("id", parsed.data.subspaceId)
      .maybeSingle();
    const status = subspace?.posting_mode === "approval_required" ? "pending" : "published";

    const { data, error } = await supabase
      .from("posts")
      .insert({
        author_id: user.id,
        subspace_id: parsed.data.subspaceId,
        type: parsed.data.postType,
        title: parsed.data.title,
        body_json: JSON.parse(parsed.data.body),
        status,
      })
      .select("id")
      .single();

    if (error || !data) redirect("/create?error=create-failed");

    const { data: authorProfile } = await supabase
      .from("profiles")
      .select("username, display_name")
      .eq("id", user.id)
      .maybeSingle();
    const { data: subspaceForNotify } = await supabase
      .from("subspaces")
      .select("slug, name")
      .eq("id", parsed.data.subspaceId)
      .maybeSingle();
    const targetUrl = `/s/${subspaceForNotify?.slug ?? "general-discussion"}/post/${data.id}`;

    if (status === "pending") {
      await supabase.from("notifications").insert({
        user_id: user.id,
        type: "post_status",
        title: "Post pending review",
        body: "Moderators will approve or reject this post.",
        target_url: targetUrl,
      });
    } else {
      const { data: followers } = await supabase
        .from("follows")
        .select("follower_id")
        .eq("following_user_id", user.id)
        .limit(50);
      const { data: subspaceFollowers } = await supabase
        .from("subspace_follows")
        .select("user_id")
        .eq("subspace_id", parsed.data.subspaceId)
        .limit(50);
      const userIds = new Set<string>();
      followers?.forEach((item) => item.follower_id !== user.id && userIds.add(item.follower_id));
      subspaceFollowers?.forEach((item) => item.user_id !== user.id && userIds.add(item.user_id));
      if (userIds.size) {
        await supabase.from("notifications").insert(
          Array.from(userIds).map((userId) => ({
            user_id: userId,
            type: "followed_post",
            title: `${authorProfile?.display_name ?? "A followed user"} posted`,
            body: `${parsed.data.title} in ${subspaceForNotify?.name ?? "a followed subspace"}`,
            target_url: targetUrl,
          })),
        );
      }
    }

    if (embeds.length) {
      await supabase.from("post_embeds").insert(
        embeds.map((embed) => ({
          post_id: data.id,
          type:
            embed.kind === "image"
              ? "image"
              : embed.kind === "video"
                ? "video"
                : embed.kind === "resource"
                  ? "resource"
                  : "link",
          provider: embed.provider,
          original_url: embed.normalizedUrl,
          embed_url: embed.kind === "video" ? embed.embedUrl : embed.kind === "image" ? embed.normalizedUrl : null,
          thumbnail_url: embed.thumbnailUrl ?? null,
          title: embed.title ?? null,
          description: embed.description ?? null,
          aspect_ratio: embed.aspectRatio ?? null,
          status: "active",
          metadata: {
            providerKey: embed.providerKey,
            lowDataMode: true,
          },
        })),
      );
    }

    const resourceEmbed = embeds.find((embed) => embed.kind === "resource");
    const resourceType = resourceEmbed?.resourceType ?? parsed.data.resourceType;
    const resourceUrl = resourceEmbed?.normalizedUrl ?? parsed.data.linkUrl;
    if (parsed.data.postType === "resource" && resourceType && resourceUrl) {
      await supabase.from("resource_meta").insert({
        post_id: data.id,
        resource_type: resourceType,
        subject: resourceEmbed?.subject ?? parsed.data.resourceSubject ?? null,
        level: resourceEmbed?.level ?? parsed.data.resourceLevel ?? null,
        external_url: resourceUrl,
      });
    }

    const slug =
      subspaceForNotify?.slug ??
      seedSubspaces.find((subspace) => subspace.id === parsed.data.subspaceId)?.slug ??
      "general-discussion";
    redirect(`/s/${slug}/post/${data.id}`);
  }

  redirect(`/s/general-discussion/post/dev-created?message=dev-post-created`);
}

export async function saveDraftAction(formData: FormData) {
  const supabase = await createServerSupabase();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("drafts").insert({
        user_id: user.id,
        title: value(formData, "title"),
        type: value(formData, "postType") || "text",
        body_json: JSON.parse(value(formData, "body") || "{}"),
        subspace_id: value(formData, "subspaceId") || null,
        metadata: {},
      });
    }
  }
  revalidatePath("/create");
  redirect("/create?message=draft-saved");
}

export async function createSpaceAction(formData: FormData) {
  const parsed = createSpaceSchema.safeParse({
    name: value(formData, "name"),
    description: value(formData, "description"),
    categories: value(formData, "categories"),
    subjectTags: value(formData, "subjectTags"),
    visibility: value(formData, "visibility"),
    postingMode: value(formData, "postingMode"),
    joinMode: value(formData, "joinMode"),
    joinQuestions: formData.getAll("joinQuestions").map(String).filter(Boolean),
  });

  if (!parsed.success) redirect("/create/space?error=invalid-space");

  const slug = slugify(parsed.data.name);
  const supabase = await createServerSupabase();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/auth");

    const { data, error } = await supabase.from("subspaces").insert({
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      visibility: parsed.data.visibility,
      posting_mode: parsed.data.postingMode,
      join_mode: parsed.data.joinMode,
      join_questions: parsed.data.joinQuestions,
      owner_id: user.id,
    }).select("id").single();
    if (error) redirect("/create/space?error=create-failed");
    if (data?.id) {
      const categorySlugs = parsed.data.categories.map(slugify);
      const { data: spaces } = await supabase
        .from("spaces")
        .select("id, slug")
        .in("slug", categorySlugs);
      const spaceIds = spaces?.map((space) => space.id) ?? [];
      if (spaceIds.length !== parsed.data.categories.length) {
        redirect("/create/space?error=invalid-category");
      }
      await supabase.from("subspace_spaces").insert(
        spaceIds.map((spaceId) => ({
          subspace_id: data.id,
          space_id: spaceId,
        })),
      );
      await supabase.from("subspace_subjects").insert(
        parsed.data.subjectTags.map((subject) => ({
          subspace_id: data.id,
          subject,
        })),
      );
      await supabase.from("subspace_members").insert({
        subspace_id: data.id,
        user_id: user.id,
        role: "owner",
        status: "active",
      });
    }
  }

  const missingLocalCategory = parsed.data.categories.find(
    (category) => !seedSpaces.some((space) => space.name === category),
  );
  if (missingLocalCategory) redirect("/create/space?error=invalid-category");

  redirect(`/s/${slug}/settings?message=space-created`);
}

export async function requestJoinAction(formData: FormData) {
  const answers = Array.from({ length: 5 }, (_, index) =>
    value(formData, `answer-${index}`),
  ).filter(Boolean);
  const parsed = joinRequestSchema.safeParse({
    subspaceId: value(formData, "subspaceId"),
    answers,
  });

  if (!parsed.success) redirect("/spaces?error=invalid-request");

  const supabase = await createServerSupabase();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/auth");
    await supabase.from("join_requests").insert({
      user_id: user.id,
      subspace_id: parsed.data.subspaceId,
      answers: parsed.data.answers,
    });
  }

  redirect("/spaces?message=join-request-sent");
}

export async function moderationDecisionAction(formData: FormData) {
  const action = value(formData, "action");
  const itemId = value(formData, "itemId");
  const note = value(formData, "reason") || value(formData, "note");
  const subspaceId = value(formData, "subspaceId");
  const targetType = value(formData, "targetType") || "queue_item";
  const targetId = value(formData, "targetId") || itemId || null;
  const supabase = await createServerSupabase();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/auth");

    if (targetType === "subspace_rules") {
      const rules = Array.from({ length: 5 }, (_, index) => value(formData, `rule-${index}`))
        .map((rule) => rule.trim())
        .filter(Boolean);
      await supabase.from("subspaces").update({ rules }).eq("id", subspaceId);
    }

    if (targetType === "join_questions") {
      const joinQuestions = Array.from({ length: 5 }, (_, index) => value(formData, `question-${index}`))
        .map((question) => question.trim())
        .filter(Boolean)
        .slice(0, 5);
      await supabase.from("subspaces").update({ join_questions: joinQuestions }).eq("id", subspaceId);
    }

    if (targetType === "post" && targetId) {
      const postUpdate: Record<string, unknown> = {};
      if (action === "approve") postUpdate.status = "published";
      if (action === "reject") postUpdate.status = "removed";
      if (action === "remove") postUpdate.status = "removed";
      if (action === "restore") postUpdate.status = "published";
      if (action === "lock") postUpdate.locked = true;
      if (action === "unlock") postUpdate.locked = false;
      if (action === "pin") postUpdate.pinned = true;
      if (action === "unpin") postUpdate.pinned = false;
      if (action === "mark_mature") postUpdate.mature = true;
      if (Object.keys(postUpdate).length) {
        const { data: post } = await supabase
          .from("posts")
          .update(postUpdate)
          .eq("id", targetId)
          .select("author_id, title, subspace_id")
          .maybeSingle();
        if (post?.author_id && ["approve", "reject", "remove", "restore"].includes(action)) {
          const { data: subspace } = await supabase
            .from("subspaces")
            .select("slug")
            .eq("id", post.subspace_id)
            .maybeSingle();
          await supabase.from("notifications").insert({
            user_id: post.author_id,
            type: action === "approve" ? "post_approved" : "post_removed",
            title: action === "approve" ? "Post approved" : "Post updated by moderators",
            body: note || post.title || "A moderator reviewed your post.",
            target_url: `/s/${subspace?.slug ?? "general-discussion"}/post/${targetId}`,
          });
        }
      }
    }

    if (targetType === "join_request" && targetId) {
      const status = action.includes("approve") ? "approved" : action.includes("reject") ? "rejected" : undefined;
      if (status) {
        const { data: request } = await supabase
          .from("join_requests")
          .update({
            status,
            reviewed_by: user.id,
            review_note: note,
            reviewed_at: new Date().toISOString(),
          })
          .eq("id", targetId)
          .select("user_id, subspace_id")
          .maybeSingle();
        if (status === "approved" && request) {
          await supabase.from("subspace_members").upsert({
            user_id: request.user_id,
            subspace_id: request.subspace_id,
            role: "member",
            status: "active",
          });
        }
        if (request) {
          const { data: subspace } = await supabase
            .from("subspaces")
            .select("slug")
            .eq("id", request.subspace_id)
            .maybeSingle();
          await supabase.from("notifications").insert({
            user_id: request.user_id,
            type: "join_request",
            title: status === "approved" ? "Join request approved" : "Join request rejected",
            body: note || "A moderator reviewed your join request.",
            target_url: `/s/${subspace?.slug ?? request.subspace_id}`,
          });
        }
      }
    }

    if (targetType === "user" && targetId) {
      if (action === "ban_user" || action === "mute_user" || action === "unban_user") {
        await supabase.from("subspace_members").upsert({
          user_id: targetId,
          subspace_id: subspaceId,
          role: "member",
          status: action === "ban_user" ? "banned" : action === "mute_user" ? "muted" : "active",
        });
      }
      if (action === "add_moderator") {
        await supabase.from("subspace_moderators").upsert({
          user_id: targetId,
          subspace_id: subspaceId,
          permissions: { posts: true, reports: true, members: false },
        });
        await supabase.from("subspace_members").upsert({
          user_id: targetId,
          subspace_id: subspaceId,
          role: "mod",
          status: "active",
        });
      }
      if (action === "remove_moderator") {
        await supabase.from("subspace_moderators").delete().eq("user_id", targetId).eq("subspace_id", subspaceId);
        await supabase.from("subspace_members").update({ role: "member" }).eq("user_id", targetId).eq("subspace_id", subspaceId);
      }
    }

    await supabase.from("mod_actions").insert({
      moderator_id: user.id,
      action,
      subspace_id: subspaceId,
      target_type: targetType,
      target_id: targetId,
      reason: note || itemId,
    });
  }

  revalidatePath("/s/[slug]/moderation", "page");
  redirect(`?message=${encodeURIComponent(action || "updated")}`);
}

export async function updateSubspaceSettingsAction(formData: FormData) {
  const subspaceId = value(formData, "subspaceId");
  const postingMode = value(formData, "postingMode");
  const joinMode = value(formData, "joinMode");
  const supabase = await createServerSupabase();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/auth");
    await supabase
      .from("subspaces")
      .update({
        posting_mode: postingMode,
        join_mode: joinMode,
      })
      .eq("id", subspaceId);
    await supabase.from("mod_actions").insert({
      moderator_id: user.id,
      action: "update_subspace_settings",
      subspace_id: subspaceId,
      target_type: "subspace",
      target_id: subspaceId,
    });
  }

  revalidatePath("/spaces");
  redirect("?message=subspace-settings-updated");
}
