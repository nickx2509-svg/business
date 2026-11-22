
import fs from "fs/promises";
import path from "path";
import { AuthError } from "../auth/auth.errors";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
const cloudConfigured = !!(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (cloudConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const LOCAL = path.join(process.cwd(), ".uploads");

const unavailable = () =>
  new AuthError(503, "STORAGE", "File storage is not configured.");

function guard() {
  if (!cloudConfigured && process.env.NODE_ENV === "production") {
    throw unavailable();
  }
}

const localPath = (key: string) =>
  path.join(LOCAL, key.replace(/\//g, "__"));

export async function putFile(key: string, buf: Buffer) {
  guard();

  if (!cloudConfigured) {
    await fs.mkdir(LOCAL, { recursive: true });
    await fs.writeFile(localPath(key), buf);
    return;
  }

  await new Promise<void>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          public_id: key,
          resource_type: "raw",
          type: "authenticated",
          overwrite: false,
        },
        (err) => (err ? reject(err) : resolve())
      )
      .end(buf);
  });
}

export async function getFile(key: string): Promise<Buffer> {
  guard();

  if (!cloudConfigured) {
    try {
      return await fs.readFile(localPath(key));
    } catch {
      throw new AuthError(404, "NOT_FOUND", "File not found.");
    }
  }

  const url = cloudinary.url(key, {
    resource_type: "raw",
    type: "authenticated",
    sign_url: true,
    secure: true,
  });

  const res = await fetch(url);

  if (!res.ok) {
    throw new AuthError(404, "NOT_FOUND", "File not found.");
  }

  return Buffer.from(await res.arrayBuffer());
}

export async function removeFile(key: string) {
  try {
    guard();

    if (!cloudConfigured) {
      await fs.unlink(localPath(key));
      return;
    }

    await cloudinary.uploader.destroy(key, {
      resource_type: "raw",
      type: "authenticated",
    });
  } catch {
    // Missing files or failed cleanup should not break the main operation.
  }
}
