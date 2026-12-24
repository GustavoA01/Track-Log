import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SongForm } from "../container/SongForm";
import { song, folders } from "./test-data";

const replace = jest.fn();

jest.mock("../hooks/useCreateSongMutation", () => ({
  useCreateSongMutation: jest.fn(() => ({
    createSongFn: jest.fn(),
    isPending: false,
  })),
}));

jest.mock("../hooks/useUpdateSongMutation", () => ({
  useUpdateSongMutation: jest.fn(() => ({
    updateSongFn: jest.fn(),
    isPending: false,
  })),
}));

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(() => ({
    back: jest.fn(),
    push: jest.fn(),
    replace,
    refresh: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
  })),
}));

describe("SongForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders create mode labels", () => {
    render(<SongForm />);

    expect(screen.getByText("Capa e recursos")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Criar música" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Anotações")).toBeInTheDocument();
    expect(screen.getByLabelText("URL da imagem")).toBeInTheDocument();
  });

  it("hides the image url field when the cover comes from an upload", () => {
    render(
      <SongForm
        song={{
          ...song,
          imageUrl:
            "https://res.cloudinary.com/demo/image/upload/v1/Track%20Log/cover.jpg",
        }}
      />,
    );

    expect(screen.queryByLabelText("URL da imagem")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Remover foto da capa" }),
    ).toBeInTheDocument();
  });

  it("shows the image url field again after removing an uploaded cover", async () => {
    const user = userEvent.setup();

    render(
      <SongForm
        song={{
          ...song,
          imageUrl:
            "https://res.cloudinary.com/demo/image/upload/v1/Track%20Log/cover.jpg",
        }}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Remover foto da capa" }),
    );

    expect(await screen.findByLabelText("URL da imagem")).toBeInTheDocument();
  });

  it("renders edit mode submit label", () => {
    render(<SongForm song={song} />);

    expect(
      screen.getByRole("button", { name: "Salvar alterações" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Remover foto da capa" }),
    ).toBeInTheDocument();
  });

  it("renders folder fields when folders are provided", () => {
    render(<SongForm folders={folders} />);

    expect(screen.getByText("Pastas")).toBeInTheDocument();
    expect(screen.getByText("Selecione uma pasta")).toBeInTheDocument();
  });

  it("focuses the notes field without clearing existing notes when requested", () => {
    render(<SongForm song={song} focusNotes />);

    expect(screen.getByLabelText("Anotações")).toHaveFocus();
    expect(screen.getByLabelText("Anotações")).toHaveValue(song.notes);
  });

  it("does not focus notes during regular editing", () => {
    render(<SongForm song={song} />);

    expect(screen.getByLabelText("Anotações")).not.toHaveFocus();
  });

  it("returns home on cancel", async () => {
    const user = userEvent.setup();

    render(<SongForm />);

    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(replace).toHaveBeenCalledWith("/");
  });

  it("shows the cover preview after adding an image url while editing", async () => {
    const user = userEvent.setup();

    render(<SongForm song={{ ...song, imageUrl: undefined }} />);

    await user.clear(screen.getByLabelText("URL da imagem"));
    await user.type(
      screen.getByLabelText("URL da imagem"),
      "https://example.com/new-cover.jpg",
    );

    await waitFor(() => {
      expect(
        screen.getByRole("img", { name: "Prévia da capa" }),
      ).toHaveAttribute("src", "https://example.com/new-cover.jpg");
    });
  });

  it("shows the cover preview after uploading a photo while editing", async () => {
    const user = userEvent.setup();
    const originalFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        imageUrl:
          "https://res.cloudinary.com/demo/image/upload/v1/Track%20Log/cover.jpg",
      }),
    }) as typeof fetch;

    const { container } = render(
      <SongForm song={{ ...song, imageUrl: undefined }} />,
    );
    const input = container.querySelector('input[type="file"]');

    await user.upload(
      input as HTMLInputElement,
      new File(["cover"], "cover.jpg", { type: "image/jpeg" }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole("img", { name: "Prévia da capa" }),
      ).toHaveAttribute(
        "src",
        "https://res.cloudinary.com/demo/image/upload/v1/Track%20Log/cover.jpg",
      );
    });

    global.fetch = originalFetch;
  });
});
