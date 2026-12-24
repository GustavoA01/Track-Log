import { getCloudinaryConfig } from "./config";
import { getManagedCoverPublicId } from "./cover-url";

export const deleteManagedCoverImage = async (imageUrl?: string | null) => {
  if (!imageUrl) return;

  try {
    const { cloudName, apiKey, apiSecret, folder } = getCloudinaryConfig();
    const publicId = getManagedCoverPublicId(imageUrl, cloudName, folder);

    if (!publicId) return;

    const body = new URLSearchParams({ public_id: publicId });
    const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`;
    const authorization = `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`;

    await fetch(url, {
      method: "POST",
      headers: {
        Authorization: authorization,
      },
      body,
    });
  } catch {
    return;
  }
};
