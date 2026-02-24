"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EditSystemCancelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function EditSystemCancelModal({
  isOpen,
  onClose,
  onConfirm,
}: EditSystemCancelModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4 sm:p-6">
      {/* Modal Container: Adjusted width and max-height for mobile */}
      <div className="bg-background rounded-xl shadow-xl w-full max-w-md border border-border overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header: Responsive padding and alignment */}
        <div className="flex justify-between items-start p-5 sm:p-6 border-b border-border">
          <div className="pr-4"> {/* Added padding to prevent text hitting the X button */}
            <h2 className="text-lg font-semibold text-foreground leading-none">
              Discard Changes?
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              You have unsaved changes that will be lost.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 -mt-1 -mr-1 hover:bg-muted rounded-lg transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Content: Adjusted for small screens */}
        <div className="p-5 sm:p-6">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Are you sure you want to close this form? Any information you've
            entered will be lost and cannot be recovered.
          </p>
        </div>

        {/* Actions: Stacked on mobile, side-by-side on tablet+ */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 px-5 pb-5 sm:px-6 sm:pb-6">
          <Button 
            type="button" 
            variant="cancel" 
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Keep Editing
          </Button>
          <Button 
            type="button" 
            variant="confirm" 
            onClick={onConfirm}
            className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white dark:bg-red-600 dark:hover:bg-red-700"
          >
            Discard Changes
          </Button>
        </div>
      </div>
    </div>
  );
}