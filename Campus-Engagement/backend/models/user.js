import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["student", "faculty", "club", "placement", "admin"],
      default: "student",
    },
  },
  { timestamps: true },
);
const User = mongoose.model("User", userSchema);
export default User;
