import { SubspacePage } from "@/components/pages/subspace-page";
import type { FeedSort } from "@/lib/types";

export default async function SubspaceRoute({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: FeedSort }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  return <SubspacePage slug={slug} sort={query.sort ?? "best"} />;
}
