import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const postId = String(formData.get("postId") ?? "");
  const parentId = String(formData.get("parentId") ?? "") || null;
  const body = String(formData.get("body") ?? "");
  const acceptsJson = request.headers.get("accept")?.includes("application/json");

  if (!postId || body.length < 2) {
    if (acceptsJson) return NextResponse.json({ error: "Invalid comment." }, { status: 400 });
    return NextResponse.redirect(new URL("/feed?error=invalid-comment", request.url));
  }

  const supabase = await createServerSupabase();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.redirect(new URL("/auth", request.url));
    const { data: post } = await supabase
      .from("posts")
      .select("id, locked, author_id, subspace_id")
      .eq("id", postId)
      .maybeSingle();
    if (!post) {
      if (acceptsJson) return NextResponse.json({ error: "Post not found." }, { status: 404 });
      return NextResponse.redirect(new URL("/feed?error=post-not-found", request.url));
    }
    if (post?.locked) {
      if (acceptsJson) return NextResponse.json({ error: "Post is locked." }, { status: 423 });
      return NextResponse.redirect(new URL("/feed?error=post-locked", request.url));
    }

    const { data: comment } = await supabase.from("comments").insert({
      post_id: postId,
      parent_id: parentId,
      author_id: user.id,
      body_json: {
        type: "doc",
        content: [{ type: "paragraph", content: [{ type: "text", text: body }] }],
      },
    }).select("id").single();

    if (post?.author_id && post.author_id !== user.id) {
      const { data: subspace } = await supabase
        .from("subspaces")
        .select("slug")
        .eq("id", post.subspace_id)
        .maybeSingle();
      await supabase.from("notifications").insert({
        user_id: post.author_id,
        type: "reply",
        title: "New reply on your post",
        body: body.slice(0, 180),
        target_url: `/s/${subspace?.slug ?? "general-discussion"}/post/${postId}#comment-${comment?.id ?? ""}`,
      });
    }

    const mentions = Array.from(new Set(Array.from(body.matchAll(/@([a-z0-9][a-z0-9-]{2,31})/gi)).map((match) => match[1].toLowerCase()))).slice(0, 5);
    if (mentions.length) {
      const { data: mentionedProfiles } = await supabase
        .from("profiles")
        .select("id, username")
        .in("username", mentions);
      const { data: subspace } = await supabase
        .from("subspaces")
        .select("slug")
        .eq("id", post?.subspace_id)
        .maybeSingle();
      const targetUrl = `/s/${subspace?.slug ?? "general-discussion"}/post/${postId}#comment-${comment?.id ?? ""}`;
      await supabase.from("notifications").insert(
        (mentionedProfiles ?? [])
          .filter((profile) => profile.id !== user.id)
          .map((profile) => ({
            user_id: profile.id,
            type: "mention",
            title: "You were mentioned",
            body: body.slice(0, 180),
            target_url: targetUrl,
          })),
      );
    }
  }

  if (acceptsJson) return NextResponse.json({ ok: true });
  return NextResponse.redirect(new URL(`/feed?message=comment-posted`, request.url));
}
