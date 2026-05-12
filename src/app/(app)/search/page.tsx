import { SearchPage } from "@/components/pages/search-page";

export default async function SearchRoute({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const params = await searchParams;
  return <SearchPage query={params.q ?? ""} type={params.type ?? "all"} />;
}

