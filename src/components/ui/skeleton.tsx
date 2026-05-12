import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md border border-line bg-panel-strong/70",
        className,
      )}
    />
  );
}

export function PostSkeleton() {
  return (
    <article className="border-b border-line bg-surface px-3 py-2.5 md:border-x">
      <div className="flex items-center gap-2">
        <Skeleton className="h-6 w-6 rounded-md" />
        <div className="grid flex-1 gap-2">
          <Skeleton className="h-3 w-44 max-w-[70vw]" />
        </div>
      </div>
      <Skeleton className="mt-3 h-5 w-4/5" />
      <Skeleton className="mt-2 h-12 w-full" />
      <Skeleton className="mt-3 aspect-video w-full" />
      <div className="mt-3 flex flex-wrap gap-2">
        <Skeleton className="h-8 w-24 rounded-md" />
        <Skeleton className="h-8 w-16 rounded-md" />
        <Skeleton className="h-8 w-16 rounded-md" />
      </div>
    </article>
  );
}

export function CommentSkeleton() {
  return (
    <article className="rounded-md border border-line bg-surface-2 p-3">
      <div className="flex items-center gap-2">
        <Skeleton className="h-6 w-6 rounded-md" />
        <Skeleton className="h-3 w-36" />
      </div>
      <Skeleton className="mt-3 h-4 w-4/5" />
      <Skeleton className="mt-2 h-4 w-2/3" />
      <div className="mt-3 flex gap-2">
        <Skeleton className="h-7 w-20 rounded-md" />
        <Skeleton className="h-7 w-16 rounded-md" />
        <Skeleton className="h-7 w-20 rounded-md" />
      </div>
    </article>
  );
}
