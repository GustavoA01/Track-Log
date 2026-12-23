export const songDetailFrom = {
  historico: "historico",
} as const;

export type SongDetailFrom =
  (typeof songDetailFrom)[keyof typeof songDetailFrom];

export const parseSongDetailFrom = (
  from?: string | null,
): SongDetailFrom | undefined =>
  from === songDetailFrom.historico ? songDetailFrom.historico : undefined;

export const getSongDetailHref = (songId: string, from?: SongDetailFrom) =>
  from ? `/musica/${songId}?from=${from}` : `/musica/${songId}`;

export const getSongDetailBackHref = (from?: string | null) =>
  from === songDetailFrom.historico ? "/historico" : "/";

export const getSongEditHref = (
  songId: string,
  options?: { from?: SongDetailFrom; focusNotes?: boolean },
) => {
  const params = new URLSearchParams({ songId });

  if (options?.from) params.set("from", options.from);
  if (options?.focusNotes) params.set("focus", "notes");

  const hash = options?.focusNotes ? "#notes" : "";

  return `/musica/nova/?${params.toString()}${hash}`;
};
