"use client";

import { Eye, FilePlus, Save } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/input";
import { RESOURCE_TYPES } from "@/lib/constants";
import { createPostAction, saveDraftAction } from "@/lib/actions/content";
import { seedSubspaces } from "@/lib/seed-data";
import { useUiStore } from "@/store/ui-store";

const RichTextEditor = dynamic(
  () => import("@/components/editor/rich-text-editor").then((mod) => mod.RichTextEditor),
  {
    loading: () => (
      <div className="min-h-[232px] rounded-md border border-line bg-surface-2 p-3">
        <div className="h-8 rounded-md border border-line bg-surface" />
        <div className="mt-3 grid gap-2" aria-hidden="true">
          <div className="h-3 w-3/4 rounded-md bg-panel-strong" />
          <div className="h-3 w-full rounded-md bg-panel-strong" />
          <div className="h-3 w-2/3 rounded-md bg-panel-strong" />
        </div>
      </div>
    ),
  },
);

export function CreatePostPage() {
  const params = useSearchParams();
  const addToast = useUiStore((state) => state.addToast);
  const initialSubspace = params.get("subspace") ?? "";
  const [title, setTitle] = useState("");
  const [postType, setPostType] = useState("text");
  const [preview, setPreview] = useState(false);
  const [showFlair, setShowFlair] = useState(false);
  const tabs = useMemo(
    () => [
      ["text", "Text"],
      ["image", "Images & Video"],
      ["link", "Link"],
      ["poll", "Poll"],
      ["resource", "Resource"],
    ],
    [],
  );

  return (
    <div className="min-w-0 overflow-x-hidden">
      <div className="border-b border-line bg-bg px-3 py-3 md:px-0">
        <div className="flex items-center gap-3">
          <h1 className="min-w-0 flex-1 text-lg font-semibold">Create post</h1>
          <Link href="/create?tab=drafts" className="text-sm font-medium text-accent-strong hover:text-text">
            Drafts
          </Link>
        </div>
      </div>
      <form action={createPostAction} className="grid gap-3 px-3 py-3 md:px-0">
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {tabs.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setPostType(value)}
              className={`shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                postType === value
                  ? "border-accent bg-accent/15 text-accent-strong"
                  : "border-line bg-surface text-muted hover:bg-surface-hover"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <input type="hidden" name="postType" value={postType} />
        <FieldLabel>
          Subspace
          <Select name="subspaceId" defaultValue={initialSubspace} required>
            <option value="">Choose a subspace</option>
            {seedSubspaces.map((subspace) => (
              <option key={subspace.id} value={subspace.id}>
                {subspace.name}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel>
          Title
          <Textarea
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value.slice(0, 300))}
            required
            maxLength={300}
            rows={2}
            className="min-h-16"
            placeholder="Ask a focused question or share a useful resource"
          />
          <span className="text-right text-[11px] text-muted">{title.length}/300</span>
        </FieldLabel>
        <div>
          <Button type="button" variant="secondary" size="sm" onClick={() => setShowFlair((current) => !current)}>
            Add tags/flair
          </Button>
          {showFlair ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <FieldLabel>
                Flair
                <Input name="flair" placeholder="Optional flair" />
              </FieldLabel>
              <FieldLabel>
                Resource type
                <Select name="resourceType" disabled={postType !== "resource"}>
                  <option value="">Not a resource</option>
                  {RESOURCE_TYPES.map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                  ))}
                </Select>
              </FieldLabel>
              <FieldLabel>
                Subject
                <Input name="resourceSubject" placeholder="Optional subject" />
              </FieldLabel>
              <FieldLabel>
                Level
                <Input name="resourceLevel" placeholder="Optional level" />
              </FieldLabel>
            </div>
          ) : null}
        </div>
        <FieldLabel>
          Link or media URL optional
          <Input name="linkUrl" placeholder="https://..." type="url" />
        </FieldLabel>
        <FieldLabel>
          Body
          <RichTextEditor />
        </FieldLabel>
        {postType === "poll" ? (
          <div className="rounded-card border border-line bg-surface p-3">
            <p className="text-sm font-semibold">Poll options</p>
            <div className="mt-2 grid gap-2">
              <Input name="pollOption" placeholder="Option 1" />
              <Input name="pollOption" placeholder="Option 2" />
              <Input name="pollOption" placeholder="Option 3" />
            </div>
          </div>
        ) : null}
        {preview ? (
          <div className="rounded-card border border-line bg-surface p-3 text-sm">
            <p className="font-semibold">{title || "Untitled preview"}</p>
            <p className="mt-1 text-muted">Preview uses sanitized rich text and provider-safe embeds.</p>
          </div>
        ) : null}
        <div className="sticky bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-10 flex flex-wrap gap-2 border-t border-line bg-bg/95 py-3 backdrop-blur md:bottom-0">
          <Button type="button" variant="secondary" onClick={() => setPreview((current) => !current)}>
            <Eye className="h-4 w-4" />
            Preview
          </Button>
          <Button
            type="submit"
            formAction={saveDraftAction}
            variant="secondary"
            onClick={() => addToast({ title: "Saving draft", detail: "Drafts are DB-backed when Supabase is configured." })}
          >
            <Save className="h-4 w-4" />
            Save draft
          </Button>
          <Button type="submit" variant="primary" className="ml-auto">
            <FilePlus className="h-4 w-4" />
            Post
          </Button>
        </div>
      </form>
    </div>
  );
}
