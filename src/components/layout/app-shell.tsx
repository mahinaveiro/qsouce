import type { NotificationItem, Profile } from "@/lib/types";
import { TopBar } from "@/components/layout/top-bar";
import { LeftNav } from "@/components/layout/left-nav";
import { RightSidebar } from "@/components/layout/right-sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";

export function AppShell({
  viewer,
  notifications = [],
  children,
}: {
  viewer: Profile;
  notifications?: NotificationItem[];
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-bg text-text">
      <TopBar viewer={viewer} notifications={notifications} />
      <div className="mx-auto flex max-w-[1440px] gap-3 px-0 pt-12 md:px-3">
        <aside className="sticky top-12 hidden h-[calc(100dvh-48px)] w-[252px] shrink-0 border-r border-line lg:block">
          <LeftNav />
        </aside>
        <main className="min-w-0 flex-1 px-0 pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:px-0 md:pb-6">
          <div className="mx-auto w-full max-w-[760px]">{children}</div>
        </main>
        <RightSidebar />
      </div>
      <MobileNav viewer={viewer} notifications={notifications} />
    </div>
  );
}
