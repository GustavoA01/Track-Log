import { notFound } from "next/navigation";
import { getFolders } from "@/actions/folders/getFolders";
import { getSongById } from "@/actions/songs/getSongById";
import { SongFormScreen } from "@/features/SongForm/container/SongFormScreen";
import { getSongDetailHref, parseSongDetailFrom } from "@/utils/navigation";

const NewSongPage = async ({
  searchParams,
}: {
  searchParams: Promise<{
    songId?: string;
    folderId?: string;
    focus?: string;
    from?: string;
  }>;
}) => {
  const { songId, folderId, focus, from } = await searchParams;
  const [song, folders] = await Promise.all([
    songId ? getSongById(songId) : Promise.resolve(null),
    getFolders(),
  ]);

  if (songId && !song) notFound();

  const isEditing = Boolean(song);
  const detailFrom = parseSongDetailFrom(from);
  const title = isEditing ? "Editar música" : "Nova música";
  const description = isEditing
    ? "Atualize os dados da faixa."
    : "Cadastre uma faixa para acompanhar seu progresso.";
  const backHref =
    isEditing && song ? getSongDetailHref(song.id, detailFrom) : "/";
  const initialFolderIds = folderId ? [folderId] : undefined;

  return (
    <SongFormScreen
      title={title}
      description={description}
      backHref={backHref}
      song={song}
      folders={folders}
      initialFolderIds={initialFolderIds}
      focusNotes={isEditing && focus === "notes"}
      from={detailFrom}
    />
  );
};

export default NewSongPage;
