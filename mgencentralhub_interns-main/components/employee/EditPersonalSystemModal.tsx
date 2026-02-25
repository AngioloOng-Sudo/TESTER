"use client";

import { useRef, useState, useEffect } from "react";
import { X, Trash2, Check, Upload, Link, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { System } from "@/src/types/system";
import { sendNotification } from "@/src/lib/notifications";
import DeletePersonalSystemConfirmModal from "@/components/employee/DeletePersonalSystemConfirmModal";
import api from "@/src/lib/api";
import SystemModalFrame from "@/components/system-access/SystemModalFrame";

// Clean payload type - exactly what backend accepts for personal systems
export type PersonalSystemUpdateData = {
  title: string;
  url: string;
  description: string;
  icon_name: string;
  color: string;
  system_icon_url?: string;
  system_icon_path?: string | null;
  isActive: boolean;
  isUnderMaintenance: boolean;
};

interface PersonalSystemFormData {
  title: string;
  url: string;
  description: string;
  icon_name: string;
  color: string;
  iconUrl: string;
  systemIconUrl: string;
  systemIconPath: string | null;
  isActive: boolean;
  isUnderMaintenance: boolean;

  iconSource: "upload" | "url";
}

interface EditPersonalSystemModalProps {
  isOpen: boolean;
  system: System | null;
  onClose: () => void;
  onSubmit: (id: string, data: PersonalSystemUpdateData) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function EditPersonalSystemModal({
  isOpen,
  system,
  onClose,
  onSubmit,
  onDelete,
}: EditPersonalSystemModalProps) {
  const [formData, setFormData] = useState<PersonalSystemFormData>({
    title: "",
    url: "",
    description: "",
    icon_name: "Headphones",
    color: "bg-blue-500",
    iconUrl: "",
    systemIconUrl: "",
    systemIconPath: null,
    isActive: true,
    isUnderMaintenance: false,
    iconSource: "upload",
  });

  // Icon upload state
  const [iconMode, setIconMode] = useState<"upload" | "url">("upload");
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string>("");

  const [originalData, setOriginalData] =
    useState<PersonalSystemFormData | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [changedFields, setChangedFields] = useState<Set<string>>(new Set());

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({
    title: "",
    url: "",
    description: "",
    icon: "",
  });

  // Delete confirmation modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Refs for scrolling to errors
  const titleRef = useRef<HTMLDivElement>(null);
  const urlRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLDivElement>(null);

  // Initialize form from system data
  useEffect(() => {
    if (!system) return;

    const baseData: PersonalSystemFormData = {
      title: system.title,
      url: system.url || "",
      description: system.description,
      icon_name: system.icon_name || "Headphones",
      color: system.color || "bg-blue-500",
      iconUrl: system.iconUrl || "",
      systemIconUrl: system.system_icon_url || "",
      systemIconPath: system.system_icon_path || null,
      isActive: system.isActive,
      isUnderMaintenance: system.isUnderMaintenance || false,
      iconSource: system.system_icon_url || system.iconUrl ? "url" : "upload",
    };

    setFormData(baseData);
    setOriginalData(baseData);
    setIsDirty(false);
    setChangedFields(new Set());

    if (system.system_icon_url) {
      setIconPreview(system.system_icon_url);
      setIconMode("url");
    } else if (system.iconUrl) {
      setIconPreview(system.iconUrl);
      setIconMode("url");
    }
  }, [system?.id, system?.title, system?.url, system?.description, system?.system_icon_url, isOpen]);

  // Detect changes automatically
  useEffect(() => {
    if (!originalData) return;

    const current = { ...formData };
    const original = { ...originalData };

    const changed = new Set<string>();

    (Object.keys(current) as (keyof PersonalSystemFormData)[]).forEach(
      (key) => {
        if (JSON.stringify(current[key]) !== JSON.stringify(original[key])) {
          changed.add(key);
        }
      },
    );

    setChangedFields(changed);
    setIsDirty(changed.size > 0);
  }, [formData, originalData]);

  const handleChange = (
    field: keyof PersonalSystemFormData,
    value: string | boolean | null,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError("");

    if (field === "url" && typeof value === "string") {
      const val = value.trim();
      if (!val) {
        setFieldErrors((prev) => ({ ...prev, url: "System URL is required." }));
      } else {
        const strictUrlPattern = /^https?:\/\/[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}(\/.*)?$/;
        if (!strictUrlPattern.test(val)) {
          setFieldErrors((prev) => ({ ...prev, url: "Valid URL (e.g. https://example.com)." }));
        } else {
          try {
            const parsed = new URL(val);
            const hostParts = parsed.hostname.split(".");
            const tld = hostParts[hostParts.length - 1];
            if (!["http:", "https:"].includes(parsed.protocol)) {
              setFieldErrors((prev) => ({ ...prev, url: "URL must start with https:// or http://" }));
            } else if (!parsed.hostname || !parsed.hostname.includes(".") || parsed.hostname.endsWith(".")) {
              setFieldErrors((prev) => ({ ...prev, url: "Valid URL (e.g. https://example.com)." }));
            } else if (tld.length < 2) {
              setFieldErrors((prev) => ({ ...prev, url: "URL has an invalid domain extension (e.g. use .com, .org)." }));
            } else {
              setFieldErrors((prev) => ({ ...prev, url: "" }));
            }
          } catch {
            setFieldErrors((prev) => ({ ...prev, url: "Valid URL (e.g. https://example.com)." }));
          }
        }
      }
      return;
    }

    if (field === "iconUrl" && typeof value === "string" && iconMode === "url") {
      const val = value.trim();
      if (!val) {
        setFieldErrors((prev) => ({ ...prev, icon: "" }));
      } else {
        try {
          const parsedUrl = new URL(val);
          const pathname = parsedUrl.pathname.toLowerCase();
          const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
          const hasValidExtension = allowedExtensions.some((ext) =>
            pathname.endsWith(ext)
          );
          if (!hasValidExtension) {
            setFieldErrors((prev) => ({ ...prev, icon: "Only .jpg, .png, or .webp URLs are allowed." }));
          } else {
            setFieldErrors((prev) => ({ ...prev, icon: "" }));
          }
        } catch {
          setFieldErrors((prev) => ({ ...prev, icon: "Please enter a valid image/icon URL." }));
        }
      }
      return;
    }

    setFieldErrors((prev) => ({ ...prev, [field]: "" }));
  };

  // Handle file input change
  const MAX_FILE_SIZE_MB = 2;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
  const MIN_DIM = 64;
  const MAX_DIM = 256;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;

    if (!file) {
      setIconFile(null);
      setIconPreview("");
      setFieldErrors(prev => ({ ...prev, icon: "" }));
      return;
    }

    // ✅ Type validation
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setFieldErrors(prev => ({
        ...prev,
        icon: "Only JPG, PNG, or WEBP files are allowed.",
      }));
      e.target.value = "";
      return;
    }

    // ✅ Size validation
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFieldErrors(prev => ({
        ...prev,
        icon: `Image exceeds ${MAX_FILE_SIZE_MB}MB limit.`,
      }));
      e.target.value = "";
      return;
    }

    // ✅ Dimension validation
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      const { width, height } = img;

      if (
        width < MIN_DIM ||
        height < MIN_DIM ||
        width > MAX_DIM ||
        height > MAX_DIM
      ) {
        setFieldErrors(prev => ({
          ...prev,
          icon: `Image dimensions must be between ${MIN_DIM}×${MIN_DIM} and ${MAX_DIM}×${MAX_DIM}px.`,
        }));
        URL.revokeObjectURL(objectUrl);
        e.target.value = "";
        return;
      }

      // ✅ Valid file
      setFieldErrors(prev => ({ ...prev, icon: "" }));
      setIconFile(file);
      setIconPreview(objectUrl);

      // update form (force dirty + upload source)
      setFormData(prev => ({
        ...prev,
        iconSource: "upload",
        iconUrl: "",
        systemIconUrl: "",
        systemIconPath: "__NEW_UPLOAD__",
      }));

      handleChange("iconUrl", "");
      handleChange("systemIconUrl", "");
    };

    img.onerror = () => {
      setFieldErrors(prev => ({
        ...prev,
        icon: "Invalid image file.",
      }));
      URL.revokeObjectURL(objectUrl);
      e.target.value = "";
    };

    img.src = objectUrl;
  };

  const handleClose = () => {
    // Reset form state
    if (iconPreview && iconPreview.startsWith("blob:")) {
      URL.revokeObjectURL(iconPreview);
    }
    setIconMode("upload");
    setIconFile(null);
    setIconPreview("");
    setIsDeleteModalOpen(false);
    setIsDirty(false);
    setChangedFields(new Set());
    setOriginalData(null);
    setFormData({
      title: "",
      url: "",
      description: "",
      icon_name: "Headphones",
      color: "bg-blue-500",
      iconUrl: "",
      systemIconUrl: "",
      systemIconPath: null,
      isActive: true,
      isUnderMaintenance: false,
      iconSource: "upload",
    });
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const newFieldErrors = {
      title: "",
      url: "",
      description: "",
      icon: "",
    };

    // Validate fields
    if (!formData.url.trim()) {
      newFieldErrors.url = "System URL is required.";
    } else {
      const strictUrlPattern = /^https?:\/\/[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}(\/.*)?$/;
      if (!strictUrlPattern.test(formData.url.trim())) {
        newFieldErrors.url = "Valid URL (e.g. https://example.com).";
      } else {
        try {
          const parsed = new URL(formData.url);
          const hostParts = parsed.hostname.split(".");
          const tld = hostParts[hostParts.length - 1];
          if (!["http:", "https:"].includes(parsed.protocol)) {
            newFieldErrors.url = "URL must start with https:// or http://";
          } else if (!parsed.hostname || !parsed.hostname.includes(".") || parsed.hostname.endsWith(".")) {
            newFieldErrors.url = "Valid URL (e.g. https://example.com).";
          } else if (tld.length < 2) {
            newFieldErrors.url = "URL has an invalid domain extension (e.g. use .com, .org).";
          }
        } catch {
          newFieldErrors.url = "Valid URL (e.g. https://example.com).";
        }
      }
    }

    const hasExistingIcon = !!(system?.system_icon_url || system?.iconUrl);

    if (iconMode === "upload" && !iconFile && !hasExistingIcon) {
      newFieldErrors.icon = "System icon is required.";
    }

    if (iconMode === "url") {
      const iconVal = (formData.iconUrl || formData.systemIconUrl || "").trim();
      if (!iconVal && !hasExistingIcon) {
        newFieldErrors.icon = "Image/Icon URL is required.";
      } else if (iconVal) {
        try {
          const parsedUrl = new URL(iconVal);
          const pathname = parsedUrl.pathname.toLowerCase();
          const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
          const hasValidExtension = allowedExtensions.some((ext) =>
            pathname.endsWith(ext)
          );
          if (!hasValidExtension) {
            newFieldErrors.icon = "Only .jpg, .png, or .webp URLs are allowed.";
          }
        } catch {
          newFieldErrors.icon = "Please enter a valid image/icon URL.";
        }
      }
    }

    const hasErrors = Object.values(newFieldErrors).some((err) => err !== "");
    if (hasErrors) {
      setFieldErrors(newFieldErrors);

      // Scroll to first field with error
      if (newFieldErrors.title)
        titleRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      else if (newFieldErrors.description)
        descriptionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

      return;
    }

    setIsLoading(true);

    try {
      let finalIconUrl = formData.systemIconUrl;
      let finalIconPath = formData.systemIconPath;

      // Upload icon if in upload mode and a new file is selected
      if (iconMode === "upload" && iconFile) {
        const token = localStorage.getItem("accessToken");
        if (!token) throw new Error("No authentication token found");

        const fd = new FormData();
        fd.append("icon", iconFile);

        const { data } = await api.post("/inventory/upload-system-icon/", fd);
        finalIconUrl = data.iconUrl;
        finalIconPath = data.iconPath;
      } else if (iconMode === "url") {
        // Use the URL directly
        finalIconUrl = formData.iconUrl || formData.systemIconUrl;
        finalIconPath = null; // No path for external URLs
      } else {
        // Keep existing icon if no changes
        finalIconUrl = system?.system_icon_url || "";
        finalIconPath = system?.system_icon_path || null;
      }

      // Prepare clean payload
      const submitData: PersonalSystemUpdateData = {
        title: formData.title,
        url: formData.url,
        description: formData.description,
        icon_name: formData.icon_name,
        color: formData.color,
        system_icon_url: finalIconUrl,
        system_icon_path: finalIconPath,
        isActive: formData.isActive,
        isUnderMaintenance: formData.isUnderMaintenance,
      };

      // Submit to parent component
      await onSubmit(system!.id, submitData);

      setFormData((prev) => ({
        ...prev,
        systemIconUrl: finalIconUrl || prev.systemIconUrl,
        iconUrl: iconMode === "url" ? (formData.iconUrl || formData.systemIconUrl) : prev.iconUrl,
        systemIconPath: finalIconPath,
      }));

      if (finalIconUrl && iconMode === "upload") {
        setIconPreview(finalIconUrl);
      }

      setOriginalData((prev) => prev ? ({
        ...prev,
        systemIconUrl: finalIconUrl || prev.systemIconUrl,
        systemIconPath: finalIconPath,
      }) : null);
      setIsDirty(false);
      setChangedFields(new Set());

      // Wait for submission to complete before showing notification
      await new Promise((res) => setTimeout(res, 100));

      // 🔔 Notification
      try {
        const token = localStorage.getItem("accessToken");
        if (token) {
          await sendNotification(token, {
            message: `Personal system "${formData.title}" has been updated.`,
            type: "info",
          });
        }
      } catch (err) {
        console.error("Failed to send notification:", err);
      }

      handleClose();
    } catch (err) {
      console.error(err);
      setError("Failed to update system.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = () => {
    // Open the delete confirmation modal
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async (id: string) => {
    // This will be called by the DeletePersonalSystemConfirmModal
    await onDelete(id);
    // Close both modals after successful deletion
    setIsDeleteModalOpen(false);
    handleClose();
  };

  // Clean up preview URL on unmount
  useEffect(() => {
    return () => {
      if (iconPreview && iconPreview.startsWith("blob:")) {
        URL.revokeObjectURL(iconPreview);
      }
    };
  }, [iconPreview]);

  const hasExistingIconForUpdate = !!(
    formData.systemIconUrl ||
    formData.iconUrl ||
    system?.system_icon_url ||
    system?.iconUrl
  );

  const isUpdatePersonalSystemDisabled =
    isLoading ||
    !isDirty ||
    !formData.title.trim() ||
    !formData.url.trim() ||
    (iconMode === "upload" && !iconFile && !hasExistingIconForUpdate) ||
    (iconMode === "url" && !formData.iconUrl.trim() && !hasExistingIconForUpdate);

  if (!isOpen) return null;

  return (
    <SystemModalFrame
      title="Edit Personal System"
      subtitle="Update your personal system details."
      badge={(
        <div className="flex justify-center md:justify-start">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[7px] md:text-xs font-medium bg-blue-600 text-white shadow-sm whitespace-nowrap">
            Personal system • Only you can access
          </span>
        </div>
      )}
      onClose={handleClose}
      headerClassName="flex justify-between items-start p-4 sm:p-6 border-b border-border sticky top-0 bg-background z-50"
      titleClassName="text-base sm:text-lg font-semibold text-foreground"
      subtitleClassName="text-xs sm:text-sm text-muted-foreground mt-1"
      closeButtonClassName="p-1 hover:bg-muted rounded-lg transition-colors flex-shrink-0 ml-2"
    >
      {/* Form */}
      <form onSubmit={handleSubmit}>
          <div className="p-6 sm:p-8 space-y-4 sm:space-y-6">
            {/* System Name & URL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div ref={titleRef} className="space-y-2">
                <Label htmlFor="title" className="font-semibold">
                  System Name <span className="text-red-500 font-bold">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="e.g., Personal Dashboard"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  onBlur={(e) => {
                    if (!e.target.value.trim()) {
                      setFieldErrors((prev) => ({ ...prev, title: "System name is required." }));
                    }
                  }}
                  className={fieldErrors.title ? "border-red-500 border-2" : ""}
                  maxLength={20}
                />
                <div className="flex justify-between items-center">
                  {fieldErrors.title ? (
                    <p className="text-red-500 text-xs font-semibold mt-0.5">{fieldErrors.title}</p>
                  ) : (
                    <span />
                  )}
                  <p className="text-xs text-muted-foreground ml-auto">
                    {formData.title.length}/20
                  </p>
                </div>
              </div>
              <div ref={urlRef} className="space-y-2">
                <Label htmlFor="url" className="font-semibold">
                  System URL / Link <span className="text-red-500 font-bold">*</span>
                </Label>
                <Input
                  id="url"
                  type="text"
                  placeholder="https://example.com"
                  value={formData.url || ""}
                  onChange={(e) => handleChange("url", e.target.value)}
                  onBlur={(e) => handleChange("url", e.target.value)}
                  className={fieldErrors.url ? "border-red-500 border-2" : ""}
                />
                {fieldErrors.url && (
                  <p className="text-red-500 text-xs font-semibold mt-0.5">{fieldErrors.url}</p>
                )}
              </div>
            </div>

            {/* Description */}
            <div ref={descriptionRef} className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                className={`w-full border border-input rounded-md p-2 bg-background text-foreground text-sm resize-none h-20`}
                placeholder="Describe your personal system..."
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
              />
              {fieldErrors.description && (
                <p className="text-red-500 text-sm pt-1">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            {/* -------------------------------------------------- */}
            {/* SYSTEM ICON SELECTION */}
            {/* -------------------------------------------------- */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold flex items-center gap-2">
                System Icon
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-muted/30 border border-border">
                {/* Source selector */}
                <div className="space-y-3">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                    Source <span className="text-destructive">*</span>
                  </Label>

                  <div className="flex flex-col gap-3">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="radio"
                        name="iconMode"
                        checked={iconMode === "upload"}
                        onChange={() => {
                          setIconMode("upload");
                          if (iconPreview && iconPreview.startsWith("blob:")) {
                            URL.revokeObjectURL(iconPreview);
                          }
                          setIconFile(null);
                          setIconPreview("");


                          setFormData(prev => ({
                            ...prev,
                            iconSource: "upload",
                            iconUrl: "",
                            systemIconUrl: "",
                            systemIconPath: null
                          }));
                          setFieldErrors((prev) => ({ ...prev, icon: "" }));
                        }}
                        className="w-4 h-4 accent-blue-600"
                      />
                      <Upload className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                      <span className="text-sm group-hover:text-primary transition-colors">
                        Upload Image
                      </span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="radio"
                        name="iconMode"
                        checked={iconMode === "url"}
                        onChange={() => {
                          setIconMode("url");
                          setIconFile(null);

                          if (iconPreview && iconPreview.startsWith("blob:")) {
                            URL.revokeObjectURL(iconPreview);
                            setIconPreview("");
                          }


                          setFormData(prev => ({
                            ...prev,
                            iconUrl: prev.systemIconUrl || prev.iconUrl || "",
                          }));
                          setFieldErrors((prev) => ({ ...prev, icon: "" }));

                        }}
                        className="w-4 h-4 accent-blue-600"
                      />
                      <Link className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                      <span className="text-sm group-hover:text-primary transition-colors">
                        Image URL
                      </span>
                    </label>
                  </div>
                </div>

                {/* Preview panel */}
                <div className="flex flex-col items-center justify-center p-2 border-l border-border/50">
                  {iconPreview || formData.systemIconUrl || formData.iconUrl ? (
                    <div className="relative group">
                      <img
                        src={iconPreview || formData.systemIconUrl || formData.iconUrl}
                        alt="Preview"
                        className="w-16 h-16 rounded-lg object-contain bg-background border shadow-sm"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                      <div className="absolute -bottom-2 -right-2 bg-primary text-white p-1 rounded-full shadow-lg">
                        <Check className="w-3 h-3" />
                      </div>
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center border border-dashed">
                      <Loader2 className="w-5 h-5 text-muted-foreground/50" />
                    </div>
                  )}
                </div>
              </div>

              {/* Upload UI */}
              {iconMode === "upload" ? (
                <div className="space-y-2">
                  <div className={`rounded-md ${fieldErrors.icon ? "border-2 border-red-500 p-0.5" : ""}`}>
                    <Input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="cursor-pointer text-xs"
                    />
                  </div>
                  {fieldErrors.icon && (
                    <p className="text-red-500 text-xs font-semibold mt-0.5">
                      {fieldErrors.icon}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Accepted formats: JPG, PNG, WEBP only. Recommended: 64×64–256×256px. Max 2MB.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Input
                    type="url"
                    placeholder="https://example.com/icon.png"
                    value={formData.iconUrl || formData.systemIconUrl || ""}
                    onChange={(e) => handleChange("iconUrl", e.target.value)}
                    onBlur={(e) => handleChange("iconUrl", e.target.value)}
                    className={fieldErrors.icon ? "border-red-500 border-2" : ""}
                  />
                  {fieldErrors.icon && (
                    <p className="text-red-500 text-xs font-semibold mt-0.5">
                      {fieldErrors.icon}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            {/* ⚠️ REMOVED: Under Maintenance Switch - Personal systems don't need this */}
            {/* ⚠️ REMOVED: Status Switch (Active/Inactive) - Personal systems don't need this */}
          </div>

          {/* Actions - Footer */}
          <div className="flex justify-between items-center gap-3 p-4 sm:p-6 border-t border-border sticky bottom-0 bg-background z-50">
            {/* Delete Button - Opens confirmation modal */}
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteClick}
              disabled={isLoading}
              className="sm:gap-2"
            >
              <Trash2 className="w-4 h-4 sm:hidden" />
              <span className="hidden sm:flex sm:items-center sm:gap-2">
                <Trash2 className="w-4 h-4 sm:hidden" />
                Delete
              </span>
            </Button>

            <div className="flex gap-3">
              {/* Cancel Button */}
              <Button
                type="button"
                variant="cancel"
                onClick={handleClose}
                disabled={isLoading}
                className="sm:gap-2"
              >
                <X className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:inline">Cancel</span>
              </Button>

              {/* Update Button */}
              <Button
                type="submit"
                disabled={isUpdatePersonalSystemDisabled}
                variant="confirm"
                className={`sm:gap-2 transition ${isUpdatePersonalSystemDisabled ? "opacity-50 cursor-not-allowed" : ""
                  }`}
              >
                <span className="text-lg leading-none sm:hidden">+</span>
                <span className="hidden sm:inline">
                  {isLoading ? "Updating..." : "Update System"}
                </span>
              </Button>
            </div>
          </div>
        </form>

      {/* Delete Confirmation Modal */}
      <DeletePersonalSystemConfirmModal
        isOpen={isDeleteModalOpen}
        system={system}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
    </SystemModalFrame>
  );
}
