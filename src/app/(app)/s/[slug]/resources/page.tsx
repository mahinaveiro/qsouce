import { SubspacePage } from "@/components/pages/subspace-page";

export default async function SubspaceResourcesRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SubspacePage slug={slug} tab="resources" />;
}

