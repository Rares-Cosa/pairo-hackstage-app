import type { DatabaseSync } from "node:sqlite";
import { Notification } from "@contract/notifications";
import { NotificationList } from "@contract/api";
import { newId, nowIso } from "./ids";

/** In-app bell only: nothing is emailed or pushed. `link` must be an in-app path (checked by the schema and the DB). */
export function notify(db: DatabaseSync, userId: string, kind: Notification["kind"], text: string, link: string): void {
  const n = Notification.parse({ id: newId(), userId, kind, text: text.slice(0, 160), link, read: false, createdAt: nowIso() });
  db.prepare(
    "INSERT INTO notifications (id, user_id, kind, text, link, read, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 0, ?, ?)",
  ).run(n.id, n.userId, n.kind, n.text, n.link, n.createdAt, n.createdAt);
}

/** The 50 newest notifications of a user + the unread count. */
export function listNotifications(db: DatabaseSync, userId: string): NotificationList {
  const rows = db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50").all(userId);
  const unread = db.prepare("SELECT COUNT(*) AS n FROM notifications WHERE user_id = ? AND read = 0").get(userId);
  return NotificationList.parse({
    notifications: rows.map((r) => ({
      id: r.id, userId: r.user_id, kind: r.kind, text: r.text, link: r.link, read: r.read === 1, createdAt: r.created_at,
    })),
    unread: Number(unread?.n ?? 0),
  });
}

/** Marks the user's own notifications read (ids of other users are ignored). */
export function markRead(db: DatabaseSync, userId: string, ids: string[]): void {
  const mark = db.prepare("UPDATE notifications SET read = 1, updated_at = ? WHERE id = ? AND user_id = ?");
  const now = nowIso();
  for (const id of ids) mark.run(now, id, userId);
}
