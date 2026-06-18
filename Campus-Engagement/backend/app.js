import express from "express";

import authRoute from "./routes/authRoute.js";
import eventRoute from "./routes/eventRoute.js";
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
app.use("/api/event/", eventRoute);

export default app;
