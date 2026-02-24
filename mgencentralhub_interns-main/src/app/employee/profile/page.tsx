"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Save,
  User,
  Shield,
  Bell,
  Settings,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  X,
  Undo2,
  Moon,
  Globe,
  Clock,
  LogOut,
  Smartphone,
  Phone,
  ChevronDown,
  Chrome,
  ArrowLeft,
  Mail,
  Briefcase,
  Info,
  AlertCircle,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBreadcrumb } from "@/src/hooks/useBreadcrumb";
import EmployeeBreadcrumb from "@/components/employee/EmployeeBreadcrumb";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api from "@/src/lib/api";
import ImageCropDialog from "@/components/profile/ImageCropDialog";
import { useTheme } from "@/components/useTheme";
import { useToast } from "@/src/hooks/use-toast";

// --- Types ---
interface UserData {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  contact: string | null;
  profile_picture: string | null;
  system_role: string;
  job_title_name?: string;
}

// Validation types
interface ValidationErrors {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

interface NotificationPreferenceData {
  allowPushNotifications: boolean;
  allowEmailNotifications: boolean;
}

// Country configuration
const COUNTRIES = [
  { code: "+63", label: "Philippines", flag: "PH", mobileDigits: 10, landlineDigits: 8 },
  { code: "+1", label: "USA", flag: "US", mobileDigits: 10, landlineDigits: 9 },
  { code: "+81", label: "Japan", flag: "JP", mobileDigits: 10, landlineDigits: 9 },
  { code: "+65", label: "Singapore", flag: "SG", mobileDigits: 8, landlineDigits: 8 },
];

// --- Phone Type ---
type PhoneType = "mobile" | "landline";

// --- VALIDATION CONSTANTS & FUNCTIONS ---
const NAME_MAX_LENGTH = 20;
const NAME_REGEX = /^[a-zA-Z\s'-]*$/; // Only letters, spaces, hyphen, apostrophe

const validateName = (name: string, fieldName: string): string | undefined => {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return `${fieldName} is required`;
  }

  if (trimmedName.length > NAME_MAX_LENGTH) {
    return `${fieldName} must not exceed ${NAME_MAX_LENGTH} characters`;
  }

  if (!NAME_REGEX.test(name)) {
    return `${fieldName} can only contain letters, spaces, hyphens, and apostrophes`;
  }

  return undefined;
};

const getMaxDigits = (t: PhoneType, c: typeof COUNTRIES[0]) =>
  t === "mobile" ? c.mobileDigits : c.landlineDigits;

const validatePhone = (
  value: string,
  type: PhoneType,
  country: typeof COUNTRIES[0]
): string | undefined => {
  // Make it optional - return no error if empty
  if (!value) return "Phone number is required";

  const requiredDigits = type === "mobile" ? country.mobileDigits : country.landlineDigits;

  if (value.length !== requiredDigits) {
    return `${type === "mobile" ? "Mobile" : "Landline"} number must be exactly ${requiredDigits} digits`;
  }

  return undefined;
};

// --- MAIN COMPONENT ---
export default function EmployeeProfilePage() {
  const router = useRouter();
  useBreadcrumb("Profile");

  // FIXED: Set role strictly to employee for this page
  const PAGE_ROLE = "employee";

  const [activeTab, setActiveTab] = useState("profile");
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingNotifications, setIsSavingNotifications] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Display success message using toast instead
  const { toast } = useToast()
  useEffect(() => {
    if (!successMessage.trim()) return
    toast({ title: "Success", description: successMessage, variant: "success" })
  }, [successMessage])

  // Theme Hook
  const { theme, toggleTheme } = useTheme();
  const darkMode = theme === "dark";

  // Data States
  const [originalUserData, setOriginalUserData] = useState<UserData | null>(null);
  const [user, setUser] = useState<UserData | null>(null);

  const [originalFormData, setOriginalFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    contact: "",
    jobTitle: "",
  });

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    contact: "",
    jobTitle: "",
  });

  // NEW: Separate state for displayed/saved profile (used in Profile Summary card)
  const [displayProfile, setDisplayProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  const [country, setCountry] = useState(COUNTRIES[0]);
  const [originalCountry, setOriginalCountry] = useState(COUNTRIES[0]);

  // Phone state and custom dropdown refs
  const [phoneType, setPhoneType] = useState<PhoneType>("mobile");
  const [originalPhoneType, setOriginalPhoneType] = useState<PhoneType>("mobile");
  const [phoneTypeOpen, setPhoneTypeOpen] = useState(false);
  const [countrySelectOpen, setCountrySelectOpen] = useState(false);
  const phoneTypeRef = useRef<HTMLDivElement>(null);
  const countrySelectRef = useRef<HTMLDivElement>(null);
  const [phoneError, setPhoneError] = useState("");

  // Password Form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Notifications
  const [originalNotifications, setOriginalNotifications] = useState({
    emailUpdates: true,
    pushNotifications: true,
  });

  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    pushNotifications: true,
  });

  // Avatar States
  const [currentAvatar, setCurrentAvatar] = useState<string>("");
  const [tempAvatar, setTempAvatar] = useState<string>("");
  const [pendingAvatarBlob, setPendingAvatarBlob] = useState<Blob | null>(null);
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState("");

  // --- Helpers ---
  const toTitleCase = (str: string) => {
    if (!str) return "";
    return str.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const hasProfileChanges = () => {
    const textChanged =
      formData.firstName !== originalFormData.firstName ||
      formData.lastName !== originalFormData.lastName ||
      formData.contact !== originalFormData.contact ||
      country.code !== originalCountry.code ||
      phoneType !== originalPhoneType;

    const avatarChanged =
      pendingAvatarBlob !== null || tempAvatar !== currentAvatar;

    return textChanged || avatarChanged;
  };

  const hasNotificationChanges = () => {
    return (
      notifications.emailUpdates !== originalNotifications.emailUpdates ||
      notifications.pushNotifications !==
      originalNotifications.pushNotifications
    );
  };

  // Check if form has validation errors
  const hasValidationErrors = () => {
    return Object.keys(validationErrors).length > 0;
  };

  // --- Effects ---
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setIsFetching(true);
        const profileResponse = await api.get("/auth/me/");
        const userData = profileResponse.data;

        // Parse phone number
        let rawContact = userData.contact || "";
        let matchedCountry = COUNTRIES[0];
        let displayContact = rawContact;

        for (const c of COUNTRIES) {
          if (rawContact.startsWith(c.code)) {
            matchedCountry = c;
            displayContact = rawContact.substring(c.code.length);
            break;
          }
        }

        // Detect saved phone type based on digit count
        let detectedPhoneType: PhoneType = "mobile";
        if (displayContact) {
          if (displayContact.length === matchedCountry.landlineDigits &&
            displayContact.length !== matchedCountry.mobileDigits) {
            detectedPhoneType = "landline";
          } else if (displayContact.length === matchedCountry.mobileDigits) {
            detectedPhoneType = "mobile";
          } else if (displayContact[0] !== "9") {
            // Mobile numbers must start with 9; if not, treat as landline
            detectedPhoneType = "landline";
          }
        }

        const avatar = userData.profile_picture_url || "";

        // Set Data
        setOriginalUserData(userData);
        setUser(userData);
        setCountry(matchedCountry);
        setOriginalCountry(matchedCountry);
        setPhoneType(detectedPhoneType);
        setOriginalPhoneType(detectedPhoneType);

        setCurrentAvatar(avatar);
        setTempAvatar(avatar);

        const formValues = {
          firstName: toTitleCase(userData.first_name || ""),
          lastName: toTitleCase(userData.last_name || ""),
          email: userData.email || "",
          contact: displayContact,
          jobTitle: userData.job_title_name || "",
        };

        setFormData(formValues);
        setOriginalFormData(formValues);

        // Validate phone on initial load
        const initialPhoneErr = validatePhone(displayContact, detectedPhoneType, matchedCountry);
        if (initialPhoneErr) {
          setValidationErrors(prev => ({ ...prev, phone: initialPhoneErr }));
        }

        // NEW: Set display profile (shown in Profile Summary)
        setDisplayProfile({
          firstName: toTitleCase(userData.first_name || ""),
          lastName: toTitleCase(userData.last_name || ""),
          email: userData.email || "",
        });

      } catch (error) {
        console.error("Failed to fetch user profile", error);
      } finally {
        setIsFetching(false);
      }

      try {
        const preferencesResponse = await api.get("/notifications/preferences/");
        const preferenceData = preferencesResponse.data as NotificationPreferenceData;
        const fetchedNotifications = {
          emailUpdates: !!preferenceData.allowEmailNotifications,
          pushNotifications: !!preferenceData.allowPushNotifications,
        };
        setNotifications(fetchedNotifications);
        setOriginalNotifications(fetchedNotifications);
      } catch (error) {
        console.error("Failed to fetch notification preferences", error);
      }
    };

    fetchUserProfile();
  }, []);

  // Close custom dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (phoneTypeRef.current && !phoneTypeRef.current.contains(e.target as Node)) {
        setPhoneTypeOpen(false);
      }
      if (countrySelectRef.current && !countrySelectRef.current.contains(e.target as Node)) {
        setCountrySelectOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Re-validate phone whenever type or country changes
  useEffect(() => {
    const err = validatePhone(formData.contact, phoneType, country);
    setPhoneError(err || "");
    setValidationErrors(prev => {
      const next = { ...prev };
      if (err) next.phone = err;
      else delete next.phone;
      return next;
    });
  }, [phoneType, country, formData.contact]);

  // --- Handlers ---

  const handleFormChange = (field: string, value: string) => {
    // Handle name fields with validation
    if (field === "firstName" || field === "lastName") {
      // Remove leading/trailing spaces during typing
      const trimmedValue = value.trim();

      // Check if it exceeds max length
      if (trimmedValue.length > NAME_MAX_LENGTH) {
        return; // Don't update if exceeds max length
      }

      // Only allow valid characters
      if (value !== "" && !NAME_REGEX.test(value)) {
        return; // Don't update if contains invalid characters
      }

      // Title case the input
      const titleCased = value.replace(/\b\w/g, (char) => char.toUpperCase());

      // Update form data
      setFormData(prev => ({ ...prev, [field]: titleCased }));

      // Real-time validation
      const fieldLabel = field === "firstName" ? "First name" : "Last name";
      const error = validateName(titleCased, fieldLabel);

      setValidationErrors(prev => {
        const newErrors = { ...prev };
        if (error) {
          newErrors[field as keyof ValidationErrors] = error;
        } else {
          delete newErrors[field as keyof ValidationErrors];
        }
        return newErrors;
      });

      return;
    }

    // Handle contact field
    if (field === "contact") {
      setFormData(prev => ({ ...prev, contact: value }));
      const err = validatePhone(value, phoneType, country);
      setPhoneError(err || "");
      setValidationErrors(prev => {
        const next = { ...prev };
        if (err) next.phone = err;
        else delete next.phone;
        return next;
      });
      return;
    }

    setPhoneError("");
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePhoneTypeChange = (type: PhoneType) => {
    setPhoneType(type);
    setPhoneTypeOpen(false);

    const maxDigits = getMaxDigits(type, country);
    setFormData(prev => ({...prev,contact: "",}));

    const err = "Phone number is required";
    setPhoneError(err);
    setValidationErrors(prev => ({ ...prev, phone: err }));
    
  };

  const handleCountryChange = (val: string) => {
    const selected = COUNTRIES.find((c) => c.code === val)!;
    setCountry(selected);
    const maxDigits = getMaxDigits(phoneType, selected);
    setFormData(prev => ({
      ...prev,
      contact: prev.contact.slice(0, maxDigits),
    }));
    setPhoneError("");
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
    setPendingAvatarBlob(croppedImageBlob);
    setImageToCrop("");
  };
  
  const handleCancelChanges = () => {
    setFormData({ ...originalFormData });
    setCountry(originalCountry);
    setPhoneType(originalPhoneType);
    setTempAvatar(currentAvatar);
    setPendingAvatarBlob(null);
    const cancelPhoneErr = validatePhone(originalFormData.contact, originalPhoneType, originalCountry);
    setPhoneError(cancelPhoneErr || "");
    setValidationErrors(cancelPhoneErr ? { phone: cancelPhoneErr } : {});
    setSuccessMessage("Changes cancelled");
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  const handleSaveProfile = async () => {
    // Validate all fields before submission
    const firstNameError = validateName(formData.firstName, "First name");
    const lastNameError = validateName(formData.lastName, "Last name");

    if (firstNameError || lastNameError) {
      setValidationErrors({
        firstName: firstNameError,
        lastName: lastNameError,
      });
      setSuccessMessage("Please fix validation errors before saving");
      setTimeout(() => setSuccessMessage(""), 3000);
      return;
    }

    // Check for phone error first
    const phoneValidationError = validatePhone(formData.contact, phoneType, country);
    if (phoneValidationError) {
      setPhoneError(phoneValidationError);
      setValidationErrors(prev => ({ ...prev, phone: phoneValidationError }));
      setSuccessMessage(`Failed to update: ${phoneValidationError}`);
      setTimeout(() => setSuccessMessage(""), 3000);
      return;
    }

    setIsLoading(true);
    try {
      // 1. Upload Avatar
      if (pendingAvatarBlob) {
        const form = new FormData();
        form.append("profile_picture", pendingAvatarBlob, "profile.jpg");
        await api.patch("/auth/me/", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      // 2. Update Details (trim values before sending)
      await api.patch("/auth/me/", {
        first_name: formData.firstName.trim(),
        last_name: formData.lastName.trim(),
        contact: formData.contact ? `${country.code}${formData.contact}` : "",
      });

      // 3. Refresh Data
      const refreshed = await api.get("/auth/me/");
      const userData = refreshed.data;

      // Cache bust avatar
      const finalAvatar = userData.profile_picture_url
        ? `${userData.profile_picture_url}?t=${Date.now()}`
        : "";

      setUser(userData);
      setCurrentAvatar(finalAvatar);
      setTempAvatar(finalAvatar);
      setPendingAvatarBlob(null);

      // Trigger global update event for Navbar
      window.dispatchEvent(new Event("user-profile-updated"));

      // Update original states
      setOriginalUserData(userData);

      let rawContact = userData.contact || "";
      let matchedCountry = COUNTRIES[0];
      let displayContact = rawContact;
      for (const c of COUNTRIES) {
        if (rawContact.startsWith(c.code)) {
          matchedCountry = c;
          displayContact = rawContact.substring(c.code.length);
          break;
        }
      }

      const newFormValues = {
        firstName: toTitleCase(userData.first_name),
        lastName: toTitleCase(userData.last_name),
        email: userData.email,
        contact: displayContact,
        jobTitle: userData.job_title_name || "",
      };

      setFormData(newFormValues);
      setOriginalFormData(newFormValues);
      setOriginalCountry(matchedCountry);
      setOriginalPhoneType(phoneType);
      setValidationErrors({});

      // NEW: Update display profile ONLY after successful save
      setDisplayProfile({
        firstName: toTitleCase(userData.first_name),
        lastName: toTitleCase(userData.last_name),
        email: userData.email,
      });

      setSuccessMessage("Profile updated successfully");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err) {
      console.error(err);
      setSuccessMessage("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setSuccessMessage("New passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      await api.post("/auth/change-password/", {
        old_password: passwordForm.currentPassword,
        new_password: passwordForm.newPassword,
        confirm_new_password: passwordForm.confirmPassword,
      });

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setSuccessMessage("Password changed successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error: any) {
      console.error("Error changing password", error);
      const msg =
        error.response?.data?.old_password?.[0] || "Failed to change password";
      setSuccessMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveNotifications = async () => {
    setIsSavingNotifications(true);
    try {
      const response = await api.patch("/notifications/preferences/", {
        allowPushNotifications: notifications.pushNotifications,
        allowEmailNotifications: notifications.emailUpdates,
      });

      const preferenceData = response.data as NotificationPreferenceData;
      const savedNotifications = {
        emailUpdates: !!preferenceData.allowEmailNotifications,
        pushNotifications: !!preferenceData.allowPushNotifications,
      };
      setNotifications(savedNotifications);
      setOriginalNotifications(savedNotifications);
      setSuccessMessage("Notification preferences updated");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Failed to update notification preferences", error);
      setSuccessMessage("Failed to update notification preferences");
      setTimeout(() => setSuccessMessage(""), 3000);
    } finally {
      setIsSavingNotifications(false);
    }
  };

  // NEW: Use displayProfile for initials instead of formData
  const initials = displayProfile.firstName && displayProfile.lastName
    ? `${displayProfile.firstName[0]}${displayProfile.lastName[0]}`
    : "U";

  // --- Render ---

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <Navbar role={PAGE_ROLE} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
        <EmployeeBreadcrumb className="mb-4" />

        {/* Page Header - Based on Employee Management */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-start space-y-4 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
            <div className="space-y-1 w-full sm:w-auto text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
                  Profile & Settings
                </h1>

                {/* Info Icon with Tooltip - Hidden on mobile, visible on sm+ */}
                <div className="relative group hidden sm:flex items-center">
                  <Info className="h-5 w-5 text-gray-400 hover:text-gray-900 dark:hover:text-white cursor-help transition-colors" />

                  {/* Tooltip Content */}
                  <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 w-max max-w-[250px] px-3 py-2 bg-gray-800 text-white text-xs rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                    Manage your employee account information and preferences
                    {/* Arrow */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 -ml-1 border-4 border-transparent border-r-gray-800"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar - Profile Summary */}
          <div className="lg:col-span-1">
            <Card className="lg:sticky lg:top-28 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="relative">
                    <Avatar className="h-24 w-24 border-4 border-blue-100 dark:border-blue-900">
                      <AvatarImage src={tempAvatar} alt={displayProfile.firstName} />
                      <AvatarFallback className="bg-blue-600 text-white text-2xl">
                        {initials}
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
                      className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-full text-white shadow-md hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                      <Camera className="h-4 w-4" />
                    </label>
                  </div>

                  <div className="break-words w-full">
                    {/* NEW: Use displayProfile instead of formData */}
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                      {displayProfile.firstName} {displayProfile.lastName}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-2 break-all">
                      {displayProfile.email}
                    </p>
                    {/* Role Badge */}
                    <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 hover:bg-blue-100">
                      {toTitleCase(user?.system_role || PAGE_ROLE)}
                    </Badge>
                  </div>

                  <Separator />

                  <div className="w-full text-left space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        Status
                      </span>
                      <span className="text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>{" "}
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="flex w-full mb-8 h-12 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                {/* Responsive Tabs: Icons on Mobile, Text on Desktop */}
                <TabsTrigger
                  value="profile"
                  className="flex flex-1 items-center justify-center gap-2 h-full data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm rounded-lg transition-all"
                >
                  <User className="h-4 w-4 shrink-0 md:hidden" />
                  <span className="hidden md:inline">Profile</span>
                </TabsTrigger>
                <TabsTrigger
                  value="notifications"
                  className="flex flex-1 items-center justify-center gap-2 h-full data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm rounded-lg transition-all"
                >
                  <Bell className="h-4 w-4 shrink-0 md:hidden" />
                  <span className="hidden md:inline">Notifications</span>
                </TabsTrigger>
                <TabsTrigger
                  value="preferences"
                  className="flex flex-1 items-center justify-center gap-2 h-full data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700 data-[state=active]:shadow-sm rounded-lg transition-all"
                >
                  <Settings className="h-4 w-4 shrink-0 md:hidden" />
                  <span className="hidden md:inline">Preferences</span>
                </TabsTrigger>
              </TabsList>

              {/* --- PROFILE TAB --- */}
              <TabsContent
                value="profile"
                className="space-y-6 animate-in fade-in-50 duration-300"
              >
                <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                  <CardHeader className="text-center md:text-left">
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>
                      Update your personal details
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* First Name */}
                      <div className="space-y-2">
                        <Label htmlFor="firstName">
                          First Name <span className="text-red-500">*</span>
                        </Label>
                        <div className="relative">
                          <Input
                            id="firstName"
                            value={formData.firstName}
                            onChange={(e) => handleFormChange("firstName", e.target.value)}
                            className={`pl-10 bg-white dark:bg-gray-950 ${validationErrors.firstName
                              ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                              : ''
                              }`}
                            maxLength={NAME_MAX_LENGTH}
                            placeholder="Enter first name"
                          />
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
                        </div>
                        {validationErrors.firstName && (
                          <div className="flex items-center gap-1 text-red-500 text-sm mt-1">
                            <AlertCircle className="h-3.5 w-3.5" />
                            <span>{validationErrors.firstName}</span>
                          </div>
                        )}
                        <p className="text-xs text-gray-500">
                          {formData.firstName.trim().length}/{NAME_MAX_LENGTH} characters
                        </p>
                      </div>

                      {/* Last Name */}
                      <div className="space-y-2">
                        <Label htmlFor="lastName">
                          Last Name <span className="text-red-500">*</span>
                        </Label>
                        <div className="relative">
                          <Input
                            id="lastName"
                            value={formData.lastName}
                            onChange={(e) => handleFormChange("lastName", e.target.value)}
                            className={`pl-10 bg-white dark:bg-gray-950 ${validationErrors.lastName
                              ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                              : ''
                              }`}
                            maxLength={NAME_MAX_LENGTH}
                            placeholder="Enter last name"
                          />
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
                        </div>
                        {validationErrors.lastName && (
                          <div className="flex items-center gap-1 text-red-500 text-sm mt-1">
                            <AlertCircle className="h-3.5 w-3.5" />
                            <span>{validationErrors.lastName}</span>
                          </div>
                        )}
                        <p className="text-xs text-gray-500">
                          {formData.lastName.trim().length}/{NAME_MAX_LENGTH} characters
                        </p>
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="email">Email Address</Label>
                        <div className="relative">
                          <Input
                            id="email"
                            value={formData.email}
                            disabled
                            className="pl-10 bg-gray-50 dark:bg-gray-800 text-gray-500 cursor-not-allowed break-all"
                          />
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                        </div>
                        <p className="text-xs text-gray-500">
                          Email cannot be changed. Contact Admin for assistance.
                        </p>
                      </div>

                      {/* Phone Number with Custom Country Selector + Mobile/Landline toggle */}
                      <div className="space-y-2 md:col-span-2 relative z-50">
                        <Label htmlFor="contact">Phone Number</Label>
                        <div className="flex gap-2 overflow-visible">

                          {/* Custom Country code selector */}
                          <div className="relative flex-shrink-0 h-10 z-50" ref={countrySelectRef}>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setCountrySelectOpen(prev => !prev);
                                setPhoneTypeOpen(false); // Make sure the other dropdown closes
                              }}
                              className="flex items-center justify-between gap-1 w-[100px] h-10 px-3 rounded-md border border-input bg-white dark:bg-gray-950 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors focus:outline-none"
                            >
                              <span className="flex items-center gap-2">
                                <span className="font-semibold text-xs">{country.flag}</span>
                                <span className="text-sm text-gray-900 dark:text-gray-100">{country.code}</span>
                              </span>
                              <ChevronDown className="h-4 w-4 opacity-50 text-gray-500" />
                            </button>

                            {countrySelectOpen && (
                              <div className="absolute top-full left-0 mt-1 w-[130px] bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 overflow-hidden">
                                {COUNTRIES.map((c) => (
                                  <button
                                    key={c.code}
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleCountryChange(c.code);
                                      setCountrySelectOpen(false);
                                    }}
                                    className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors
                                      ${country.code === c.code ? "text-gray-900 dark:text-white font-bold" : "text-gray-500 dark:text-gray-400"}`}
                                  >
                                    <span className="font-semibold text-xs">{c.flag}</span>
                                    <span>{c.code}</span>
                                    {country.code === c.code && <span className="ml-auto text-gray-900 dark:text-white">✓</span>}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Text input container */}
                          <div className="flex-1 min-w-0 z-40">
                            <div className={`flex items-center h-10 rounded-md border bg-white dark:bg-gray-950 overflow-visible ${phoneError ? "border-red-500" : "border-input"}`}>

                              {/* ── Phone type dropdown (left side of the field) ── */}
                              <div className="relative flex-shrink-0" ref={phoneTypeRef}>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    setPhoneTypeOpen(prev => !prev);
                                    setCountrySelectOpen(false); // Make sure the other dropdown closes
                                  }}
                                  className="flex items-center gap-1 h-10 px-3 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 transition-colors focus:outline-none rounded-l-md"
                                  title={phoneType === "mobile" ? "Mobile" : "Landline"}
                                >
                                  {phoneType === "mobile"
                                    ? <Smartphone className="h-4 w-4" />
                                    : <Phone className="h-4 w-4" />
                                  }
                                  <ChevronDown className="h-3 w-3" />
                                </button>

                                {/* Dropdown menu */}
                                {phoneTypeOpen && (
                                  <div className="absolute top-full left-0 mt-1 w-36 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 overflow-hidden">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        handlePhoneTypeChange("mobile");
                                      }}
                                      className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors
                                        ${phoneType === "mobile" ? "text-gray-900 dark:text-white font-bold" : "text-gray-500 dark:text-gray-400"}`}
                                    >
                                      <Smartphone className="h-4 w-4" />
                                      Mobile
                                      {phoneType === "mobile" && <span className="ml-auto text-gray-900 dark:text-white">✓</span>}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        handlePhoneTypeChange("landline");
                                      }}
                                      className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors
                                        ${phoneType === "landline" ? "text-gray-900 dark:text-white font-bold" : "text-gray-500 dark:text-gray-400"}`}
                                    >
                                      <Phone className="h-4 w-4" />
                                      Landline
                                      {phoneType === "landline" && <span className="ml-auto text-gray-900 dark:text-white">✓</span>}
                                    </button>
                                  </div>
                                )}
                              </div>

                              {/* Divider between icon and text */}
                              <div className="w-px h-5 bg-gray-200 dark:bg-gray-700 flex-shrink-0" />

                              {/* ── Text input (right side of the field) ── */}
                              <input
                                id="contact"
                                value={formData.contact}
                                onChange={(e) => {
                                  let value = e.target.value.replace(/[^0-9]/g, "");
                                  if (phoneType === "mobile") {
                                    if (value.length > 0 && value[0] !== "9") return;
                                  }
                                  const maxDigits = getMaxDigits(phoneType, country);
                                  if (value.length <= maxDigits) {
                                    handleFormChange("contact", value);
                                  }
                                }}
                                placeholder={
                                  phoneType === "mobile"
                                    ? `9XXXXXXXXX (${country.mobileDigits} digits)`
                                    : `Enter ${country.landlineDigits}-digit landline`
                                }
                                className="flex-1 h-full px-3 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none min-w-0"
                              />
                            </div>

                            {/* Hint text */}
                            <p className="text-xs text-gray-400 mt-1">
                              {phoneType === "mobile"
                                ? `Must start with 9 · ${country.mobileDigits} digits total`
                                : `Enter Phone/Landline Number`
                              }
                            </p>

                            {phoneError && (
                              <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                <AlertCircle className="h-3.5 w-3.5" />
                                {phoneError}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                      {hasProfileChanges() && (
                        <Button
                          variant="cancel"
                          onClick={handleCancelChanges}
                          disabled={isLoading}
                          className="gap-2"
                        >
                          Cancel
                        </Button>
                      )}
                      <Button
                        onClick={handleSaveProfile}
                        disabled={isLoading || !hasProfileChanges() || hasValidationErrors()}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        {isLoading ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* --- SECURITY TAB --- */}
              <TabsContent
                value="security"
                className="space-y-6 animate-in fade-in-50 duration-300"
              >
                <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                  <CardHeader className="text-center md:text-left">
                    <CardTitle>Change Password</CardTitle>
                    <CardDescription>
                      Update your account password
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Current Password */}
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <div className="relative">
                        <Input
                          id="currentPassword"
                          type={showPassword ? "text" : "password"}
                          value={passwordForm.currentPassword}
                          onChange={(e) =>
                            setPasswordForm((p) => ({
                              ...p,
                              currentPassword: e.target.value,
                            }))
                          }
                          className="pl-10 pr-10 bg-white dark:bg-gray-950"
                          placeholder="Enter current password"
                        />
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 z-10" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* New Password */}
                      <div className="space-y-2">
                        <Label htmlFor="newPassword">New Password</Label>
                        <div className="relative">
                          <Input
                            id="newPassword"
                            type={showPassword ? "text" : "password"}
                            value={passwordForm.newPassword}
                            onChange={(e) =>
                              setPasswordForm((p) => ({
                                ...p,
                                newPassword: e.target.value,
                              }))
                            }
                            className="pl-10 pr-10 bg-white dark:bg-gray-950"
                            placeholder="Min. 8 characters"
                          />
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 z-10" />
                        </div>
                      </div>

                      {/* Confirm Password */}
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">
                          Confirm Password
                        </Label>
                        <div className="relative">
                          <Input
                            id="confirmPassword"
                            type={showPassword ? "text" : "password"}
                            value={passwordForm.confirmPassword}
                            onChange={(e) =>
                              setPasswordForm((p) => ({
                                ...p,
                                confirmPassword: e.target.value,
                              }))
                            }
                            className="pl-10 pr-10 bg-white dark:bg-gray-950"
                            placeholder="Re-enter new password"
                          />
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 z-10" />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 z-10"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <Button
                        onClick={handleChangePassword}
                        disabled={
                          isLoading ||
                          !passwordForm.currentPassword ||
                          !passwordForm.newPassword
                        }
                        className="bg-blue-600 hover:bg-blue-700 dark:text-white"
                      >
                        {isLoading ? "Updating..." : "Update Password"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* --- NOTIFICATIONS TAB --- */}
              <TabsContent value="notifications" className="space-y-6 animate-in fade-in-50 duration-300">
                <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
                  <CardHeader className="text-center md:text-left px-4 sm:px-6">
                    <CardTitle className="text-xl md:text-2xl">Notification Preferences</CardTitle>
                    <CardDescription>Manage how you receive updates</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4 px-4 sm:px-6">
                    {/* Email Notifications */}
                    <div className="flex items-start justify-between p-3 sm:p-4 border border-gray-100 dark:border-gray-800 rounded-xl gap-3">
                      <div className="flex gap-3 min-w-0">
                        {/* Square Blue Icon Container */}
                        <div className="flex items-center justify-center w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg shrink-0 aspect-square">
                          <Bell className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 dark:text-white leading-tight mb-1 break-words">Email Notifications</div>
                          <div className="text-sm text-gray-500 leading-snug break-words">Receive system updates via email</div>
                        </div>
                      </div>

                      {/* Toggle - Pinned Right */}
                      <button
                        onClick={() => setNotifications(prev => ({ ...prev, emailUpdates: !prev.emailUpdates }))}
                        className={`relative shrink-0 mt-1 w-11 h-6 rounded-full transition-colors ${notifications.emailUpdates ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                          }`}
                      >
                        <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all 
                          ${notifications.emailUpdates ? 'left-6' : 'left-1'}`}
                        />
                      </button>
                    </div>

                    {/* Push Notifications */}
                    <div className="flex items-start justify-between p-3 sm:p-4 border border-gray-100 dark:border-gray-800 rounded-xl gap-3">
                      <div className="flex gap-3 min-w-0">
                        {/* Square Blue Icon Container (Updated from Purple to match) */}
                        <div className="flex items-center justify-center w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg shrink-0 aspect-square">
                          <Smartphone className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 dark:text-white leading-tight mb-1 break-words">Push Notifications</div>
                          <div className="text-sm text-gray-500 leading-snug break-words">Receive real-time alerts on your device</div>
                        </div>
                      </div>

                      {/* Toggle - Pinned Right */}
                      <button
                        onClick={() => setNotifications(prev => ({ ...prev, pushNotifications: !prev.pushNotifications }))}
                        className={`relative shrink-0 mt-1 w-11 h-6 rounded-full transition-colors ${notifications.pushNotifications ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                          }`}
                      >
                        <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all 
                          ${notifications.pushNotifications ? 'left-6' : 'left-1'}`}
                        />
                      </button>
                    </div>

                    {/* Action Buttons - Stacked on mobile, row on tablet/PC */}
                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4">
                      {hasNotificationChanges() && (
                        <Button
                          variant="cancel"
                          onClick={() => setNotifications({ ...originalNotifications })}
                          disabled={isSavingNotifications}
                          className="gap-2 w-full sm:w-auto"
                        >
                          Cancel
                        </Button>
                      )}
                      <Button
                        onClick={handleSaveNotifications}
                        disabled={!hasNotificationChanges() || isSavingNotifications}
                        className="bg-blue-600 hover:bg-blue-700 dark:text-white w-full sm:w-auto"
                      >
                        {isSavingNotifications ? "Saving..." : "Save Preferences"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* --- PREFERENCES TAB (Replaces Billing) --- */}
              <TabsContent
                value="preferences"
                className="space-y-6 animate-in fade-in-50 duration-300"
              >
                <Card className="border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                  <CardHeader className="text-center md:text-left">
                    <CardTitle>Application Settings</CardTitle>
                    <CardDescription>
                      Customize your workspace experience
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Dark Mode */}
                    <div className="flex items-center justify-between p-4 border border-gray-100 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                      <div className="flex gap-3">
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-full h-fit">
                          <Moon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                          <Label
                            htmlFor="dark-mode"
                            className="text-base font-semibold"
                          >
                            Dark Mode
                          </Label>
                          <p className="text-sm text-gray-500">
                            Switch between light and dark themes
                          </p>
                        </div>
                      </div>
                      <button
                        id="dark-mode"
                        onClick={toggleTheme}
                        className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${darkMode
                          ? "bg-blue-600"
                          : "bg-gray-300 dark:bg-gray-600"
                          }`}
                      >
                        <span
                          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${darkMode ? "left-6" : "left-1"}`}
                        />
                      </button>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Language */}
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          <Globe className="h-4 w-4" /> Language
                        </Label>
                        <Select defaultValue="en-us">
                          <SelectTrigger className="bg-white dark:bg-gray-950">
                            <SelectValue placeholder="Select Language" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="en-us">English (US)</SelectItem>
                            <SelectItem value="fil">Filipino</SelectItem>
                            <SelectItem value="es">Spanish</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Timezone */}
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          <Clock className="h-4 w-4" /> Timezone
                        </Label>
                        <Select defaultValue="asia-manila">
                          <SelectTrigger className="bg-white dark:bg-gray-950">
                            <SelectValue placeholder="Select Timezone" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="asia-manila">
                              Asia/Manila (GMT+8)
                            </SelectItem>
                            <SelectItem value="utc">UTC (GMT+0)</SelectItem>
                            <SelectItem value="est">
                              Eastern Time (GMT-5)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button className="bg-blue-600 hover:bg-blue-700">
                        Save Preferences
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>

      {/* Image Crop Dialog */}
      <ImageCropDialog
        open={cropDialogOpen}
        imageSrc={imageToCrop}
        onCropComplete={handleCroppedImage}
        onClose={() => setCropDialogOpen(false)}
      />
    </div>
  );
}
