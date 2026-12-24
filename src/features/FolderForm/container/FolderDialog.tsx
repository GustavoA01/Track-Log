"use client";
import { useEffect, useRef, type FormEvent } from "react";
import { FormProvider } from "react-hook-form";
import { getFolderById } from "@/actions/folders/getFolderById";
import type { CoverImageSession } from "@/hooks/useCoverImageSession";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FolderDialogHeader } from "../components/FolderDialogHeader";
import { FolderFormFooter } from "../components/FolderFormFooter";
import { NewFolderTrigger } from "../components/NewFolderTrigger";
import { useFolderForm } from "../hooks/useFolderForm";
import { FolderFormFields } from "./FolderFormFields";

type FolderDialogProps = {
  folderId?: string;
  editOpen?: boolean;
  editOnOpenChange?: (open: boolean) => void;
};

export const FolderDialog = ({
  folderId,
  editOpen,
  editOnOpenChange,
}: FolderDialogProps) => {
  const { isEditing, open, setOpen, isSaving, methods, onCancel, onSubmit } =
    useFolderForm({
      folderId,
      open: editOpen,
      onOpenChange: editOnOpenChange,
    });
  const coverSessionRef = useRef<CoverImageSession>(null);

  const { reset } = methods;

  useEffect(() => {
    if (!isEditing || !folderId || !open) return;

    async function loadFolder() {
      const folder = await getFolderById(folderId!);

      if (folder) {
        reset({
          name: folder.name,
          imageUrl: folder.imageUrl ?? "",
        });
      }
    }

    loadFolder();
  }, [isEditing, folderId, open, reset]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      void coverSessionRef.current?.discardSessionUploads();
    }

    setOpen(nextOpen);
  };

  const handleCancel = async () => {
    await coverSessionRef.current?.discardSessionUploads();
    onCancel();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    await methods.handleSubmit(async (values) => {
      coverSessionRef.current?.commitSessionUploads();

      try {
        await onSubmit(values);
      } catch (error) {
        coverSessionRef.current?.rollbackSessionUploads();
        throw error;
      }
    })();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!isEditing && <NewFolderTrigger />}
      <DialogContent className="sm:max-w-md">
        <FolderDialogHeader isEditing={isEditing} />
        <FormProvider {...methods}>
          <form id="folder-form" className="space-y-4" onSubmit={handleSubmit}>
            <FolderFormFields coverSessionRef={coverSessionRef} />
          </form>
        </FormProvider>

        <FolderFormFooter
          formId="folder-form"
          isSaving={isSaving}
          submitLabel={isEditing ? "Salvar alterações" : "Criar pasta"}
          onCancel={handleCancel}
        />
      </DialogContent>
    </Dialog>
  );
};
