"use client";

import { useRef, useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import {
  X,
  Trash2,
  Check,
  Loader2,
  AlertTriangle,
  Upload,
  Link,
} from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { System } from "@/src/types/system";
import { sendNotification } from "@/src/lib/notifications";
import api from "@/src/lib/api";
import EditSystemCancelModal from "./EditSystemCancelModal";

const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;

export type SystemSubmitData = {
  system: Omit<System, "id" | "created_at" | "updated_at">;
  newCategoryName?: string;
};

// Unavailability reason options
type UnavailableReason = "under_maintenance" | "coming_soon" | "others";

interface SystemFormData extends Omit<
  System,
  | "comingSoonDate"
  | "category"
  | "id"
  | "is_favorite"
  | "isUnderMaintenance"
  | "availability"
> {
  id?: string;
  is_favorite?: boolean;
  comingSoonDate: Date | null;
  category: number;
  availability: string;
  accessDepartments: string[];
  accessRoles: string[];
  department_names: string[];
  placement: "existing" | "new";
  newCategoryName: string;
  systemStatus: "active" | "inactive" | "unavailable"; // ✅ single source of truth
  unavailableReason: UnavailableReason | "";
  statusCustomLabel: string;
  systemIconUrl: string;
  systemIconPath: string | null;
  status: string;
  status_custom_label: string;
}

interface Category {
  id: number;
  name: string;
}

interface EditSystemModalProps {
  isOpen: boolean;
  system: System | null;
  onClose: () => void;
  onSubmit: (data: SystemSubmitData) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

interface LookupItem {
  id: number;
  name: string;
  slug: string;
}

const UNAVAILABLE_REASON_LABELS: Record<UnavailableReason, string> = {
  under_maintenance: "Under Maintenance",
  coming_soon: "Coming Soon",
  others: "Others",
};

export default function EditSystemModal({
  isOpen,
  system,
  onClose,
  onSubmit,
  onDelete,
}: EditSystemModalProps) {
  const [formData, setFormData] = useState<SystemFormData>({
    title: "",
    url: "",
    description: "",
    category: 0,
    newCategoryName: "",
    placement: "existing",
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
    comingSoonDate: null,
    accessDepartments: [],
    accessRoles: [],
    department_names: [],
    status: "",
    status_custom_label: "",
  });

  // Icon upload state
  const [iconMode, setIconMode] = useState<"upload" | "url">("upload");
  const [urlFocused, setUrlFocused] = useState(false);
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string>("");

  const [originalData, setOriginalData] = useState<SystemFormData | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [changedFields, setChangedFields] = useState<Set<string>>(new Set());

  // Cancel modal state
  const [showCancelModal, setShowCancelModal] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({
    title: "",
    url: "",
    description: "",
    newCategoryName: "",
    statusCustomLabel: "",
    icon: "",
  });

  // Delete confirm modal
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Refs for scrolling to errors
  const titleRef = useRef<HTMLDivElement>(null);
  const urlRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);
  const newCategoryRef = useRef<HTMLDivElement>(null);

  const [availableDepartments, setAvailableDepartments] = useState<
    LookupItem[]
  >([]);
  const [deptSearchQuery, setDeptSearchQuery] = useState("");

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

  // ✅ useEffect — derive systemStatus from backend fields
  useEffect(() => {
    if (!system) return;

    const isUnderMaintenance = system.isUnderMaintenance || false;
    const availabilityValue: string = (system.availability as string) || "now";
    const customLabel = (system as any).status_custom_label || "";

    let unavailableReason: UnavailableReason | "" = "";

    // ✅ Declare systemStatus BEFORE baseData
    let systemStatus: "active" | "inactive" | "unavailable" = "active";

    if (isUnderMaintenance) {
      systemStatus = "unavailable";
      unavailableReason = "under_maintenance";
    } else if (availabilityValue === "coming_soon") {
      systemStatus = "unavailable";
      unavailableReason = "coming_soon";
    } else if (availabilityValue === "others" || system.status === "others") {
      systemStatus = "unavailable";
      unavailableReason = "others";
    } else if (!system.isActive) {
      systemStatus = "inactive";
    } else {
      systemStatus = "active";
    }

    const baseData: SystemFormData = {
      title: system.title ?? (system as any).app_name ?? "",
      url: system.url ?? (system as any).app_url ?? "",
      description: system.description,
      category: 0,
      placement: "existing",
      newCategoryName: "",
      icon_name: system.icon_name || "Headphones",
      color: system.color || "bg-blue-500",
      availability: availabilityValue,
      iconUrl: system.iconUrl || "",
      systemIconUrl: system.system_icon_url || "",
      systemIconPath: system.system_icon_path || null,
      isActive: system.isActive,
      systemStatus, // ✅ properly declared above
      unavailableReason,
      statusCustomLabel: customLabel,
      comingSoonDate: system.comingSoonDate
        ? new Date(system.comingSoonDate)
        : null,
      accessDepartments:
        system.accessDepartments ?? (system as any).allowed_departments ?? [],
      accessRoles: system.accessRoles ?? [],
      department_names: system.department_names ?? [],
      status: system.status ?? "",
      status_custom_label: system.status_custom_label ?? "",
    };

    setFormData(baseData);
    setOriginalData(baseData);
    setIsDirty(false);
    setChangedFields(new Set());
    if (/\p{Extended_Pictographic}/u.test(baseData.title)) {
      setFieldErrors((prev) => ({ ...prev, title: "Emojis are not allowed in System Name." }));
    } else {
      setFieldErrors((prev) => ({ ...prev, title: "" }));
    }

    if (system.system_icon_url) {
      setIconPreview(system.system_icon_url);
      setIconMode("url");
    } else if (system.iconUrl) {
      setIconPreview(system.iconUrl);
      setIconMode("url");
    }

    setDeptSearchQuery("");
  }, [system, categories, availableDepartments]);

  // Fetch departments
  useEffect(() => {
    if (!isOpen) return;
    const fetchLookups = async () => {
      try {
        const [deptRes] = await Promise.all([api.get("/auth/departments/")]);
        setAvailableDepartments(deptRes.data);
      } catch (err) {
        console.error("Failed to fetch lookup data:", err);
      }
    };
    fetchLookups();
  }, [isOpen]);

  // Detect changes
  useEffect(() => {
    if (!originalData) return;

    const normalize = (data: SystemFormData) => ({
      ...data,
      comingSoonDate: data.comingSoonDate
        ? new Date(data.comingSoonDate).toISOString()
        : null,
      accessDepartments: [...data.accessDepartments].sort(),
    });

    const current = normalize(formData);
    const original = normalize(originalData);

    const changed = new Set<string>();
    (Object.keys(current) as (keyof SystemFormData)[]).forEach((key) => {
      if (JSON.stringify(current[key]) !== JSON.stringify(original[key])) {
        changed.add(key);
      }
    });

    setChangedFields(changed);
    setIsDirty(changed.size > 0);
  }, [formData, originalData]);

  const handleChange = (
    field: keyof SystemFormData,
    value: string | boolean | string[] | number | Date | null,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError("");

    if (field === "url" && typeof value === "string") {
      const val = value.trim();
      if (!val) {
        setFieldErrors((prev) => ({ ...prev, url: "System URL is required." }));
      } else {
        const strictUrlPattern =
          /^https?:\/\/[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}(\/.*)?$/;
        if (!strictUrlPattern.test(val)) {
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
                url: "Please enter a valid URL (e.g. https://example.com).",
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
              url: "Please enter a valid URL (e.g. https://example.com).",
            }));
          }
        }
      }
      return;
    }

    if (
      field === "iconUrl" &&
      typeof value === "string" &&
      iconMode === "url"
    ) {
      const val = value.trim();
      if (!val) {
        setFieldErrors((prev) => ({ ...prev, icon: "" }));
      } else {
        try {
          const parsedUrl = new URL(val);
          const pathname = parsedUrl.pathname.toLowerCase();
          const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
          const hasValidExtension = allowedExtensions.some((ext) =>
            pathname.endsWith(ext),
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

    setFieldErrors((prev) => ({ ...prev, [field]: "" }));
  };

  // ✅ Single radio-style handler — replaces all 3 old toggle handlers
  const handleStatusChange = (next: "active" | "inactive" | "unavailable") => {
    if (formData.systemStatus === next) return; // radio behavior: no toggling off

    setFormData((prev) => ({
      ...prev,
      systemStatus: next,
      isActive: next === "active",
      unavailableReason: next === "unavailable" ? prev.unavailableReason : "",
      statusCustomLabel: next === "unavailable" ? prev.statusCustomLabel : "",
    }));
  };

  // When changing reason, reset custom label if not "others"
  const handleReasonChange = (reason: UnavailableReason) => {
    setFormData((prev) => ({
      ...prev,
      unavailableReason: reason,
      statusCustomLabel: reason !== "others" ? "" : prev.statusCustomLabel,
    }));
    setFieldErrors((prev) => ({ ...prev, statusCustomLabel: "" }));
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

      // clear URL fields because upload is now source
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

  const handleDepartmentToggle = (deptId: string) => {
    const current = formData.accessDepartments;
    const updated = current.includes(deptId)
      ? current.filter((d) => d !== deptId)
      : [...current, deptId];
    handleChange("accessDepartments", updated);
  };

  const handleCloseAttempt = () => {
    if (isDirty) {
      setShowCancelModal(true);
    } else {
      handleClose();
    }
  };

  const handleClose = () => {
    if (iconPreview && iconPreview.startsWith("blob:")) {
      URL.revokeObjectURL(iconPreview);
    }
    setIconMode("upload");
    setIconFile(null);
    setIconPreview("");
    setDeptSearchQuery("");
    setShowCancelModal(false);
    onClose();
  };

  const handleDiscardChanges = () => {
    setShowCancelModal(false);
    handleClose();
  };

  const handleKeepEditing = () => {
    setShowCancelModal(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const newFieldErrors: typeof fieldErrors = {
      title: "",
      url: "",
      description: "",
      newCategoryName: "",
      statusCustomLabel: "",
      icon: "",
    };

    if (!formData.title.trim()) {
      newFieldErrors.title = "System name is required.";
    } else if (/\p{Extended_Pictographic}/u.test(formData.title)) {
      newFieldErrors.title = "Emojis are not allowed in System Name.";
    }
    if (!formData.url.trim()) {
      newFieldErrors.url = "System URL is required.";
    } else {
      const strictUrlPattern =
        /^https?:\/\/[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}(\/.*)?$/;
      if (!strictUrlPattern.test(formData.url.trim())) {
        newFieldErrors.url =
          "Please enter a valid URL (e.g. https://example.com).";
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
            newFieldErrors.url =
              "Please enter a valid URL (e.g. https://example.com).";
          } else if (tld.length < 2) {
            newFieldErrors.url =
              "URL has an invalid domain extension (e.g. use .com, .org).";
          }
        } catch {
          newFieldErrors.url =
            "Please enter a valid URL (e.g. https://example.com).";
        }
      }
    }

    if (iconMode === "upload" && !iconFile) {
      newFieldErrors.icon = "System icon is required.";
    }

    if (iconMode === "url") {
      if (!formData.iconUrl.trim() && !formData.systemIconUrl.trim()) {
        newFieldErrors.icon = "System icon is required.";
      } else if (formData.iconUrl.trim()) {
        try {
          const parsedUrl = new URL(formData.iconUrl);
          const pathname = parsedUrl.pathname.toLowerCase();
          const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
          const hasValidExtension = allowedExtensions.some((ext) =>
            pathname.endsWith(ext),
          );
          if (!hasValidExtension) {
            newFieldErrors.icon = "Only .jpg, .png, or .webp URLs are allowed.";
          }
        } catch {
          newFieldErrors.icon = "Please enter a valid image/icon URL.";
        }
      }
    }

    if (formData.placement === "new" && !formData.newCategoryName.trim())
      newFieldErrors.newCategoryName = "New category name is required.";

    // ✅ Use systemStatus instead of old isUnavailable
    if (
      formData.systemStatus === "unavailable" &&
      formData.unavailableReason === "others" &&
      !formData.statusCustomLabel.trim()
    ) {
      newFieldErrors.statusCustomLabel =
        "Custom label is required (max 10 chars).";
    }

    const hasErrors = Object.values(newFieldErrors).some((err) => err !== "");
    if (hasErrors) {
      setFieldErrors(newFieldErrors);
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
      else if (newFieldErrors.newCategoryName)
        newCategoryRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      return;
    }

    setIsLoading(true);

    // ✅ Safety guard — replaces old selectedCount check
    if (!formData.systemStatus) {
      setError("Please select a system status.");
      setIsLoading(false);
      return;
    }

    try {
      let finalIconUrl = formData.systemIconUrl;
      let finalIconPath = formData.systemIconPath;

      if (iconMode === "upload" && iconFile) {
        const token = localStorage.getItem("accessToken");
        if (!token) throw new Error("No authentication token found");
        const fd = new FormData();
        fd.append("icon", iconFile);
        const { data } = await api.post("/inventory/upload-system-icon/", fd);
        finalIconUrl = data.iconUrl;
        finalIconPath = data.iconPath;
      } else if (iconMode === "url") {
        finalIconUrl = formData.iconUrl || formData.systemIconUrl;
        finalIconPath = null;
      } else {
        finalIconUrl = system?.system_icon_url || "";
        finalIconPath = system?.system_icon_path || null;
      }

      let finalCategoryId = formData.category;

      if (formData.placement === "new") {
        const newName = formData.newCategoryName.trim();
        try {
          const checkRes = await api.get("/inventory/categories/", {
            params: { search: newName },
          });
          const existingCats: Category[] = checkRes.data;
          if (existingCats.length > 0) {
            finalCategoryId = existingCats[0].id;
          } else {
            const { data } = await api.post("/inventory/categories/", {
              name: newName,
            });
            finalCategoryId = data.id;
          }
        } catch (err) {
          console.error(err);
          setError("Failed to handle category.");
          setIsLoading(false);
          return;
        }
      }

      // ✅ Derive backend fields from systemStatus — clean, no duplicates
      const isUnderMaintenance =
        formData.systemStatus === "unavailable" &&
        formData.unavailableReason === "under_maintenance";

      const derivedAvailability =
        formData.systemStatus === "unavailable" &&
          formData.unavailableReason !== "under_maintenance"
          ? formData.unavailableReason || "now"
          : "now";

      const statusCustomLabel =
        formData.systemStatus === "unavailable" &&
          formData.unavailableReason === "others"
          ? formData.statusCustomLabel
          : "";

      const status =
        formData.systemStatus === "active"
          ? "active"
          : formData.systemStatus === "inactive"
            ? "inactive"
            : formData.unavailableReason === "under_maintenance"
              ? "maintenance"
              : formData.unavailableReason || "inactive";

      // ✅ Clean payload — no duplicate keys
      await onSubmit({
        system: {
          title: formData.title,
          url: formData.url,
          description: formData.description,
          category: finalCategoryId,
          icon_name: formData.icon_name,
          color: formData.color,
          availability: derivedAvailability,
          iconUrl: formData.iconUrl,
          system_icon_url: finalIconUrl,
          system_icon_path: finalIconPath,
          isActive: formData.systemStatus === "active",
          isUnderMaintenance,
          status,
          status_custom_label: statusCustomLabel,
          comingSoonDate: formData.comingSoonDate
            ? formData.comingSoonDate.toISOString()
            : "",
          is_favorite: system?.is_favorite || false,
          accessDepartments: formData.accessDepartments,
        } as any,
        newCategoryName:
          formData.placement === "new" ? formData.newCategoryName : undefined,
      });

      await new Promise((res) => setTimeout(res, 300));

      try {
        const token = localStorage.getItem("accessToken");
        if (token) {
          await sendNotification(token, {
            message: `System "${formData.title}" has been updated.`,
            type: "info",
          });
        }
      } catch (err) {
        console.error("Failed to send notification:", err);
      }

      await new Promise((res) => setTimeout(res, 600));
      handleClose();
    } catch (err) {
      console.error(err);
      setError("Failed to update system.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    if (!system || !onDelete) return;
    setDeleteTarget({ id: system.id, title: formData.title });
  };

  useEffect(() => {
    return () => {
      if (iconPreview && iconPreview.startsWith("blob:")) {
        URL.revokeObjectURL(iconPreview);
      }
    };
  }, [iconPreview]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const accessDepartments = formData.accessDepartments || [];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4 transition-all">
      <div className="bg-background w-full max-w-2xl h-[95vh] sm:h-auto sm:max-h-[90vh] rounded-t-xl sm:rounded-lg shadow-2xl flex flex-col overflow-hidden border border-border">
        {/* Header */}
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-border bg-background z-20">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-foreground">
              Edit System
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Update system details and access controls.
            </p>
          </div>
          <button
            onClick={handleCloseAttempt}
            className="p-2 hover:bg-muted rounded-full transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto outline-none custom-scrollbar"
        >
          <div className="p-4 sm:p-6 space-y-6">
            {/* System Name & URL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div ref={titleRef} className="space-y-2">
                <Label htmlFor="title" className="text-sm font-semibold">
                  System Name <span className="text-red-500 font-bold">*</span>
                </Label>
                <Input
                  id="title"
                  title="Please enter system name"
                  className={`h-10 ${fieldErrors.title ? "border-red-500 border-2 focus-visible:ring-red-500" : ""}`}
                  placeholder="e.g., HR Management"
                  value={formData.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/\p{Extended_Pictographic}/u.test(val)) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        title: "Emojis are not allowed in System Name.",
                      }));
                    } else if (!val.trim()) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        title: "System name is required.",
                      }));
                    } else {
                      setFieldErrors((prev) => ({ ...prev, title: "" }));
                    }
                    setFormData((prev) => ({ ...prev, title: val }));
                    setError("");
                  }}
                  onBlur={(e) => {
                    if (!e.target.value.trim()) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        title: "System name is required.",
                      }));
                    }
                  }}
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
                <Label htmlFor="url" className="text-sm font-semibold">
                  System URL / Link <span className="text-red-500 font-bold">*</span>
                </Label>
                <Input
                  id="url"
                  type="url"
                  title="Please enter URL link"
                  className={`h-10 ${fieldErrors.url ? "border-red-500 border-2" : ""}`}
                  placeholder="https://example.com"
                  value={formData.url || ""}
                  onChange={(e) => handleChange("url", e.target.value)}
                  onFocus={() => setUrlFocused(true)}
                  onBlur={(e) => {
                    setUrlFocused(false);
                    handleChange("url", e.target.value);
                  }}
                />
                {urlFocused && !fieldErrors.url && (
                  <p className="text-xs font-semibold text-muted-foreground mt-0.5">
                    Valid URL format: <span className="font-medium">https://example.com</span>
                  </p>
                )}
                {fieldErrors.url && (
                  <p className="text-red-500 text-xs font-semibold mt-0.5">
                    {fieldErrors.url}
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div ref={descriptionRef} className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">
                Description
              </Label>
              <textarea
                id="description"
                className="w-full border border-input rounded-md p-3 bg-background text-foreground text-sm resize-none h-24 focus:ring-2 focus:ring-ring focus:outline-none transition-all"
                placeholder="Describe the system and its purpose..."
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
              />
            </div>

            <hr className="border-border" />

            {/* Icon Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold flex items-center gap-2">
                System Icon
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-muted/30 border border-border">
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
                          setIconFile(null);
                          setIconPreview("");
                          setFieldErrors(prev => ({ ...prev, icon: "" }));
                          handleChange("iconUrl", "");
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
                        onChange={() => setIconMode("url")}
                        className="w-4 h-4 accent-blue-600"
                      />
                      <Link className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                      <span className="text-sm group-hover:text-primary transition-colors">
                        Image URL
                      </span>
                    </label>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center p-2 border-l border-border/50">
                  {iconPreview || formData.systemIconUrl || formData.iconUrl ? (
                    <div className="relative group">
                      <img
                        src={
                          iconPreview ||
                          formData.systemIconUrl ||
                          formData.iconUrl
                        }
                        alt="Preview"
                        className="w-16 h-16 rounded-lg object-contain bg-background border shadow-sm"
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

              {iconMode === "upload" ? (
                <div className="space-y-2">
                  <div className={`rounded-md ${fieldErrors.icon ? "border-2 border-red-500 p-0.5" : ""}`}>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="cursor-pointer text-xs"
                    />
                  </div>
                </div>
              ) : (
                <Input
                  type="url"
                  title="Please enter system icon URL"
                  placeholder="https://example.com/icon.png"
                  value={formData.iconUrl || formData.systemIconUrl}
                  onChange={(e) => handleChange("iconUrl", e.target.value)}
                  onBlur={(e) => {
                    const val = e.target.value.trim();
                    if (!val && !formData.systemIconUrl.trim()) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        icon: "System icon is required.",
                      }));
                    }
                  }}
                  className={fieldErrors.icon ? "border-red-500 border-2" : ""}
                />
              )}
              {fieldErrors.icon && (
                <p className="text-red-500 text-xs font-semibold mt-0.5">
                  {fieldErrors.icon}
                </p>
              )}
            </div>

            {/* Department Access */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-semibold text-foreground">
                Department Access
              </h3>
              <div className="space-y-2">
                <Label>Select departments that can access this system</Label>
                <Select
                  onValueChange={(deptSlug) => {
                    const current = formData.accessDepartments || [];
                    const updated = current.includes(deptSlug)
                      ? current.filter((d) => d !== deptSlug)
                      : [...current, deptSlug];
                    handleChange("accessDepartments", updated);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Applies to all departments unless specific departments are selected" />
                  </SelectTrigger>
                  <SelectContent position="popper" sideOffset={5}>
                    {availableDepartments.map((dept) => {
                      const isSelected = formData.accessDepartments.includes(
                        dept.slug,
                      );
                      return (
                        <SelectItem key={dept.id} value={dept.slug}>
                          <div className="flex items-center justify-between w-full">
                            <span>{dept.name}</span>
                            {isSelected && (
                              <Check className="w-4 h-4 text-primary" />
                            )}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>

                <div className="flex flex-wrap gap-2">
                  {formData.accessDepartments.map((deptSlug) => {
                    const dept = availableDepartments.find(
                      (d) => d.slug === deptSlug,
                    );
                    return (
                      <span
                        key={deptSlug}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-secondary text-secondary-foreground rounded-full text-xs font-medium border border-border shadow-sm"
                      >
                        {dept?.name || deptSlug}
                        <button
                          type="button"
                          onClick={() =>
                            handleChange(
                              "accessDepartments",
                              formData.accessDepartments.filter(
                                (d) => d !== deptSlug,
                              ),
                            )
                          }
                          className="hover:bg-destructive hover:text-destructive-foreground rounded-full transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            <hr className="border-border" />

            {/* ✅ Status Section — radio-style switches */}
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

              {/* ✅ Expanded panel — only when unavailable, custom label INSIDE */}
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
                      onValueChange={(val) =>
                        handleReasonChange(val as UnavailableReason)
                      }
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
                  </div>

                  {/* ✅ Custom label — INSIDE the amber panel, only when "others" */}
                  {formData.unavailableReason === "others" && (
                    <div className="space-y-2">
                      <Label
                        htmlFor="status-custom-label"
                        className="text-sm font-medium"
                      >
                        Custom Status Label{" "}
                        <span className="text-muted-foreground font-normal">
                          ({formData.statusCustomLabel.length}/10)
                        </span>
                      </Label>
                      <Input
                        id="status-custom-label"
                        className="h-10 bg-background"
                        placeholder="e.g., Archived"
                        maxLength={10}
                        value={formData.statusCustomLabel}
                        onChange={(e) =>
                          handleChange("statusCustomLabel", e.target.value)
                        }
                      />
                      {fieldErrors.statusCustomLabel && (
                        <p className="text-red-500 text-xs font-semibold mt-0.5">
                          {fieldErrors.statusCustomLabel}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        This label will be displayed to users in place of the
                        default status text.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center p-4 sm:p-6 border-t border-border bg-background/80 backdrop-blur-md sticky bottom-0 z-20">
            <div>
              {onDelete && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isLoading || isDeleting}
                  className="sm:gap-2"
                  title="Delete System"
                >
                    <Trash2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Delete</span>
                </Button>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="cancel"
                onClick={handleCloseAttempt}
                disabled={isLoading}
                className="sm:gap-2"
              >
                <X className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:inline">Cancel</span>
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !isDirty}
                className={`sm:gap-2 transition ${!isDirty ? "opacity-50 cursor-not-allowed" : ""} bg-blue-600 text-white dark:hover:bg-blue-700`}
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin sm:hidden" />
                ) : (
                  <span className="text-lg leading-none sm:hidden">+</span>
                )}
                <span className="hidden sm:inline">
                  {isLoading ? "Updating..." : "Update System"}
                </span>
              </Button>
            </div>
          </div>
        </form>
      </div>

      {/* Delete Confirm Dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="w-[95%] sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-gray-700 dark:text-gray-200">
            Are you sure you want to delete{" "}
            <span className="font-semibold">{deleteTarget?.title}</span>? This
            action cannot be undone.
          </div>
          <div className="flex flex-col sm:flex-row gap-2 justify-end mt-4">
            <Button
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={isDeleting}
              onClick={async () => {
                if (!deleteTarget || !onDelete) return;
                setIsDeleting(true);
                try {
                  await onDelete(deleteTarget.id);
                  try {
                    const token = localStorage.getItem("accessToken");
                    if (token) {
                      await sendNotification(token, {
                        message: `System "${deleteTarget.title}" has been deleted.`,
                        type: "warning",
                      });
                    }
                  } catch (err) {
                    console.error("Failed to send notification:", err);
                  }
                  handleClose();
                } catch (err) {
                  console.error(err);
                  setError("Failed to delete system.");
                } finally {
                  setIsDeleting(false);
                  setDeleteTarget(null);
                }
              }}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Modal */}
      <EditSystemCancelModal
        isOpen={showCancelModal}
        onClose={handleKeepEditing}
        onConfirm={handleClose}
      />
    </div>
  );
}
