import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  getUserAnalytics,
  getUserMonitoredSites,
  getUserScans,
} from "@/lib/store";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    user,
    scans: getUserScans(user.id),
    sites: getUserMonitoredSites(user.id),
    analytics: getUserAnalytics(user),
  });
}
