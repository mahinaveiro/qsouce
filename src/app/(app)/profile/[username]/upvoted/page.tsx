import { ProfilePage } from "@/components/pages/profile-page";

export default async function ProfileUpvotedRoute({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return <ProfilePage username={username} tab="upvoted" />;
}

