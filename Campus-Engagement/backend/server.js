import app from "./app.js";
import dotenv from "dotenv";
import dbConnect from "./config/db.js";

dotenv.config();

const PORT = process.env.PORT || 8000;

dbConnect();

app.listen(PORT, () => {
  console.log("server started");
});
