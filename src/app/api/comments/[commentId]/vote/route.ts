import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

const voteSchema = z.object({ value: z.union([z.literal(-1), z.literal(0), z.literal(1)]) });

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ commentId: string }> },
) {
  const { commentId } = await params;
  const parsed = voteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid vote." }, { status: 400 });

  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ ok: true, commentId, devSeed: true });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { data: comment } = await supabase
    .from("comments")
    .select("score, author_id")
    .eq("id", commentId)
    .maybeSingle();
  if (!comment) return NextResponse.json({ error: "Comment not found." }, { status: 404 });

  const { data: existing } = await supabase
    .from("votes")
    .select("value")
    .eq("target_type", "comment")
    .eq("target_id", commentId)
    .eq("user_id", user.id)
    .maybeSingle();
  const previousValue = Number(existing?.value ?? 0);
  const nextValue = parsed.data.value;
  const delta = nextValue - previousValue;

  if (nextValue === 0) {
    await supabase
      .from("votes")
      .delete()
      .eq("target_type", "comment")
      .eq("target_id", commentId)
      .eq("user_id", user.id);
  } else {
    await supabase.from("votes").upsert({
      target_type: "comment",
      target_id: commentId,
      user_id: user.id,
      value: nextValue,
    });
  }

  if (delta !== 0) {
    await supabase
      .from("comments")
      .update({ score: (comment.score ?? 0) + delta })
      .eq("id", commentId);
  }

  return NextResponse.json({ ok: true, vote: nextValue, score: (comment.score ?? 0) + delta });
}
