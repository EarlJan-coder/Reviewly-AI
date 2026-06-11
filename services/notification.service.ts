import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { ForbiddenError, NotFoundError } from "@/lib/errors";
import type { SessionUser } from "@/lib/permissions";
import { canAccessUserOwnedResource } from "@/services/service-utils";

export async function getUserNotifications(actor: SessionUser) {
  return db
    .select()
    .from(notifications)
    .where(actor.role === "ADMIN" ? undefined : eq(notifications.userId, actor.id))
    .orderBy(desc(notifications.createdAt));
}

export async function markNotificationRead(actor: SessionUser, notificationId: string) {
  const [notification] = await db
    .select()
    .from(notifications)
    .where(eq(notifications.id, notificationId))
    .limit(1);

  if (!notification) {
    throw new NotFoundError("Notification not found");
  }

  if (!canAccessUserOwnedResource(actor, notification.userId)) {
    throw new ForbiddenError();
  }

  const [updatedNotification] = await db
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.id, notificationId))
    .returning();

  return updatedNotification;
}

export async function markAllNotificationsRead(actor: SessionUser) {
  return db
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.userId, actor.id))
    .returning();
}
