import {
  getSongDetailBackHref,
  getSongDetailHref,
  getSongEditHref,
  parseSongDetailFrom,
  songDetailFrom,
} from "@/utils/navigation";

describe("navigation", () => {
  it("builds song detail href without source", () => {
    expect(getSongDetailHref("song-1")).toBe("/musica/song-1");
  });

  it("builds song detail href with source", () => {
    expect(getSongDetailHref("song-1", songDetailFrom.historico)).toBe(
      "/musica/song-1?from=historico",
    );
  });

  it("returns historico back href when coming from historico", () => {
    expect(getSongDetailBackHref(songDetailFrom.historico)).toBe("/historico");
  });

  it("returns home back href by default", () => {
    expect(getSongDetailBackHref()).toBe("/");
    expect(getSongDetailBackHref("outro")).toBe("/");
  });

  it("parses only the historico source", () => {
    expect(parseSongDetailFrom(songDetailFrom.historico)).toBe(
      songDetailFrom.historico,
    );
    expect(parseSongDetailFrom("outro")).toBeUndefined();
    expect(parseSongDetailFrom()).toBeUndefined();
  });

  it("builds the edit href with optional source and notes focus", () => {
    expect(getSongEditHref("song-1")).toBe("/musica/nova/?songId=song-1");
    expect(getSongEditHref("song-1", { from: songDetailFrom.historico })).toBe(
      "/musica/nova/?songId=song-1&from=historico",
    );
    expect(getSongEditHref("song-1", { focusNotes: true })).toBe(
      "/musica/nova/?songId=song-1&focus=notes#notes",
    );
  });
});
