import { afterEach, describe, expect, it, vi } from "vitest";
import { buildVideoEmbedUrl, classifyUrl, normalizeUrl, validateEmbedUrl } from "@/lib/embeds";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("embed safety", () => {
  it("normalizes links to https and strips fragments", () => {
    expect(normalizeUrl("example.com/page#frag")).toBe("https://example.com/page");
  });

  it("allows direct image links from trusted forms", () => {
    expect(classifyUrl("https://i.imgur.com/photo.webp")).toMatchObject({
      kind: "image",
      provider: "Imgur",
      embeddable: true,
    });
  });

  it("downgrades unsupported media to link cards", () => {
    expect(classifyUrl("https://unknown.example/video")).toMatchObject({
      kind: "link",
      embeddable: false,
    });
  });

  it("builds safe youtube embed URLs", () => {
    expect(buildVideoEmbedUrl("https://youtu.be/abc123")).toBe(
      "https://www.youtube-nocookie.com/embed/abc123",
    );
  });

  it("rejects blocked protocols and raw embed code", () => {
    expect(() => normalizeUrl("javascript:alert(1)")).toThrow("Only HTTP");
    expect(() => normalizeUrl('<iframe src="https://youtube.com"></iframe>')).toThrow(
      "normal URL",
    );
  });

  it("validates direct image content type before accepting unknown hosts", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { headers: { "content-type": "image/png" } })),
    );

    await expect(validateEmbedUrl("https://cdn.example.com/photo.png", "image")).resolves.toMatchObject({
      kind: "image",
      embeddable: true,
    });
  });
});
