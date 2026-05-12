import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Bookmark,
  EyeOff,
  History,
  MessageCircle,
  Plus,
  Share2,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { PostList } from "@/components/posts/post-list";
import { LinkButton } from "@/components/ui/button";
import { FollowButton } from "@/components/profile/follow-button";
import { getProfile, getUserPosts } from "@/lib/server/queries";
import { seedComments, seedSubspaces } from "@/lib/seed-data";
import { compactNumber, toTitleCase } from "@/lib/utils";

const tabs = [
  { key: "overview", href: "", label: "Overview" },
  { key: "posts", href: "/posts", label: "Posts" },
  { key: "comments", href: "/comments", label: "Comments" },
  { key: "saved", href: "/saved", label: "Saved" },
  { key: "history", href: "/history", label: "History" },
  { key: "hidden", href: "/hidden", label: "Hidden" },
  { key: "upvoted", href: "/upvoted", label: "Upvoted" },
  { key: "downvoted", href: "/downvoted", label: "Downvoted" },
];

function EmptyState({ tab }: { tab: string }) {
  const Icon =
    tab === "saved"
      ? Bookmark
      : tab === "history"
        ? History
        : tab === "hidden"
          ? EyeOff
          : tab === "upvoted"
            ? ThumbsUp
            : ThumbsDown;

  return (
    <div className="mx-3 rounded-card border border-line bg-surface p-8 text-center md:mx-0">
      <Icon className="mx-auto h-6 w-6 text-muted" />
      <p className="mt-3 text-sm font-semibold">{toTitleCase(tab)}</p>
      <p className="mt-1 text-sm text-muted">
        No {tab} activity is available in the current dev seed.
      </p>
    </div>
  );
}

export async function ProfilePage({
  username,
  tab = "overview",
}: {
  username: string;
  tab?: string;
}) {
  const profile = await getProfile(username);
  if (!profile) notFound();
  const posts = await getUserPosts(profile.id);
  const joined = seedSubspaces.filter((subspace) =>
    profile.joinedSubspaces.includes(subspace.id),
  );
  const created = seedSubspaces.filter((subspace) => subspace.ownerId === profile.id);

  const sidebar = (
    <div className="grid gap-3">
      <section className="rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">About</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{profile.bio}</p>
      </section>
      <section className="rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">Aura</h2>
        <p className="mt-2 text-xl font-semibold text-accent-strong">
          {compactNumber(profile.aura)}
        </p>
        <p className="mt-1 text-xs text-muted">Useful posts, answers, and reports.</p>
      </section>
      <section className="rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">Contributions</h2>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted">
          <span>{posts.length} posts</span>
          <span>{seedComments.length} comments</span>
          <span>{joined.length} spaces</span>
          <span>{compactNumber(profile.followers)} followers</span>
        </div>
      </section>
      <section className="rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">Achievements</h2>
        <div className="mt-2 flex flex-wrap gap-1.5 text-xs text-muted">
          {["Helpful", "Early member", "Resource curator"].map((item) => (
            <span key={item} className="rounded-md border border-line px-2 py-1">
              {item}
            </span>
          ))}
        </div>
      </section>
      <section className="rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">Settings shortcuts</h2>
        <div className="mt-2 grid gap-1 text-sm text-muted">
          <Link href="/settings/profile" className="rounded-md p-1.5 hover:bg-surface-hover hover:text-text">
            Profile
          </Link>
          <Link href="/settings/privacy" className="rounded-md p-1.5 hover:bg-surface-hover hover:text-text">
            Privacy
          </Link>
          <Link href="/settings/preferences" className="rounded-md p-1.5 hover:bg-surface-hover hover:text-text">
            Preferences
          </Link>
        </div>
      </section>
      <section className="rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">Social Links</h2>
        <div className="mt-2 grid gap-1 text-sm text-muted">
          {profile.socialLinks.length ? (
            profile.socialLinks.map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="rounded-md p-1.5 hover:bg-surface-hover hover:text-text">
                {link.label}
              </a>
            ))
          ) : (
            <p className="text-xs">No social links added.</p>
          )}
        </div>
      </section>
      <section className="rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">Spaces created</h2>
        <div className="mt-2 grid gap-1 text-sm text-muted">
          {created.length ? (
            created.map((subspace) => (
              <Link key={subspace.id} href={`/s/${subspace.slug}`} className="rounded-md p-1.5 hover:bg-surface-hover hover:text-text">
                {subspace.name}
              </Link>
            ))
          ) : (
            <p className="text-xs">No spaces created yet.</p>
          )}
        </div>
      </section>
      <section className="rounded-card border border-line bg-surface p-3">
        <h2 className="text-sm font-semibold">Trophy Case</h2>
        <p className="mt-2 text-xs text-muted">Trophies will appear as Qsouce grows.</p>
      </section>
    </div>
  );

  return (
    <div>
      <section className="border-b border-line bg-bg">
        <div className="h-24 rounded-b-card border-b border-line bg-surface-2 md:h-32" />
        <div className="px-3 pb-3 md:px-0">
          <div className="-mt-8 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="grid h-16 w-16 place-items-center rounded-md border border-line bg-accent/15 text-xl font-bold text-accent-strong">
              {profile.displayName.slice(0, 1)}
            </div>
            <div className="min-w-0 flex-1 sm:pb-1">
              <h1 className="truncate text-xl font-semibold">{profile.displayName}</h1>
              <p className="text-xs text-muted">@{profile.username}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <LinkButton href="/create" size="sm" variant="secondary">
                <Plus className="h-4 w-4" />
                Create
              </LinkButton>
              <LinkButton href="/settings/profile" size="sm">
                Edit
              </LinkButton>
              <LinkButton href={`/profile/${profile.username}`} size="sm" variant="ghost">
                <Share2 className="h-4 w-4" />
                Share
              </LinkButton>
              <FollowButton username={profile.username} />
            </div>
          </div>
          <p className="mt-3 text-sm leading-6 text-muted md:hidden">{profile.bio}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted">
            <span>{compactNumber(profile.aura)} Aura</span>
            {profile.showFollowers ? <span>{compactNumber(profile.followers)} followers</span> : null}
            <span>{compactNumber(profile.following)} following</span>
            <span>{joined.length} active communities</span>
          </div>
        </div>
      </section>

      <details className="mx-3 my-3 border-y border-line py-3 md:hidden">
        <summary className="cursor-pointer text-sm font-semibold">About</summary>
        <div className="mt-3">{sidebar}</div>
      </details>

      <div className="no-scrollbar sticky top-12 z-20 flex gap-1 overflow-x-auto border-b border-line bg-bg px-3 py-2 md:px-0">
        {tabs.map((item) => (
          <Link
            key={item.key}
            href={`/profile/${username}${item.href}`}
            className={`shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
              item.key === tab
                ? "border-accent bg-accent/15 text-accent-strong"
                : "border-line bg-surface text-muted hover:bg-surface-hover hover:text-text"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <section className="grid gap-3 py-3 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="min-w-0">
          {tab === "overview" || tab === "posts" ? <PostList posts={posts} /> : null}
          {tab === "comments" ? (
            <div className="grid gap-2 px-3 md:px-0">
              {seedComments.map((comment) => (
                <article key={comment.id} className="rounded-card border border-line bg-surface p-3">
                  <p className="flex items-center gap-2 text-xs text-muted">
                    <MessageCircle className="h-4 w-4" /> Comment on {comment.postId}
                  </p>
                  <p className="mt-2 text-sm leading-6">{comment.body}</p>
                </article>
              ))}
            </div>
          ) : null}
          {["saved", "history", "hidden", "upvoted", "downvoted"].includes(tab) ? (
            <EmptyState tab={tab} />
          ) : null}
        </div>
        <aside className="hidden lg:block">{sidebar}</aside>
      </section>
    </div>
  );
}
