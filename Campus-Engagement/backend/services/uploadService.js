import cloudinary from "../config/cloudinary.js";
import { Readable } from "stream";

export async function uploadToCloudinary(buffer, folder, publicId) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder || "campus-engagement",
        public_id: publicId || undefined,
        resource_type: "auto",
        transformation: [{ quality: "auto" }],
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );

    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
}

export async function deleteFromCloudinary(publicId) {
  if (!publicId) return null;
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.log(error);
    return null;
  }
}

export function extractPublicId(url) {
  if (!url) return null;
  const parts = url.split("/");
  const folder = parts[parts.length - 2] || "";
  const file = parts[parts.length - 1]?.split(".")[0] || "";
  if (folder === "upload") return file;
  return `${folder}/${file}`;
}
