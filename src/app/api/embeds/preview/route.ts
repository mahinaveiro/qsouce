import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  fetchEmbedMetadata,
  sanitizeMetadata,
  validateEmbedUrl,
} from "@/lib/embeds";
import { getCachedEmbedMetadata, saveEmbedMetadataCache } from "@/lib/server/embed-cache";
import { checkRateLimit } from "@/lib/server/rate-limit";

const schema = z.object({
  url: z.string().min(3),
  intent: z.enum(["image", "video", "resource", "link"]).optional(),
  title: z.string().max(140).optional(),
  resourceType: z.string().max(80).optional(),
  subject: z.string().max(80).optional(),
  level: z.string().max(80).optional(),
});

export async function POST(request: NextRequest) {
  if (!checkRateLimit(request, 20)) {
    return NextResponse.json({ reason: "Too many metadata requests. Try again shortly." }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ reason: "Enter a valid URL." }, { status: 400 });
  }

  try {
    const classified = await validateEmbedUrl(parsed.data.url, parsed.data.intent);
    const cached = await getCachedEmbedMetadata(classified.normalizedUrl);
    const fetched = cached ?? (await fetchEmbedMetadata(classified.normalizedUrl));
    const metadata = sanitizeMetadata({
      ...fetched,
      title: parsed.data.title || fetched.title || classified.title,
      description: fetched.description || classified.description || classified.reason,
      thumbnailUrl: fetched.thumbnailUrl || classified.thumbnailUrl,
      provider: fetched.provider || classified.provider,
      siteName: fetched.siteName || classified.provider,
      type: fetched.type || classified.kind,
    });

    if (!cached) {
      await saveEmbedMetadataCache({
        normalizedUrl: classified.normalizedUrl,
        kind: classified.kind,
        provider: classified.provider,
        metadata,
      });
    }

    return NextResponse.json({
      ...classified,
      ...metadata,
      resourceType: parsed.data.resourceType,
      subject: parsed.data.subject,
      level: parsed.data.level,
      fallback: !metadata.title && !metadata.description,
    });
  } catch (error) {
    return NextResponse.json(
      {
        reason: error instanceof Error ? error.message : "Preview unavailable.",
        fallback: true,
      },
      { status: 400 },
    );
  }
}
