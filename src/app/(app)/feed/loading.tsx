import { PostListSkeleton } from "@/components/posts/post-list";

export default function FeedLoading() {
  return (
    <div>
      <div className="border-b border-line bg-bg px-3 py-3 md:px-0">
        <div className="h-6 w-32 rounded-md bg-surface-2" />
        <div className="mt-2 h-4 w-80 max-w-full rounded-md bg-surface-2" />
      </div>
      <div className="flex gap-1 border-b border-line px-3 py-2 md:px-0">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="h-8 w-20 rounded-md bg-surface-2" />
        ))}
      </div>
      <PostListSkeleton />
    </div>
  );
}
