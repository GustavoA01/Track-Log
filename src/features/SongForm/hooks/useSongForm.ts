import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import type { SongType } from "@/data/types";
import {
  songFormDefaultValues,
  songFormSchema,
  type SongFormValuesType,
} from "@/data/schemas/song-form";
import { getSongDetailHref, type SongDetailFrom } from "@/utils/navigation";
import { useCreateSongMutation } from "./useCreateSongMutation";
import { useUpdateSongMutation } from "./useUpdateSongMutation";

export const useSongForm = (
  song?: SongType | null,
  initialFolderIds?: string[],
  from?: SongDetailFrom,
) => {
  const { replace } = useRouter();
  const isEditing = Boolean(song?.id);
  const { createSongFn, isPending: isCreating } = useCreateSongMutation();
  const { updateSongFn, isPending: isUpdating } = useUpdateSongMutation(from);

  const methods = useForm<SongFormValuesType>({
    resolver: zodResolver(songFormSchema),
    defaultValues: {
      ...songFormDefaultValues,
      folderIds: initialFolderIds ?? song?.folderIds ?? [],
    },
  });

  const { control } = methods;
  const imageUrl = useWatch({ control, name: "imageUrl" });

  const onSubmit = async (data: SongFormValuesType) => {
    if (isEditing && song?.id) {
      await updateSongFn({ songId: song.id, data });
      return;
    }

    await createSongFn(data);
  };

  const handleCancel = () => {
    replace(song?.id ? getSongDetailHref(song.id, from) : "/");
  };

  return {
    methods,
    reset: methods.reset,
    register: methods.register,
    handleSubmit: methods.handleSubmit(onSubmit),
    handleCancel,
    imageUrl,
    isSaving: isCreating || isUpdating,
    isEditing,
  };
};
