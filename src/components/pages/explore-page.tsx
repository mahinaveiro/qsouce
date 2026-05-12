import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { PostList } from "@/components/posts/post-list";
import { PageHeader } from "@/components/pages/page-header";
import { Input } from "@/components/ui/input";
import { getSpaces, getSubspaces } from "@/lib/server/queries";
import { seedPosts, seedProfiles } from "@/lib/seed-data";
import { compactNumber } from "@/lib/utils";

export async function ExplorePage() {
  const [spaces, subspaces] = await Promise.all([getSpaces(), getSubspaces()]);
  const resources = seedPosts.filter((post) => post.type === "resource" || post.resourceType).slice(0, 3);
  const users = [...seedProfiles].sort((a, b) => b.aura - a.aura).slice(0, 4);
  const trending = [...subspaces].sort((a, b) => b.weeklyVisitors - a.weeklyVisitors).slice(0, 6);
  const directories = [
    { href: "/spaces", label: "Spaces", detail: `${spaces.length} default spaces` },
    { href: "/search?type=subspaces", label: "Subspaces", detail: `${subspaces.length} communities` },
    { href: "/search?type=resources", label: "Resources", detail: "PDFs, Drive links, videos" },
    { href: "/saved", label: "Saved", detail: "Your saved posts and resources" },
  ];

  return (
    <div>
      <PageHeader
        title="Explore"
        description="Discover spaces, subspaces, users, and resource collections."
      />
      <section className="border-b border-line bg-bg px-3 py-3 md:px-0">
        <form action="/search" className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input name="q" className="pl-9" placeholder="Search Qsouce" />
        </form>
      </section>
      <section className="grid gap-3 px-3 py-3 md:px-0">
        <section className="rounded-card border border-line bg-surface">
          <h2 className="border-b border-line px-3 py-2 text-sm font-semibold">Directory</h2>
          <div className="divide-y divide-line">
            {directories.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-w-0 items-center gap-3 px-3 py-2.5 transition-colors duration-150 hover:bg-surface-hover"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{item.label}</span>
                  <span className="block truncate text-xs text-muted">{item.detail}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
              </Link>
            ))}
          </div>
        </section>
        <section className="grid gap-2">
          <h2 className="text-sm font-semibold">Trending Subspaces</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {trending.map((subspace) => (
              <Link
                key={subspace.id}
                href={`/s/${subspace.slug}`}
                className="flex min-w-0 gap-3 rounded-card border border-line bg-surface p-3 transition-colors duration-150 hover:bg-surface-hover"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-line bg-surface-2 text-xs font-bold text-accent-strong">
                  {subspace.icon}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{subspace.name}</span>
                  <span className="mt-1 block text-xs text-muted">
                    {compactNumber(subspace.weeklyVisitors)} weekly visitors
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-2 text-sm font-semibold">Resource Picks</h2>
          <PostList posts={resources} />
        </section>
        <section className="grid gap-2">
          <h2 className="text-sm font-semibold">Useful People</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {users.map((user) => (
              <Link
                key={user.id}
                href={`/profile/${user.username}`}
                className="rounded-card border border-line bg-surface p-3 transition-colors duration-150 hover:bg-surface-hover"
              >
                <p className="text-sm font-semibold">{user.displayName}</p>
                <p className="mt-1 text-xs text-muted">@{user.username} - {compactNumber(user.aura)} Aura</p>
              </Link>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
}
