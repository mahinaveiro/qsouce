import { AppShell } from "@/components/layout/app-shell";
import { getNotifications, getViewer } from "@/lib/server/queries";

export default async function ProtectedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [viewer, notifications] = await Promise.all([getViewer(), getNotifications()]);
  return <AppShell viewer={viewer} notifications={notifications}>{children}</AppShell>;
}
