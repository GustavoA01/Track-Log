import { BackButton } from "@/components/BackButton";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getSongEditHref, type SongDetailFrom } from "@/utils/navigation";

type SongHeaderProps = {
  songId: string;
  backHref: string;
  from?: SongDetailFrom;
  onDelete: () => void;
};

export const SongHeader = ({
  songId,
  backHref,
  from,
  onDelete,
}: SongHeaderProps) => (
  <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
    <div className="container mx-auto flex h-14 items-center gap-3 px-4 sm:px-6">
      <BackButton href={backHref} />

      <div className="ml-auto flex items-center gap-2">
        <Link
          href={getSongEditHref(songId, { from })}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          <Pencil data-icon="inline-start" />
          Editar
        </Link>
        <Button variant="destructive" size="sm" onClick={onDelete}>
          <Trash2 data-icon="inline-start" />
          Excluir
        </Button>
      </div>
    </div>
  </header>
);
