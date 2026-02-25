"use client";

import { useState, useEffect } from "react";
import { X, Check, Plus, Upload, Link } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { System } from "@/src/types/system";
import { sendNotification } from "@/src/lib/notifications";
import api from "@/src/lib/api";
import AddSystemCancelModal from "./AddSystemCancelModal";

const STRICT_URL_PATTERN =
  /^https?:\/\/[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}(\/.*)?$/;
const EMOJI_PATTERN =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F000}-\u{1F02F}\u{1F0A0}-\u{1F0FF}\u{1F100}-\u{1F1FF}\u{1F200}-\u{1F2FF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{200D}\u{20E3}]/u;
const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
const CUSTOM_STATUS_LABEL_MAX = 10;
const UPLOAD_SYSTEM_ICON_ENDPOINT = "/inventory/upload-system-icon/";

export type SystemSubmitData = {
  system: Omit<System, "id" | "created_at" | "updated_at" | "availability"> & {
    availability: string;
  };
  newCategoryName?: string;
};

interface AddSystemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: SystemSubmitData) => Promise<void>;
}

interface LookupItem {
  id: number;
  name: string;
  slug: string;
}

interface Category {
  id: number;
  name: string;
}

// ✅ UnavailableReason type
type UnavailableReason = "under_maintenance" | "coming_soon" | "others";

interface FormData {
  title: string;
  url: string;
  description: string;
  icon_name: string;
  color: string;
  availability: string;
  iconUrl: string;
  systemIconUrl: string;
  systemIconPath: string | null;
  isActive: boolean;
  // ✅ Single source of truth — replaces isActive + isUnavailable booleans
  systemStatus: "active" | "inactive" | "unavailable";
  unavailableReason: UnavailableReason | "";
  statusCustomLabel: string;
  statusDescription: string;
  accessRoles: string[];
  accessDepartments: string[];
}

type FieldErrors = {
  title: string;
  url: string;
  icon: string;
  unavailableReason: string;
  statusCustomLabel: string;
  statusDescription: string;
};

const INITIAL_FIELD_ERRORS: FieldErrors = {
  title: "",
  url: "",
  icon: "",
  unavailableReason: "",
  statusCustomLabel: "",
  statusDescription: "",
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error && error.message) return error.message;
  return "Failed to create system";
};

export default function AddSystemModal({
  isOpen,
  onClose,
  onSubmit,
}: AddSystemModalProps) {
  // ------------------------------------------------------------------
  // 1. STATE
  // ------------------------------------------------------------------
  const [formData, setFormData] = useState<FormData>({
    title: "",
    url: "",
    description: "",
    icon_name: "Headphones",
    color: "bg-blue-500",
    availability: "now",
    iconUrl: "",
    systemIconUrl: "",
    systemIconPath: null,
    isActive: true,
    systemStatus: "active", // ✅ default
    unavailableReason: "",
    statusCustomLabel: "",
    statusDescription: "",
    accessRoles: [],
    accessDepartments: [],
  });

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>(INITIAL_FIELD_ERRORS);
  const [submitError, setSubmitError] = useState("");

  const [iconMode, setIconMode] = useState<"upload" | "url">("upload");
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string>("");

  const [availableDepartments, setAvailableDepartments] = useState<LookupItem[]>([]);
  const [availableRoles, setAvailableRoles] = useState<LookupItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [deptSearchQuery, setDeptSearchQuery] = useState("");
  const [isDeptDropdownOpen, setIsDeptDropdownOpen] = useState(false);

  const [roleSearchQuery, setRoleSearchQuery] = useState("");
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);

  // ------------------------------------------------------------------
  // 2. DERIVED STATE
  // ------------------------------------------------------------------
  const filteredDepartments = availableDepartments.filter((dept) =>
    dept.name.toLowerCase().includes(deptSearchQuery.toLowerCase())
  );

  const filteredRoles = availableRoles.filter((role) =>
    role.name.toLowerCase().includes(roleSearchQuery.toLowerCase())
  );

  const hasFormChanges = () => {
    return (
      formData.title !== "" ||
      formData.url !== "" ||
      formData.description !== "" ||
      formData.accessDepartments.length > 0 ||
      formData.accessRoles.length > 0 ||
      iconFile !== null ||
      formData.iconUrl !== ""
    );
  };

  // ------------------------------------------------------------------
  // 3. EFFECTS
  // ------------------------------------------------------------------
  useEffect(() => {
    const fetchLookups = async () => {
      try {
        const [deptRes, roleRes] = await Promise.all([
          api.get("/auth/departments/"),
          api.get("/auth/roles/"),
        ]);
        setAvailableDepartments(deptRes.data);
        setAvailableRoles(roleRes.data);
      } catch (err) {
        console.error("Failed to fetch lookup data");
      }
    };
    fetchLookups();
  }, []);

  useEffect(() => {
    return () => {
      if (iconPreview) {
        URL.revokeObjectURL(iconPreview);
      }
    };
  }, [iconPreview]);

  // ------------------------------------------------------------------
  // 4. HANDLERS
  // ------------------------------------------------------------------

  const handleAttemptClose = () => {
    if (hasFormChanges()) {
      setShowCancelModal(true);
    } else {
      handleClose();
    }
  };

  const handleConfirmClose = () => {
    setShowCancelModal(false);
    handleClose();
  };

  const handleChange = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSubmitError("");

    if (field === "url" && typeof value === "string") {
      const val = value.trim();
      if (!val) {
        setFieldErrors((prev) => ({ ...prev, url: "System URL is required." }));
      } else {
        if (!STRICT_URL_PATTERN.test(val)) {
          setFieldErrors((prev) => ({
            ...prev,
            url: "Valid URL Format (e.g. https://example.com).",
          }));
        } else {
          try {
            const parsed = new URL(val);
            const hostParts = parsed.hostname.split(".");
            const tld = hostParts[hostParts.length - 1];
            if (!["http:", "https:"].includes(parsed.protocol)) {
              setFieldErrors((prev) => ({
                ...prev,
                url: "URL must start with https:// or http://",
              }));
            } else if (
              !parsed.hostname ||
              !parsed.hostname.includes(".") ||
              parsed.hostname.endsWith(".")
            ) {
              setFieldErrors((prev) => ({
                ...prev,
                url: "Valid URL (e.g. https://example.com).",
              }));
            } else if (tld.length < 2) {
              setFieldErrors((prev) => ({
                ...prev,
                url: "URL has an invalid domain extension (e.g. use .com, .org).",
              }));
            } else {
              setFieldErrors((prev) => ({ ...prev, url: "" }));
            }
          } catch {
            setFieldErrors((prev) => ({
              ...prev,
              url: "Valid URL (e.g. https://example.com).",
            }));
          }
        }
      }
      return;
    }

    if (field === "title" && typeof value === "string") {
      if (EMOJI_PATTERN.test(value)) {
        setFieldErrors((prev) => ({
          ...prev,
          title: "Emojis are not allowed in System Name.",
        }));
      } else {
        setFieldErrors((prev) => ({ ...prev, title: "" }));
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
          const hasValidExtension = ALLOWED_IMAGE_EXTENSIONS.some((ext) =>
            pathname.endsWith(ext)
          );
          if (!hasValidExtension) {
            setFieldErrors((prev) => ({
              ...prev,
              icon: "Only .jpg, .png, or .webp URLs are allowed.",
            }));
          } else {
            setFieldErrors((prev) => ({ ...prev, icon: "" }));
          }
        } catch {
          setFieldErrors((prev) => ({
            ...prev,
            icon: "Please enter a valid image/icon URL.",
          }));
        }
      }
      return;
    }

    if (field in fieldErrors) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  // ✅ Single radio-style handler — replaces old handleUnavailableToggle + isActive toggle
  const handleStatusChange = (next: "active" | "inactive" | "unavailable") => {
    if (formData.systemStatus === next) return; // radio: no toggling off

    setFormData((prev) => ({
      ...prev,
      systemStatus: next,
      isActive: next === "active",
      // Clear unavailable fields when switching away
      unavailableReason: next === "unavailable" ? prev.unavailableReason : "",
      statusCustomLabel: next === "unavailable" ? prev.statusCustomLabel : "",
      statusDescription: next === "unavailable" ? prev.statusDescription : "",

    }));

    if (next !== "unavailable") {
      setFieldErrors((prev) => ({
        ...prev,
        unavailableReason: "",
        statusCustomLabel: "",
      }));
    }
  };

  // ✅ Reason change handler
  const handleReasonChange = (reason: UnavailableReason) => {
    setFormData((prev) => ({
      ...prev,
      unavailableReason: reason,
      statusCustomLabel: reason === "others" ? prev.statusCustomLabel : "",
      statusDescription:
        reason === "under_maintenance" || reason === "coming_soon" || reason === "others"
          ? prev.statusDescription
          : "",

    }));
    setFieldErrors((prev) => ({
      ...prev,
      unavailableReason: "",
      statusCustomLabel: "",
      statusDescription: "",

    }));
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
      setFieldErrors(prev => ({ ...prev, icon: "" }));
      return;
    }

    // ✅ Type validation
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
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

      // ✅ Valid
      setFieldErrors(prev => ({ ...prev, icon: "" }));
      setIconFile(file);
      setIconPreview(objectUrl);

      // clear URL mode fields
      handleChange("iconUrl", "");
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
  const handleRoleToggle = (roleId: string) => {
    setFormData((prev) => ({
      ...prev,
      accessRoles: prev.accessRoles.includes(roleId)
        ? prev.accessRoles.filter((id: string) => id !== roleId)
        : [...prev.accessRoles, roleId],
    }));
  };

  const handleSelectAllRoles = () => {
    if (formData.accessRoles.length === availableRoles.length) {
      setFormData((prev) => ({ ...prev, accessRoles: [] }));
    } else {
      setFormData((prev) => ({
        ...prev,
        accessRoles: availableRoles.map((role: LookupItem) => role.slug),
      }));
    }
  };

  const handleDepartmentToggle = (deptId: string) => {
    setFormData((prev) => ({
      ...prev,
      accessDepartments: prev.accessDepartments.includes(deptId)
        ? prev.accessDepartments.filter((id: string) => id !== deptId)
        : [...prev.accessDepartments, deptId],
    }));
  };

  const handleSelectAllDepartments = () => {
    if (formData.accessDepartments.length === availableDepartments.length) {
      setFormData((prev) => ({ ...prev, accessDepartments: [] }));
    } else {
      setFormData((prev) => ({
        ...prev,
        accessDepartments: availableDepartments.map((dept: LookupItem) => dept.slug),
      }));
    }
  };

  const handleClose = () => {
    setFormData({
      title: "",
      url: "",
      description: "",
      icon_name: "Headphones",
      color: "bg-blue-500",
      availability: "now",
      iconUrl: "",
      systemIconUrl: "",
      systemIconPath: null,
      isActive: true,
      systemStatus: "active",
      unavailableReason: "",
      statusCustomLabel: "",
      statusDescription: "",
      accessRoles: [],
      accessDepartments: [],
    });
    setIconMode("upload");
    setIconFile(null);
    setIconPreview("");
    setDeptSearchQuery("");
    setRoleSearchQuery("");
    setFieldErrors(INITIAL_FIELD_ERRORS);
    setSubmitError("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    // ✅ Derive all backend fields from systemStatus
    const reason = formData.unavailableReason;
    const isUnderMaintenance =
      formData.systemStatus === "unavailable" && reason === "under_maintenance";
    const derivedAvailability =
      formData.systemStatus === "unavailable" &&
        formData.unavailableReason !== "under_maintenance"
        ? formData.unavailableReason || "now"
        : "now";



    const status =
      formData.systemStatus === "active"
        ? "active"
        : formData.systemStatus === "inactive"
          ? "inactive"
          : formData.unavailableReason === "under_maintenance"
            ? "maintenance"
            : formData.unavailableReason || "inactive";

    const isComingSoon =
      formData.systemStatus === "unavailable" && reason === "coming_soon";
    const isOthers =
      formData.systemStatus === "unavailable" && reason === "others";




    // Validation
    const newFieldErrors: FieldErrors = { ...INITIAL_FIELD_ERRORS };

    const statusCustomLabel = isOthers ? formData.statusCustomLabel.trim() : "";
    const statusDescription =
      isUnderMaintenance || isComingSoon || isOthers
        ? formData.statusDescription.trim()
        : "";



    if (!formData.title.trim()) {
      newFieldErrors.title = "System name is required.";
    } else if (EMOJI_PATTERN.test(formData.title)) {
      newFieldErrors.title = "Emojis are not allowed in System Name.";
    }

    if (!formData.url.trim()) {
      newFieldErrors.url = "System URL is required.";
    } else {
      if (!STRICT_URL_PATTERN.test(formData.url.trim())) {
        newFieldErrors.url = "Valid URL (e.g. https://example.com).";
      } else {
        try {
          const parsed = new URL(formData.url);
          const hostParts = parsed.hostname.split(".");
          const tld = hostParts[hostParts.length - 1];
          if (!["http:", "https:"].includes(parsed.protocol)) {
            newFieldErrors.url = "URL must start with https:// or http://";
          } else if (
            !parsed.hostname ||
            !parsed.hostname.includes(".") ||
            parsed.hostname.endsWith(".")
          ) {
            newFieldErrors.url = "Valid URL (e.g. https://example.com).";
          } else if (tld.length < 2) {
            newFieldErrors.url =
              "URL has an invalid domain extension (e.g. use .com, .org).";
          }
        } catch {
          newFieldErrors.url = "Valid URL (e.g. https://example.com).";
        }
      }
    }

    if (iconMode === "upload" && !iconFile) {
      newFieldErrors.icon = "System icon is required.";
    }

    if (iconMode === "url") {
      if (!formData.iconUrl.trim()) {
        newFieldErrors.icon = "System icon is required.";
      } else {
        try {
          const parsedUrl = new URL(formData.iconUrl);
          const pathname = parsedUrl.pathname.toLowerCase();
          const hasValidExtension = ALLOWED_IMAGE_EXTENSIONS.some((ext) =>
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

    // ✅ Unavailable-specific validation
    if ((isUnderMaintenance || isComingSoon || isOthers) && !statusDescription) {
      newFieldErrors.statusDescription = "Status description is required.";
    }
    if (isOthers && !statusCustomLabel) {
      newFieldErrors.statusCustomLabel = "Custom label is required.";
    }

    const hasErrors = Object.values(newFieldErrors).some((err) => err !== "");
    if (hasErrors) {
      setFieldErrors(newFieldErrors);
      return;
    }

    setIsLoading(true);

    try {
      let finalIconUrl = formData.systemIconUrl;
      let finalIconPath = formData.systemIconPath;

      if (iconMode === "upload" && iconFile) {
        const token = localStorage.getItem("accessToken");
        if (!token) throw new Error("No authentication token found");
        const fd = new FormData();
        fd.append("icon", iconFile);
        const { data } = await api.post(UPLOAD_SYSTEM_ICON_ENDPOINT, fd);
        finalIconUrl = data.iconUrl;
        finalIconPath = data.iconPath;
      } else if (iconMode === "url") {
        finalIconUrl = formData.iconUrl;
        finalIconPath = null;
      }

      // ✅ Clean backend payload — all derived from systemStatus
      const submitData: SystemSubmitData = {
        system: {
          title: formData.title,
          url: formData.url,
          description: formData.description,
          icon_name: formData.icon_name,
          color: formData.color,
          availability: derivedAvailability,
          iconUrl: formData.iconUrl,
          ...(finalIconUrl && { system_icon_url: finalIconUrl }),
          ...(finalIconPath && { system_icon_path: finalIconPath }),
          isActive: formData.systemStatus === "active",
          isUnderMaintenance,
          status,
          status_custom_label: statusCustomLabel,
          status_description: statusDescription,
          comingSoonDate: "",
          is_favorite: false,
          department_names: [],
          accessRoles: formData.accessRoles,
          accessDepartments: formData.accessDepartments,
        },
      };

      await onSubmit(submitData);

      const token = localStorage.getItem("accessToken");
      if (token) {
        await sendNotification(token, {
          message: `Added new system: ${formData.title}`,
          type: "info",
        });
      }

      handleClose();
    } catch (err) {
      console.error("Failed to create system");
      setSubmitError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  // ------------------------------------------------------------------
  // 5. EARLY RETURN
  // ------------------------------------------------------------------
  if (!isOpen) return null;

  const accessDepartments = formData.accessDepartments || [];
  const accessRoles = formData.accessRoles || [];

  // ------------------------------------------------------------------
  // 6. RENDER
  // ------------------------------------------------------------------

  const isCreateSystemDisabled =
    isLoading ||
    !formData.title.trim() ||
    !formData.url.trim() ||
    (iconMode === "upload" && !iconFile) ||
    (iconMode === "url" && !formData.iconUrl.trim()) ||
    (formData.systemStatus === "unavailable" && !formData.unavailableReason) ||
    (formData.systemStatus === "unavailable" &&
      formData.unavailableReason === "others" &&
      !formData.statusCustomLabel.trim());

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-xl w-[100%] pr-2 overflow-hidden max-w-2xl max-h-[90vh] overflow-y-auto border border-border [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-border sticky top-0 bg-background z-50">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Add New System</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Add a new system to your MGEN Central Hub.
            </p>
          </div>
          <button
            onClick={handleAttemptClose}
            className="p-1 hover:bg-muted rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">

            {/* System Name & URL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="font-semibold">
                  System Name <span className="text-red-500 font-bold">*</span>
                </Label>
                <Input
                  id="title"
                  title="Please enter system name"
                  placeholder="e.g., HR Management"
                  value={formData.title}
                  onChange={(e) => {
                    const stripped = e.target.value.replace(EMOJI_PATTERN, "");
                    if (stripped !== e.target.value) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        title: "Emojis are not allowed in System Name.",
                      }));
                    }
                    handleChange("title", stripped);
                  }}
                  onBlur={(e) => {
                    if (!e.target.value.trim()) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        title: "System name is required.",
                      }));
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
              <div className="space-y-2">
                <Label htmlFor="url" className="font-semibold">
                  System URL / Link <span className="text-red-500 font-bold">*</span>
                </Label>
                <Input
                  id="url"
                  type="text"
                  title="Please enter URL link"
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
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                placeholder="Describe the system and its purpose..."
                className="w-full border border-input rounded-md p-2 bg-background text-foreground text-sm resize-none h-20"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
              />
            </div>

            {/* System Icon */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-semibold text-foreground">
                System Icon
              </h3>
              <div className="space-y-3">
                <Label>
                  Icon Source <span className="text-red-500 font-bold">*</span>
                </Label>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="iconMode"
                      checked={iconMode === "upload"}
                      onChange={() => {
                        setIconMode("upload");
                        setIconFile(null);
                        setIconPreview("");
                        setFieldErrors(prev => ({ ...prev, icon: "" }));
                        handleChange("iconUrl", "");
                      }}
                      className="accent-blue-600"
                    />
                    <Upload className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                    <span className="text-sm group-hover:text-primary transition-colors">
                      Upload Image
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
                    <Link className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                    <span className="text-sm group-hover:text-primary transition-colors">
                      Use image URL
                    </span>
                  </label>
                </div>

                {iconMode === "upload" && (
                  <div className="space-y-3">
                    <Label>Upload Icon</Label>
                    <div className={`rounded-md ${fieldErrors.icon ? "border-2 border-red-500 p-0.5" : ""}`}>
                      <Input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                      />
                    </div>
                    {(iconPreview || formData.systemIconUrl) && (
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 border rounded-md overflow-hidden bg-muted">
                          <img
                            src={iconPreview || formData.systemIconUrl}
                            alt="Icon preview"
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {iconFile?.name || "Current icon"}
                        </span>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Accepted formats: JPG, PNG, WEBP only. Recommended: 64×64 to 256×256 pixels. Max 2MB.
                    </p>
                  </div>
                )}

                {iconMode === "url" && (
                  <div className="space-y-2">
                    <Label>Icon Image URL</Label>
                    <Input
                      type="text"
                      title="Please enter system icon URL"
                      placeholder="https://example.com/icon.png"
                      value={formData.iconUrl}
                      onChange={(e) => handleChange("iconUrl", e.target.value)}
                      onBlur={(e) => {
                        const val = e.target.value.trim();
                        if (!val) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            icon: "System icon is required.",
                          }));
                        } else {
                          try {
                            const parsedUrl = new URL(val);
                            const pathname = parsedUrl.pathname.toLowerCase();
                            const hasValidExtension = ALLOWED_IMAGE_EXTENSIONS.some((ext) =>
                              pathname.endsWith(ext)
                            );
                            if (!hasValidExtension) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                icon: "Only .jpg, .png, or .webp URLs are allowed.",
                              }));
                            }
                          } catch {
                            setFieldErrors((prev) => ({
                              ...prev,
                              icon: "Please enter a valid image/icon URL.",
                            }));
                          }
                        }
                      }}
                      className={fieldErrors.icon ? "border-red-500 border-2" : ""}
                    />
                    {formData.iconUrl && (
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 border rounded-md overflow-hidden bg-muted">
                          <img
                            src={formData.iconUrl}
                            alt="Icon preview"
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = "none";
                            }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">External URL</span>
                      </div>
                    )}
                  </div>
                )}

                {fieldErrors.icon && (
                  <p className="text-red-500 text-xs font-semibold mt-0.5">{fieldErrors.icon}</p>
                )}
              </div>
            </div>

            {/* Department Access */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-semibold text-foreground">
                Department Access
              </h3>
              <div className="space-y-2">
                <Label>Select departments that can access this system</Label>
                <p className="text-xs text-muted-foreground">
                  Leave empty to allow <strong>all departments</strong> to access this system
                </p>
                <div>
                  <div
                    onClick={() => setIsDeptDropdownOpen(true)}
                    className="flex flex-wrap items-center gap-1.5 p-2 border border-input rounded-md bg-background min-h-[42px] cursor-text focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2"
                  >
                    {accessDepartments.slice(0, 3).map((deptSlug) => {
                      const dept = availableDepartments.find((d) => d.slug === deptSlug);
                      return (
                        <span
                          key={deptSlug}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-muted text-foreground rounded-md text-xs font-medium border border-border"
                        >
                          {dept?.name || deptSlug}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDepartmentToggle(deptSlug);
                            }}
                            className="hover:bg-foreground/10 rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      );
                    })}
                    {accessDepartments.length > 3 && (
                      <span className="inline-flex items-center px-2 py-0.5 bg-muted text-muted-foreground rounded-md text-xs font-medium border border-border">
                        +{accessDepartments.length - 3}
                      </span>
                    )}
                    <input
                      type="text"
                      className="flex-1 bg-transparent outline-none text-sm min-w-[60px] placeholder:text-muted-foreground"
                      placeholder={
                        accessDepartments.length === 0
                          ? "All departments (or search to restrict)..."
                          : ""
                      }
                      value={deptSearchQuery}
                      onChange={(e) => {
                        setDeptSearchQuery(e.target.value);
                        setIsDeptDropdownOpen(true);
                      }}
                      onFocus={() => setIsDeptDropdownOpen(true)}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsDeptDropdownOpen((prev) => !prev);
                      }}
                      className="ml-auto pl-2 text-muted-foreground hover:text-foreground"
                    >
                      <svg
                        className={`w-4 h-4 transition-transform ${isDeptDropdownOpen ? "rotate-180" : ""}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>

                  {isDeptDropdownOpen && (
                    <div className="mt-1 border border-input rounded-md bg-background shadow-sm max-h-48 overflow-y-auto">
                      <div
                        onClick={handleSelectAllDepartments}
                        className="flex items-center justify-between px-3 py-2 text-xs cursor-pointer hover:bg-muted border-b border-border text-muted-foreground sticky top-0 bg-background"
                      >
                        <span>
                          {accessDepartments.length === availableDepartments.length
                            ? "Deselect All"
                            : "Select All"}
                        </span>
                        {accessDepartments.length === availableDepartments.length && (
                          <Check className="w-3 h-3" />
                        )}
                      </div>
                      {filteredDepartments.length > 0 ? (
                        filteredDepartments.map((dept: LookupItem) => {
                          const isSelected = accessDepartments.includes(dept.slug);
                          return (
                            <div
                              key={dept.id}
                              onClick={() => handleDepartmentToggle(dept.slug)}
                              className={`flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-muted transition-colors ${isSelected ? "bg-muted/50" : ""
                                }`}
                            >
                              <span>{dept.name}</span>
                              {isSelected && <Check className="w-4 h-4 text-primary" />}
                            </div>
                          );
                        })
                      ) : (
                        <div className="px-3 py-2 text-sm text-muted-foreground text-center">
                          No results found.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ✅ System Status — matches EditSystemModal exactly */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold flex items-center gap-2">
                System Status
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(["active", "inactive", "unavailable"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleStatusChange(s)}
                    className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all text-left w-full ${formData.systemStatus === s
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-950/20"
                      : "border-border bg-card hover:border-blue-300"
                      }`}
                  >
                    <Label
                      className={`font-medium cursor-pointer capitalize ${formData.systemStatus === s ? "text-blue-600" : ""
                        }`}
                    >
                      {s === "unavailable"
                        ? "Unavailable System"
                        : `${s.charAt(0).toUpperCase() + s.slice(1)} Status`}
                    </Label>
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${formData.systemStatus === s
                        ? "border-blue-500 bg-blue-500"
                        : "border-muted-foreground"
                        }`}
                    >
                      {formData.systemStatus === s && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {/* ✅ Expanded panel — only when unavailable, matches EditSystemModal */}
              {formData.systemStatus === "unavailable" && (
                <div
                  className="rounded-xl border border-blue-200 dark:border-blue-900
                              bg-blue-50/40 dark:bg-blue-950/20 p-4 space-y-4
                              animate-in fade-in slide-in-from-top-1 duration-200"
                >
                  {/* Reason dropdown */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Unavailability Reason{" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={formData.unavailableReason}
                      onValueChange={(val) => handleReasonChange(val as UnavailableReason)}
                    >
                      <SelectTrigger className="h-10 bg-background">
                        <SelectValue placeholder="Select a reason..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="under_maintenance">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-orange-400 inline-block" />
                            Under Maintenance
                          </div>
                        </SelectItem>
                        <SelectItem value="coming_soon">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />
                            Coming Soon
                          </div>
                        </SelectItem>
                        <SelectItem value="others">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-gray-400 inline-block" />
                            Others
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {fieldErrors.unavailableReason && (
                      <p className="text-red-500 text-xs font-semibold mt-0.5">
                        {fieldErrors.unavailableReason}
                      </p>
                    )}
                  </div>

                  {/* {formData.unavailableReason === "under_maintenance" && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="maintenance-custom-label" className="text-sm font-medium">
                          Custom Status Label <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="maintenance-custom-label"
                          className="h-10 bg-background"
                          placeholder="e.g., Limited"
                          maxLength={CUSTOM_STATUS_LABEL_MAX}
                          value={formData.statusCustomLabel}
                          onChange={(e) => handleChange("statusCustomLabel", e.target.value)}
                        />
                        {fieldErrors.statusCustomLabel && (
                          <p className="text-destructive text-xs font-medium">
                            {fieldErrors.statusCustomLabel}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="maintenance-status-description" className="text-sm font-medium">
                          Status Description <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="maintenance-status-description"
                          className="h-10 bg-background"
                          placeholder="e.g., Server patching"
                          value={formData.statusDescription}
                          onChange={(e) => handleChange("statusDescription", e.target.value)}
                        />
                        {fieldErrors.statusDescription && (
                          <p className="text-destructive text-xs font-medium">
                            {fieldErrors.statusDescription}
                          </p>
                        )}
                      </div>
                    </div>
                  )}*/}



                  {(formData.unavailableReason === "under_maintenance" ||
                    formData.unavailableReason === "coming_soon") && (
                      <div className="space-y-2">
                        <Label htmlFor="status-description" className="text-sm font-medium">
                          Status Description <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="status-description"
                          className="h-10 bg-background"
                          placeholder="e.g., Server patching"
                          value={formData.statusDescription}
                          onChange={(e) => handleChange("statusDescription", e.target.value)}
                        />
                        {fieldErrors.statusDescription && (
                          <p className="text-red-500 text-xs font-semibold mt-0.5">
                            {fieldErrors.statusDescription}
                          </p>
                        )}
                      </div>
                    )}


                  {formData.unavailableReason === "others" && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="status-custom-label" className="text-sm font-medium">
                          Custom Status Label{" "}
                          <span className="text-muted-foreground font-normal">
                            ({formData.statusCustomLabel.length}/10)
                          </span>
                        </Label>
                        <Input
                          id="status-custom-label"
                          className="h-10 bg-background"
                          placeholder="e.g., Archived"
                          maxLength={CUSTOM_STATUS_LABEL_MAX}
                          value={formData.statusCustomLabel}
                          onChange={(e) => handleChange("statusCustomLabel", e.target.value)}
                        />
                        {fieldErrors.statusCustomLabel && (
                          <p className="text-red-500 text-xs font-semibold mt-0.5">
                            {fieldErrors.statusCustomLabel}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="status-description" className="text-sm font-medium">
                          Status Description <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="status-description"
                          className="h-10 bg-background"
                          placeholder="e.g., Internal rollout"
                          value={formData.statusDescription}
                          onChange={(e) => handleChange("statusDescription", e.target.value)}
                        />
                        {fieldErrors.statusDescription && (
                          <p className="text-red-500 text-xs font-semibold mt-0.5">
                            {fieldErrors.statusDescription}
                          </p>
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground">
                        These values will be displayed to users for Others status.
                      </p>
                    </div>
                  )}

                </div>
              )}
            </div>

          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border sticky bottom-0 bg-background py-4 sm:py-6 px-4 sm:px-6">
            {submitError && (
              <p className="mr-auto text-sm text-destructive">{submitError}</p>
            )}
            <Button
              type="button"
              variant="cancel"
              onClick={handleAttemptClose}
              disabled={isLoading}
              className="sm:px-4"
            >
              <X className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">Cancel</span>
            </Button>
            <Button
              type="submit"
              disabled={isCreateSystemDisabled}
              variant="confirm"
              className="sm:px-4"
            >
              <Plus className="h-4 w-4 sm:hidden" />
              <span className="hidden sm:inline">
                {isLoading ? "Creating..." : "Create System"}
              </span>
            </Button>
          </div>
        </form>
      </div>

      {/* Cancel Confirmation Modal */}
      <AddSystemCancelModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleConfirmClose}
      />
    </div>
  );
}
