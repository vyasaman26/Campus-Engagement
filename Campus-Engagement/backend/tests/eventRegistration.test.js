import { describe, it, expect, beforeAll, afterAll } from "vitest";
import supertest from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
import app from "../app.js";
import User from "../models/user.js";
import Event from "../models/events.js";
import EventRegistration from "../models/EventRegistration.js";

const TEST_MONGO_URI = process.env.TEST_MONGO_URI || process.env.mongodb_URL;

const studentUser = {
  name: "Test Student",
  email: `test-student-${Date.now()}@test.com`,
  password: "password123",
  role: "student",
  branch: "CSE",
  cgpa: 8.5,
  graduationYear: 2026,
};

const clubUser = {
  name: "Test Club",
  email: `test-club-${Date.now()}@test.com`,
  password: "password123",
  role: "club",
};

const eventData = {
  title: "Test Event for Registration " + Date.now(),
  description: "This is a test event with at least 20 chars for validation",
  venue: "Test Venue",
  date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  time: "14:00",
  maxParticipants: 10,
  category: "technical",
};

let student, club, event, studentToken;

beforeAll(async () => {
  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(TEST_MONGO_URI);
  }

  student = await User.create(studentUser);
  club = await User.create(clubUser);

  const createdEvent = await Event.create({
    ...eventData,
    status: "approved",
    organizerClub: club._id,
  });
  event = createdEvent;

  studentToken = jwt.sign(
    { id: student._id, role: student.role },
    process.env.JWT_SECRET || "test-secret",
  );
});

afterAll(async () => {
  await EventRegistration.deleteMany({ student: student._id, event: event._id });
  await Event.deleteOne({ _id: event._id });
  await User.deleteOne({ _id: student._id });
  await User.deleteOne({ _id: club._id });
  await mongoose.disconnect();
});

describe("Event Registration Lifecycle", () => {
  it("should register for an event", async () => {
    const res = await supertest(app)
      .post(`/api/events/${event._id}/register`)
      .set("Cookie", `token=${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe("Registered for event successfully");

    const updated = await Event.findById(event._id);
    expect(updated.registrationCount).toBe(1);
  });

  it("should reject duplicate registration", async () => {
    const res = await supertest(app)
      .post(`/api/events/${event._id}/register`)
      .set("Cookie", `token=${studentToken}`);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe("You are already registered for this event");
  });

  it("should cancel registration", async () => {
    const res = await supertest(app)
      .delete(`/api/events/${event._id}/register`)
      .set("Cookie", `token=${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe("Registration cancelled successfully");

    const updated = await Event.findById(event._id);
    expect(updated.registrationCount).toBe(0);

    const reg = await EventRegistration.findOne({
      student: student._id,
      event: event._id,
    });
    expect(reg.status).toBe("cancelled");
  });

  it("should allow re-registration after cancellation", async () => {
    const res = await supertest(app)
      .post(`/api/events/${event._id}/register`)
      .set("Cookie", `token=${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe("Registered for event successfully");

    const updated = await Event.findById(event._id);
    expect(updated.registrationCount).toBe(1);

    const reg = await EventRegistration.findOne({
      student: student._id,
      event: event._id,
    });
    expect(reg.status).toBe("registered");
  });

  it("should honour max participants after re-registration", async () => {
    await Event.findByIdAndUpdate(event._id, { maxParticipants: 1 });

    const res = await supertest(app)
      .post(`/api/events/${event._id}/register`)
      .set("Cookie", `token=${studentToken}`);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe("Event has reached maximum participants");

    await Event.findByIdAndUpdate(event._id, { maxParticipants: 10 });
  });
});
