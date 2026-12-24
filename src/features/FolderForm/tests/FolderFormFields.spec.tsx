import { zodResolver } from "@hookform/resolvers/zod";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FormProvider, useForm } from "react-hook-form";
import {
  folderFormDefaultValues,
  folderFormSchema,
  type FolderFormValuesType,
} from "@/data/schemas/folder-form";
import { FolderFormFields } from "../container/FolderFormFields";

function TestForm({
  defaultValues = folderFormDefaultValues,
}: {
  defaultValues?: FolderFormValuesType;
}) {
  const methods = useForm<FolderFormValuesType>({
    resolver: zodResolver(folderFormSchema),
    defaultValues,
  });

  return (
    <FormProvider {...methods}>
      <form noValidate onSubmit={methods.handleSubmit(jest.fn())}>
        <FolderFormFields />
        <button type="submit">Enviar</button>
      </form>
    </FormProvider>
  );
}

describe("FolderFormFields", () => {
  it("renders name and image URL fields", () => {
    render(<TestForm />);

    expect(screen.getByLabelText("Nome")).toBeInTheDocument();
    expect(screen.getByLabelText("URL da imagem")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Enviar foto da capa" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Clique ou arraste uma foto")).toBeInTheDocument();
  });

  it("shows validation error for empty name", async () => {
    const user = userEvent.setup();
    render(<TestForm />);

    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(await screen.findByText("Nome é obrigatório")).toBeInTheDocument();
  });

  it("shows validation error for invalid image URL", async () => {
    const user = userEvent.setup();
    render(<TestForm />);

    await user.type(screen.getByLabelText("Nome"), "Rock");
    await user.type(screen.getByLabelText("URL da imagem"), "not-a-url");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(
      await screen.findByText("Informe uma URL válida"),
    ).toBeInTheDocument();
  });

  it("shows image preview when URL is provided", async () => {
    const user = userEvent.setup();
    render(<TestForm />);

    await user.type(
      screen.getByLabelText("URL da imagem"),
      "https://example.com/cover.jpg",
    );

    await waitFor(() => {
      expect(
        screen.getByRole("img", { name: "Prévia da capa" }),
      ).toHaveAttribute("src", "https://example.com/cover.jpg");
    });
    expect(
      screen.getByRole("button", { name: "Remover foto da capa" }),
    ).toBeInTheDocument();
  });

  it("hides the url field and removes an uploaded cover", async () => {
    const user = userEvent.setup();
    const originalFetch = global.fetch;
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    }) as typeof fetch;

    render(
      <TestForm
        defaultValues={{
          name: "Rock",
          imageUrl:
            "https://res.cloudinary.com/demo/image/upload/v1/Track%20Log/cover.jpg",
        }}
      />,
    );

    expect(screen.queryByLabelText("URL da imagem")).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Remover foto da capa" }),
    );

    expect(await screen.findByLabelText("URL da imagem")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Remover foto da capa" }),
    ).not.toBeInTheDocument();

    global.fetch = originalFetch;
  });
});
