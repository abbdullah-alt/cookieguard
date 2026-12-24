import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import {
  getUserAnalytics,
  getUserMonitoredSites,
  getUserScans,
} from "@/lib/store";
import { DashboardClient } from "@/components/DashboardClient";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const scans = getUserScans(user.id);
  const sites = getUserMonitoredSites(user.id);
  const analytics = getUserAnalytics(user);

  return (
    <DashboardClient
      initialUser={user}
      initialScans={scans}
      initialSites={sites}
      initialAnalytics={analytics}
    />
  );
}
