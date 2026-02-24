"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { 
  Camera, 
  Save, 
  User, 
  Mail, 
  Phone, 
  Briefcase 
} from "lucide-react"; 
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import api from "@/src/lib/api"; 
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import ImageCropDialog from "@/components/profile/ImageCropDialog";

type Role = "admin" | "employee" | "it_employee" | "hr_employee";

interface ProfileSettingsProps {
  role: Role;
}

export default function ProfileSettings({ role }: ProfileSettingsProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState<"success" | "error">("success");

  const [currentAvatar, setCurrentAvatar] = useState<string>(""); 
  const [tempAvatar, setTempAvatar] = useState<string>(""); 
  const [pendingAvatarBlob, setPendingAvatarBlob] = useState<Blob | null>(null);

  const [originalFormData, setOriginalFormData] = useState({
    firstName: "",
    lastName: "",
    contact: "",
    avatarSrc: "",
  });

  const toTitleCase = (str: string) => {
    if (!str) return "";
    return str.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
    contact: "",
  });

  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState("");

  const COUNTRIES = [
    { code: "+63", label: "Philippines", flag: "PH", digits: 10 },
    { code: "+1", label: "USA", flag: "US", digits: 10 },
    { code: "+81", label: "Japan", flag: "JP", digits: 10 },
    { code: "+65", label: "Singapore", flag: "SG", digits: 8 },
  ];

  const [country, setCountry] = useState(COUNTRIES[0]);
  const [originalCountry, setOriginalCountry] = useState(COUNTRIES[0]);

  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    roleLabel: "",
    contact: "",
    jobTitle: "",
    avatarSrc: "",
    initials: "",
  });

  const hasChanges = () => {
    const textFieldsChanged = 
      formData.firstName !== originalFormData.firstName ||
      formData.lastName !== originalFormData.lastName ||
      formData.contact !== originalFormData.contact ||
      country.code !== originalCountry.code;
    
    const avatarChanged = tempAvatar !== currentAvatar || pendingAvatarBlob !== null;
    
    return textFieldsChanged || avatarChanged;
  };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await api.get("/auth/me/");
        const user = response.data;

        let rawContact = user.contact || "";
        let matchedCountry = COUNTRIES[0];
        let displayContact = rawContact;

        for (const c of COUNTRIES) {
          if (rawContact.startsWith(c.code)) {
            matchedCountry = c;
            displayContact = rawContact.substring(c.code.length);
            break;
          }
        }
        setCountry(matchedCountry);
        setOriginalCountry(matchedCountry); 

        const avatar = user.profile_picture_url || "";
        
        setCurrentAvatar(avatar);
        setTempAvatar(avatar);

        setOriginalFormData({
          firstName: toTitleCase(user.first_name || ""),
          lastName: toTitleCase(user.last_name || ""),
          contact: displayContact,
          avatarSrc: avatar,
        });

        setFormData({
          email: user.email || "",
          firstName: toTitleCase(user.first_name || ""),
          lastName: toTitleCase(user.last_name || ""),
          roleLabel: user.system_role || "Employee",
          contact: displayContact,
          jobTitle: user.job_title_name || "",
          avatarSrc: avatar,
          initials: `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase(),
        });
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      } finally {
        setIsFetching(false);
      }
    };

    fetchUserData();
  }, []);

  const handleChange = (field: string, value: string) => {
    if (field === "firstName" || field === "lastName") {
      value = value.replace(/\b\w/g, (char) => char.toUpperCase());
    }

    if (field === "contact") {
      if (value.length > country.digits) {
        return;
      }
      if (value !== "" && !/^\d+$/.test(value)) {
        return;
      }
    }

    setFormData((prev) => ({ ...prev, [field]: value }));

    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }

    if (field === "contact" && value.trim() !== "") {
      if (value.length !== country.digits) {
        setErrors((prev) => ({
          ...prev,
          contact: `Phone number must be exactly ${country.digits} digits`,
        }));
      }
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setSuccessMessage("Please select a valid image file.");
      setTimeout(() => setSuccessMessage(""), 3000);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setSuccessMessage("Image size should be less than 5MB.");
      setTimeout(() => setSuccessMessage(""), 3000);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageToCrop(reader.result as string);
      setCropDialogOpen(true);
    };
    reader.readAsDataURL(file);

    e.target.value = "";
  };

  const handleCroppedImage = (croppedImageBlob: Blob) => {
    setCropDialogOpen(false);

    const previewUrl = URL.createObjectURL(croppedImageBlob);

    setTempAvatar(previewUrl);
    setFormData((prev) => ({ ...prev, avatarSrc: previewUrl }));
    setPendingAvatarBlob(croppedImageBlob);

    setImageToCrop("");
  };

  const handleCancel = () => {
    setFormData(prev => ({
      ...prev,
      firstName: originalFormData.firstName,
      lastName: originalFormData.lastName,
      contact: originalFormData.contact,
      avatarSrc: originalFormData.avatarSrc,
    }));
    
    setTempAvatar(currentAvatar);
    setPendingAvatarBlob(null);
    
    setCountry(originalCountry);
    
    setErrors({
      firstName: "",
      lastName: "",
      contact: "",
    });
  };

  const validateForm = (): boolean => {
    const newErrors = {
      firstName: "",
      lastName: "",
      contact: "",
    };

    let isValid = true;

    if (!formData.firstName.trim()) {
      newErrors.firstName = "First Name is required";
      isValid = false;
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = "First Name must be at least 2 characters";
      isValid = false;
    } else if (!/^[a-zA-Z\s]+$/.test(formData.firstName.trim())) {
      newErrors.firstName = "First Name must contain only letters";
      isValid = false;
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last Name is required";
      isValid = false;
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = "Last Name must be at least 2 characters";
      isValid = false;
    } else if (!/^[a-zA-Z\s]+$/.test(formData.lastName.trim())) {
      newErrors.lastName = "Last Name must contain only letters";
      isValid = false;
    }

    if (!formData.contact.trim()) {
      newErrors.contact = "Phone Number is required";
      isValid = false;
    } else if (!/^\d+$/.test(formData.contact.trim())) {
      newErrors.contact = "Phone number must contain only digits";
      isValid = false;
    } else if (formData.contact.trim().length !== country.digits) {
      newErrors.contact = `Phone number must be exactly ${country.digits} digits`;
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      setModalMessage("Please fix the errors before saving.");
      setModalType("error");
      return;
    }

    setIsLoading(true);
    try {
      if (pendingAvatarBlob) {
        const avatarData = new FormData();
        avatarData.append("profile_picture", pendingAvatarBlob, "profile.jpg");
        await api.patch("/auth/me/", avatarData);
      }

      await api.patch("/auth/me/", {
        first_name: formData.firstName,
        last_name: formData.lastName,
        contact: `${country.code}${formData.contact}`,
      });

      const refreshed = await api.get("/auth/me/");
      
      const finalAvatar = refreshed.data.profile_picture_url
        ? `${refreshed.data.profile_picture_url}?t=${Date.now()}`
        : "";

      setCurrentAvatar(finalAvatar);
      setTempAvatar(finalAvatar);
      setPendingAvatarBlob(null);

      setOriginalFormData({
        firstName: toTitleCase(refreshed.data.first_name),
        lastName: toTitleCase(refreshed.data.last_name),
        contact: refreshed.data.contact ? refreshed.data.contact.substring(country.code.length) : "",
        avatarSrc: finalAvatar,
      });

      let matchedCountry = COUNTRIES[0];
      const rawContact = refreshed.data.contact || "";
      for (const c of COUNTRIES) {
        if (rawContact.startsWith(c.code)) {
          matchedCountry = c;
          break;
        }
      }
      setOriginalCountry(matchedCountry);

      setFormData((prev) => ({
        ...prev,
        firstName: toTitleCase(refreshed.data.first_name),
        lastName: toTitleCase(refreshed.data.last_name),
        contact: rawContact ? rawContact.substring(matchedCountry.code.length) : "",
        avatarSrc: finalAvatar,
        initials: `${refreshed.data.first_name?.[0] || ""}${refreshed.data.last_name?.[0] || ""}`.toUpperCase(),
      }));

      window.dispatchEvent(new Event("user-profile-updated"));

      setModalMessage("Profile updated successfully!");
      setModalType("success");
    } catch (error) {
      console.error("Error updating profile", error);
      setModalMessage("Failed to update profile. Please try again.");
      setModalType("error");
    } finally {
      setIsLoading(false);
    }
  };
  
  if (isFetching) {
    return (
      <div className="p-6 text-center text-gray-500">
        Loading profile information...
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors duration-300">
      <div className="p-4 sm:p-6 space-y-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 text-center sm:text-left">
          Personal Information
        </h3>

        <Dialog open={!!modalMessage} onOpenChange={() => setModalMessage("")}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>
                {modalType === "success" ? "Success" : "Error"}
              </DialogTitle>
            </DialogHeader>
            <div
              className={`py-2 text-center ${modalType === "success"
                ? "text-green-700 dark:text-green-200"
                : "text-red-600 dark:text-red-400"
                }`}
            >
              {modalMessage}
            </div>
            <DialogFooter>
              <Button onClick={() => setModalMessage("")}>OK</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-4 mb-30 text-center sm:text-left">
          <div className="relative">
            <Avatar className="w-20 h-20 border-2 border-blue-500">
              <AvatarImage src={tempAvatar} alt={toTitleCase(formData.firstName)} /> 
              <AvatarFallback className="bg-blue-500 text-white text-2xl">
                {formData.initials}
              </AvatarFallback>
            </Avatar>
            <input
              type="file"
              id="avatar-upload"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
              disabled={isLoading}
            />
            <label
              htmlFor="avatar-upload"
              className="absolute bottom-0 right-0 p-1 bg-blue-500 rounded-full text-white shadow-md hover:bg-blue-600 transition-colors cursor-pointer"
            >
              <Camera className="h-4 w-4" />
            </label>
          </div>
          <div>
            <div className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              {toTitleCase(`${formData.firstName} ${formData.lastName}`)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {formData.email}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* First Name */}
          <div className="space-y-2">
            <Label htmlFor="firstName" className="dark:text-gray-300">
              First Name
            </Label>
            <div className="relative">
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => handleChange("firstName", e.target.value)}
                className="pl-10 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100"
              />
              {/* ✅ FIXED: Icon moved AFTER input + z-10 added */}
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none z-10" />
            </div>
            {errors.firstName && (
              <p className="text-sm text-red-600 dark:text-red-400">
                {errors.firstName}
              </p>
            )}
          </div>

          {/* Last Name */}
          <div className="space-y-2">
            <Label htmlFor="lastName" className="dark:text-gray-300">
              Last Name
            </Label>
            <div className="relative">
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => handleChange("lastName", e.target.value)}
                className="pl-10 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100"
              />
              {/* ✅ FIXED: Icon moved AFTER input + z-10 added */}
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none z-10" />
            </div>
            {errors.lastName && (
              <p className="text-sm text-red-600 dark:text-red-400">
                {errors.lastName}
              </p>
            )}
          </div>

          {/* Email (Read Only) */}
          <div className="space-y-2">
            <Label htmlFor="email" className="dark:text-gray-300">
              Email Address
            </Label>
            <div className="relative">
              <Input
                id="email"
                value={formData.email}
                disabled
                className="pl-10 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100 bg-gray-50 text-gray-500"
              />
              {/* ✅ FIXED: Icon moved AFTER input + z-10 added */}
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none z-10" />
            </div>
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <Label htmlFor="phoneNumber" className="dark:text-gray-300">
              Phone Number
            </Label>
            <div className="flex gap-2">
              <Select
                value={country.code}
                onValueChange={(val) => {
                  const selected = COUNTRIES.find((c) => c.code === val)!;
                  setCountry(selected);
                  setFormData((prev) => ({ ...prev, contact: "" }));
                  setErrors((prev) => ({ ...prev, contact: "" }));
                }}
              >
                <SelectTrigger className="w-[130px] dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="dark:bg-gray-800 dark:border-gray-700">
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c.code} value={c.code} className="dark:text-gray-100 dark:focus:bg-gray-700">
                      <span className="flex items-center gap-2">
                        <span className="font-semibold text-xs">{c.flag}</span>
                        <span>{c.code}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="relative w-full">
                <Input
                  id="phoneNumber"
                  value={formData.contact}
                  onChange={(e) => handleChange("contact", e.target.value)}
                  placeholder={`Enter ${country.digits}-digit number`}
                  className="pl-10 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100"
                />
                {/* ✅ FIXED: Icon moved AFTER input + z-10 added */}
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none z-10" />
              </div>
            </div>
            {errors.contact && (
              <p className="text-sm text-red-600 dark:text-red-400">
                {errors.contact}
              </p>
            )}
          </div>

          {/* Job Title (Read Only) */}
          <div className="space-y-2">
            <Label htmlFor="jobTitle" className="dark:text-gray-300">
              Job Title
            </Label>
            <div className="relative">
              <Input
                id="jobTitle"
                value={formData.jobTitle}
                disabled
                className="pl-10 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
              />
              {/* ✅ FIXED: Icon moved AFTER input + z-10 added */}
              <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none z-10" />
            </div>
          </div>
        </div>

        <div className="py-4 flex flex-col-reverse sm:flex-row justify-end gap-3 sm:gap-4 transition-colors">
          {hasChanges() && (
            <Button
              variant="outline"
              onClick={handleCancel}
              className="w-full sm:w-auto dark:border-gray-600 dark:text-gray-300"
            >
              Cancel
            </Button>
          )}
          <Button
            variant="confirm"
            onClick={handleSave}
            disabled={isLoading}
          >
            <Save className="w-4 h-4 mr-2" />
            {isLoading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <ImageCropDialog
        open={cropDialogOpen}
        imageSrc={imageToCrop}
        onCropComplete={handleCroppedImage}
        onClose={() => setCropDialogOpen(false)}
      />
    </div>
  );
}