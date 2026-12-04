import { Dialog, DialogContent, DialogTitle } from "../dialog";

type PhotoViewProps = {
  url: string;
  open: boolean;
  setOpen: (state: boolean) => void;
};

export const PhotoView = ({ open, setOpen, url }: PhotoViewProps) => {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="p-1" aria-describedby={undefined}>
        <DialogTitle className="sr-only">Foto profil</DialogTitle>
        <img alt="Foto profil" src={url} className="w-full rounded-md" />
      </DialogContent>
    </Dialog>
  );
};
