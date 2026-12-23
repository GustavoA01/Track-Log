import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { useCreateSongMutation } from "../hooks/useCreateSongMutation";
import { validFormValues } from "./test-data";

const replace = jest.fn();
const createSong = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

jest.mock("sonner", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock("@/actions/songs/createSong", () => ({
  createSong: (...args: unknown[]) => createSong(...args),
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

describe("useCreateSongMutation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    createSong.mockResolvedValue({ id: "song-2" });
  });

  it("opens the created song detail after saving", async () => {
    const { result } = renderHook(() => useCreateSongMutation(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.createSongFn(validFormValues);
    });

    expect(replace).toHaveBeenCalledWith("/musica/song-2");
  });
});
