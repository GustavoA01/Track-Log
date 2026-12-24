import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CoverImageDropzone } from "@/components/CoverImageDropzone";

const createImageFile = (name = "cover.jpg", type = "image/jpeg") =>
  new File(["cover"], name, { type });

describe("CoverImageDropzone", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.restoreAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("invites the user to click or drag a photo", () => {
    render(<CoverImageDropzone onImageUrlChange={jest.fn()} />);

    expect(
      screen.getByRole("button", { name: "Enviar foto da capa" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Clique ou arraste uma foto")).toBeInTheDocument();
  });

  it("uploads the selected file and returns the image url", async () => {
    const user = userEvent.setup();
    const onImageUrlChange = jest.fn();
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        imageUrl: "https://res.cloudinary.com/demo/cover.jpg",
      }),
    });
    global.fetch = fetchMock as typeof fetch;

    const { container } = render(
      <CoverImageDropzone onImageUrlChange={onImageUrlChange} />,
    );
    const input = container.querySelector('input[type="file"]');

    await user.upload(input as HTMLInputElement, createImageFile());

    await waitFor(() => {
      expect(onImageUrlChange).toHaveBeenCalledWith(
        "https://res.cloudinary.com/demo/cover.jpg",
      );
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/uploads/cover",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("uploads a dropped image", async () => {
    const onImageUrlChange = jest.fn();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        imageUrl: "https://res.cloudinary.com/demo/drop.jpg",
      }),
    }) as typeof fetch;

    render(<CoverImageDropzone onImageUrlChange={onImageUrlChange} />);

    const dropzone = screen.getByRole("button", {
      name: "Enviar foto da capa",
    }).parentElement as HTMLElement;

    fireEvent.drop(dropzone, {
      dataTransfer: {
        files: [createImageFile("drop.png", "image/png")],
      },
    });

    await waitFor(() => {
      expect(onImageUrlChange).toHaveBeenCalledWith(
        "https://res.cloudinary.com/demo/drop.jpg",
      );
    });
  });

  it("removes the uploaded image from the preview", async () => {
    const user = userEvent.setup();
    const onRemove = jest.fn();

    render(
      <CoverImageDropzone
        imageUrl="https://res.cloudinary.com/demo/cover.jpg"
        onImageUrlChange={jest.fn()}
        onRemove={onRemove}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Remover foto da capa" }),
    );

    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
