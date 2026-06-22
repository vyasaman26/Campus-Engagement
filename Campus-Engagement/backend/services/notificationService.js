import Notification from "../models/Notification.js";
import Activity from "../models/Activity.js";

export async function createNotification({ recipient, title, message, type, referenceId, referenceType }) {
  try {
    const notification = await Notification.create({
      recipient,
      title,
      message,
      type: type || "system",
      referenceId: referenceId || null,
      referenceType: referenceType || null,
    });
    return notification;
  } catch (error) {
    console.log(error);
    return null;
  }
}

export async function createActivity({ user, action, entityType, entityId, description, metadata }) {
  try {
    const activity = await Activity.create({
      user,
      action,
      entityType,
      entityId,
      description,
      metadata: metadata || null,
    });
    return activity;
  } catch (error) {
    console.log(error);
    return null;
  }
}

export async function notifyAndLog({
  recipient,
  title,
  message,
  type,
  referenceId,
  referenceType,
  user,
  action,
  entityType,
  entityId,
  description,
  metadata,
}) {
  try {
    const [notification, activity] = await Promise.all([
      Notification.create({
        recipient,
        title,
        message,
        type: type || "system",
        referenceId: referenceId || null,
        referenceType: referenceType || null,
      }),
      Activity.create({
        user,
        action,
        entityType,
        entityId,
        description,
        metadata: metadata || null,
      }),
    ]);
    return { notification, activity };
  } catch (error) {
    console.log(error);
    return { notification: null, activity: null };
  }
}
