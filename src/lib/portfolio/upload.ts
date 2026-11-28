import { supabase } from "@/integrations/supabase/client";
export async function uploadImage(file: File, folder: string) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Choose a JPG, PNG or WebP image.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Choose an image smaller than 10 MB.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Unable to prepare your image.");
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error("Unable to prepare your image."))),
      "image/webp",
      0.85,
    ),
  );
  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage
    .from("portfolio-images")
    .upload(path, blob, { contentType: "image/webp" });
  if (error) throw new Error("Image upload failed. Please try again.");
  const result = await supabase.storage.from("portfolio-images").createSignedUrl(path, 3600);
  return { path, url: result.data?.signedUrl ?? "" };
}
