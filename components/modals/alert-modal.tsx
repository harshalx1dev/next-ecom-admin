import { useEffect, useState } from "react";
import { Modal } from "../ui/modal";
import { Button } from "../ui/button";
import { Loader2, Trash2 } from "lucide-react";

interface AlertModalProps {
  open: boolean;
  loading: boolean;
  onConfirm: () => void;
  onClose: () => void;
  title?: string;
  confirmLabel?: string;
}

export const AlertModal = ({
  loading,
  onClose,
  onConfirm,
  open,
  title = "Are you sure?",
  confirmLabel = "Delete",
}: AlertModalProps) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <Modal title={title} description="This action cannot be reversed" onClose={onClose} isOpen={open}>
      <div className="flex flex-col gap-6">
        <div className="bg-destructive/10 text-destructive flex items-start gap-3 rounded-2xl p-4 text-sm">
          <Trash2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>Deleting is permanent. You cannot undo it.</p>
        </div>
        <div className="flex w-full flex-col-reverse items-stretch justify-end gap-2 sm:flex-row sm:items-center">
          <Button disabled={loading} variant={'outline'} onClick={onClose}>Cancel</Button>
          <Button disabled={loading} variant={'destructive'} onClick={onConfirm}>
            {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
