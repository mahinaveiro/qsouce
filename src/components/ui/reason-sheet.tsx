"use client";

import { X } from "lucide-react";
import { FormEvent, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function ReasonSheet({
  open,
  title,
  description,
  defaultValue = "",
  confirmLabel = "Submit",
  danger = false,
  onClose,
  onSubmit,
}: {
  open: boolean;
  title: string;
  description: string;
  defaultValue?: string;
  confirmLabel?: string;
  danger?: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => Promise<void> | void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => textareaRef.current?.focus());
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [defaultValue, onClose, open]);

  if (!open) return null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = textareaRef.current?.value.trim() ?? "";
    if (!trimmed) return;
    setBusy(true);
    try {
      await onSubmit(trimmed);
      onClose();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70]">
      <button
        type="button"
        className="absolute inset-0 bg-black/55"
        aria-label="Close sheet"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className={cn(
          "no-scrollbar absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-lg border border-line bg-surface p-3 shadow-xl md:left-1/2 md:top-1/2 md:bottom-auto md:w-[min(92vw,440px)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-md",
        )}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line md:hidden" />
        <div className="flex items-start gap-3 border-b border-line pb-3">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-sm font-semibold">
              {title}
            </h2>
            <p id={descriptionId} className="mt-1 text-xs leading-5 text-muted">
              {description}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            aria-label="Close sheet"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <form onSubmit={submit} className="mt-3 grid gap-3">
          <Textarea
            ref={textareaRef}
            defaultValue={defaultValue}
            minLength={3}
            maxLength={500}
            required
            aria-label="Reason"
            placeholder="Add the rule, reason, or context."
          />
          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant={danger ? "danger" : "primary"} disabled={busy}>
              {busy ? "Sending..." : confirmLabel}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
