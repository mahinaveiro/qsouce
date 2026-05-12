import { PostDetailPage } from "@/components/pages/post-detail-page";

export default async function PostRoute({
  params,
}: {
  params: Promise<{ slug: string; postId: string }>;
}) {
  const { postId } = await params;
  return <PostDetailPage postId={postId} />;
}

