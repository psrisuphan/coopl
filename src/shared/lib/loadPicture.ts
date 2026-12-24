/** About 150 dpi over the largest picture box on a form. */
const MAX_SIDE_PX = 1200;
const JPEG_QUALITY = 0.85;

/**
 * Read an uploaded picture as a small, upright JPEG on a white background.
 * Phone pictures are several MB, which would make the finished file heavy.
 * Rejects when the file is not a picture the browser can read.
 */
export async function loadPicture(file: Blob) {
  const bitmap = await createImageBitmap(file); // also turns it upright
  const scale = Math.min(1, MAX_SIDE_PX / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot draw pictures");
  context.fillStyle = "white";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return { url: canvas.toDataURL("image/jpeg", JPEG_QUALITY), width, height };
}
