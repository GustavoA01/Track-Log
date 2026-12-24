"use client";
import { useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";
import { getCoverFileError } from "@/services/cloudinary/cover-file";

type UseCoverImageDropzoneOptions = {
  imageUrl?: string;
  onImageUrlChange: (imageUrl: string) => void;
  onRemove?: () => void | Promise<void>;
  disabled?: boolean;
};

export const useCoverImageDropzone = ({
  imageUrl,
  onImageUrlChange,
  onRemove,
  disabled = false,
}: UseCoverImageDropzoneOptions) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const isDisabled = disabled || isUploading || isRemoving;
  const canRemove = Boolean(imageUrl && onRemove);

  const uploadFile = async (file: File) => {
    const fileError = getCoverFileError(file);

    if (fileError) {
      toast.error(fileError);
      return;
    }

    const body = new FormData();
    body.append("file", file);
    setIsUploading(true);

    try {
      const response = await fetch("/api/uploads/cover", {
        method: "POST",
        body,
      });
      const data = (await response.json()) as {
        imageUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.imageUrl) {
        throw new Error(data.error || "Não foi possível enviar a imagem.");
      }

      onImageUrlChange(data.imageUrl);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível enviar a imagem.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file || isDisabled) return;
    void uploadFile(file);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDisabled) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  };

  const handleRemove = async () => {
    if (!onRemove || isDisabled) return;

    setIsRemoving(true);

    try {
      await onRemove();
    } finally {
      setIsRemoving(false);
    }
  };

  const openFilePicker = () => inputRef.current?.click();

  return {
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
  };
};
