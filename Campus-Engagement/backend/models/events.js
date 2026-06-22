import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      minlength: [5, "Title must be at least 5 characters"],
      maxlength: [100, "Title must be at most 100 characters"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      minlength: [20, "Description must be at least 20 characters"],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, "Venue is required"],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
    },
    time: {
      type: String,
      required: [true, "Time is required"],
    },
    maxParticipants: {
      type: Number,
      required: [true, "Max participants is required"],
      min: [1, "Max participants must be at least 1"],
    },
    organizerClub: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bannerImage: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      enum: ["technical", "cultural", "sports", "workshop", "placement", "other"],
      default: "other",
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    facultyReviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    facultyRemarks: {
      type: String,
      default: "",
    },
    registrationCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true },
);

eventSchema.index({ title: "text", description: "text", venue: "text" });
eventSchema.index({ category: 1, status: 1, date: 1 });

const Event = mongoose.model("Event", eventSchema);

export default Event;
