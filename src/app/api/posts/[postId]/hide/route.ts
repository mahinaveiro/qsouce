import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ postId: string }> },
) {
  const { postId } = await params;
  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ ok: true, postId, devSeed: true });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  await supabase.from("hidden_posts").upsert({ user_id: user.id, post_id: postId });
  return NextResponse.json({ ok: true });
}
