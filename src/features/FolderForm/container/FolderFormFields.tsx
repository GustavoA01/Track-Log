import { ImageIcon, Type } from "lucide-react";
import { useImperativeHandle, type Ref } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { FieldError } from "@/components/FieldError";
import { Input } from "@/components/ui/input";
import type { FolderFormValuesType } from "@/data/schemas/folder-form";
import { FormFieldLabel } from "@/features/SongForm/components/FormFieldLabel";
import { CoverImageDropzone } from "@/components/CoverImageDropzone";
import {
  useCoverImageSession,
  type CoverImageSession,
} from "@/hooks/useCoverImageSession";

type FolderFormFieldsProps = {
  coverSessionRef?: Ref<CoverImageSession>;
};

export const FolderFormFields = ({
  coverSessionRef,
}: FolderFormFieldsProps) => {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<FolderFormValuesType>();

  const imageUrl = useWatch({ control, name: "imageUrl" });
  const {
    isUploadedCover,
    setUploadedImage,
    removeImage,
    discardSessionUploads,
    commitSessionUploads,
    rollbackSessionUploads,
  } = useCoverImageSession(imageUrl ?? "", (url) =>
    setValue("imageUrl", url, {
      shouldDirty: true,
      shouldValidate: true,
    }),
  );

  useImperativeHandle(coverSessionRef, () => ({
    discardSessionUploads,
    commitSessionUploads,
    rollbackSessionUploads,
  }));

  return (
    <>
      <div className="space-y-2">
        <FormFieldLabel htmlFor="folder-name" icon={Type}>
          Nome
        </FormFieldLabel>
        <Input
          id="folder-name"
          placeholder="Rock, Violão, Favoritas..."
          aria-invalid={!!errors.name}
          autoFocus
          {...register("name")}
        />
        <FieldError message={errors.name?.message} />
      </div>

      {!isUploadedCover && (
        <div className="space-y-2">
          <FormFieldLabel htmlFor="folder-imageUrl" icon={ImageIcon}>
            URL da imagem
          </FormFieldLabel>
          <Input
            id="folder-imageUrl"
            type="url"
            placeholder="https://..."
            aria-invalid={!!errors.imageUrl}
            {...register("imageUrl")}
          />
          <FieldError message={errors.imageUrl?.message} />
        </div>
      )}

      <CoverImageDropzone
        imageUrl={imageUrl || undefined}
        isFolder
        onImageUrlChange={setUploadedImage}
        onRemove={imageUrl ? removeImage : undefined}
      />
    </>
  );
};
