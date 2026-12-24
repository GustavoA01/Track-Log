"use client";
import { useRef } from "react";
import { deleteUploadedCover } from "@/services/cloudinary/delete-uploaded-cover";
import { isUploadedCoverUrl } from "@/services/cloudinary/cover-url";

export type CoverImageSession = {
  discardSessionUploads: () => Promise<void>;
  commitSessionUploads: () => void;
  rollbackSessionUploads: () => void;
};

export const useCoverImageSession = (
  imageUrl: string,
  setImageUrl: (imageUrl: string) => void,
) => {
  const sessionUploads = useRef(new Set<string>());
  const committedUploads = useRef<string[] | null>(null);

  const setUploadedImage = async (nextUrl: string) => {
    const previous = imageUrl;
    setImageUrl(nextUrl);
    sessionUploads.current.add(nextUrl);

    if (
      previous &&
      previous !== nextUrl &&
      sessionUploads.current.has(previous)
    ) {
      sessionUploads.current.delete(previous);
      await deleteUploadedCover(previous);
    }
  };

  const removeImage = async () => {
    const current = imageUrl;
    setImageUrl("");

    if (current && sessionUploads.current.has(current)) {
      sessionUploads.current.delete(current);
      await deleteUploadedCover(current);
    }
  };

  const discardSessionUploads = async () => {
    const urls = [...sessionUploads.current];
    sessionUploads.current.clear();
    committedUploads.current = null;
    await Promise.all(urls.map((url) => deleteUploadedCover(url)));
  };

  const commitSessionUploads = () => {
    committedUploads.current = [...sessionUploads.current];
    sessionUploads.current.clear();
  };

  const rollbackSessionUploads = () => {
    committedUploads.current?.forEach((url) => sessionUploads.current.add(url));
    committedUploads.current = null;
  };

  return {
    isUploadedCover: isUploadedCoverUrl(imageUrl),
    setUploadedImage,
    removeImage,
    discardSessionUploads,
    commitSessionUploads,
    rollbackSessionUploads,
  };
};
