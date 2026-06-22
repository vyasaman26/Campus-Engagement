import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const TEMPLATES = {
  eventApproved: (data) => ({
    subject: `Event Approved: ${data.eventTitle}`,
    html: `<h2>Event Approved</h2><p>Dear ${data.name},</p><p>Your event "<strong>${data.eventTitle}</strong>" has been approved.</p><p>Date: ${data.eventDate}<br/>Venue: ${data.venue}</p><p>Start promoting your event to students!</p>`,
  }),
  eventRejected: (data) => ({
    subject: `Event Rejected: ${data.eventTitle}`,
    html: `<h2>Event Rejected</h2><p>Dear ${data.name},</p><p>Your event "<strong>${data.eventTitle}</strong>" has been rejected.</p><p>Reason: ${data.remarks}</p><p>Please make necessary changes and resubmit.</p>`,
  }),
  eventRegistration: (data) => ({
    subject: `Registration Successful: ${data.eventTitle}`,
    html: `<h2>Registration Successful</h2><p>Dear ${data.name},</p><p>You have successfully registered for "<strong>${data.eventTitle}</strong>".</p><p>Date: ${data.eventDate}<br/>Venue: ${data.venue}</p><p>We look forward to seeing you there!</p>`,
  }),
  jobApplication: (data) => ({
    subject: `Application Submitted: ${data.jobTitle}`,
    html: `<h2>Application Submitted</h2><p>Dear ${data.name},</p><p>Your application for "<strong>${data.jobTitle}</strong>" at ${data.company} has been submitted successfully.</p><p>Keep an eye on your application status for updates.</p>`,
  }),
  applicationShortlisted: (data) => ({
    subject: `Application Shortlisted: ${data.jobTitle}`,
    html: `<h2>Application Shortlisted</h2><p>Dear ${data.name},</p><p>Congratulations! Your application for "<strong>${data.jobTitle}</strong>" at ${data.company} has been shortlisted.</p><p>Further assessment details will be shared soon.</p>`,
  }),
  interviewScheduled: (data) => ({
    subject: `Interview Scheduled: ${data.jobTitle}`,
    html: `<h2>Interview Scheduled</h2><p>Dear ${data.name},</p><p>You have been shortlisted for an interview for "<strong>${data.jobTitle}</strong>" at ${data.company}.</p><p>Please check your dashboard for schedule details.</p>`,
  }),
  candidateSelected: (data) => ({
    subject: `Congratulations! Selected for ${data.jobTitle}`,
    html: `<h2>Congratulations!</h2><p>Dear ${data.name},</p><p>We are pleased to inform you that you have been <strong>selected</strong> for "<strong>${data.jobTitle}</strong>" at ${data.company}.</p><p>HR team will contact you with further details.</p>`,
  }),
  candidateRejected: (data) => ({
    subject: `Application Update: ${data.jobTitle}`,
    html: `<h2>Application Update</h2><p>Dear ${data.name},</p><p>Thank you for your interest in "<strong>${data.jobTitle}</strong>" at ${data.company}.</p><p>Unfortunately, we regret to inform you that your application has not been selected at this time.</p><p>We encourage you to apply for future opportunities.</p>`,
  }),
  registrationWelcome: (data) => ({
    subject: `Welcome to Campus Engagement Platform`,
    html: `<h2>Welcome!</h2><p>Dear ${data.name},</p><p>Your account has been created successfully as a <strong>${data.role}</strong>.</p><p>You can now access all features of the Campus Engagement Platform.</p><p>Get started by completing your profile!</p>`,
  }),
  passwordReset: (data) => ({
    subject: `Password Reset Request`,
    html: `<h2>Password Reset</h2><p>Dear ${data.name},</p><p>A password reset has been requested for your account.</p><p>If you did not request this, please ignore this email.</p><p>Your temporary password is: <strong>${data.tempPassword}</strong></p><p>Please log in and change your password immediately.</p>`,
  }),
};

export async function sendEmail({ to, subject, html }) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log("Email not sent: SMTP not configured");
    return null;
  }
  try {
    const info = await transporter.sendMail({
      from: `"Campus Engagement" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    return info;
  } catch (error) {
    console.log("Email send error:", error);
    return null;
  }
}

export function getTemplate(name, data) {
  const template = TEMPLATES[name];
  if (!template) return null;
  return template(data);
}
