import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ ok: true, slug, following: true, devSeed: true });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { data: subspace } = await supabase
    .from("subspaces")
    .select("id, visibility, join_mode")
    .eq("slug", slug)
    .maybeSingle();
  if (!subspace) return NextResponse.json({ error: "Subspace not found." }, { status: 404 });

  if (subspace.join_mode === "invite_only") {
    return NextResponse.json({ error: "This subspace is invite-only." }, { status: 403 });
  }

  const requiresRequest = subspace.visibility === "private" || subspace.join_mode === "request_required";
  if (requiresRequest) {
    const { data: existingRequest } = await supabase
      .from("join_requests")
      .select("id")
      .eq("user_id", user.id)
      .eq("subspace_id", subspace.id)
      .eq("status", "pending")
      .maybeSingle();

    if (!existingRequest) {
      await supabase.from("join_requests").insert({
        user_id: user.id,
        subspace_id: subspace.id,
        answers: [],
      });
    }

    return NextResponse.json({ ok: true, requested: true, following: false });
  }

  const { data: existing } = await supabase
    .from("subspace_follows")
    .select("subspace_id")
    .eq("user_id", user.id)
    .eq("subspace_id", subspace.id)
    .maybeSingle();

  if (existing) {
    await supabase.from("subspace_follows").delete().eq("user_id", user.id).eq("subspace_id", subspace.id);
    return NextResponse.json({ ok: true, following: false });
  }

  await supabase.from("subspace_follows").insert({ user_id: user.id, subspace_id: subspace.id });
  if (subspace.join_mode === "open") {
    await supabase.from("subspace_members").upsert({
      user_id: user.id,
      subspace_id: subspace.id,
      role: "member",
      status: "active",
    });
  }
  return NextResponse.json({ ok: true, following: true });
}
