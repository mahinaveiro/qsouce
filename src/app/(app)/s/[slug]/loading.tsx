import { PostListSkeleton } from "@/components/posts/post-list";

export default function SubspaceLoading() {
  return (
    <div>
      <div className="h-32 border-b border-line bg-surface-2" />
      <div className="flex gap-1 border-b border-line px-3 py-2 md:px-0">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="h-8 w-20 rounded-md bg-surface" />
        ))}
      </div>
      <PostListSkeleton />
    </div>
  );
}
