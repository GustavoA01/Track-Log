import { prisma } from "@/lib/prisma";
import { deleteManagedCoverImage } from "@/services/cloudinary/delete-cover";

export const deleteUnusedManagedCover = async (imageUrl?: string | null) => {
  if (!imageUrl) return;

  const [song, folder] = await Promise.all([
    prisma.song.findFirst({
      where: { imageUrl },
      select: { id: true },
    }),
    prisma.folder.findFirst({
      where: { imageUrl },
      select: { id: true },
    }),
  ]);

  if (song || folder) return;

  await deleteManagedCoverImage(imageUrl);
};
