export const isUploadedCoverUrl = (imageUrl?: string | null) => {
  if (!imageUrl) return false;

  try {
    return new URL(imageUrl).hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
};

const TRANSFORMATION_SEGMENT = /[,]|_/;

export const getManagedCoverPublicId = (
  imageUrl: string,
  cloudName: string,
  folder: string,
) => {
  try {
    const url = new URL(imageUrl);

    if (url.hostname !== "res.cloudinary.com") return null;

    const uploadMarker = `/${cloudName}/image/upload/`;
    const uploadIndex = url.pathname.indexOf(uploadMarker);

    if (uploadIndex === -1) return null;

    const segments = url.pathname
      .slice(uploadIndex + uploadMarker.length)
      .split("/")
      .filter(Boolean)
      .map((segment) => decodeURIComponent(segment));

    while (
      segments[0] &&
      !/^v\d+$/.test(segments[0]) &&
      TRANSFORMATION_SEGMENT.test(segments[0])
    ) {
      segments.shift();
    }

    if (segments[0] && /^v\d+$/.test(segments[0])) {
      segments.shift();
    }

    if (segments.length === 0) return null;

    const lastSegment = segments[segments.length - 1] ?? "";
    segments[segments.length - 1] = lastSegment.replace(/\.[a-zA-Z0-9]+$/, "");

    const publicId = segments.join("/");
    const folderPrefix = `${folder}/`;

    if (publicId !== folder && !publicId.startsWith(folderPrefix)) {
      return null;
    }

    return publicId;
  } catch {
    return null;
  }
};
