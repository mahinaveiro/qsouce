import { FeedRoutePage } from "@/components/pages/feed-route-page";
import type { FeedSort } from "@/lib/types";

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: FeedSort }>;
}) {
  const params = await searchParams;
  return (
    <FeedRoutePage
      title="News"
      description="Source-backed current affairs and exam updates from public subspaces."
      sort={params.sort ?? "new"}
      surface="news"
      basePath="/news"
    />
  );
}
