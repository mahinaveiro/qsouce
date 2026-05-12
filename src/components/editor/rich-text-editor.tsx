"use client";

import {
  Bold,
  Heading2,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Strikethrough,
  Video,
  X,
} from "lucide-react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import { useEffect, useState } from "react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import ImageExtension from "@tiptap/extension-image";
import { Button } from "@/components/ui/button";
import { FieldLabel, Input, Select } from "@/components/ui/input";
import { RESOURCE_TYPES } from "@/lib/constants";
import type { EmbedDraft, EmbedIntent } from "@/lib/embeds";
import type { ResourceType } from "@/lib/types";
import { useUiStore } from "@/store/ui-store";

type DialogMode = "link" | "image" | "video" | "resource";

interface PreviewResponse extends EmbedDraft {
  reason?: string;
  fallback?: boolean;
}

function EmbedDialog({
  mode,
  editor,
  onClose,
  onAddEmbed,
}: {
  mode: DialogMode;
  editor: Editor;
  onClose: () => void;
  onAddEmbed: (embed: EmbedDraft) => void;
}) {
  const addToast = useUiStore((state) => state.addToast);
  const [url, setUrl] = useState("");
  const [label, setLabel] = useState("");
  const [title, setTitle] = useState("");
  const [resourceType, setResourceType] = useState<ResourceType | "">("");
  const [subject, setSubject] = useState("");
  const [level, setLevel] = useState("");
  const [linkCard, setLinkCard] = useState(false);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const intent: EmbedIntent =
    mode === "image" ? "image" : mode === "video" ? "video" : mode === "resource" ? "resource" : "link";
  const titleText =
    mode === "image"
      ? "Add Photo"
      : mode === "video"
        ? "Add Video"
        : mode === "resource"
          ? "Add Resource Link"
          : "Add Link";

  async function checkPreview() {
    setBusy(true);
    setError(null);
    setPreview(null);

    try {
      const response = await fetch("/api/embeds/preview", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          url,
          intent,
          title: title || label || undefined,
          resourceType: resourceType || undefined,
          subject: subject || undefined,
          level: level || undefined,
        }),
      });
      const data = (await response.json()) as PreviewResponse;
      if (!response.ok) {
        setError(data.reason ?? "Preview unavailable.");
        return;
      }
      setPreview({
        ...data,
        id: `embed-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        resourceType: resourceType || data.resourceType,
        subject: subject || data.subject,
        level: level || data.level,
      });
    } catch {
      setError("Preview request timed out. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function insertPreview() {
    if (!preview) return;
    const linkLabel = label || title || preview.title || preview.provider || "External link";

    if (mode === "image") {
      editor.chain().focus().setImage({ src: preview.normalizedUrl, alt: preview.title ?? "Linked image" }).run();
      onAddEmbed(preview);
    } else {
      editor
        .chain()
        .focus()
        .insertContent({
          type: "paragraph",
          content: [
            {
              type: "text",
              text: linkLabel,
              marks: [{ type: "link", attrs: { href: preview.normalizedUrl } }],
            },
          ],
        })
        .run();
      if (mode === "video" || mode === "resource" || linkCard) onAddEmbed(preview);
    }

    addToast({
      title: mode === "link" && !linkCard ? "Link added" : "Preview inserted",
      detail:
        mode === "video"
          ? "Video previews never autoplay and load on tap in low-data mode."
          : "External previews are stored as safe URLs and metadata.",
      tone: "success",
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[60]">
      <button
        type="button"
        className="absolute inset-0 bg-black/55"
        aria-label="Close modal"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={titleText}
        className="no-scrollbar absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-lg border border-line bg-surface p-3 shadow-xl md:left-1/2 md:top-1/2 md:bottom-auto md:w-[min(92vw,520px)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-md md:transition-transform md:duration-[120ms]"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line md:hidden" />
        <div className="flex items-center gap-3 border-b border-line pb-3">
          <h2 className="min-w-0 flex-1 text-sm font-semibold">{titleText}</h2>
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Close modal" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-3 grid gap-3">
          {mode === "resource" ? (
            <FieldLabel>
              Title optional
              <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Resource title" />
            </FieldLabel>
          ) : mode === "link" ? (
            <FieldLabel>
              Link label
              <Input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Text shown in the post" />
            </FieldLabel>
          ) : null}
          <FieldLabel>
            URL
            <Input value={url} onChange={(event) => setUrl(event.target.value)} required placeholder="https://..." inputMode="url" />
          </FieldLabel>
          {mode === "resource" ? (
            <div className="grid gap-3 sm:grid-cols-3">
              <FieldLabel className="sm:col-span-1">
                Type
                <Select value={resourceType} onChange={(event) => setResourceType(event.target.value as ResourceType)} required>
                  <option value="">Choose</option>
                  {RESOURCE_TYPES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </Select>
              </FieldLabel>
              <FieldLabel>
                Subject optional
                <Input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Physics" />
              </FieldLabel>
              <FieldLabel>
                Level optional
                <Input value={level} onChange={(event) => setLevel(event.target.value)} placeholder="HSC" />
              </FieldLabel>
            </div>
          ) : null}
          {mode === "link" ? (
            <label className="flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={linkCard}
                onChange={(event) => setLinkCard(event.target.checked)}
                className="h-4 w-4"
              />
              Add link card preview
            </label>
          ) : null}
          {error ? <p className="rounded-md border border-danger/50 bg-danger/10 p-2 text-sm text-danger">{error}</p> : null}
          {preview ? (
            <div className="rounded-md border border-line bg-surface-2 p-3">
              <p className="text-sm font-semibold">{preview.title ?? title ?? "Preview unavailable"}</p>
              <p className="mt-1 line-clamp-2 text-xs text-muted">
                {preview.description ?? preview.reason ?? `${preview.provider} preview`}
              </p>
              {preview.kind === "image" || preview.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview.thumbnailUrl ?? preview.normalizedUrl}
                  alt=""
                  className="mt-3 aspect-video w-full rounded-md border border-line object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="mt-3 grid aspect-video place-items-center rounded-md border border-line text-xs text-muted">
                  Tap to load preview
                </div>
              )}
            </div>
          ) : null}
          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <Button variant="secondary" type="button" disabled={busy || !url.trim()} onClick={checkPreview}>
              {busy ? "Checking..." : "Show preview"}
            </Button>
            <Button variant="primary" type="button" disabled={!preview} onClick={insertPreview}>
              Insert
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function RichTextEditor({
  name = "body",
  defaultValue,
}: {
  name?: string;
  defaultValue?: string;
}) {
  const [json, setJson] = useState("");
  const [dialog, setDialog] = useState<DialogMode | null>(null);
  const [embeds, setEmbeds] = useState<EmbedDraft[]>([]);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noreferrer",
          target: "_blank",
        },
      }),
      Placeholder.configure({
        placeholder: "Write the details. Keep it compact and useful.",
      }),
      ImageExtension.configure({
        allowBase64: false,
      }),
    ],
    content:
      defaultValue ??
      "<p>Describe the question, resource, or discussion. Add links using the toolbar.</p>",
    onUpdate: ({ editor: activeEditor }) => {
      setJson(JSON.stringify(activeEditor.getJSON()));
    },
    editorProps: {
      attributes: {
        class:
          "qs-prose min-h-[180px] max-w-full overflow-x-hidden px-3 py-2 text-sm leading-6 outline-none md:min-h-[220px]",
      },
    },
  });

  if (!editor) return null;
  const activeEditor = editor;

  const tools = [
    {
      label: "Heading",
      icon: Heading2,
      action: () => activeEditor.chain().focus().toggleHeading({ level: 2 }).run(),
      active: activeEditor.isActive("heading", { level: 2 }),
    },
    {
      label: "Bold",
      icon: Bold,
      action: () => activeEditor.chain().focus().toggleBold().run(),
      active: activeEditor.isActive("bold"),
    },
    {
      label: "Italic",
      icon: Italic,
      action: () => activeEditor.chain().focus().toggleItalic().run(),
      active: activeEditor.isActive("italic"),
    },
    {
      label: "Strike",
      icon: Strikethrough,
      action: () => activeEditor.chain().focus().toggleStrike().run(),
      active: activeEditor.isActive("strike"),
    },
    {
      label: "Bullet list",
      icon: List,
      action: () => activeEditor.chain().focus().toggleBulletList().run(),
      active: activeEditor.isActive("bulletList"),
    },
    {
      label: "Number list",
      icon: ListOrdered,
      action: () => activeEditor.chain().focus().toggleOrderedList().run(),
      active: activeEditor.isActive("orderedList"),
    },
    {
      label: "Quote",
      icon: Quote,
      action: () => activeEditor.chain().focus().toggleBlockquote().run(),
      active: activeEditor.isActive("blockquote"),
    },
  ];

  return (
    <>
      <div className="max-w-full overflow-hidden rounded-md bg-surface-2">
        <div className="flex flex-wrap gap-1 bg-surface p-1">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Button
                key={tool.label}
                variant={tool.active ? "primary" : "ghost"}
                size="icon"
                className="h-8 w-8"
                aria-label={tool.label}
                title={tool.label}
                onClick={tool.action}
              >
                <Icon className="h-4 w-4" />
              </Button>
            );
          })}
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Link with custom label" title="Link with custom label" onClick={() => setDialog("link")}>
            <LinkIcon className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Add image URL" title="Add image URL" onClick={() => setDialog("image")}>
            <ImageIcon className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Add video URL" title="Add video URL" onClick={() => setDialog("video")}>
            <Video className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8" aria-label="Add resource link" title="Add resource link" onClick={() => setDialog("resource")}>
            Resource
          </Button>
        </div>
        <EditorContent editor={activeEditor} />
        <input type="hidden" name={name} value={json || JSON.stringify(activeEditor.getJSON())} readOnly />
        <input type="hidden" name="embeds" value={JSON.stringify(embeds)} readOnly />
      </div>
      {dialog ? (
        <EmbedDialog
          mode={dialog}
          editor={activeEditor}
          onClose={() => setDialog(null)}
          onAddEmbed={(embed) =>
            setEmbeds((current) => {
              const next = current.filter((item) => item.normalizedUrl !== embed.normalizedUrl);
              return [...next, embed].slice(-6);
            })
          }
        />
      ) : null}
    </>
  );
}
