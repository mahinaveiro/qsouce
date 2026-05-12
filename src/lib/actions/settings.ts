"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

function splitList(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 50);
}

export async function updateProfileAction(formData: FormData) {
  const supabase = await createServerSupabase();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/auth");
    await supabase
      .from("profiles")
      .update({
        display_name: String(formData.get("displayName") ?? ""),
        bio: String(formData.get("bio") ?? ""),
        avatar_url: String(formData.get("avatarUrl") ?? ""),
        banner_url: String(formData.get("bannerUrl") ?? ""),
        show_followers: formData.get("showFollowers") === "on",
        show_active_communities: formData.get("showActiveCommunities") === "on",
        mature_profile: formData.get("matureProfile") === "on",
      })
      .eq("id", user.id);
  }
  revalidatePath("/settings/profile");
  redirect("/settings/profile?message=profile-updated");
}

export async function updatePreferencesAction(formData: FormData) {
  const supabase = await createServerSupabase();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/auth");
    await supabase.from("user_preferences").upsert({
      user_id: user.id,
      theme: String(formData.get("theme") ?? "dark"),
      compact_mode: formData.get("compactMode") === "on",
      low_data_mode: formData.get("lowDataMode") === "on",
      autoplay_embeds: false,
      reduce_motion: formData.get("reduceMotion") === "on",
      default_feed_sort: String(formData.get("feedDefaultSort") ?? "best"),
      content_density: String(formData.get("contentDensity") ?? "compact"),
    });
  }
  revalidatePath("/settings/preferences");
  redirect("/settings/preferences?message=preferences-updated");
}

export async function updateNotificationAction(formData: FormData) {
  const supabase = await createServerSupabase();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/auth");
    await supabase.from("user_preferences").upsert({
      user_id: user.id,
      notification_settings: {
        replies: formData.get("replies") === "on",
        mentions: formData.get("mentions") === "on",
        followed_users: formData.get("followedUsers") === "on",
        followed_subspaces: formData.get("followedSubspaces") === "on",
        mod_queue: formData.get("modQueue") === "on",
        join_status: formData.get("joinStatus") === "on",
        post_status: formData.get("postStatus") === "on",
        own_post_comments: formData.get("ownPostComments") === "on",
        digest_daily: formData.get("digestDaily") === "on",
        digest_weekly: formData.get("digestWeekly") === "on",
      },
    });
  }
  redirect("/settings/notifications?message=notifications-updated");
}

export async function updatePrivacyAction(formData: FormData) {
  const supabase = await createServerSupabase();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/auth");
    const blockedUsernames = splitList(formData.get("blockedUsers")).map((item) =>
      item.replace(/^@/, "").toLowerCase(),
    );
    const blockedSpaceSlugs = splitList(formData.get("blockedSpaces")).map(slugify);
    const blockedSubspaceSlugs = splitList(formData.get("blockedSubspaces")).map(slugify);
    const hiddenFlairs = splitList(formData.get("hiddenFlairs"));
    const categories = [
      formData.get("hideMemeSpaces") === "on" ? "Memes" : "",
      formData.get("hideAdmissionContent") === "on" ? "Admission" : "",
      formData.get("hideBcsJobContent") === "on" ? "BCS" : "",
      ...splitList(formData.get("blockedCategories")),
    ].filter(Boolean);

    await Promise.all([
      supabase.from("blocked_users").delete().eq("blocker_id", user.id),
      supabase.from("blocked_spaces").delete().eq("user_id", user.id),
      supabase.from("blocked_subspaces").delete().eq("user_id", user.id),
      supabase.from("blocked_categories").delete().eq("user_id", user.id),
      supabase.from("blocked_flairs").delete().eq("user_id", user.id),
    ]);

    if (blockedUsernames.length) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id")
        .in("username", blockedUsernames);
      if (profiles?.length) {
        await supabase.from("blocked_users").insert(
          profiles
            .filter((profile) => profile.id !== user.id)
            .map((profile) => ({
              blocker_id: user.id,
              blocked_id: profile.id,
            })),
        );
      }
    }

    if (blockedSpaceSlugs.length) {
      const { data: spaces } = await supabase
        .from("spaces")
        .select("id")
        .in("slug", blockedSpaceSlugs);
      if (spaces?.length) {
        await supabase.from("blocked_spaces").insert(
          spaces.map((space) => ({
            user_id: user.id,
            space_id: space.id,
          })),
        );
      }
    }

    if (blockedSubspaceSlugs.length) {
      const { data: subspaces } = await supabase
        .from("subspaces")
        .select("id")
        .in("slug", blockedSubspaceSlugs);
      if (subspaces?.length) {
        await supabase.from("blocked_subspaces").insert(
          subspaces.map((subspace) => ({
            user_id: user.id,
            subspace_id: subspace.id,
          })),
        );
      }
    }

    if (categories.length) {
      await supabase.from("blocked_categories").insert(
        categories.map((category) => ({
          user_id: user.id,
          category,
        })),
      );
    }

    if (hiddenFlairs.length) {
      await supabase.from("blocked_flairs").insert(
        hiddenFlairs.map((flair) => ({
          user_id: user.id,
          flair,
        })),
      );
    }
  }
  redirect("/settings/privacy?message=privacy-updated");
}
