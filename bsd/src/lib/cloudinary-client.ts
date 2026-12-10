export async function uploadToCloudinary(file: File) {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  if (!cloud || !preset || cloud === "your-cloud") {
    throw new Error("Photo upload is not configured. Add the Cloudinary cloud name and unsigned upload preset.");
  }
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
  if (file.size > 3 * 1024 * 1024) throw new Error("Image must be under 3 MB.");
  const fd = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", preset);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: fd });
  const data = await r.json();
  if (!r.ok || !data.secure_url) throw new Error(data?.error?.message || "Photo upload failed.");
  return data.secure_url as string;
}
