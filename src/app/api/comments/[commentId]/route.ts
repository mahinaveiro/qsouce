import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

const editSchema = z.object({ body: z.string().min(2).max(5000) });

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ commentId: string }> },
) {
  const { commentId } = await params;
  const parsed = editSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid comment." }, { status: 400 });

  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ ok: true, commentId, devSeed: true });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { data: comment } = await supabase
    .from("comments")
    .select("author_id")
    .eq("id", commentId)
    .maybeSingle();
  if (!comment) return NextResponse.json({ error: "Comment not found." }, { status: 404 });
  if (comment.author_id !== user.id) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  await supabase
    .from("comments")
    .update({
      body_json: {
        type: "doc",
        content: [{ type: "paragraph", content: [{ type: "text", text: parsed.data.body }] }],
      },
    })
    .eq("id", commentId);
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ commentId: string }> },
) {
  const { commentId } = await params;
  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.json({ ok: true, commentId, devSeed: true });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  await supabase
    .from("comments")
    .update({ status: "removed" })
    .eq("id", commentId)
    .eq("author_id", user.id);
  return NextResponse.json({ ok: true });
}
