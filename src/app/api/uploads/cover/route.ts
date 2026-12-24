import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/auth";
import { deleteManagedCoverImage } from "@/services/cloudinary/delete-cover";
import { uploadCoverImage } from "@/services/cloudinary/upload-cover";

const unauthorized = (error: unknown) =>
  NextResponse.json(
    {
      error: error instanceof Error ? error.message : "Não autenticado",
    },
    { status: 401 },
  );

export async function POST(request: Request) {
  try {
    await getCurrentUserId();
  } catch (error) {
    return unauthorized(error);
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Selecione uma imagem para enviar." },
        { status: 400 },
      );
    }

    const imageUrl = await uploadCoverImage(file);

    return NextResponse.json({ imageUrl });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Não foi possível enviar a imagem.";
    const status = message.startsWith("Configure CLOUDINARY_") ? 503 : 400;

    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(request: Request) {
  try {
    await getCurrentUserId();
  } catch (error) {
    return unauthorized(error);
  }

  try {
    const body = (await request.json()) as { imageUrl?: string };
    await deleteManagedCoverImage(body.imageUrl);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível excluir a imagem." },
      { status: 400 },
    );
  }
}
