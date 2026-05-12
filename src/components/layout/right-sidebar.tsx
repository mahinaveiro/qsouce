import Link from "next/link";
import { APP_VERSION, LEGAL_LINKS } from "@/lib/constants";
import { seedPosts, seedSubspaces } from "@/lib/seed-data";
import { compactNumber } from "@/lib/utils";
import { getPostRelations } from "@/lib/server/queries";

const FOOTER_LABELS = new Set([
  "User Agreement",
  "Privacy Policy",
  "Content Policy",
  "Moderator Guidelines",
  "Accessibility",
  "Help",
  "Contact",
]);

export function RightSidebar() {
  const trending = [...seedSubspaces]
    .sort((a, b) => b.weeklyContributions - a.weeklyContributions)
    .slice(0, 5);
  const suggested = [...seedSubspaces]
    .sort((a, b) => b.memberCount - a.memberCount)
    .slice(0, 4);
  const recent = seedPosts.slice(0, 4);
  const footerLinks = LEGAL_LINKS.filter((link) => FOOTER_LABELS.has(link.label));

  return (
    <aside className="no-scrollbar sticky top-14 hidden h-[calc(100dvh-64px)] w-[320px] shrink-0 overflow-y-auto px-2 pb-4 xl:block">
      <section className="rounded-card border border-line bg-surface p-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Recent Posts</h2>
        </div>
        <div className="mt-3 grid gap-2">
          {recent.map((post) => {
            const { subspace } = getPostRelations(post);
            return (
              <Link
                key={post.id}
                href={`/s/${subspace.slug}/post/${post.id}`}
                className="block rounded-md p-2 transition-colors duration-150 hover:bg-surface-hover"
              >
                <p className="line-clamp-2 text-sm font-medium leading-5">{post.title}</p>
                <p className="mt-1 text-xs text-muted">
                  {subspace.name} - {compactNumber(post.score)} score
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-3 rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">Trending Subspaces</h2>
        <div className="mt-3 grid gap-2">
          {trending.map((subspace) => (
            <Link
              href={`/s/${subspace.slug}`}
              key={subspace.id}
              className="flex min-w-0 items-center gap-2 rounded-md p-2 transition-colors duration-150 hover:bg-surface-hover"
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-line bg-surface-2 text-[10px] font-bold text-accent-strong">
                {subspace.icon}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{subspace.name}</span>
                <span className="block text-xs text-muted">
                  {compactNumber(subspace.weeklyVisitors)} weekly visitors
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-3 rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">Suggested Spaces</h2>
        <div className="mt-3 grid gap-2">
          {suggested.map((subspace) => (
            <Link
              href={`/s/${subspace.slug}`}
              key={subspace.id}
              className="flex min-w-0 items-center gap-2 rounded-md p-2 transition-colors duration-150 hover:bg-surface-hover"
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-line bg-surface-2 text-[10px] font-bold text-accent-strong">
                {subspace.icon}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{subspace.name}</span>
                <span className="block text-xs text-muted">
                  {compactNumber(subspace.memberCount)} members
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-3 p-2 text-xs leading-5 text-muted">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {footerLinks.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-text">
              {link.label}
            </Link>
          ))}
        </div>
        <p className="mt-3">App version {APP_VERSION}</p>
      </section>
    </aside>
  );
}
