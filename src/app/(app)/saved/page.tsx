import { FeedRoutePage } from "@/components/pages/feed-route-page";
import type { FeedSort } from "@/lib/types";

export default async function SavedPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: FeedSort }>;
}) {
  const params = await searchParams;
  return (
    <FeedRoutePage
      title="Saved"
      description="Posts and resources you saved for later."
      sort={params.sort ?? "saved"}
      surface="saved"
      basePath="/saved"
    />
  );
}
