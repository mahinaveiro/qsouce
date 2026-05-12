import { FeedRoutePage } from "@/components/pages/feed-route-page";
import type { FeedSort } from "@/lib/types";

export default async function FeedPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: FeedSort }>;
}) {
  const params = await searchParams;
  return (
    <FeedRoutePage
      title="Home"
      description="Ranked study posts from followed subspaces, followed users, and matching subjects."
      sort={params.sort ?? "best"}
      surface="home"
      basePath="/feed"
    />
  );
}
