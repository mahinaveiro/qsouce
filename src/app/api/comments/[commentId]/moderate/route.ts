import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

const schema = z.object({
  action: z.enum(["approve", "remove"]),
  reason: z.string().max(500).optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ commentId: string }> },
) {
  const { commentId } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid moderation action." }, { status: 400 });

  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ ok: true, commentId, devSeed: true });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { data: comment } = await supabase
    .from("comments")
    .select("post_id")
    .eq("id", commentId)
    .maybeSingle();
  if (!comment) return NextResponse.json({ error: "Comment not found." }, { status: 404 });
  const { data: post } = await supabase
    .from("posts")
    .select("subspace_id")
    .eq("id", comment.post_id)
    .maybeSingle();
  if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });

  await supabase
    .from("comments")
    .update({ status: parsed.data.action === "approve" ? "published" : "removed" })
    .eq("id", commentId);
  await supabase.from("mod_actions").insert({
    moderator_id: user.id,
    subspace_id: post.subspace_id,
    action: `comment_${parsed.data.action}`,
    target_type: "comment",
    target_id: commentId,
    reason: parsed.data.reason,
  });

  return NextResponse.json({ ok: true });
}
