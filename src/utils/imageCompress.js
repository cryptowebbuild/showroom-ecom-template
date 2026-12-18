/**
 * Compresses and resizes an image client-side before uploading to Cloudflare R2.
 * Ensures longest edge <= 1200px and prefers WebP encoding (JPEG fallback).
 */
export async function compressImageForUpload(file, maxDimension = 1200, quality = 0.82) {
  if (!file || !file.type?.startsWith('image/')) {
    throw new Error('Please choose a valid JPEG, PNG, or WebP image.');
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Could not decode selected image.'));
      image.src = bitmapUrl;
    });

    const ratio = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * ratio));
    const height = Math.max(1, Math.round(img.height * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas compression unavailable in this browser.');
    }

    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise((resolve) => {
      canvas.toBlob(
        (webpBlob) => {
          if (webpBlob && webpBlob.type === 'image/webp') {
            resolve(webpBlob);
          } else {
            canvas.toBlob((jpegBlob) => resolve(jpegBlob), 'image/jpeg', quality);
          }
        },
        'image/webp',
        quality
      );
    });

    if (!blob) {
      throw new Error('Image compression failed.');
    }

    const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'product';
    return new File([blob], `${baseName}.${ext}`, { type: blob.type });
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
