import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { updateSong } from "@/actions/songs/updateSong";
import type { SongFormValuesType } from "@/data/schemas/song-form";
import { songKeys } from "@/services/query/song-keys";
import { getSongDetailHref, type SongDetailFrom } from "@/utils/navigation";

type UpdateSongVariables = {
  songId: string;
  data: SongFormValuesType;
};

export const useUpdateSongMutation = (from?: SongDetailFrom) => {
  const queryClient = useQueryClient();
  const { replace, refresh } = useRouter();

  const { mutateAsync: updateSongFn, isPending } = useMutation({
    mutationFn: ({ songId, data }: UpdateSongVariables) =>
      updateSong(songId, data),
    onSuccess: (_data, { songId }) => {
      queryClient.invalidateQueries({ queryKey: songKeys.all });
      queryClient.invalidateQueries({ queryKey: songKeys.detail(songId) });
      toast.success("Música atualizada com sucesso!");
      replace(getSongDetailHref(songId, from));
      refresh();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar a música. Tente novamente.",
      );
    },
  });

  return {
    updateSongFn,
    isPending,
  };
};
