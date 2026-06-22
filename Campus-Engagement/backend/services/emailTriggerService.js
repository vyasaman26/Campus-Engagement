import User from "../models/user.js";
import { sendEmail, getTemplate } from "./emailService.js";

async function getUserEmail(userId) {
  try {
    const user = await User.findById(userId).select("email name role");
    return user;
  } catch {
    return null;
  }
}

export async function sendEventApprovedEmail(userId, eventData) {
  const user = await getUserEmail(userId);
  if (!user) return;
  const template = getTemplate("eventApproved", {
    name: user.name,
    eventTitle: eventData.title,
    eventDate: eventData.date?.toLocaleDateString() || "N/A",
    venue: eventData.venue || "N/A",
  });
  if (template) await sendEmail({ to: user.email, ...template });
}

export async function sendEventRejectedEmail(userId, eventData, remarks) {
  const user = await getUserEmail(userId);
  if (!user) return;
  const template = getTemplate("eventRejected", {
    name: user.name,
    eventTitle: eventData.title,
    remarks: remarks || "No reason provided",
  });
  if (template) await sendEmail({ to: user.email, ...template });
}

export async function sendEventRegistrationEmail(userId, eventData) {
  const user = await getUserEmail(userId);
  if (!user) return;
  const template = getTemplate("eventRegistration", {
    name: user.name,
    eventTitle: eventData.title,
    eventDate: eventData.date?.toLocaleDateString() || "N/A",
    venue: eventData.venue || "N/A",
  });
  if (template) await sendEmail({ to: user.email, ...template });
}



export async function sendWelcomeEmail(user) {
  const template = getTemplate("registrationWelcome", {
    name: user.name,
    role: user.role,
  });
  if (template) await sendEmail({ to: user.email, ...template });
}

export async function sendPasswordResetEmail(user, tempPassword) {
  const template = getTemplate("passwordReset", {
    name: user.name,
    tempPassword,
  });
  if (template) await sendEmail({ to: user.email, ...template });
}
