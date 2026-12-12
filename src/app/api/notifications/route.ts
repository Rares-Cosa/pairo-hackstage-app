import { requireUser } from "@/api/accounts/auth";
import { getDb } from "@/api/db";
import { route } from "@/api/http";
import { listNotifications } from "@/api/notifications";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/notifications → NotificationList (the bell). */
export const GET = route((request: Request) => {
  const db = getDb();
  return Response.json(listNotifications(db, requireUser(db, request).userId));
});
