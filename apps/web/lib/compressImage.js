// Shrinks a photo in the browser before upload. Phone photos are often 3 to
// 8 MB, which is slow on mobile data and larger than the free OCR service
// accepts. Returns the original file if it is already small, isn't an image,
// or anything goes wrong, so it can never make an upload fail.

function loadBitmap(file) {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file).catch(() => loadViaImg(file));
  }
  return loadViaImg(file);
}

function loadViaImg(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

function toBlob(canvas, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

export async function compressImage(file, { maxSide = 1800, maxBytes = 900 * 1024 } = {}) {
  try {
    if (!file || !file.type || !file.type.startsWith("image/")) return file;
    if (file.size <= maxBytes) return file;

    const bitmap = await loadBitmap(file);
    const srcW = bitmap.width;
    const srcH = bitmap.height;
    let scale = Math.min(1, maxSide / Math.max(srcW, srcH));

    let best = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(srcW * scale));
      canvas.height = Math.max(1, Math.round(srcH * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff"; // JPEG has no transparency
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const q of [0.86, 0.74, 0.62, 0.5]) {
        const blob = await toBlob(canvas, q);
        if (!blob) continue;
        best = blob;
        if (blob.size <= maxBytes) {
          return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
        }
      }
      scale *= 0.8; // still too big: shrink the picture itself and retry
    }
    if (best && best.size < file.size) {
      return new File([best], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
    }
    return file;
  } catch (e) {
    return file;
  }
}
