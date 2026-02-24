"use client";

import { toast as sonnerToast } from "sonner";

export interface ToastProps {
  title?: string;
  description?: string;
  variant?: "default" | "destructive" | "info" | "success" | "warning" | "loading";
  // Allow optional className for backward compatibility with custom toast callers
  className?: string;
}

export function useToast() {
  const toast = (props: ToastProps) => {
    const { title, description, variant = "default" } = props;
    
    if (variant === "destructive") {
      sonnerToast.error(title, {
        description: description,
      });
    } else if (variant === "info") {
      sonnerToast.info(title, {
        description: description,
      });
    } else if (variant === "warning") {
      sonnerToast.warning(title, {
        description: description,
      });
    } else if (variant === "loading") {
      sonnerToast.loading(title, {
        description: description,
      });
    } else {
      sonnerToast.success(title, {
        description: description,
      });
    }
  };

  return { toast };
}
