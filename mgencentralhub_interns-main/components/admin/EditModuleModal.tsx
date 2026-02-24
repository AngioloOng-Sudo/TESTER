"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { X } from "lucide-react";
import { System } from "@/src/types/system";
import api from "@/src/lib/api";

export type ModuleUpdateData = {
  name: string;
  description: string;
  category: string;
  module_type: "core" | "feature" | "admin";
  client_route: string;
  admin_route: string;
  api_prefix: string;
  is_active: boolean;
  system_icon_url: string;
  system_icon_path: string | null;
};

interface EditModuleModalProps {
  isOpen: boolean;
  module: System | null;
  onClose: () => void;
  onSubmit: (data: ModuleUpdateData) => Promise<void>;
}

export default function EditModuleModal({
  isOpen,
  module,
  onClose,
  onSubmit,
}: EditModuleModalProps) {
  const [formData, setFormData] = useState<ModuleUpdateData>({
    name: "",
    description: "",
    category: "System Modules",
    module_type: "feature",
    client_route: "",
    admin_route: "",
    api_prefix: "",
    is_active: true,
    system_icon_url: "",
    system_icon_path: null,
  });

  const [iconMode, setIconMode] = useState<"upload" | "url">("upload");
  const [iconFile, setIconFile] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!module) return;

    setFormData({
      name: module.title || "",
      description: module.description || "",
      category:
        typeof module.category === "string"
          ? module.category
          : "System Modules",
      module_type: module.moduleType || "feature",
      client_route: module.clientRoute || "",
      admin_route: module.adminRoute || "",
      api_prefix: module.apiPrefix || "",
      is_active: module.isActive ?? true,
      system_icon_url: module.system_icon_url || "",
      system_icon_path: module.system_icon_path || null,
    });

    if (module.system_icon_url) {
      setIconPreview(module.system_icon_url);
      setIconMode("url");
    }
  }, [module]);

  // Prevent body scroll when modal is open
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setIconFile(file);

    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setIconPreview(previewUrl);
      setFormData((prev) => ({
        ...prev,
        system_icon_url: "",
        system_icon_path: null,
      }));
    } else {
      setIconPreview("");
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    
    try {
      let finalIconUrl = formData.system_icon_url;
      let finalIconPath = formData.system_icon_path;

      if (iconMode === "upload" && iconFile) {
        const token = localStorage.getItem("accessToken");
        if (!token) throw new Error("No token");

        const fd = new FormData();
        fd.append("icon", iconFile);

        const { data } = await api.post("/inventory/upload-system-icon/", fd);
        finalIconUrl = data.iconUrl;
        finalIconPath = data.iconPath;
      }

      await onSubmit({
        ...formData,
        system_icon_url: finalIconUrl,
        system_icon_path: finalIconPath,
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen || !module) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-xl w-[100%] pr-2 overflow-hidden max-w-lg max-h-[90vh] overflow-y-auto border border-border [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-border sticky top-0 bg-background z-50">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Edit Module
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Update module configuration and settings.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">
            {/* Module Name & Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="module-name">
                  Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="module-name"
                  placeholder="e.g., Client Marketplace"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="module-category">Category</Label>
                <Input
                  id="module-category"
                  placeholder="e.g., E-Commerce"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="module-description">Description</Label>
              <textarea
                id="module-description"
                className={`w-full border border-input rounded-md p-2 bg-background text-foreground text-sm resize-none h-20`}
                placeholder="Describe the module and its purpose..."
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
              />
            </div>

            {/* -------------------------------------------------- */}
            {/* MODULE ICON SELECTION */}
            {/* -------------------------------------------------- */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-semibold text-foreground">
                • Module Icon
              </h3>
              <div className="space-y-3">
                <Label>Icon Source</Label>
                
                <div className="flex gap-4 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="iconMode"
                      checked={iconMode === "upload"}
                      onChange={() => {
                        setIconMode("upload");
                        setFormData((p) => ({
                          ...p,
                          system_icon_url: "",
                          system_icon_path: null,
                        }));
                      }}
                      className="accent-blue-600"
                    />
                    Upload new image
                  </label>

                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="iconMode"
                      checked={iconMode === "url"}
                      onChange={() => {
                        setIconMode("url");
                        setIconFile(null);
                        if (iconPreview.startsWith("blob:")) {
                          URL.revokeObjectURL(iconPreview);
                          setIconPreview("");
                        }
                      }}
                      className="accent-blue-600"
                    />
                    Use image URL
                  </label>
                </div>

                {(iconPreview || formData.system_icon_url) && (
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-md">
                    <div className="w-12 h-12 border rounded-md overflow-hidden bg-background">
                      <img
                        src={iconPreview || formData.system_icon_url}
                        className="w-full h-full object-contain"
                        alt="Module icon preview"
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      Current module icon
                    </span>
                  </div>
                )}

                {iconMode === "upload" && (
                  <Input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleFileChange}
                  />
                )}

                {iconMode === "url" && (
                  <Input
                    type="url"
                    placeholder="https://example.com/icon.png"
                    value={formData.system_icon_url}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        system_icon_url: e.target.value,
                        system_icon_path: null,
                      }))
                    }
                  />
                )}
              </div>
            </div>

            {/* Module Type & Category */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-semibold text-foreground">
                • Module Configuration
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="module-type">Module Type</Label>
                  <Select
                    value={formData.module_type}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        module_type: value as ModuleUpdateData["module_type"],
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent position="popper" sideOffset={5}>
                      <SelectItem value="core">Core</SelectItem>
                      <SelectItem value="feature">Feature</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Routes Configuration */}
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-semibold text-foreground">
                • Routes & API
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="client-route">Client Route</Label>
                  <Input
                    id="client-route"
                    placeholder="e.g., /client/marketplace"
                    value={formData.client_route}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        client_route: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="admin-route">Admin Route</Label>
                  <Input
                    id="admin-route"
                    placeholder="e.g., /admin/marketplace"
                    value={formData.admin_route}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        admin_route: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="api-prefix">API Prefix</Label>
                <Input
                  id="api-prefix"
                  placeholder="e.g., /api/marketplace/"
                  value={formData.api_prefix}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      api_prefix: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            {/* Module Active Switch */}
            <div className="flex items-center justify-between space-x-2 p-4 border rounded-md">
              <Label htmlFor="is-active" className="cursor-pointer">
                Module Active
              </Label>
              <Switch
                id="is-active"
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, is_active: checked }))
                }
                className="data-[state=checked]:bg-blue-600 [&_span]:bg-white"
              />
            </div>
          </div>

          {/* Actions - Footer */}
          <div className="flex justify-between items-center p-6 border-t border-border sticky bottom-0 bg-background z-50">
            <div />
            <div className="flex gap-3">
              <Button
                type="button"
                variant="cancel"
                onClick={onClose}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                variant="confirm"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}