import { Suspense } from "react";
import { CreatePostPage } from "@/components/pages/create-post-page";
import { PostListSkeleton } from "@/components/posts/post-list";

export default function CreateRoute() {
  return (
    <Suspense fallback={<PostListSkeleton />}>
      <CreatePostPage />
    </Suspense>
  );
}

