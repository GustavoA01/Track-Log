export const COVER_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export const COVER_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

const ALLOWED_COVER_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const getCoverFileError = (file: File) => {
  if (!ALLOWED_COVER_IMAGE_TYPES.has(file.type)) {
    return "Envie uma imagem JPG, PNG ou WEBP.";
  }

  if (file.size > COVER_IMAGE_MAX_BYTES) {
    return "A imagem deve ter no máximo 5 MB.";
  }

  return null;
};
