export function resizeImageFile(
  file: File,
  maxSize = 400,
  quality = 0.85
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const img = new Image();

      img.onerror = () => reject(new Error("Could not load image"));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported"));
          return;
        }

        // JPEG has no transparency; without this, see-through areas turn black.
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };

      img.src = reader.result as string;
    };

    reader.readAsDataURL(file);
  });
}

/** Larger files would pass the API's 2 MB request limit once base64-encoded. */
const MAX_UNRESIZED_BYTES = 1.4 * 1024 * 1024;

/** Data URL ready for POST /api/uploads/image. Small files are sent untouched; large ones are scaled down. */
export function imageForUpload(file: File): Promise<string> {
  if (file.size > MAX_UNRESIZED_BYTES) return resizeImageFile(file, 1600);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}
