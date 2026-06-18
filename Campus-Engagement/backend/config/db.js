import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const dbConnect = async () => {
  mongoose
    .connect(process.env.mongodb_URL)
    .then(() => {
      console.log("mongodb connected");
    })
    .catch((err) => {
      console.log(err);
      process.exit(1);
    });
};

export default dbConnect;
