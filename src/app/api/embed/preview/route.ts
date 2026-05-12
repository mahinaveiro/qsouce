import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { validateEmbedUrl } from "@/lib/embeds";

const previewSchema = z.object({
  url: z.string().min(3),
  intent: z.enum(["image", "video", "resource", "link"]).optional(),
});

export async function POST(request: NextRequest) {
  const parsed = previewSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ reason: "Enter a valid link." }, { status: 400 });
  }

  try {
    const classified = await validateEmbedUrl(parsed.data.url, parsed.data.intent);
    return NextResponse.json(classified);
  } catch (error) {
    return NextResponse.json(
      { reason: error instanceof Error ? error.message : "Preview unavailable." },
      { status: 400 },
    );
  }
}
