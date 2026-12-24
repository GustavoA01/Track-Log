import { getCoverFileError } from "./cover-file";
import { getCloudinaryConfig } from "./config";

type CloudinaryUploadResponse = {
  secure_url?: string;
  error?: { message?: string };
};

export const uploadCoverImage = async (file: File) => {
  const fileError = getCoverFileError(file);

  if (fileError) throw new Error(fileError);

  const { cloudName, apiKey, apiSecret, folder } = getCloudinaryConfig();
  const body = new FormData();
  body.append("file", file);
  body.append("folder", folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`,
      },
      body,
    },
  );

  const data = (await response.json()) as CloudinaryUploadResponse;

  if (!response.ok || !data.secure_url) {
    throw new Error(data.error?.message || "Não foi possível enviar a imagem.");
  }

  return data.secure_url;
};
