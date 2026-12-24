"use client";
import { ImageIcon, NotebookPen } from "lucide-react";
import { useEffect } from "react";
import { FormProvider } from "react-hook-form";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  songFormDefaultValues,
  songToFormValues,
} from "@/data/schemas/song-form";
import type { FolderType, SongType } from "@/data/types";
import { FormFieldLabel } from "@/features/SongForm/components/FormFieldLabel";
import { FormFooter } from "@/features/SongForm/components/FormFooter";
import { CoverImageDropzone } from "@/components/CoverImageDropzone";
import { useCoverImageSession } from "@/hooks/useCoverImageSession";
import type { SongDetailFrom } from "@/utils/navigation";
import { useSongForm } from "../hooks/useSongForm";
import { BasicFields } from "./BasicFields";
import { ExtraFields } from "./ExtraFields";
import { FolderFields } from "./FolderFields";

type SongFormProps = {
  song?: SongType | null;
  folders?: FolderType[];
  initialFolderIds?: string[];
  focusNotes?: boolean;
  from?: SongDetailFrom;
  onSavingChange?: (isSaving: boolean) => void;
};

export const SongForm = ({
  song,
  folders = [],
  initialFolderIds,
  focusNotes = false,
  from,
  onSavingChange,
}: SongFormProps) => {
  const {
    methods,
    reset,
    handleSubmit,
    isSaving,
    isEditing,
    handleCancel,
    imageUrl,
    register,
  } = useSongForm(song, initialFolderIds, from);

  const {
    isUploadedCover,
    setUploadedImage,
    removeImage,
    discardSessionUploads,
  } = useCoverImageSession(imageUrl ?? "", (url) =>
    methods.setValue("imageUrl", url, {
      shouldDirty: true,
      shouldValidate: true,
    }),
  );

  const handleCancelForm = async () => {
    await discardSessionUploads();
    handleCancel();
  };

  useEffect(() => {
    if (song) {
      reset(songToFormValues(song));
      return;
    }

    if (initialFolderIds?.length) {
      reset({
        ...songFormDefaultValues,
        folderIds: initialFolderIds,
      });
    }
  }, [song, initialFolderIds, reset]);

  useEffect(() => {
    onSavingChange?.(isSaving);
  }, [isSaving, onSavingChange]);

  return (
    <Card>
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit}>
          <CardContent className="mb-2 space-y-8">
            <BasicFields />
            {folders.length > 0 && <FolderFields folders={folders} />}

            <div>
              <h2 className="text-sm font-medium">Capa e recursos</h2>
              <p className="text-sm text-muted-foreground">
                Envie uma foto da capa ou informe o link da imagem, vídeo e
                tablatura.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-[180px_minmax(0,1fr)] lg:items-start">
              <div className="mx-auto w-full max-w-45 space-y-2 lg:mx-0">
                <FormFieldLabel icon={ImageIcon}>Prévia da capa</FormFieldLabel>
                <CoverImageDropzone
                  imageUrl={imageUrl || undefined}
                  disabled={isSaving}
                  onImageUrlChange={setUploadedImage}
                  onRemove={imageUrl ? removeImage : undefined}
                />
              </div>

              <ExtraFields hideImageUrl={isUploadedCover} />
            </div>

            <div className="space-y-2">
              <FormFieldLabel htmlFor="notes" icon={NotebookPen}>
                Anotações
              </FormFieldLabel>
              <Textarea
                id="notes"
                autoFocus={focusNotes}
                className="scroll-mt-20"
                placeholder="Observações sobre o que praticar, dificuldades..."
                rows={4}
                {...register("notes")}
              />
            </div>
          </CardContent>

          <FormFooter
            isSaving={isSaving}
            submitLabel={isEditing ? "Salvar alterações" : "Criar música"}
            handleCancel={handleCancelForm}
          />
        </form>
      </FormProvider>
    </Card>
  );
};
