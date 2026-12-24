const MAX_EDGE = 2400;
const TARGET_BYTES = 3_500_000;

function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("bad_image"));
    };
    image.src = url;
  });
}

/** Shrink in the browser so the POST stays under the Vercel function body limit. */
export async function shrinkPhotoForUpload(file: File): Promise<Blob> {
  if (file.size <= TARGET_BYTES && (file.type === "image/jpeg" || file.type === "image/webp" || file.type === "image/png")) {
    return file;
  }
  const image = await loadImage(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) return file;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
  return blob ?? file;
}

export async function uploadBrochurePhoto(draftId: string, file: File, chapter: string) {
  const shrunk = await shrinkPhotoForUpload(file);
  const body = new FormData();
  body.set("file", shrunk, file.name);
  body.set("chapter", chapter);
  const response = await fetch(`/api/brochures/${draftId}/photos`, { method: "POST", body });
  const payload = (await response.json()) as {
    ok?: boolean;
    error?: string;
    photo?: { id: string; name: string; chapter: string; cover: boolean; src?: string };
    draft?: { photos: { id: string; name: string; chapter: string; cover: boolean; src?: string }[] };
  };
  return { response, payload };
}
