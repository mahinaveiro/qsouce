import { PostCard } from "@/components/posts/post-card";
import { PostSkeleton } from "@/components/ui/skeleton";
import { getPostRelations } from "@/lib/server/queries";
import type { Post } from "@/lib/types";

export function PostList({
  posts,
  emptyTitle = "No posts yet",
  emptyBody = "When students post in matching subspaces, they will appear here.",
}: {
  posts: Post[];
  emptyTitle?: string;
  emptyBody?: string;
}) {
  if (!posts.length) {
    return (
      <div className="rounded-card border border-line bg-panel p-8 text-center">
        <p className="text-sm font-semibold">{emptyTitle}</p>
        <p className="mt-1 text-sm text-muted">{emptyBody}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden border-t border-line md:rounded-card md:border-t-0">
      {posts.map((post) => {
        const { author, subspace } = getPostRelations(post);
        return (
          <PostCard
            key={post.id}
            post={post}
            author={author}
            subspace={subspace}
            followedAuthor={author.id === "user-nadia"}
          />
        );
      })}
    </div>
  );
}

export function PostListSkeleton() {
  return (
    <div className="overflow-hidden border-t border-line md:rounded-card md:border-t-0">
      <PostSkeleton />
      <PostSkeleton />
      <PostSkeleton />
    </div>
  );
}
