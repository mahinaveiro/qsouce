import { NotificationsPage } from "@/components/pages/notifications-page";
import { getNotifications } from "@/lib/server/queries";

export default async function NotificationsRoute() {
  return <NotificationsPage notifications={await getNotifications()} />;
}

