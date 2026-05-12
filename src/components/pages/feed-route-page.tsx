import Link from "next/link";
import { Rows3 } from "lucide-react";
import { FEED_SORTS } from "@/lib/constants";
import { getFeedPosts } from "@/lib/server/queries";
import type { FeedSort } from "@/lib/types";
import { PostList } from "@/components/posts/post-list";
import { PageHeader } from "@/components/pages/page-header";
import { LinkButton } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export async function FeedRoutePage({
  title,
  description,
  sort = "best",
  surface = "home",
  basePath = "/feed",
}: {
  title: string;
  description: string;
  sort?: FeedSort;
  surface?: "home" | "popular" | "news" | "saved";
  basePath?: string;
}) {
  const posts = await getFeedPosts(sort, surface);
  const feedSorts = FEED_SORTS.filter((item) =>
    ["best", "hot", "new", "top_today", "top_week", "top_month", "top_all", "following", "unanswered", "solved"].includes(item.value),
  );

  return (
    <div>
      {surface !== "home" ? (
        <PageHeader
          title={title}
          description={description}
          actions={<LinkButton href="/create" variant="primary" size="sm">Create</LinkButton>}
        />
      ) : null}
      <div className="no-scrollbar sticky top-12 z-20 flex min-w-0 items-center gap-1 overflow-x-auto border-b border-line bg-bg px-3 py-2 md:px-0">
        {feedSorts.map((item) => (
          <Link
            key={item.value}
            href={item.value === "best" ? basePath : `${basePath}?sort=${item.value}`}
            className={cn(
              "shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150",
              item.value === sort
                ? "border-accent bg-accent/15 text-accent-strong"
                : "border-line bg-surface text-muted hover:bg-surface-hover hover:text-text",
            )}
          >
            {item.label}
          </Link>
        ))}
        <button
          type="button"
          className="ml-auto hidden h-8 shrink-0 items-center gap-1.5 rounded-md border border-line bg-surface px-2 text-xs font-medium text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-text sm:flex"
          aria-label="Toggle feed density"
        >
          <Rows3 className="h-4 w-4" />
          Compact
        </button>
      </div>
      <div className="px-0">
        <PostList posts={posts} />
      </div>
    </div>
  );
}
