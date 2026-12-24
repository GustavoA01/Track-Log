"use client";

import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { SongImagePreview } from "@/components/SongImagePreview";
import { Button } from "@/components/ui/button";
import { useCoverImageDropzone } from "@/hooks/useCoverImageDropzone";
import { cn } from "@/lib/utils";
import { COVER_IMAGE_ACCEPT } from "@/services/cloudinary/cover-file";

type CoverImageDropzoneProps = {
  imageUrl?: string;
  onImageUrlChange: (imageUrl: string) => void;
  onRemove?: () => void | Promise<void>;
  disabled?: boolean;
  isFolder?: boolean;
};

export const CoverImageDropzone = ({
  imageUrl,
  onImageUrlChange,
  onRemove,
  disabled = false,
  isFolder = false,
}: CoverImageDropzoneProps) => {
  const {
    inputRef,
    isDragging,
    isUploading,
    isDisabled,
    canRemove,
    handleFiles,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleRemove,
    openFilePicker,
  } = useCoverImageDropzone({
    imageUrl,
    onImageUrlChange,
    onRemove,
    disabled,
  });

  return (
    <div
      className={cn(
        "relative w-full",
        isFolder ? "m-auto sm:max-w-64" : "max-w-45 max-sm:max-w-full",
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <button
        type="button"
        disabled={isDisabled}
        aria-label="Enviar foto da capa"
        className={cn(
          "group relative block w-full rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isDragging && "ring-2 ring-ring",
        )}
        onClick={openFilePicker}
      >
        <SongImagePreview
          imageUrl={imageUrl}
          isFolder={isFolder}
          hideLabel
          className="max-w-none"
        />
        <span
          className={cn(
            "absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl bg-background/80 px-3 text-center text-xs text-foreground opacity-0 transition-opacity",
            "group-hover:opacity-100 group-focus-visible:opacity-100",
            (isDragging || isUploading || !imageUrl) && "opacity-100",
            !imageUrl && "bg-transparent",
          )}
        >
          {isUploading ? (
            <>
              <LoaderCircle className="size-6 animate-spin" />
              Salvando foto...
            </>
          ) : (
            <>
              <ImagePlus className="size-6" />
              {imageUrl
                ? "Clique ou arraste para trocar a foto"
                : "Clique ou arraste uma foto"}
            </>
          )}
        </span>
      </button>
      {canRemove && (
        <Button
          type="button"
          variant="destructive"
          size="icon-sm"
          aria-label="Remover foto da capa"
          className="absolute right-2 bottom-2 z-10 shadow-sm"
          disabled={isDisabled}
          onClick={() => {
            void handleRemove();
          }}
        >
          <Trash2 />
        </Button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={COVER_IMAGE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        disabled={isDisabled}
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />
    </div>
  );
};
