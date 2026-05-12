import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ commentId: string }> },
) {
  const { commentId } = await params;
  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ ok: true, commentId, devSeed: true });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { data: comment } = await supabase
    .from("comments")
    .select("id, post_id, author_id")
    .eq("id", commentId)
    .maybeSingle();
  if (!comment) return NextResponse.json({ error: "Comment not found." }, { status: 404 });

  const { data: post } = await supabase
    .from("posts")
    .select("author_id, subspace_id")
    .eq("id", comment.post_id)
    .maybeSingle();
  if (!post || post.author_id !== user.id) {
    return NextResponse.json({ error: "Only the post author can mark best answer." }, { status: 403 });
  }

  await supabase.from("comments").update({ best_answer: false }).eq("post_id", comment.post_id);
  await supabase.from("comments").update({ best_answer: true }).eq("id", commentId);
  await supabase.from("posts").update({ best_comment_id: commentId, solved: true }).eq("id", comment.post_id);

  if (comment.author_id !== user.id) {
    await supabase.from("notifications").insert({
      user_id: comment.author_id,
      type: "best_answer",
      title: "Your answer was selected",
      body: "The post author marked your comment as the best answer.",
      target_url: `/feed#comment-${commentId}`,
    });
  }

  return NextResponse.json({ ok: true });
}
