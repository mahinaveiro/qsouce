import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { validateEmbedUrl } from "@/lib/embeds";
import { checkRateLimit } from "@/lib/server/rate-limit";

const schema = z.object({
  url: z.string().min(3),
  intent: z.enum(["image", "video", "resource", "link"]).optional(),
});

export async function POST(request: NextRequest) {
  if (!checkRateLimit(request)) {
    return NextResponse.json({ reason: "Too many preview checks. Try again shortly." }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ reason: "Enter a valid URL." }, { status: 400 });
  }

  try {
    const result = await validateEmbedUrl(parsed.data.url, parsed.data.intent);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { reason: error instanceof Error ? error.message : "Link is not supported." },
      { status: 400 },
    );
  }
}
