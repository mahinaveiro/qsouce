import "server-only";
import type { EmbedMetadata, SafeEmbedKind } from "@/lib/embeds";
import { createAdminSupabase } from "@/lib/supabase/admin";

const CACHE_TTL_MS = 1000 * 60 * 30;

export async function getCachedEmbedMetadata(normalizedUrl: string) {
  const supabase = createAdminSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from("embed_metadata_cache")
    .select("metadata, expires_at")
    .eq("normalized_url", normalizedUrl)
    .maybeSingle();

  if (!data?.metadata || new Date(data.expires_at).getTime() <= Date.now()) {
    return null;
  }

  return data.metadata as EmbedMetadata;
}

export async function saveEmbedMetadataCache({
  normalizedUrl,
  kind,
  provider,
  metadata,
}: {
  normalizedUrl: string;
  kind: SafeEmbedKind;
  provider: string;
  metadata: EmbedMetadata;
}) {
  const supabase = createAdminSupabase();
  if (!supabase) return;

  const now = new Date();
  await supabase.from("embed_metadata_cache").upsert({
    normalized_url: normalizedUrl,
    kind,
    provider,
    metadata,
    fetched_at: now.toISOString(),
    expires_at: new Date(now.getTime() + CACHE_TTL_MS).toISOString(),
  });
}
