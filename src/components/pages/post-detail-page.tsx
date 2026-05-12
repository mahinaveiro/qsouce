import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/posts/post-card";
import { CommentThread } from "@/components/comments/comment-thread";
import { getComments, getPost, getPostRelations } from "@/lib/server/queries";
import { seedProfiles } from "@/lib/seed-data";

export async function PostDetailPage({ postId }: { postId: string }) {
  const post = await getPost(postId);
  if (!post) notFound();
  const comments = await getComments(post.id);
  const { author, subspace } = getPostRelations(post);

  return (
    <div className="py-2 md:py-3">
      <div className="px-3 pb-2 text-xs text-muted md:px-0">
        <Link href={`/s/${subspace.slug}`} className="hover:text-text">
          {subspace.name}
        </Link>
        <span> / </span>
        <span>{post.title}</span>
      </div>
      <PostCard post={post} author={author} subspace={subspace} followedAuthor />
      <CommentThread
        comments={comments}
        authors={seedProfiles}
        postId={post.id}
        locked={post.locked}
      />
    </div>
  );
}
