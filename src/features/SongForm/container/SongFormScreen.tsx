"use client";

import { useState } from "react";
import type { FolderType, SongType } from "@/data/types";
import type { SongDetailFrom } from "@/utils/navigation";
import { SongFormLayout } from "../components/SongFormLayout";
import { SongForm } from "./SongForm";

type SongFormScreenProps = {
  title: string;
  description: string;
  backHref: string;
  song?: SongType | null;
  folders: FolderType[];
  initialFolderIds?: string[];
  focusNotes?: boolean;
  from?: SongDetailFrom;
};

export const SongFormScreen = ({
  title,
  description,
  backHref,
  song,
  folders,
  initialFolderIds,
  focusNotes,
  from,
}: SongFormScreenProps) => {
  const [isSaving, setIsSaving] = useState(false);

  return (
    <SongFormLayout
      title={title}
      description={description}
      backHref={backHref}
      disableBack={isSaving}
    >
      <SongForm
        song={song}
        folders={folders}
        initialFolderIds={initialFolderIds}
        focusNotes={focusNotes}
        from={from}
        onSavingChange={setIsSaving}
      />
    </SongFormLayout>
  );
};
