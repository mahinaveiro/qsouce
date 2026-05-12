import type { ResourceType } from "@/lib/types";

export type SafeEmbedKind = "image" | "video" | "resource" | "link";
export type EmbedIntent = SafeEmbedKind;

export interface SafeEmbedResult {
  kind: SafeEmbedKind;
  provider: string;
  providerKey: string;
  normalizedUrl: string;
  embeddable: boolean;
  embedUrl?: string;
  thumbnailUrl?: string;
  title?: string;
  description?: string;
  aspectRatio?: number;
  requiresHeadValidation?: boolean;
  reason?: string;
}

export interface EmbedMetadata {
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  provider?: string;
  siteName?: string;
  type?: string;
}

export interface EmbedDraft extends SafeEmbedResult {
  id: string;
  resourceType?: ResourceType;
  subject?: string;
  level?: string;
}

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
const TRUSTED_IMAGE_HOSTS = new Set([
  "i.imgur.com",
  "media.giphy.com",
  "media.tenor.com",
  "tenor.googleapis.com",
]);
const IMAGE_PAGE_HOSTS = new Set([
  "giphy.com",
  "www.giphy.com",
  "tenor.com",
  "www.tenor.com",
]);
const RESOURCE_HOSTS = new Set([
  "drive.google.com",
  "docs.google.com",
  "youtube.com",
  "www.youtube.com",
  "youtu.be",
  "facebook.com",
  "www.facebook.com",
  "m.facebook.com",
  "t.me",
  "telegram.me",
  "discord.gg",
  "discord.com",
  "www.discord.com",
]);
const IFRAME_HOST_ALLOWLIST = new Set([
  "www.youtube.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "drive.google.com",
]);
const ALLOWED_IMAGE_CONTENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const BLOCKED_SCHEMES = /^(javascript|data|file|blob|vbscript):/i;
const HTML_EMBED_INPUT = /<\s*(iframe|script|embed|object)\b/i;

export function normalizeUrl(input: string) {
  const trimmed = input.trim();
  if (!trimmed) throw new Error("URL is required.");
  if (HTML_EMBED_INPUT.test(trimmed) || /<\/?[a-z][\s\S]*>/i.test(trimmed)) {
    throw new Error("Paste a normal URL, not embed or script code.");
  }
  if (BLOCKED_SCHEMES.test(trimmed)) {
    throw new Error("Only HTTP and HTTPS links are supported.");
  }

  const scheme = trimmed.match(/^([a-z][a-z0-9+.-]*):/i)?.[1]?.toLowerCase();
  if (scheme && scheme !== "http" && scheme !== "https") {
    throw new Error("Only HTTP and HTTPS links are supported.");
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : trimmed.startsWith("//")
      ? `https:${trimmed}`
      : `https://${trimmed}`;
  const url = new URL(withProtocol);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Only HTTP and HTTPS links are supported.");
  }
  url.protocol = "https:";
  url.hash = "";
  url.username = "";
  url.password = "";
  url.hostname = url.hostname.toLowerCase();
  if (url.port === "443" || url.port === "80") url.port = "";
  return url.toString();
}

export function classifyUrl(input: string, intent?: EmbedIntent): SafeEmbedResult {
  const normalizedUrl = normalizeUrl(input);
  const url = new URL(normalizedUrl);
  const host = url.hostname.toLowerCase();
  const pathname = url.pathname.toLowerCase();
  const extensionImage = IMAGE_EXTENSIONS.some((ext) => pathname.endsWith(ext));
  const provider = providerName(host);

  if (TRUSTED_IMAGE_HOSTS.has(host) && extensionImage) {
    return {
      kind: "image",
      provider,
      providerKey: providerKey(host),
      normalizedUrl,
      embeddable: true,
      thumbnailUrl: normalizedUrl,
      aspectRatio: 1.7778,
    };
  }

  if (IMAGE_PAGE_HOSTS.has(host)) {
    return {
      kind: "image",
      provider,
      providerKey: providerKey(host),
      normalizedUrl,
      embeddable: true,
      reason: "Provider metadata will supply the preview image when available.",
    };
  }

  if (extensionImage) {
    return {
      kind: "image",
      provider,
      providerKey: "direct-image",
      normalizedUrl,
      embeddable: true,
      thumbnailUrl: normalizedUrl,
      aspectRatio: 1.7778,
      requiresHeadValidation: !TRUSTED_IMAGE_HOSTS.has(host),
      reason: "Direct images must pass content-type validation.",
    };
  }

  if (intent === "resource") {
    return {
      kind: "resource",
      provider: pathname.endsWith(".pdf") ? "PDF" : provider,
      providerKey: pathname.endsWith(".pdf") ? "pdf" : providerKey(host),
      normalizedUrl,
      embeddable: false,
      reason: "Resource links render as clean external cards.",
    };
  }

  const video = getVideoEmbed(normalizedUrl);
  if (video) {
    return {
      kind: "video",
      provider: video.provider,
      providerKey: video.providerKey,
      normalizedUrl,
      embedUrl: video.embedUrl,
      embeddable: true,
      aspectRatio: 1.7778,
    };
  }

  if (RESOURCE_HOSTS.has(host) || pathname.endsWith(".pdf")) {
    return {
      kind: "resource",
      provider: pathname.endsWith(".pdf") ? "PDF" : provider,
      providerKey: pathname.endsWith(".pdf") ? "pdf" : providerKey(host),
      normalizedUrl,
      embeddable: false,
      reason: "Resource links render as clean external cards.",
    };
  }

  return {
    kind: "link",
    provider,
    providerKey: providerKey(host),
    normalizedUrl,
    embeddable: false,
    reason: "Unsupported media providers are shown as normal external links.",
  };
}

export async function validateEmbedUrl(input: string, intent?: EmbedIntent) {
  const classified = classifyUrl(input, intent);

  if (intent === "image" && classified.kind !== "image") {
    throw new Error("That link is not an allowed image provider.");
  }
  if (intent === "video" && classified.kind !== "video") {
    throw new Error("That link is not an allowed video provider.");
  }
  if (intent === "resource" && classified.kind === "image") {
    return { ...classified, kind: "link" as const, embeddable: false };
  }

  if (classified.kind === "image" && classified.requiresHeadValidation) {
    const validImage = await validateImageContentType(classified.normalizedUrl);
    if (!validImage) {
      if (intent === "image") {
        throw new Error("Direct image links must return a trusted image content type.");
      }
      return {
        ...classified,
        kind: "link" as const,
        provider: providerName(new URL(classified.normalizedUrl).hostname),
        providerKey: "website",
        embeddable: false,
        thumbnailUrl: undefined,
        reason: "Image validation failed, so the link will render as a normal card.",
      };
    }
  }

  if (classified.embedUrl && !isAllowedFrameUrl(classified.embedUrl)) {
    throw new Error("This provider is not allowed for iframe embeds.");
  }

  return classified;
}

export function providerName(host: string) {
  if (host.includes("youtube") || host === "youtu.be") return "YouTube";
  if (host.includes("vimeo")) return "Vimeo";
  if (host.includes("drive.google") || host.includes("docs.google")) return "Google Drive";
  if (host.includes("imgur")) return "Imgur";
  if (host.includes("giphy")) return "GIPHY";
  if (host.includes("tenor")) return "Tenor";
  if (host.includes("facebook")) return "Facebook";
  if (host.includes("telegram") || host === "t.me") return "Telegram";
  if (host.includes("discord")) return "Discord";
  return host.replace(/^www\./, "");
}

export function providerKey(host: string) {
  if (host.includes("youtube") || host === "youtu.be") return "youtube";
  if (host.includes("vimeo")) return "vimeo";
  if (host.includes("drive.google") || host.includes("docs.google")) return "google-drive";
  if (host.includes("imgur")) return "imgur";
  if (host.includes("giphy")) return "giphy";
  if (host.includes("tenor")) return "tenor";
  if (host.includes("facebook")) return "facebook";
  if (host.includes("telegram") || host === "t.me") return "telegram";
  if (host.includes("discord")) return "discord";
  return "website";
}

export function buildVideoEmbedUrl(input: string) {
  return getVideoEmbed(input)?.embedUrl ?? normalizeUrl(input);
}

export function isAllowedFrameUrl(input: string) {
  try {
    const url = new URL(normalizeUrl(input));
    return IFRAME_HOST_ALLOWLIST.has(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export async function fetchOEmbedMetadata(input: string): Promise<EmbedMetadata | null> {
  const normalizedUrl = normalizeUrl(input);
  const provider = classifyUrl(normalizedUrl);
  const endpoint =
    provider.providerKey === "youtube"
      ? `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(normalizedUrl)}`
      : provider.providerKey === "vimeo"
        ? `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(normalizedUrl)}`
        : null;

  if (!endpoint) return null;

  try {
    const response = await fetchWithTimeout(endpoint, { headers: metadataHeaders() }, 3500);
    if (!response.ok) return null;
    const data = (await response.json()) as Record<string, unknown>;
    return sanitizeMetadata({
      title: stringFrom(data.title),
      description: stringFrom(data.author_name),
      thumbnailUrl: stringFrom(data.thumbnail_url),
      provider: provider.provider,
      siteName: provider.provider,
      type: "video",
    });
  } catch {
    return null;
  }
}

export async function fetchOpenGraphMetadata(input: string): Promise<EmbedMetadata | null> {
  const normalizedUrl = normalizeUrl(input);
  assertFetchableUrl(normalizedUrl);

  try {
    const response = await fetchWithTimeout(
      normalizedUrl,
      {
        headers: metadataHeaders(),
        redirect: "follow",
      },
      4500,
    );
    const contentType = response.headers.get("content-type") ?? "";
    if (!response.ok || !contentType.includes("text/html")) return null;
    const html = (await response.text()).slice(0, 160_000);
    return sanitizeMetadata(parseOpenGraph(html));
  } catch {
    return null;
  }
}

export async function fetchEmbedMetadata(input: string) {
  const classified = classifyUrl(input);
  const oembed = await fetchOEmbedMetadata(classified.normalizedUrl);
  if (oembed) return oembed;
  const openGraph = await fetchOpenGraphMetadata(classified.normalizedUrl);
  if (openGraph) return openGraph;
  return sanitizeMetadata({
    title: classified.title,
    description: classified.reason,
    thumbnailUrl: classified.thumbnailUrl,
    provider: classified.provider,
    siteName: classified.provider,
    type: classified.kind,
  });
}

export function sanitizeMetadata(metadata: EmbedMetadata): EmbedMetadata {
  const thumbnail = metadata.thumbnailUrl ? safeUrlOrUndefined(metadata.thumbnailUrl) : undefined;
  return {
    title: sanitizeText(metadata.title, 140),
    description: sanitizeText(metadata.description, 240),
    thumbnailUrl: thumbnail,
    provider: sanitizeText(metadata.provider, 80),
    siteName: sanitizeText(metadata.siteName, 80),
    type: sanitizeText(metadata.type, 40),
  };
}

async function validateImageContentType(input: string) {
  assertFetchableUrl(input);
  try {
    const response = await fetchWithTimeout(
      input,
      { method: "HEAD", headers: metadataHeaders(), redirect: "follow" },
      3500,
    );
    if (!response.ok) return false;
    const contentType = response.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
    return Boolean(contentType && ALLOWED_IMAGE_CONTENT_TYPES.has(contentType));
  } catch {
    return false;
  }
}

function getVideoEmbed(input: string) {
  const normalizedUrl = normalizeUrl(input);
  const url = new URL(normalizedUrl);
  const host = url.hostname.toLowerCase();

  if (host === "youtu.be") {
    const id = firstPathSegment(url);
    if (isSafeVideoId(id)) {
      return {
        provider: "YouTube",
        providerKey: "youtube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      };
    }
  }

  if (host === "youtube.com" || host === "www.youtube.com" || host === "m.youtube.com") {
    const playlist = safeParam(url.searchParams.get("list"));
    const video =
      safeParam(url.searchParams.get("v")) ??
      pathAfter(url.pathname, "/shorts/") ??
      pathAfter(url.pathname, "/embed/");
    if (playlist && !video) {
      return {
        provider: "YouTube",
        providerKey: "youtube",
        embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?list=${playlist}`,
      };
    }
    if (isSafeVideoId(video)) {
      return {
        provider: "YouTube",
        providerKey: "youtube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${video}${playlist ? `?list=${playlist}` : ""}`,
      };
    }
  }

  if (host === "vimeo.com" || host === "www.vimeo.com" || host === "player.vimeo.com") {
    const id = host === "player.vimeo.com" ? pathAfter(url.pathname, "/video/") : firstPathSegment(url);
    if (id && /^\d{4,14}$/.test(id)) {
      return {
        provider: "Vimeo",
        providerKey: "vimeo",
        embedUrl: `https://player.vimeo.com/video/${id}`,
      };
    }
  }

  if (host === "drive.google.com") {
    const id =
      pathAfter(url.pathname, "/file/d/") ??
      safeParam(url.searchParams.get("id"));
    if (id && /^[a-zA-Z0-9_-]{8,}$/.test(id)) {
      return {
        provider: "Google Drive",
        providerKey: "google-drive",
        embedUrl: `https://drive.google.com/file/d/${id}/preview`,
      };
    }
  }

  return null;
}

function parseOpenGraph(html: string): EmbedMetadata {
  const values = new Map<string, string>();
  for (const match of html.matchAll(/<meta\s+([^>]+)>/gi)) {
    const attrs = parseAttributes(match[1] ?? "");
    const key = (attrs.property ?? attrs.name ?? "").toLowerCase();
    const content = attrs.content;
    if (key && content && !values.has(key)) values.set(key, content);
  }
  const title = values.get("og:title") ?? values.get("twitter:title") ?? html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  return {
    title,
    description:
      values.get("og:description") ??
      values.get("description") ??
      values.get("twitter:description"),
    thumbnailUrl: values.get("og:image") ?? values.get("twitter:image"),
    provider: values.get("og:site_name"),
    siteName: values.get("og:site_name"),
    type: values.get("og:type"),
  };
}

function parseAttributes(input: string) {
  const attrs: Record<string, string> = {};
  for (const match of input.matchAll(/([a-zA-Z_:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    attrs[match[1].toLowerCase()] = decodeHtml(match[2] ?? match[3] ?? "");
  }
  return attrs;
}

function sanitizeText(input: unknown, maxLength: number) {
  const value = stringFrom(input);
  if (!value) return undefined;
  return decodeHtml(value)
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function decodeHtml(input: string) {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function safeUrlOrUndefined(input: string) {
  try {
    return normalizeUrl(input);
  } catch {
    return undefined;
  }
}

function assertFetchableUrl(input: string) {
  const url = new URL(normalizeUrl(input));
  const host = url.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host === "0.0.0.0" ||
    host.startsWith("127.") ||
    host.startsWith("10.") ||
    host.startsWith("192.168.") ||
    host.startsWith("169.254.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    host === "::1" ||
    host === "[::1]"
  ) {
    throw new Error("Local and private network links cannot be fetched for previews.");
  }
}

function metadataHeaders() {
  return {
    accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.5",
    "user-agent": "QsouceEmbedBot/1.0",
  };
}

function fetchWithTimeout(input: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(input, { ...init, signal: controller.signal }).finally(() => clearTimeout(timeout));
}

function firstPathSegment(url: URL) {
  return url.pathname.split("/").filter(Boolean)[0];
}

function pathAfter(pathname: string, marker: string) {
  const index = pathname.indexOf(marker);
  if (index === -1) return undefined;
  return pathname.slice(index + marker.length).split("/").filter(Boolean)[0];
}

function safeParam(input: string | null) {
  if (!input) return undefined;
  return /^[a-zA-Z0-9_-]+$/.test(input) ? input : undefined;
}

function isSafeVideoId(input?: string) {
  return Boolean(input && /^[a-zA-Z0-9_-]{6,}$/.test(input));
}

function stringFrom(input: unknown) {
  return typeof input === "string" ? input : undefined;
}
