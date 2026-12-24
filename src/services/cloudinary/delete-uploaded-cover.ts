import { isUploadedCoverUrl } from "./cover-url";

export const deleteUploadedCover = async (imageUrl?: string | null) => {
  if (!isUploadedCoverUrl(imageUrl)) return;

  try {
    await fetch("/api/uploads/cover", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageUrl }),
    });
  } catch {
    return;
  }
};
