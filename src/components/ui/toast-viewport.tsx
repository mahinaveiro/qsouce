"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/ui-store";
import { cn } from "@/lib/utils";

export function ToastViewport() {
  const toasts = useUiStore((state) => state.toasts);
  const removeToast = useUiStore((state) => state.removeToast);

  useEffect(() => {
    if (!toasts.length) return;
    const timers = toasts.map((toast) =>
      window.setTimeout(() => removeToast(toast.id), 4200),
    );
    return () => timers.forEach(window.clearTimeout);
  }, [removeToast, toasts]);

  return (
    <div className="fixed bottom-16 right-3 z-50 grid w-[min(360px,calc(100vw-24px))] gap-2 md:bottom-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "rounded-md border bg-panel p-3 text-sm shadow-lg shadow-black/20",
            toast.tone === "success" && "border-success",
            toast.tone === "danger" && "border-danger",
            (!toast.tone || toast.tone === "default") && "border-line",
          )}
        >
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-medium text-text">{toast.title}</p>
              {toast.detail ? <p className="mt-1 text-xs text-muted">{toast.detail}</p> : null}
            </div>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Dismiss notification"
              className="h-7 w-7"
              onClick={() => removeToast(toast.id)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

