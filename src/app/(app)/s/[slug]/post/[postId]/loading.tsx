import { CommentSkeleton, PostSkeleton } from "@/components/ui/skeleton";

export default function PostDetailLoading() {
  return (
    <div className="grid gap-3 py-3">
      <PostSkeleton />
      <section className="rounded-card border border-line bg-surface p-3">
        <div className="h-5 w-32 rounded-md bg-surface-2" />
        <div className="mt-4 grid gap-2">
          <CommentSkeleton />
          <CommentSkeleton />
          <CommentSkeleton />
        </div>
      </section>
    </div>
  );
}
