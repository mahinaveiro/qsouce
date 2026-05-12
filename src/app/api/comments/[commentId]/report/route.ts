import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

const schema = z.object({ reason: z.string().min(3).max(120), note: z.string().max(500).optional() });

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ commentId: string }> },
) {
  const { commentId } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid report." }, { status: 400 });

  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ ok: true, commentId, devSeed: true });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  await supabase.from("reports").insert({
    reporter_id: user.id,
    target_type: "comment",
    target_id: commentId,
    reason: parsed.data.reason,
    details: parsed.data.note,
  });
  return NextResponse.json({ ok: true });
}
