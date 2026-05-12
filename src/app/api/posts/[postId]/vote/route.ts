import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

const voteSchema = z.object({ value: z.union([z.literal(-1), z.literal(0), z.literal(1)]) });

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> },
) {
  const { postId } = await params;
  const parsed = voteSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid vote." }, { status: 400 });
  }

  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json({ ok: true, postId, devSeed: true });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { data: post } = await supabase
    .from("posts")
    .select("id, author_id, score")
    .eq("id", postId)
    .maybeSingle();
  if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });

  const { data: existing } = await supabase
    .from("votes")
    .select("value")
    .eq("target_type", "post")
    .eq("target_id", postId)
    .eq("user_id", user.id)
    .maybeSingle();

  const previousValue = Number(existing?.value ?? 0);
  const nextValue = parsed.data.value;
  const delta = nextValue - previousValue;

  if (parsed.data.value === 0) {
    await supabase
      .from("votes")
      .delete()
      .eq("target_type", "post")
      .eq("target_id", postId)
      .eq("user_id", user.id);
  } else {
    await supabase.from("votes").upsert({
      target_type: "post",
      target_id: postId,
      user_id: user.id,
      value: parsed.data.value,
    });
  }

  if (delta !== 0) {
    await supabase
      .from("posts")
      .update({ score: Math.max((post.score ?? 0) + delta, -999999) })
      .eq("id", postId);

    if (post.author_id !== user.id) {
      const { data: author } = await supabase
        .from("profiles")
        .select("aura")
        .eq("id", post.author_id)
        .maybeSingle();
      await supabase
        .from("profiles")
        .update({ aura: Math.max((author?.aura ?? 0) + delta, 0) })
        .eq("id", post.author_id);
    }
  }

  return NextResponse.json({
    ok: true,
    vote: nextValue,
    score: (post.score ?? 0) + delta,
    auraDelta: post.author_id === user.id ? 0 : delta,
  });
}
