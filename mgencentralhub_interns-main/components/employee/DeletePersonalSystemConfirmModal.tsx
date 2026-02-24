"use client";

import { useState } from "react";
import { X, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { System } from "@/src/types/system";
import { sendNotification } from "@/src/lib/notifications";

interface DeletePersonalSystemConfirmModalProps {
  isOpen: boolean;
  system: System | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export default function DeletePersonalSystemConfirmModal({
  isOpen,
  system,
  onClose,
  onConfirm,
}: DeletePersonalSystemConfirmModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleConfirm = async () => {
    if (!system) return;

    setIsLoading(true);
    setError("");

    try {
      await onConfirm(system.id);

      // 🔔 Notification
      try {
        const token = localStorage.getItem("accessToken");
        if (token) {
          await sendNotification(token, {
            message: `Personal system "${system.title}" has been deleted.`,
            type: "warning",
          });
        }
      } catch (err) {
        console.error("Failed to send notification:", err);
      }

      onClose();
    } catch (err) {
      console.error(err);
      setError("Failed to delete system. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen || !system) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-xl w-full max-w-md border border-border">
        {/* Header */}
        <div className="flex justify-between items-start p-6 border-b border-border">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-red-50 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Delete Personal System
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                This action cannot be undone.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1 hover:bg-muted rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* System Info */}
          <div className="p-4 bg-muted rounded-lg border border-border">
            <div className="flex items-center gap-3">
              {/* System Icon */}
              {(system.system_icon_url || system.iconUrl) && (
                <div className="w-10 h-10 border rounded-md overflow-hidden bg-background flex-shrink-0">
                  <img
                    src={system.system_icon_url || system.iconUrl}
                    alt={system.title}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
              
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">
                  {system.title}
                </p>
                <p className="text-sm text-muted-foreground truncate">
                  {system.url}
                </p>
              </div>
            </div>
          </div>

          {/* Warning Message */}
          <div className="space-y-2">
            <p className="text-sm text-foreground">
              Are you sure you want to delete{" "}
              <span className="font-semibold">"{system.title}"</span>?
            </p>
            <p className="text-sm text-muted-foreground">
              This will permanently remove this personal system from your inventory.
              This action cannot be undone.
            </p>
          </div>

          {/* Privacy Badge */}
          <div>
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-600 text-white">
              🔒 Personal system • Only you can access
            </span>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Actions - Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-border bg-background">
          <Button
            type="button"
            variant="cancel"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={isLoading}
            className="gap-2"
          >
            <Trash2 className="w-4 h-4" />
            {isLoading ? "Deleting..." : "Delete System"}
          </Button>
        </div>
      </div>
    </div>
  );
}
