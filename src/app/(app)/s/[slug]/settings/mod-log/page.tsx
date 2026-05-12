import { SubspaceModToolsPage } from "@/components/pages/subspace-mod-tools-page";

export default async function SubspaceModLogSettingsRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SubspaceModToolsPage slug={slug} section="mod-log" />;
}
