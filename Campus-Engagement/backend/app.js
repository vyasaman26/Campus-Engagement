import express from "express";

import authRoute from "./routes/authRoute.js";
import eventRoute from "./routes/eventRoute.js";
import adminEventRoute from "./routes/adminEventRoute.js";
import profileRoute from "./routes/profileRoute.js";
import placementCompanyRoute from "./routes/placementCompanyRoute.js";
import placementJobRoute from "./routes/placementJobRoute.js";
import placementApplicationRoute from "./routes/placementApplicationRoute.js";
import studentJobRoute from "./routes/studentJobRoute.js";
import studentApplicationRoute from "./routes/studentApplicationRoute.js";
import adminPlacementRoute from "./routes/adminPlacementRoute.js";
import facultyPlacementRoute from "./routes/facultyPlacementRoute.js";
import notificationRoute from "./routes/notificationRoute.js";
import activityRoute from "./routes/activityRoute.js";
import dashboardRoute from "./routes/dashboardRoute.js";
import uploadRoute from "./routes/uploadRoute.js";
import reportRoute from "./routes/reportRoute.js";
import exportRoute from "./routes/exportRoute.js";
import auditRoute from "./routes/auditRoute.js";
import settingsRoute from "./routes/settingsRoute.js";
import cookieParser from "cookie-parser";
import cors from "cors";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/api/user/", authRoute);
app.use("/api/profile", profileRoute);
app.use("/api/events", eventRoute);
app.use("/api/admin/events", adminEventRoute);
app.use("/api/placement/companies", placementCompanyRoute);
app.use("/api/placement/jobs", placementJobRoute);
app.use("/api/placement/applications", placementApplicationRoute);
app.use("/api/jobs", studentJobRoute);
app.use("/api/my-applications", studentApplicationRoute);
app.use("/api/admin/placement", adminPlacementRoute);
app.use("/api/faculty/placement", facultyPlacementRoute);
app.use("/api/notifications", notificationRoute);
app.use("/api/activity", activityRoute);
app.use("/api/dashboard", dashboardRoute);
app.use("/api/uploads", uploadRoute);
app.use("/api/reports", reportRoute);
app.use("/api/export", exportRoute);
app.use("/api/audit-logs", auditRoute);
app.use("/api/settings", settingsRoute);

export default app;
