import { CreateSpaceForm } from "@/components/pages/create-space-form";
import { DEFAULT_SPACE_NAMES } from "@/lib/constants";
import { getSpaces } from "@/lib/server/queries";

export async function CreateSpacePage() {
  const spaces = await getSpaces().catch(() => []);
  const categoryOptions = spaces.length ? spaces.map((space) => space.name) : [...DEFAULT_SPACE_NAMES];

  return <CreateSpaceForm categoryOptions={categoryOptions} />;
}
