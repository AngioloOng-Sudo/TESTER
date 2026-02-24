"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface Props {
  isOpen: boolean;
  title?: string;
  message?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDialog({ isOpen, title="Confirm Delete", message="Are you sure?", onCancel, onConfirm }: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onCancel}>
      <DialogContent>
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <p className="mt-2 text-gray-600 dark:text-gray-300">{message}</p>
        <DialogFooter className="flex justify-end gap-2">
<Button
  onClick={onCancel}
  className="
    !bg-gray-200 !text-black hover:!bg-gray-300
    dark:!bg-gray-900 dark:!text-white dark:hover:!bg-gray-800
  "
>
  Cancel
</Button>

          <Button variant="destructive" onClick={onConfirm}>Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
