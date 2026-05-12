"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import {
  communityNav,
  customFeedsNav,
  mobilePrimaryNav,
  primaryNav,
} from "@/components/layout/nav-data";
import { seedSubspaces } from "@/lib/seed-data";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui-store";

function NavSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details className="group border-t border-line pt-3" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between rounded-md px-3 py-1 text-[11px] font-semibold uppercase tracking-normal text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-3.5 w-3.5 transition-transform duration-150 group-open:rotate-180" />
      </summary>
      <div className="mt-1 grid gap-1">{children}</div>
    </details>
  );
}

export function LeftNav({
  compact = false,
  mobile = false,
}: {
  compact?: boolean;
  mobile?: boolean;
}) {
  const pathname = usePathname();
  const setDrawerOpen = useUiStore((state) => state.setDrawerOpen);
  const recent = seedSubspaces.slice(0, mobile ? 4 : 6);
  const suggested = [...seedSubspaces]
    .sort((a, b) => b.weeklyVisitors - a.weeklyVisitors)
    .slice(0, 5);
  const topNav = mobile ? mobilePrimaryNav : primaryNav;

  function navLink(item: { href: string; label: string; icon: ComponentType<{ className?: string }> }) {
    const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => mobile && setDrawerOpen(false)}
        className={cn(
          "flex h-9 min-w-0 items-center gap-3 rounded-md px-3 text-sm text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text",
          active && "bg-surface-2 text-text",
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  }

  return (
    <nav className={cn("no-scrollbar h-full overflow-y-auto px-2 py-3", compact && "px-0")}>
      <div className="grid gap-1">
        {topNav.map(navLink)}
      </div>

      <div className="mt-3 grid gap-3">
        <NavSection title={mobile ? "Suggested Spaces" : "Custom Feeds"}>
          {mobile
            ? suggested.map((item) => (
              <Link key={item.id} href={`/s/${item.slug}`} onClick={() => setDrawerOpen(false)} className="flex h-9 min-w-0 items-center gap-2 rounded-md px-3 text-sm text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line bg-surface-2 text-[10px] font-bold text-accent-strong">
                  {item.icon}
                </span>
                <span className="truncate">{item.name}</span>
              </Link>
            ))
            : customFeedsNav.map(navLink)}
        </NavSection>

        <NavSection title="Recent">
          {recent.map((item) => (
            <Link
              key={item.id}
              href={`/s/${item.slug}`}
              onClick={() => mobile && setDrawerOpen(false)}
              className="flex h-9 min-w-0 items-center gap-2 rounded-md px-3 text-sm text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text"
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line bg-surface-2 text-[10px] font-bold text-accent-strong">
                {item.icon}
              </span>
              <span className="truncate">{item.name}</span>
            </Link>
          ))}
        </NavSection>

        <NavSection title="Communities">
          {communityNav.map(navLink)}
          {seedSubspaces.slice(0, 6).map((item) => (
            <Link
              key={item.id}
              href={`/s/${item.slug}`}
              onClick={() => mobile && setDrawerOpen(false)}
              className="flex h-9 min-w-0 items-center gap-2 rounded-md px-3 text-sm text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text"
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line bg-surface-2 text-[10px] font-bold text-accent-strong">
                {item.icon}
              </span>
              <span className="truncate">{item.name}</span>
            </Link>
          ))}
        </NavSection>

        {!mobile ? (
          <NavSection title="Explore" defaultOpen={false}>
            {suggested.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href={`/s/${item.slug}`}
                onClick={() => mobile && setDrawerOpen(false)}
                className="flex h-9 min-w-0 items-center gap-2 rounded-md px-3 text-sm text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text"
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line bg-surface-2 text-[10px] font-bold text-accent-strong">
                  {item.icon}
                </span>
                <span className="truncate">{item.name}</span>
              </Link>
            ))}
          </NavSection>
        ) : null}
      </div>
    </nav>
  );
}
