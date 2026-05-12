"use client";

import { ExternalLink, Image as ImageIcon, Link2, Play, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { Embed } from "@/lib/types";
import { buildVideoEmbedUrl } from "@/lib/embeds";
import { Button } from "@/components/ui/button";

function hostLabel(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "external link";
  }
}

export function EmbedCard({
  embed,
  lowDataMode = true,
}: {
  embed: Embed;
  lowDataMode?: boolean;
}) {
  const [loaded, setLoaded] = useState(!lowDataMode || embed.kind === "link" || embed.kind === "resource");

  if (embed.kind === "image") {
    return (
      <div className="mt-3 overflow-hidden rounded-md border border-line bg-surface-2">
        {loaded ? (
          <div className="grid aspect-video place-items-center bg-bg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={embed.url}
              alt={embed.title ?? "Linked image preview"}
              className="h-full w-full object-contain"
              loading="lazy"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="flex aspect-video w-full items-center justify-center gap-2 text-sm text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text"
          >
            <ImageIcon className="h-5 w-5" />
            Tap to load image preview
          </button>
        )}
      </div>
    );
  }

  if (embed.kind === "video") {
    return (
      <div className="mt-3 overflow-hidden rounded-md border border-line bg-surface-2">
        {loaded ? (
          <iframe
            title={embed.title ?? `${embed.provider} video`}
            src={buildVideoEmbedUrl(embed.url)}
            className="aspect-video w-full"
            sandbox="allow-scripts allow-same-origin allow-presentation"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            loading="lazy"
          />
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="flex aspect-video w-full items-center justify-center gap-2 text-sm text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text"
          >
            <Play className="h-5 w-5" />
            Tap to load video
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-md border border-line bg-surface-2 p-3">
      <a
        href={embed.url}
        target="_blank"
        rel="noreferrer"
        className="flex items-start gap-3 transition-colors duration-150 hover:text-text"
      >
        <span className="mt-0.5 grid h-9 w-9 place-items-center rounded-md border border-line bg-surface">
          {embed.kind === "resource" ? (
            <ShieldCheck className="h-5 w-5 text-accent-strong" />
          ) : (
            <Link2 className="h-5 w-5 text-muted" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-1 text-sm font-medium">
            {embed.title ?? "Preview unavailable"}
          </span>
          <span className="mt-1 line-clamp-2 text-xs text-muted">
            {embed.description ?? `${embed.provider || hostLabel(embed.url)} - Preview unavailable.`}
          </span>
        </span>
        <ExternalLink className="h-4 w-4 shrink-0 text-muted" />
      </a>
      {!embed.title && !embed.description ? (
        <a
          href={embed.url}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex h-8 items-center rounded-md border border-line px-3 text-xs font-medium text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text"
        >
          Open original link
        </a>
      ) : null}
    </div>
  );
}

export function EmbedPreviewButton({ url }: { url: string }) {
  const [status, setStatus] = useState<string | null>(null);

  async function preview() {
    setStatus("Checking preview...");
    const response = await fetch("/api/embeds/preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url }),
    });
    const data = (await response.json()) as { provider?: string; kind?: string; reason?: string };
    setStatus(
      response.ok
        ? `${data.provider} ${data.kind} preview ready.`
        : data.reason ?? "Preview unavailable. Open original link.",
    );
  }

  return (
    <div className="mt-2 flex items-center gap-2">
      <Button size="sm" variant="secondary" onClick={preview}>
        Preview link
      </Button>
      {status ? <span className="text-xs text-muted">{status}</span> : null}
    </div>
  );
}
