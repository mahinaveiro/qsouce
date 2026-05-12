"use client";

import Link from "next/link";
import { CheckCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { NotificationItem } from "@/lib/types";
import { timeAgo } from "@/lib/utils";

export function NotificationsPage({ notifications }: { notifications: NotificationItem[] }) {
  const [items, setItems] = useState(notifications);

  async function markAllRead() {
    setItems((current) => current.map((item) => ({ ...item, read: true })));
    await fetch("/api/notifications/read", { method: "POST" });
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 border-b border-line bg-bg px-3 py-3 md:px-0">
        <div>
          <h1 className="text-lg font-semibold">Notifications</h1>
          <p className="mt-1 text-sm text-muted">Replies, mentions, moderation, and join request updates.</p>
        </div>
        <Button onClick={markAllRead} size="sm">
          <CheckCheck className="h-4 w-4" />
          Mark all read
        </Button>
      </div>
      <div className="grid gap-2 px-3 py-3 md:px-0">
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className={`rounded-card border p-3 transition-colors duration-150 hover:bg-panel-strong ${
              item.read ? "border-line bg-panel" : "border-accent/70 bg-accent/10"
            }`}
          >
            <div className="flex gap-3">
              <span className={`mt-1 h-2 w-2 rounded-full ${item.read ? "bg-line" : "bg-accent"}`} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{item.title}</span>
                <span className="mt-1 block text-sm text-muted">{item.body}</span>
                <span className="mt-2 block text-xs text-muted">{timeAgo(item.createdAt)}</span>
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

