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
    branch: {
      type: String,
      default: "",
    },
    department: {
      type: String,
      default: "",
    },
    cgpa: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    graduationYear: {
      type: Number,
      default: null,
    },
    skills: {
      type: [String],
      default: [],
    },
    resumeUrl: {
      type: String,
      default: "",
    },
    phone: {
      type: String,
      default: "",
    },
    profilePicture: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

userSchema.index({ branch: 1 });
userSchema.index({ graduationYear: 1 });
userSchema.index({ skills: 1 });

const User = mongoose.model("User", userSchema);
export default User;
