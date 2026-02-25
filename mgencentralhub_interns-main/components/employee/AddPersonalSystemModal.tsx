"use client";

import { useState, useEffect } from "react";
import { Plus, X, Upload, Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sendNotification } from "@/src/lib/notifications";
import api from "@/src/lib/api";
import SystemModalFrame from "@/components/system-access/SystemModalFrame";

// ✅ Step 1: Create a dedicated employee payload type
export type PersonalSystemSubmitData = {
  title: string;
  url: string;
  description?: string;
  icon_name: string;
  color: string;
  system_icon_url?: string;
  system_icon_path?: string | null;
};

interface AddPersonalSystemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: PersonalSystemSubmitData) => Promise<void>; // Returns void, not categoryId
}

interface FormData {
  title: string;
  url: string;
  description: string;
  icon_name: string;
  color: string;
  iconUrl: string;
  systemIconUrl: string;
  systemIconPath: string | null;
}

interface FormErrors {
  title: string;
  url: string;
  icon: string;
}

export default function AddPersonalSystemModal({
  isOpen,
  onClose,
  onSubmit,
}: AddPersonalSystemModalProps) {
  const [formData, setFormData] = useState<FormData>({
    title: "",
    url: "",
    description: "",
    icon_name: "Headphones",
    color: "bg-purple-500",
    iconUrl: "",
    systemIconUrl: "",
    systemIconPath: null,
  });

  const [errors, setErrors] = useState<FormErrors>({
    title: "",
    url: "",
    icon: "",
  });

  // Icon upload state
  const [iconMode, setIconMode] = useState<"upload" | "url">("upload");
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  // URL validation function
  const handleChange = (field: keyof FormData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (field === "url") {
      const val = value.trim();
      if (!val) {
        setErrors((prev) => ({ ...prev, url: "System URL is required." }));
      } else {
        const strictUrlPattern = /^https?:\/\/[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}(\/.*)?$/;
        if (!strictUrlPattern.test(val)) {
          setErrors((prev) => ({ ...prev, url: "Valid URL (e.g. https://example.com)." }));
        } else {
          try {
            const parsed = new URL(val);
            const hostParts = parsed.hostname.split(".");
            const tld = hostParts[hostParts.length - 1];
            if (!["http:", "https:"].includes(parsed.protocol)) {
              setErrors((prev) => ({ ...prev, url: "URL must start with https:// or http://" }));
            } else if (!parsed.hostname || !parsed.hostname.includes(".") || parsed.hostname.endsWith(".")) {
              setErrors((prev) => ({ ...prev, url: "Valid URL (e.g. https://example.com)." }));
            } else if (tld.length < 2) {
              setErrors((prev) => ({ ...prev, url: "URL has an invalid domain extension (e.g. use .com, .org)." }));
            } else {
              setErrors((prev) => ({ ...prev, url: "" }));
            }
          } catch {
            setErrors((prev) => ({ ...prev, url: "Valid URL (e.g. https://example.com)." }));
          }
        }
      }
      return;
    }

    if (field === "iconUrl" && iconMode === "url") {
      const val = value.trim();
      if (!val) {
        setErrors((prev) => ({ ...prev, icon: "" }));
      } else {
        try {
          const parsedUrl = new URL(val);
          const pathname = parsedUrl.pathname.toLowerCase();
          const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
          const hasValidExtension = allowedExtensions.some((ext) =>
            pathname.endsWith(ext)
          );
          if (!hasValidExtension) {
            setErrors((prev) => ({ ...prev, icon: "Only .jpg, .png, or .webp URLs are allowed." }));
          } else {
            setErrors((prev) => ({ ...prev, icon: "" }));
          }
        } catch {
          setErrors((prev) => ({ ...prev, icon: "Please enter a valid image/icon URL." }));
        }
      }
      return;
    }

    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const MAX_FILE_SIZE_MB = 2;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
  const MIN_DIM = 64;
  const MAX_DIM = 256;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;

    if (!file) {
      setIconFile(null);
      setIconPreview("");
      return;
    }

    // ✅ Type validation
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setErrors(prev => ({
        ...prev,
        icon: "Only JPG, PNG, or WEBP files are allowed.",
      }));
      e.target.value = "";
      return;
    }

    // ✅ Size validation
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrors(prev => ({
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
        setErrors(prev => ({
          ...prev,
          icon: `Image dimensions must be between ${MIN_DIM}×${MIN_DIM} and ${MAX_DIM}×${MAX_DIM}px.`,
        }));
        URL.revokeObjectURL(objectUrl);
        e.target.value = "";
        return;
      }

      // ✅ Valid file
      setErrors(prev => ({ ...prev, icon: "" }));
      setIconFile(file);
      setIconPreview(objectUrl);
    };

    img.onerror = () => {
      setErrors(prev => ({
        ...prev,
        icon: "Invalid image file.",
      }));
      URL.revokeObjectURL(objectUrl);
      e.target.value = "";
    };

    img.src = objectUrl;
  };

  const handleClose = () => {
    setFormData({
      title: "",
      url: "",
      description: "",
      icon_name: "Headphones",
      color: "bg-purple-500",
      iconUrl: "",
      systemIconUrl: "",
      systemIconPath: null,
    });
    setErrors({ title: "", url: "", icon: "" });
    setIconMode("upload");
    setIconFile(null);
    setIconPreview("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate URLs before submission
    const newErrors: FormErrors = { title: "", url: "", icon: "" };

    if (!formData.title.trim()) {
      newErrors.title = "System name is required.";
    } else {
      const strictUrlPattern = /^https?:\/\/[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}(\/.*)?$/;
      if (!strictUrlPattern.test(formData.url.trim())) {
        newErrors.url = "Please enter a valid URL (e.g. https://example.com).";
      } else {
        try {
          const parsed = new URL(formData.url);
          const hostParts = parsed.hostname.split(".");
          const tld = hostParts[hostParts.length - 1];
          if (!["http:", "https:"].includes(parsed.protocol)) {
            newErrors.url = "URL must start with https:// or http://";
          } else if (!parsed.hostname || !parsed.hostname.includes(".") || parsed.hostname.endsWith(".")) {
            newErrors.url = "Please enter a valid URL (e.g. https://example.com).";
          } else if (tld.length < 2) {
            newErrors.url = "URL has an invalid domain extension (e.g. use .com, .org).";
          }
        } catch {
          newErrors.url = "Please enter a valid URL (e.g. https://example.com).";
        }
      }
    }

    if (iconMode === "upload" && !iconFile) {
      newErrors.icon = "System icon is required.";
    }

    if (iconMode === "url") {
      if (!formData.iconUrl.trim()) {
        newErrors.icon = "System icon is required.";
      } else {
        try {
          const parsedUrl = new URL(formData.iconUrl);
          const pathname = parsedUrl.pathname.toLowerCase();
          const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
          const hasValidExtension = allowedExtensions.some((ext) =>
            pathname.endsWith(ext)
          );
          if (!hasValidExtension) {
            newErrors.icon = "Only .jpg, .png, or .webp URLs are allowed.";
          }
        } catch {
          newErrors.icon = "Please enter a valid image/icon URL.";
        }
      }
    }

    if (Object.values(newErrors).some((err) => err !== "")) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);

    try {
      let finalIconUrl = formData.systemIconUrl;
      let finalIconPath = formData.systemIconPath;

      // Upload icon if in upload mode
      if (iconMode === "upload" && iconFile) {
        const token = localStorage.getItem("accessToken");
        if (!token) throw new Error("No authentication token found");

        const fd = new FormData();
        fd.append("icon", iconFile);

        const { data } = await api.post("/inventory/upload-system-icon/", fd);
        finalIconUrl = data.iconUrl;
        finalIconPath = data.iconPath;
      } else if (iconMode === "url") {
        // Use the URL directly.
        finalIconUrl = formData.iconUrl;
        finalIconPath = null;
      }

      // ✅ Step 2: Employee-only payload (already correct)
      const submitData: PersonalSystemSubmitData = {
        title: formData.title,
        url: formData.url,
        description: formData.description,
        icon_name: formData.icon_name,
        color: formData.color,
        ...(finalIconUrl && { system_icon_url: finalIconUrl }),
        ...(finalIconPath && { system_icon_path: finalIconPath }),
      };

      await onSubmit(submitData);

      // Send notification
      const token = localStorage.getItem("accessToken");
      if (token) {
        await sendNotification(token, {
          message: `Added personal system: ${formData.title}`,
          type: "info",
        });
      }

      handleClose();
    } catch (err) {
      console.error("Failed to create personal system", err);
      alert(
        err instanceof Error ? err.message : "Failed to create personal system",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Clean up preview URL on unmount
  useEffect(() => {
    return () => {
      if (iconPreview) {
        URL.revokeObjectURL(iconPreview);
      }
    };
  }, [iconPreview]);

  const isCreatePersonalSystemDisabled =
    isLoading ||
    !formData.title.trim() ||
    !formData.url.trim() ||
    (iconMode === "upload" && !iconFile) ||
    (iconMode === "url" && !formData.iconUrl.trim()) ||
    !!errors.url ||
    !!errors.icon ||
    !!errors.title;

  if (!isOpen) return null;

  return (
    <SystemModalFrame
      title="Add New Personal System"
      subtitle="Add a new personal system to your workspace."
      badge={(
        <div className="flex justify-center md:justify-start">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[7px] md:text-xs font-medium bg-blue-600 text-white shadow-sm whitespace-nowrap">
            Personal system • Only you can access
          </span>
        </div>
      )}
      onClose={handleClose}
      containerClassName="bg-background rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar border border-border"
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
              <div className="space-y-2">
                <Label htmlFor="title" className="font-semibold">
                  System Name <span className="text-red-500 font-bold">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="e.g., My Dashboard"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  onBlur={(e) => {
                    if (!e.target.value.trim()) {
                      setErrors((prev) => ({ ...prev, title: "System name is required." }));
                    }
                  }}
                  className={errors.title ? "border-red-500 border-2" : ""}
                  maxLength={20}
                />
                <div className="flex justify-between items-center">
                  {errors.title ? (
                    <p className="text-red-500 text-xs font-semibold mt-0.5">{errors.title}</p>
                  ) : (
                    <span />
                  )}
                  <p className="text-xs text-muted-foreground ml-auto">
                    {formData.title.length}/20
                  </p>
                </div>
              </div>
              <div className="space-y-2">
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
                  className={errors.url ? "border-red-500 border-2" : ""}
                />
                {errors.url && (
                  <p className="text-red-500 text-xs font-semibold mt-0.5">{errors.url}</p>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                placeholder="Describe your personal system..."
                className="w-full border border-input rounded-md p-2 bg-background text-foreground text-sm resize-none h-20"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
              />
            </div>

            {/* System Icon Selection */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-semibold text-foreground">
                System Icon
              </h3>
              <div className="space-y-3">
                <Label>Icon Source</Label>

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="iconMode"
                      checked={iconMode === "upload"}
                      onChange={() => {
                        setIconMode("upload");
                        handleChange("iconUrl", "");
                        setErrors((prev) => ({ ...prev, icon: "" }));
                      }}
                      className="accent-blue-600"
                    />
                    <span className="flex items-center gap-1">
                      <Upload size={14} /> Upload image
                    </span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="iconMode"
                      checked={iconMode === "url"}
                      onChange={() => {
                        setIconMode("url");
                        setIconFile(null);
                        setIconPreview("");
                      }}
                      className="accent-blue-600"
                    />
                    <span className="flex items-center gap-1">
                      <LinkIcon size={14} /> Use image URL
                    </span>
                  </label>
                </div>

                {/* Upload Image UI */}
                {iconMode === "upload" && (
                  <div className="space-y-3">
                    <Label>Upload Icon</Label>
                    <div className={`rounded-md ${errors.icon ? "border-2 border-red-500 p-0.5" : ""}`}>
                      <Input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                      />
                    </div>
                    {errors.icon && (
                      <p className="text-red-500 text-xs font-semibold mt-0.5">{errors.icon}</p>
                    )}

                    {/* Preview */}
                    {(iconPreview || formData.systemIconUrl) && (
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 border rounded-md overflow-hidden bg-muted flex-shrink-0">
                          <img
                            src={iconPreview || formData.systemIconUrl}
                            alt="Icon preview"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <span className="text-xs text-muted-foreground break-all">
                          {iconFile?.name || "Current icon"}
                        </span>
                      </div>
                    )}

                    <p className="text-xs text-muted-foreground">
                      Recommended: 64×64 to 256×256 pixels. Max 2MB.
                    </p>
                  </div>
                )}

                {/* Image URL UI */}
                {iconMode === "url" && (
                  <div className="space-y-2">
                    <Label>Icon Image URL</Label>
                    <Input
                      type="text"
                      placeholder="https://example.com/icon.png"
                      value={formData.iconUrl}
                      onChange={(e) => handleChange("iconUrl", e.target.value)}
                      onBlur={(e) => handleChange("iconUrl", e.target.value)}
                      className={errors.icon ? "border-red-500 border-2" : ""}
                    />
                    {errors.icon && (
                      <p className="text-red-500 text-xs font-semibold mt-0.5">
                        {errors.icon}
                      </p>
                    )}

                    {/* Preview for URL */}
                    {formData.iconUrl && !errors.icon && (
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 border rounded-md overflow-hidden bg-muted flex-shrink-0">
                          <img
                            src={formData.iconUrl}
                            alt="Icon preview"
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display =
                                "none";
                            }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground break-all">
                          External URL
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Personal System Notice */}
            <div className="p-3 sm:p-4 border border-blue-200 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <h4 className="text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-300 mb-1">
                Personal System Information
              </h4>
              <ul className="text-xs text-blue-600 dark:text-blue-400 space-y-1">
                <li>• This system will be visible only to you</li>
                <li>• Category will be automatically set to "Personal"</li>
                <li>• You can edit or delete this system anytime</li>
                <li>• Admins can see all personal systems for auditing</li>
              </ul>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border sticky bottom-0 bg-background py-4 sm:py-6 px-4 sm:px-6">
            <Button
              type="button"
              variant="cancel"
              onClick={handleClose}
              disabled={isLoading}
              className="sm:px-4"
            >
              <X className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">Cancel</span>
            </Button>
            <Button
              type="submit"
              disabled={isCreatePersonalSystemDisabled}
              className="bg-blue-600 hover:bg-blue-700 text-white sm:px-4"
            >
              <Plus className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">
                {isLoading ? "Creating..." : "Create Personal System"}
              </span>
            </Button>
          </div>
        </form>
    </SystemModalFrame>
  );
}