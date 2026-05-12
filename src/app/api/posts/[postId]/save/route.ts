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

  const { data: existing } = await supabase
    .from("saved_posts")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    await supabase.from("saved_posts").delete().eq("post_id", postId).eq("user_id", user.id);
  } else {
    await supabase.from("saved_posts").insert({ post_id: postId, user_id: user.id });
  }

  return NextResponse.json({ ok: true, saved: !existing });
}
