"use client";

import { RefreshCw, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function ServiceWorkerManager() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [showChangelog, setShowChangelog] = useState(true);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;

    navigator.serviceWorker.register("/sw.js").then((registration) => {
      if (registration.waiting) {
        setWaiting(registration.waiting);
        setShowChangelog(true);
      }
      registration.addEventListener("updatefound", () => {
        const installing = registration.installing;
        if (!installing) return;
        installing.addEventListener("statechange", () => {
          if (installing.state === "installed" && navigator.serviceWorker.controller) {
            setWaiting(installing);
            setShowChangelog(true);
          }
        });
      });
    });

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      window.location.reload();
    });
  }, []);

  if (!waiting) return null;

  async function hardRefresh() {
    if ("caches" in window) {
      const keys = await window.caches.keys();
      await Promise.all(keys.filter((key) => key.startsWith("qsouce-shell")).map((key) => window.caches.delete(key)));
    }
    waiting?.postMessage({ type: "SKIP_WAITING" });
    window.location.reload();
  }

  return (
    <div className="fixed inset-x-3 bottom-16 z-50 rounded-md border border-line bg-panel p-3 shadow-lg shadow-black/20 md:bottom-4 md:left-auto md:w-[380px]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">A new Qsouce build is ready.</p>
          <p className="mt-1 text-xs text-muted">
            Static app files changed. Posts and PDFs are not cached offline.
          </p>
          {showChangelog ? (
            <div className="mt-2 rounded-md border border-line bg-bg-soft p-2 text-xs leading-5 text-muted">
              Changelog: refreshed app shell, responsive sheets, and moderation surfaces. Dynamic posts, PDFs, and Supabase responses stay network-only.
            </div>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => waiting.postMessage({ type: "SKIP_WAITING" })}
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button variant="secondary" size="sm" onClick={hardRefresh}>
            Hard refresh
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            aria-label="Close update banner"
            onClick={() => setWaiting(null)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
