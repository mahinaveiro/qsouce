import Link from "next/link";
import { notFound } from "next/navigation";
import { Bell, BellOff, Lock, MoreHorizontal, Pin, Shield } from "lucide-react";
import { PostList } from "@/components/posts/post-list";
import { Button, LinkButton } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { SubspaceFollowButton } from "@/components/subspaces/subspace-follow-button";
import {
  getModerationQueue,
  getSubspace,
  getSubspacePosts,
} from "@/lib/server/queries";
import {
  moderationDecisionAction,
  updateSubspaceSettingsAction,
} from "@/lib/actions/content";
import { seedProfiles } from "@/lib/seed-data";
import type { FeedSort } from "@/lib/types";
import { compactNumber, toTitleCase } from "@/lib/utils";

function AboutPanel({
  subspace,
}: {
  subspace: NonNullable<Awaited<ReturnType<typeof getSubspace>>>;
}) {
  const mods = subspace.moderatorIds
    .map((id) => seedProfiles.find((profile) => profile.id === id))
    .filter(Boolean);

  return (
    <div className="grid gap-3 text-sm">
      <section className="rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">About</h2>
        <p className="mt-2 leading-6 text-muted">{subspace.about}</p>
      </section>
      <section className="rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">Stats</h2>
        <dl className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted">
          <div>
            <dt>Members</dt>
            <dd className="mt-0.5 text-sm font-semibold text-text">
              {compactNumber(subspace.memberCount)}
            </dd>
          </div>
          <div>
            <dt>Weekly visitors</dt>
            <dd className="mt-0.5 text-sm font-semibold text-text">
              {compactNumber(subspace.weeklyVisitors)}
            </dd>
          </div>
          <div>
            <dt>Posts this week</dt>
            <dd className="mt-0.5 text-sm font-semibold text-text">
              {compactNumber(subspace.weeklyContributions)}
            </dd>
          </div>
          <div>
            <dt>Visibility</dt>
            <dd className="mt-0.5 text-sm font-semibold text-text">
              {toTitleCase(subspace.visibility)}
            </dd>
          </div>
        </dl>
      </section>
      <section className="rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">Rules</h2>
        <ol className="mt-2 grid gap-2 text-muted">
          {subspace.rules.map((rule, index) => (
            <li key={rule} className="leading-5">
              {index + 1}. {rule}
            </li>
          ))}
        </ol>
      </section>
      <section className="rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">Mods</h2>
        <div className="mt-2 grid gap-2">
          {mods.map((mod) =>
            mod ? (
              <Link
                key={mod.id}
                href={`/profile/${mod.username}`}
                className="flex items-center gap-2 rounded-md p-1.5 text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text"
              >
                <span className="grid h-7 w-7 place-items-center rounded-md bg-accent/15 text-xs font-semibold text-accent-strong">
                  {mod.displayName.slice(0, 1)}
                </span>
                <span className="truncate">@{mod.username}</span>
              </Link>
            ) : null,
          )}
        </div>
      </section>
    </div>
  );
}

export async function SubspacePage({
  slug,
  tab = "posts",
  sort = "best",
}: {
  slug: string;
  tab?: "posts" | "resources" | "about" | "moderation" | "settings";
  sort?: FeedSort;
}) {
  const subspace = await getSubspace(slug);
  if (!subspace) notFound();
  const posts = await getSubspacePosts(subspace.id, sort);
  const resources = posts.filter((post) => post.type === "resource" || post.resourceType);
  const pinned = posts.filter((post) => post.pinned).slice(0, 2);
  const queue = await getModerationQueue();
  const joinLabel = subspace.visibility === "public" ? "Join" : "Request";

  const nav = [
    { href: `/s/${slug}`, label: "Best", value: "best" },
    { href: `/s/${slug}?sort=new`, label: "New", value: "new" },
    { href: `/s/${slug}?sort=top_week`, label: "Top", value: "top_week" },
    { href: `/s/${slug}?sort=unanswered`, label: "Unanswered", value: "unanswered" },
    { href: `/s/${slug}?sort=solved`, label: "Solved", value: "solved" },
    { href: `/s/${slug}/about`, label: "About", value: "about" },
    { href: `/s/${slug}/resources`, label: "Resources", value: "resources" },
  ];

  return (
    <div>
      <section className="border-b border-line bg-bg">
        <div className="h-24 bg-surface-2 px-3 py-3 md:h-32 md:rounded-b-card">
          <p className="max-w-2xl text-sm leading-5 text-muted">{subspace.banner}</p>
        </div>
        <div className="px-3 pb-3 md:px-0">
          <div className="-mt-8 flex min-w-0 items-end gap-3">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-md border border-line bg-bg text-lg font-bold text-accent-strong">
              {subspace.icon}
            </span>
            <div className="min-w-0 flex-1 pb-1">
              <h1 className="truncate text-xl font-semibold">{subspace.name}</h1>
              <p className="truncate text-xs text-muted">
                {compactNumber(subspace.memberCount)} members - {compactNumber(subspace.weeklyVisitors)} weekly visitors
              </p>
            </div>
            <SubspaceFollowButton slug={slug} label={joinLabel} />
          </div>
          <p className="mt-3 text-sm leading-5 text-muted">{subspace.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <LinkButton href={`/create?subspace=${subspace.id}`} variant="primary" size="sm">
              Create post
            </LinkButton>
            <Button size="icon" variant="secondary" aria-label="Mute notifications">
              {subspace.visibility === "private" ? (
                <BellOff className="h-4 w-4" />
              ) : (
                <Bell className="h-4 w-4" />
              )}
            </Button>
            <Button size="icon" variant="ghost" aria-label="More subspace actions">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
            <span className="ml-auto flex items-center gap-1 rounded-md border border-line px-2 py-1 text-xs text-muted">
              {subspace.visibility !== "public" ? <Lock className="h-3.5 w-3.5" /> : null}
              {toTitleCase(subspace.visibility)}
            </span>
          </div>
        </div>
      </section>

      <div className="no-scrollbar sticky top-12 z-20 flex gap-1 overflow-x-auto border-b border-line bg-bg px-3 py-2 md:px-0">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
              item.value === tab || (tab === "posts" && item.value === sort)
                ? "border-accent bg-accent/15 text-accent-strong"
                : "border-line bg-surface text-muted hover:bg-surface-hover hover:text-text"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {pinned.length ? (
        <section className="grid gap-2 border-b border-line bg-bg px-3 py-3 md:px-0">
          <h2 className="flex items-center gap-2 text-xs font-semibold uppercase text-muted">
            <Pin className="h-4 w-4 text-accent-strong" />
            Community highlights
          </h2>
          {pinned.map((post) => (
            <Link
              key={post.id}
              href={`/s/${slug}/post/${post.id}`}
              className="rounded-md border border-line bg-surface p-2 text-sm transition-colors duration-150 hover:bg-surface-hover"
            >
              <span className="line-clamp-1 font-medium">{post.title}</span>
              <span className="mt-1 block text-xs text-muted">{post.flair ?? "Pinned post"}</span>
            </Link>
          ))}
        </section>
      ) : null}

      {tab === "posts" || tab === "resources" || tab === "about" ? (
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_240px]">
          <div className="min-w-0">
            {tab === "posts" ? <PostList posts={posts} /> : null}
            {tab === "resources" ? (
              <PostList
                posts={resources}
                emptyTitle="No resources yet"
                emptyBody="Resource posts with external links appear here."
              />
            ) : null}
            {tab === "about" ? (
              <div className="px-3 py-3 md:px-0 lg:hidden">
                <AboutPanel subspace={subspace} />
              </div>
            ) : null}
            {tab !== "about" ? (
              <details className="mx-3 my-3 border-y border-line py-3 lg:hidden">
                <summary className="cursor-pointer text-sm font-semibold">About this subspace</summary>
                <div className="mt-3">
                  <AboutPanel subspace={subspace} />
                </div>
              </details>
            ) : null}
          </div>
          <aside className="hidden py-3 lg:block">
            <AboutPanel subspace={subspace} />
          </aside>
        </div>
      ) : null}

      {tab === "moderation" ? (
        <section className="grid gap-3 px-3 py-3 md:px-0">
          <div className="rounded-card border border-line bg-surface p-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Shield className="h-4 w-4 text-accent-strong" />
              Moderation Queue
            </h2>
            <div className="no-scrollbar mt-3 flex gap-1 overflow-x-auto">
              {["Needs Review", "Reported", "Removed", "Edited", "Join Requests", "Unmoderated"].map((tabName) => (
                <span key={tabName} className="shrink-0 rounded-md border border-line px-2 py-1 text-xs text-muted">
                  {tabName}
                </span>
              ))}
            </div>
            <div className="mt-3 grid gap-2">
              {queue.map((item) => (
                <form key={item.id} action={moderationDecisionAction} className="rounded-md border border-line bg-surface-2 p-3">
                  <input type="hidden" name="itemId" value={item.id} />
                  <input type="hidden" name="subspaceId" value={subspace.id} />
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="mt-1 text-xs text-muted">{item.detail} - @{item.actor}</p>
                  <Input
                    name="note"
                    placeholder="Optional moderator note"
                    className="mt-2"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {["approve", "reject", "remove", "ban", "mute"].map((action) => (
                      <Button key={action} type="submit" name="action" value={action} size="sm" variant={action === "remove" || action === "ban" ? "danger" : "secondary"}>
                        {toTitleCase(action)}
                      </Button>
                    ))}
                  </div>
                </form>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {tab === "settings" ? (
        <section className="grid gap-3 px-3 py-3 md:px-0">
          <div className="rounded-card border border-line bg-surface p-3">
            <h2 className="text-sm font-semibold">Subspace Settings</h2>
            <form action={updateSubspaceSettingsAction} className="mt-3 grid gap-3">
              <input type="hidden" name="subspaceId" value={subspace.id} />
              <label className="grid gap-1 text-xs text-muted">
                Posting mode
                <Select name="postingMode" defaultValue={subspace.postingMode}>
                  <option value="open">open</option>
                  <option value="approval_required">approval_required</option>
                  <option value="mods_only">mods_only</option>
                </Select>
              </label>
              <label className="grid gap-1 text-xs text-muted">
                Join mode
                <Select name="joinMode" defaultValue={subspace.joinMode}>
                  <option value="open">open</option>
                  <option value="request_required">request_required</option>
                  <option value="invite_only">invite_only</option>
                </Select>
              </label>
              <Button type="submit" variant="primary">Save settings</Button>
            </form>
          </div>
        </section>
      ) : null}
    </div>
  );
}
