import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;
  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ ok: true, username, devSeed: true });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { data: target } = await supabase
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();

  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });

  const { data: existing } = await supabase
    .from("follows")
    .select("following_user_id")
    .eq("follower_id", user.id)
    .eq("following_user_id", target.id)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("follows")
      .delete()
      .eq("follower_id", user.id)
      .eq("following_user_id", target.id);
  } else {
    await supabase
      .from("follows")
      .insert({ follower_id: user.id, following_user_id: target.id });
  }

  return NextResponse.json({ ok: true, following: !existing });
}
