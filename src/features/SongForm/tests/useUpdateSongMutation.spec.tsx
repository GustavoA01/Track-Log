import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { useUpdateSongMutation } from "../hooks/useUpdateSongMutation";
import { validFormValues } from "./test-data";

const replace = jest.fn();
const refresh = jest.fn();
const updateSong = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace, refresh }),
}));

jest.mock("sonner", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock("@/actions/songs/updateSong", () => ({
  updateSong: (...args: unknown[]) => updateSong(...args),
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      mutations: { retry: false },
      queries: { retry: false },
    },
  });

  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return Wrapper;
};

describe("useUpdateSongMutation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    updateSong.mockResolvedValue({ id: "song-1" });
  });

  it("returns to the song detail after saving", async () => {
    const { result } = renderHook(() => useUpdateSongMutation(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.updateSongFn({
        songId: "song-1",
        data: validFormValues,
      });
    });

    expect(replace).toHaveBeenCalledWith("/musica/song-1");
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("keeps the historico source after saving", async () => {
    const { result } = renderHook(() => useUpdateSongMutation("historico"), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.updateSongFn({
        songId: "song-1",
        data: validFormValues,
      });
    });

    expect(replace).toHaveBeenCalledWith("/musica/song-1?from=historico");
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
