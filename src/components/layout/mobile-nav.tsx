"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { bottomNav, accountNav } from "@/components/layout/nav-data";
import { LeftNav } from "@/components/layout/left-nav";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/lib/actions/auth";
import type { NotificationItem, Profile } from "@/lib/types";
import { useUiStore } from "@/store/ui-store";
import { cn } from "@/lib/utils";

export function MobileNav({
  viewer,
  notifications = [],
}: {
  viewer: Profile;
  notifications?: NotificationItem[];
}) {
  const pathname = usePathname();
  const drawerOpen = useUiStore((state) => state.drawerOpen);
  const accountOpen = useUiStore((state) => state.accountOpen);
  const setDrawerOpen = useUiStore((state) => state.setDrawerOpen);
  const setAccountOpen = useUiStore((state) => state.setAccountOpen);
  const unreadCount = notifications.filter((item) => !item.read).length;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setAccountOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setAccountOpen, setDrawerOpen]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname, setDrawerOpen]);

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid h-[calc(3.75rem+env(safe-area-inset-bottom))] grid-cols-5 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        {bottomNav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex min-w-0 flex-col items-center justify-center gap-0.5 text-[10px] text-muted transition-colors duration-150",
                active && "text-accent-strong",
                item.href === "/create" && "font-semibold",
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5",
                  item.href === "/create" &&
                    "h-9 w-9 rounded-md border border-accent bg-accent p-2 text-white",
                )}
              />
              {item.href === "/profile/arif-hossain" && unreadCount ? (
                <span className="absolute right-[28%] top-2 h-2 w-2 rounded-full bg-accent" />
              ) : null}
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div
        className={cn(
          "fixed inset-0 z-50 bg-black/50 transition-opacity duration-150 lg:hidden",
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[min(84vw,320px)] flex-col border-r border-line bg-bg transition-transform duration-[160ms] lg:hidden",
          drawerOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-12 items-center justify-between border-b border-line px-3">
          <span className="font-semibold">Navigation</span>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="min-h-0 flex-1">
          <LeftNav compact mobile />
        </div>
      </aside>

      <div
        className={cn(
          "fixed inset-0 z-50 bg-black/50 transition-opacity duration-150 md:hidden",
          accountOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setAccountOpen(false)}
      />
      <section
        className={cn(
          "no-scrollbar fixed inset-x-0 bottom-1 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto rounded-t-lg border border-line bg-surface p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] transition-transform duration-[180ms] md:hidden",
          accountOpen ? "translate-y-0" : "translate-y-full",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Account menu"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
        <div className="flex items-center gap-3 border-b border-line pb-3">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-accent/15 text-sm font-semibold text-accent-strong">
            {viewer.displayName.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{viewer.displayName}</p>
            <p className="truncate text-xs text-muted">@{viewer.username}</p>
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="ml-auto"
            aria-label="Close account menu"
            onClick={() => setAccountOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="grid py-2">
          {accountNav.filter((item) => item.label !== "Settings").map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-md px-2 py-2.5 text-sm text-text transition-colors duration-150 hover:bg-surface-hover"
            >
              {item.label}
            </Link>
          ))}
          <form action={signOutAction}>
            <button
              type="submit"
              className="w-full rounded-md px-2 py-2.5 text-left text-sm text-danger transition-colors duration-150 hover:bg-surface-hover"
            >
              Log Out
            </button>
          </form>
          {accountNav.filter((item) => item.label === "Settings").map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-md px-2 py-2.5 text-sm text-text transition-colors duration-150 hover:bg-surface-hover"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
