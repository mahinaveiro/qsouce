import { FeedRoutePage } from "@/components/pages/feed-route-page";
import type { FeedSort } from "@/lib/types";

export default async function PopularPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: FeedSort }>;
}) {
  const params = await searchParams;
  return (
    <FeedRoutePage
      title="Popular"
      description="High-scoring posts across public Qsouce subspaces."
      sort={params.sort ?? "hot"}
      surface="popular"
      basePath="/popular"
    />
  );
}
