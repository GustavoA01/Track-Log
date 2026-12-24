import { getCoverFileError } from "@/services/cloudinary/cover-file";
import { getCloudinaryConfig } from "@/services/cloudinary/config";
import {
  getManagedCoverPublicId,
  isUploadedCoverUrl,
} from "@/services/cloudinary/cover-url";
import { deleteManagedCoverImage } from "@/services/cloudinary/delete-cover";
import { uploadCoverImage } from "@/services/cloudinary/upload-cover";

const createFile = (type: string, size = 1024) =>
  new File([new Uint8Array(size)], "cover.jpg", { type });

describe("cloudinary cover upload", () => {
  const originalEnv = process.env;

  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("rejects unsupported cover files", () => {
    expect(getCoverFileError(createFile("application/pdf"))).toBe(
      "Envie uma imagem JPG, PNG ou WEBP.",
    );
  });

  it("rejects cover files larger than 5 MB", () => {
    expect(
      getCoverFileError(createFile("image/png", 5 * 1024 * 1024 + 1)),
    ).toBe("A imagem deve ter no máximo 5 MB.");
  });

  it("requires Cloudinary environment variables", () => {
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;

    expect(() => getCloudinaryConfig()).toThrow(
      "Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY e CLOUDINARY_API_SECRET.",
    );
  });

  it("uploads a valid cover and returns the secure url", async () => {
    process.env.CLOUDINARY_CLOUD_NAME = "demo";
    process.env.CLOUDINARY_API_KEY = "key";
    process.env.CLOUDINARY_API_SECRET = "secret";
    process.env.CLOUDINARY_FOLDER = "Track Log";

    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        secure_url: "https://res.cloudinary.com/demo/cover.jpg",
      }),
    });
    global.fetch = fetchMock as typeof fetch;

    await expect(uploadCoverImage(createFile("image/jpeg"))).resolves.toBe(
      "https://res.cloudinary.com/demo/cover.jpg",
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.cloudinary.com/v1_1/demo/image/upload",
      expect.objectContaining({ method: "POST" }),
    );

    const uploadBody = fetchMock.mock.calls[0]?.[1]?.body as FormData;
    expect(uploadBody.get("folder")).toBe("Track Log");
  });

  it("detects uploaded Cloudinary cover urls", () => {
    expect(
      isUploadedCoverUrl(
        "https://res.cloudinary.com/demo/image/upload/v1/Track%20Log/cover.jpg",
      ),
    ).toBe(true);
    expect(isUploadedCoverUrl("https://example.com/cover.jpg")).toBe(false);
  });

  it("extracts a managed public id from the app folder", () => {
    expect(
      getManagedCoverPublicId(
        "https://res.cloudinary.com/demo/image/upload/c_fill,w_200/v123/Track%20Log/cover.jpg",
        "demo",
        "Track Log",
      ),
    ).toBe("Track Log/cover");
  });

  it("ignores covers outside the app folder", () => {
    expect(
      getManagedCoverPublicId(
        "https://res.cloudinary.com/demo/image/upload/v1/other/cover.jpg",
        "demo",
        "Track Log",
      ),
    ).toBeNull();
  });

  it("destroys a managed cover on Cloudinary", async () => {
    process.env.CLOUDINARY_CLOUD_NAME = "demo";
    process.env.CLOUDINARY_API_KEY = "key";
    process.env.CLOUDINARY_API_SECRET = "secret";
    process.env.CLOUDINARY_FOLDER = "Track Log";

    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock as typeof fetch;

    await deleteManagedCoverImage(
      "https://res.cloudinary.com/demo/image/upload/v1/Track%20Log/cover.jpg",
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.cloudinary.com/v1_1/demo/image/destroy",
      expect.objectContaining({ method: "POST" }),
    );

    const destroyBody = fetchMock.mock.calls[0]?.[1]?.body as URLSearchParams;
    expect(destroyBody.get("public_id")).toBe("Track Log/cover");
  });
});
