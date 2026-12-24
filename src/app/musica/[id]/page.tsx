import { notFound } from "next/navigation";
import { getFolders } from "@/actions/folders/getFolders";
import { getSessionsBySongId } from "@/actions/sessions/getSessionsBySongId";
import { getSongById } from "@/actions/songs/getSongById";
import { SongDetailContent } from "@/features/SongDetail/container/SongDetailContent";
import { getSongDetailBackHref, parseSongDetailFrom } from "@/utils/navigation";
import { Suspense } from "react";
import DetailsLoading from "./loading";

type MusicPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
};

const MusicPage = async ({ params, searchParams }: MusicPageProps) => {
  const { id } = await params;
  const { from } = await searchParams;
  const detailFrom = parseSongDetailFrom(from);
  const [song, sessions, folders] = await Promise.all([
    getSongById(id),
    getSessionsBySongId(id),
    getFolders(),
  ]);

  if (!song) notFound();

  return (
    <Suspense fallback={<DetailsLoading />}>
      <SongDetailContent
        key={`${song.id}-${String(song.updatedAt)}-${song.imageUrl ?? ""}`}
        song={song}
        sessions={sessions}
        folders={folders}
        backHref={getSongDetailBackHref(detailFrom)}
        from={detailFrom}
      />
    </Suspense>
  );
};

export default MusicPage;
