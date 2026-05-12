"use client";

import {
  Bell,
  CircleHelp,
  Edit3,
  FileText,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Trophy,
  UserRound,
  X,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { Button, LinkButton } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUiStore } from "@/store/ui-store";
import type { NotificationItem, Profile } from "@/lib/types";
import { compactNumber, timeAgo } from "@/lib/utils";
import { signOutAction } from "@/lib/actions/auth";

const searchSuggestions = [
  { href: "/search?type=resources", label: "Resources" },
  { href: "/search?type=subspaces", label: "Subspaces" },
  { href: "/search?type=users", label: "Users" },
  { href: "/s/ssc-physics", label: "SSC Physics" },
];

export function TopBar({
  viewer,
  notifications = [],
}: {
  viewer: Profile;
  notifications?: NotificationItem[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const setDrawerOpen = useUiStore((state) => state.setDrawerOpen);
  const setAccountOpen = useUiStore((state) => state.setAccountOpen);
  const searchOpen = useUiStore((state) => state.searchOpen);
  const setSearchOpen = useUiStore((state) => state.setSearchOpen);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [desktopAccountOpen, setDesktopAccountOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [items, setItems] = useState(notifications);
  const accountRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLDivElement | HTMLFormElement | null>(null);
  const unreadCount = items.filter((item) => !item.read).length;

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (!accountRef.current?.contains(target)) setDesktopAccountOpen(false);
      if (!searchRef.current?.contains(target)) {
        setSearchFocused(false);
        setSearchOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (searchOpen || searchFocused) {
          setQuery("");
          setSearchOpen(false);
          setSearchFocused(false);
        }
        setDesktopAccountOpen(false);
        setNotificationsOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [searchFocused, searchOpen, setSearchOpen]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setQuery("");
      setSearchOpen(false);
      setSearchFocused(false);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [pathname, setSearchOpen]);

  async function markAllRead() {
    setItems((current) => current.map((item) => ({ ...item, read: true })));
    await fetch("/api/notifications/read", { method: "POST" });
    setNotificationsOpen(false);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
    setSearchOpen(false);
    setSearchFocused(false);
  }

  function closeSearch() {
    setQuery("");
    setSearchOpen(false);
    setSearchFocused(false);
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto grid h-12 max-w-[1440px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-2 md:px-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Open navigation"
          onClick={() => setDrawerOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <BrandLogo className={`min-w-0 transition-opacity duration-150 lg:w-[236px] ${searchOpen ? "opacity-0 md:opacity-100" : ""}`} />
        <form
          onSubmit={onSubmit}
          className="col-start-2 row-start-1 hidden min-w-0 justify-center md:flex"
          role="search"
        >
          <div ref={(node) => { searchRef.current = node; }} className={`relative w-full transition-[max-width] duration-200 ${searchFocused ? "max-w-[760px]" : "max-w-[430px]"}`}>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onFocus={() => setSearchFocused(true)}
              className="h-9 bg-surface-2 pl-9 focus:bg-surface"
              placeholder="Search posts, subspaces, users, resources"
              aria-label="Search Qsouce"
            />
            {searchFocused ? (
              <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-md bg-surface p-2 shadow-xl shadow-black/30">
                <p className="px-2 pb-1 text-[11px] font-semibold uppercase text-muted">Search Qsouce</p>
                <div className="grid">
                  {searchSuggestions.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeSearch}
                      className="rounded-md px-2 py-2 text-sm text-muted hover:bg-surface-hover hover:text-text"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </form>
        <div className="col-start-3 row-start-1 flex items-center gap-1 justify-self-end">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={searchOpen ? "Close search" : "Open search"}
            onClick={() => {
              setSearchOpen(!searchOpen);
              setSearchFocused(!searchOpen);
            }}
          >
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </Button>
          <LinkButton
            href="/create?postType=question"
            variant="ghost"
            size="sm"
            className="hidden lg:inline-flex"
          >
            <CircleHelp className="h-4 w-4" />
            Ask
          </LinkButton>
          <LinkButton
            href="/create"
            variant={pathname === "/create" ? "primary" : "secondary"}
            size="sm"
            className="hidden sm:inline-flex"
          >
            <Plus className="h-4 w-4" />
            Create
          </LinkButton>
          <LinkButton
            href="/create"
            variant="ghost"
            size="icon"
            className="sm:hidden"
            aria-label="Create"
          >
            <Plus className="h-5 w-5" />
          </LinkButton>
          <button
            type="button"
            className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-transparent text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text"
            aria-label="Notifications"
            onClick={() => setNotificationsOpen((current) => !current)}
          >
            <span className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount ? (
                <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              ) : null}
            </span>
          </button>
          {notificationsOpen ? (
            <div className="no-scrollbar fixed inset-x-2 top-14 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto rounded-lg border border-line bg-surface p-2 shadow-xl shadow-black/30 md:absolute md:inset-auto md:right-12 md:top-11 md:w-96">
              <div className="flex items-center justify-between gap-3 border-b border-line px-2 pb-2">
                <p className="text-sm font-semibold">Notifications</p>
                <button type="button" className="text-xs text-muted hover:text-text" onClick={markAllRead}>
                  Mark all read
                </button>
              </div>
              <div className="grid py-1">
                {items.slice(0, 8).map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setNotificationsOpen(false)}
                    className="flex gap-2 rounded-md p-2 transition-colors duration-150 hover:bg-surface-hover"
                  >
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.read ? "bg-line" : "bg-accent"}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{item.title}</span>
                      <span className="mt-0.5 line-clamp-2 text-xs text-muted">{item.body}</span>
                      <span className="mt-1 block text-[11px] text-muted">{timeAgo(item.createdAt)}</span>
                    </span>
                  </Link>
                ))}
                {!items.length ? (
                  <p className="p-4 text-center text-sm text-muted">No notifications yet.</p>
                ) : null}
              </div>
              <Link
                href="/notifications"
                onClick={() => setNotificationsOpen(false)}
                className="block border-t border-line px-2 py-2 text-center text-xs font-medium text-accent-strong hover:text-text"
              >
                View all
              </Link>
            </div>
          ) : null}
          <div ref={accountRef} className="relative">
            <button
              type="button"
              onClick={() => {
                if (window.matchMedia("(min-width: 768px)").matches) {
                  setDesktopAccountOpen((current) => !current);
                } else {
                  setAccountOpen(true);
                }
              }}
              className="flex h-9 min-w-0 items-center gap-2 rounded-md bg-surface px-1.5 text-left transition-colors duration-150 hover:bg-surface-hover sm:px-2"
              aria-label="Open account menu"
              aria-haspopup="menu"
              aria-expanded={desktopAccountOpen}
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/15 text-xs font-semibold text-accent-strong">
                {viewer.displayName.slice(0, 1)}
              </span>
              <span className="hidden min-w-0 text-xs sm:block">
                <span className="block max-w-24 truncate font-medium">{viewer.username}</span>
                <span className="block text-muted">{compactNumber(viewer.aura)} Aura</span>
              </span>
              <UserRound className="hidden h-4 w-4 text-muted sm:block" />
            </button>
            {desktopAccountOpen ? (
              <div
                role="menu"
                className="absolute right-0 top-[calc(100%+8px)] z-50 hidden w-[272px] overflow-hidden rounded-lg bg-surface shadow-2xl shadow-black/40 md:block"
              >
                <Link
                  href={`/profile/${viewer.username}`}
                  role="menuitem"
                  onClick={() => setDesktopAccountOpen(false)}
                  className="flex min-w-0 gap-3 p-3 hover:bg-surface-hover"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent/15 text-sm font-semibold text-accent-strong">
                    {viewer.displayName.slice(0, 1)}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">View Profile</span>
                    <span className="block truncate text-xs text-muted">@{viewer.username}</span>
                  </span>
                </Link>
                <div className="border-t border-line py-1">
                  <AccountMenuLink href="/settings/profile" icon={Edit3} onSelect={() => setDesktopAccountOpen(false)}>Edit Avatar</AccountMenuLink>
                  <AccountMenuLink href="/create?tab=drafts" icon={FileText} onSelect={() => setDesktopAccountOpen(false)}>Drafts</AccountMenuLink>
                  <AccountMenuLink href={`/profile/${viewer.username}`} icon={Trophy} onSelect={() => setDesktopAccountOpen(false)}>
                    {compactNumber(viewer.aura)} Aura
                  </AccountMenuLink>
                  <AccountMenuLink href="/settings/preferences" icon={Moon} onSelect={() => setDesktopAccountOpen(false)}>Display Mode</AccountMenuLink>
                </div>
                <div className="border-t border-line py-1">
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      role="menuitem"
                      className="flex min-h-9 w-full items-center gap-3 px-3 text-left text-sm text-muted hover:bg-surface-hover hover:text-text"
                    >
                      <LogOut className="h-4 w-4" />
                      Log Out
                    </button>
                  </form>
                </div>
                <div className="border-t border-line py-1">
                  <AccountMenuLink href="/settings" icon={Settings} onSelect={() => setDesktopAccountOpen(false)}>Settings</AccountMenuLink>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      {searchOpen ? (
        <form ref={(node) => { searchRef.current = node; }} onSubmit={onSubmit} className="border-t border-line bg-bg p-2 md:hidden" role="search">
          <div className="flex min-w-0 gap-2">
            <label className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
              className="h-10 bg-surface-2 pl-9"
              placeholder="Search Qsouce"
              aria-label="Search Qsouce"
            />
            </label>
            <Button type="button" variant="ghost" onClick={() => {
              setQuery("");
              setSearchOpen(false);
              setSearchFocused(false);
            }}>
              Cancel
            </Button>
          </div>
          <div className="mt-2 grid rounded-md bg-surface p-1">
            {searchSuggestions.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeSearch}
                className="rounded-md px-2 py-2 text-sm text-muted hover:bg-surface-hover hover:text-text"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </form>
      ) : null}
    </header>
  );
}

function AccountMenuLink({
  href,
  icon: Icon,
  onSelect,
  children,
}: {
  href: string;
  icon: ComponentType<{ className?: string }>;
  onSelect?: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onSelect}
      className="flex min-h-9 items-center gap-3 px-3 text-sm text-muted hover:bg-surface-hover hover:text-text"
    >
      <Icon className="h-4 w-4" />
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </Link>
  );
}
