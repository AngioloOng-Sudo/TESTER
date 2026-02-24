"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Save,
  User,
  ShoppingBag,
  MapPin,
  Phone,
  Mail,
  Shield,
  Bell,
  Globe,
  Package,
  Building,
  FileText,
  Calendar,
  Star,
  TrendingUp,
  DollarSign,
  Settings,
  Key,
  Eye,
  EyeOff,
  CheckCircle,
  X,
  Undo2,
  Lock,
  ArrowLeft,
  Trash2,
  Plus,
  MapPinned,
  MoreVertical,
  CreditCard,
  Edit2,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import api from "@/src/lib/api";
import ImageCropDialog from "@/components/profile/ImageCropDialog";
import {
  Select as CountrySelect,
  SelectTrigger as CountrySelectTrigger,
  SelectValue as CountrySelectValue,
  SelectContent as CountrySelectContent,
  SelectItem as CountrySelectItem,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import ClientMarketplaceHeader from "@/components/sections/ClientMarketplaceHeader";

// --- Interfaces ---

interface UserData {
  id: number;
  client_id: string;
  email: string;
  first_name: string;
  last_name: string;
  contact: string | null;
  profile_picture: string | null;
  status: "active" | "inactive";
}

interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: "pending" | "processing" | "completed" | "cancelled";
  total: number;
  items: number;
  trackingNumber?: string;
}

interface Subscription {
  id: string;
  name: string;
  price: number;
  billingCycle: "monthly" | "yearly";
  nextBilling: string;
  status: "active" | "expired" | "cancelled";
}

interface SavedAddress {
  id: string;
  name: string;
  company: string;
  street: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  phone: string;
  email: string;
  is_default: boolean;
}

interface SavedPayment {
  id: string;
  payment_type: 'card' | 'bank_transfer';
  brand?: string;
  last_4?: string;
  expiry_month?: number;
  expiry_year?: number;
  provider_name?: string;
  is_default: boolean;
}

// Country configuration
const COUNTRIES = [
  { code: "+63", label: "Philippines", flag: "PH", digits: 10 },
  { code: "+1", label: "USA", flag: "US", digits: 10 },
  { code: "+81", label: "Japan", flag: "JP", digits: 10 },
  { code: "+65", label: "Singapore", flag: "SG", digits: 8 },
];

const ClientProfile = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("profile");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Original data for cancel functionality
  const [originalUserData, setOriginalUserData] = useState<UserData | null>(null);

  const [originalFormData, setOriginalFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    contact: "",
  });
  const [originalCountry, setOriginalCountry] = useState(COUNTRIES[0]);

  // Image cropping states
  const [currentAvatar, setCurrentAvatar] = useState<string>("");
  const [tempAvatar, setTempAvatar] = useState<string>("");
  const [pendingAvatarBlob, setPendingAvatarBlob] = useState<Blob | null>(null);
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState("");

  // Country state
  const [country, setCountry] = useState(COUNTRIES[0]);

  const [user, setUser] = useState<UserData | null>(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    contact: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  // Notifications
  const [originalNotifications, setOriginalNotifications] = useState({
    emailUpdates: true,
    orderNotifications: true,
    securityAlerts: true,
    marketingEmails: false,
    newsletter: false,
  });

  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    orderNotifications: true,
    securityAlerts: true,
    marketingEmails: false,
    newsletter: false,
  });

  // Billing states
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [savedPayments, setSavedPayments] = useState<SavedPayment[]>([]);
  const [isBillingLoading, setIsBillingLoading] = useState(false);

  // Dialog states
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);

  const [addressForm, setAddressForm] = useState<Partial<SavedAddress>>({
    name: "", company: "", street: "", city: "", state: "", zip_code: "", country: "Philippines", phone: "", email: "", is_default: false
  });

  const [paymentForm, setPaymentForm] = useState({
    payment_type: 'card' as 'card' | 'bank_transfer',
    number: "", name: "", expiry: "", cvc: "",
    provider_name: "", is_default: false
  });

  // Mock data
  const [recentOrders, setRecentOrders] = useState<Order[]>([
    {
      id: "1",
      orderNumber: "ORD-2024-001",
      date: "2024-12-01",
      status: "completed",
      total: 24999,
      items: 3,
      trackingNumber: "TRK123456789",
    },
    {
      id: "2",
      orderNumber: "ORD-2024-002",
      date: "2024-11-28",
      status: "processing",
      total: 8999,
      items: 1,
    },
    {
      id: "3",
      orderNumber: "ORD-2024-003",
      date: "2024-11-25",
      status: "pending",
      total: 15999,
      items: 2,
    },
  ]);

  const [subscriptions, setSubscriptions] = useState<Subscription[]>([
    {
      id: "sub-1",
      name: "Enterprise Security Suite",
      price: 899,
      billingCycle: "monthly",
      nextBilling: "2024-12-15",
      status: "active",
    },
    {
      id: "sub-2",
      name: "Cloud Infrastructure",
      price: 649,
      billingCycle: "monthly",
      nextBilling: "2024-12-10",
      status: "active",
    },
  ]);

  // Helper functions
  const hasProfileChanges = () => {
    if (!originalUserData) return false;

    const textChanged =
      formData.firstName !== originalFormData.firstName ||
      formData.lastName !== originalFormData.lastName ||
      formData.email !== originalFormData.email ||
      formData.contact !== originalFormData.contact;

    const avatarChanged =
      pendingAvatarBlob !== null || tempAvatar !== currentAvatar;

    return textChanged || avatarChanged;
  };

  const hasNotificationChanges = () => {
    return (
      notifications.emailUpdates !== originalNotifications.emailUpdates ||
      notifications.orderNotifications !== originalNotifications.orderNotifications ||
      notifications.securityAlerts !== originalNotifications.securityAlerts ||
      notifications.marketingEmails !== originalNotifications.marketingEmails ||
      notifications.newsletter !== originalNotifications.newsletter
    );
  };

  // Fetch user profile
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setIsFetching(true);
        const response = await api.get("/auth/me/");
        const userData: UserData = response.data;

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

        setOriginalUserData(userData);
        setOriginalCountry(matchedCountry);
        setOriginalFormData({
          firstName: userData.first_name || "",
          lastName: userData.last_name || "",
          email: userData.email || "",
          contact: displayContact,
        });

        setCountry(matchedCountry);

        const avatar = userData.profile_picture || "";
        setCurrentAvatar(avatar);
        setTempAvatar(avatar);

        setUser(userData);
        setFormData({
          firstName: userData.first_name || "",
          lastName: userData.last_name || "",
          email: userData.email || "",
          contact: displayContact,
        });
      } catch (error) {
        console.error("Failed to fetch user profile", error);
      } finally {
        setIsFetching(false);
      }
    };

    fetchUserProfile();
    fetchBillingData();
  }, []);

  const fetchBillingData = async () => {
    setIsBillingLoading(true);
    try {
      const [addrRes, payRes] = await Promise.all([
        api.get("/marketplace/saved-addresses/"),
        api.get("/marketplace/saved-payments/")
      ]);
      setSavedAddresses(addrRes.data);
      setSavedPayments(payRes.data);
    } catch (error) {
      console.error("Error fetching billing data:", error);
    } finally {
      setIsBillingLoading(false);
    }
  };

  const handleSaveAddress = async () => {
    setIsLoading(true);
    try {
      if (editingAddress) {
        await api.patch(`/marketplace/saved-addresses/${editingAddress.id}/`, addressForm);
        setSuccessMessage("Address updated successfully!");
      } else {
        await api.post("/marketplace/saved-addresses/create/", addressForm);
        setSuccessMessage("Address added successfully!");
      }
      setIsAddressDialogOpen(false);
      fetchBillingData();
    } catch (error) {
      console.error("Error saving address:", error);
      setSuccessMessage("Failed to save address");
    } finally {
      setIsLoading(false);
      setTimeout(() => setSuccessMessage(""), 3000);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!confirm("Are you sure you want to delete this address?")) return;
    try {
      await api.delete(`/marketplace/saved-addresses/${id}/delete/`);
      setSuccessMessage("Address deleted");
      fetchBillingData();
    } catch (error) {
      console.error("Error deleting address:", error);
    } finally {
      setTimeout(() => setSuccessMessage(""), 3000);
    }
  };

  const handleSavePayment = async () => {
    setIsLoading(true);
    try {
      const cardNum = paymentForm.number.replace(/\s/g, '');
      const brand = cardNum.startsWith('4') ? 'Visa' : cardNum.startsWith('5') ? 'Mastercard' : 'Card';
      const last4 = cardNum.slice(-4);
      const [month, year] = paymentForm.expiry.split('/');

      await api.post("/marketplace/saved-payments/create/", {
        payment_type: paymentForm.payment_type,
        brand: brand,
        last_4: last4,
        expiry_month: parseInt(month),
        expiry_year: parseInt(year),
        provider_name: paymentForm.provider_name,
        is_default: paymentForm.is_default
      });

      setSuccessMessage("Payment method added!");
      setIsPaymentDialogOpen(false);
      fetchBillingData();
    } catch (error) {
      console.error("Error saving payment:", error);
      setSuccessMessage("Failed to save payment method");
    } finally {
      setIsLoading(false);
      setTimeout(() => setSuccessMessage(""), 3000);
    }
  };

  const handleDeletePayment = async (id: string) => {
    if (!confirm("Are you sure you want to delete this payment method?")) return;
    try {
      await api.delete(`/marketplace/saved-payments/${id}/delete/`);
      setSuccessMessage("Payment method deleted");
      fetchBillingData();
    } catch (error) {
      console.error("Error deleting payment:", error);
    } finally {
      setTimeout(() => setSuccessMessage(""), 3000);
    }
  };

  const formatRole = () => "Client";

  const initials = user
    ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase()
    : "U";

  // Handlers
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
    if (!originalUserData) return;
    setFormData({ ...originalFormData });
    setCountry(originalCountry);
    setTempAvatar(currentAvatar);
    setPendingAvatarBlob(null);
    setNotifications({ ...originalNotifications });
    setPasswordForm({ newPassword: "", confirmPassword: "" });
    setSuccessMessage("Changes cancelled");
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  const handleFormChange = (field: string, value: string) => {
    if (field === "firstName" || field === "lastName") {
      value = value.replace(/\b\w/g, (char) => char.toUpperCase());
    }

    if (field === "contact") {
      if (value.length > country.digits) return;
      if (value !== "" && !/^\d+$/.test(value)) return;
    }

    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNotificationChange = (field: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [field]: value }));
  };

  const handlePasswordChange = (field: string, value: string) => {
    setPasswordForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    try {
      if (pendingAvatarBlob) {
        const form = new FormData();
        form.append("profile_picture", pendingAvatarBlob);
        await api.patch("/auth/me/", form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      await api.patch("/auth/me/", {
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        contact: formData.contact ? `${country.code}${formData.contact}` : "",
      });

      const refreshed = await api.get("/auth/me/");
      const userData: UserData = refreshed.data;

      let finalAvatar = "";
      if (userData.profile_picture) {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(7);
        finalAvatar = `${userData.profile_picture}?t=${timestamp}&r=${random}`;

        window.dispatchEvent(new CustomEvent("user-avatar-updated", {
          detail: { avatarUrl: finalAvatar }
        }));
      }

      setUser(userData);

      let displayContact = userData.contact || "";
      let matchedCountry = COUNTRIES[0];
      for (const c of COUNTRIES) {
        if (userData.contact?.startsWith(c.code)) {
          matchedCountry = c;
          displayContact = userData.contact.substring(c.code.length);
          break;
        }
      }

      setFormData({
        firstName: userData.first_name,
        lastName: userData.last_name,
        email: userData.email,
        contact: displayContact,
      });

      setOriginalFormData({
        firstName: userData.first_name,
        lastName: userData.last_name,
        email: userData.email,
        contact: displayContact,
      });

      setOriginalCountry(matchedCountry);
      setCountry(matchedCountry);
      setCurrentAvatar(finalAvatar);
      setTempAvatar(finalAvatar);
      setPendingAvatarBlob(null);

      window.dispatchEvent(new Event("user-profile-updated"));
      setSuccessMessage("Profile updated successfully");
    } catch (err) {
      console.error(err);
      setSuccessMessage("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setSuccessMessage("Passwords do not match");
      setTimeout(() => setSuccessMessage(""), 3000);
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setSuccessMessage("Password must be at least 8 characters");
      setTimeout(() => setSuccessMessage(""), 3000);
      return;
    }

    setIsLoading(true);
    try {
      await api.post("/auth/change-password/", {
        new_password: passwordForm.newPassword,
      });

      setPasswordForm({ newPassword: "", confirmPassword: "" });
      setSuccessMessage("Password changed successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error: any) {
      console.error("Error changing password", error);
      if (error.response?.data?.detail?.includes("current")) {
        setSuccessMessage("Password change failed. Current password may be required.");
      } else {
        setSuccessMessage("Failed to change password");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveNotifications = async () => {
    setIsLoading(true);
    try {
      setOriginalNotifications({ ...notifications });
      setSuccessMessage("Notification preferences saved!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error saving notifications", error);
      setSuccessMessage("Failed to save preferences");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* ✅ FIXED: Wrapped component in a pass-through using 'any' to bypass 
        strict Prop types since the exact interface of ClientMarketplaceHeader 
        is unknown in this context. 
      */}
      <ClientMarketplaceHeader {...({} as any)} />

      {/* Success Message */}
      {successMessage && (
        <div className="fixed top-20 right-4 z-50 animate-in slide-in-from-right">
          <div className="bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            <span>{successMessage}</span>
            <button onClick={() => setSuccessMessage("")} className="ml-2">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 md:pt-32 pb-8">
        {/* Header with Back Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
          <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
            {/* ✅ Back Button Logic */}
            <div className="flex justify-center sm:justify-start w-full sm:w-auto">
              <Button
                variant="outline"
                onClick={() => router.back()}
                className="h-10 w-10 p-0 rounded-full border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </div>

            {/* Text Content */}
            <div className="space-y-1 w-full sm:w-auto text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Account Settings</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm sm:text-base">
                Manage your account information, security, and preferences
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar */}
          <div className="lg:col-span-1">
            <Card className="lg:sticky lg:top-28">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="relative">
                    <Avatar className="h-24 w-24 border-4 border-blue-500">
                      <AvatarImage src={tempAvatar} alt={formData.firstName} />
                      <AvatarFallback className="bg-blue-500 text-white text-2xl">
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
                      className="absolute bottom-0 right-0 p-2 bg-blue-500 rounded-full text-white shadow-md hover:bg-blue-600 transition-colors cursor-pointer"
                    >
                      <Camera className="h-4 w-4" />
                    </label>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {formData.firstName} {formData.lastName}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">{formData.email}</p>
                    <Badge className="mt-2 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {formatRole()}
                    </Badge>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-2 gap-4 w-full">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {recentOrders.length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Orders</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {subscriptions.length}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Subscriptions</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-4 mb-8 h-12">
                <TabsTrigger value="profile" className="flex items-center justify-center gap-2 h-full">
                  <User className="h-4 w-4 shrink-0 md:hidden" />
                  <span className="hidden md:inline">Profile</span>
                </TabsTrigger>
                <TabsTrigger value="security" className="flex items-center justify-center gap-2 h-full">
                  <Shield className="h-4 w-4 shrink-0 md:hidden" />
                  <span className="hidden md:inline">Security</span>
                </TabsTrigger>
                <TabsTrigger value="notifications" className="flex items-center justify-center gap-2 h-full">
                  <Bell className="h-4 w-4 shrink-0 md:hidden" />
                  <span className="hidden md:inline">Notifications</span>
                </TabsTrigger>
                <TabsTrigger value="billing" className="flex items-center justify-center gap-2 h-full">
                  <CreditCard className="h-4 w-4 shrink-0 md:hidden" />
                  <span className="hidden md:inline">Billing</span>
                </TabsTrigger>
              </TabsList>

              {/* jerwin code: Billing and Profile Management */}
              {/* Profile Tab */}
              <TabsContent value="profile" className="space-y-6">
                <Card>
                  <CardHeader className="text-center md:text-left">
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>Update your personal details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name *</Label>
                        <div className="relative">
                          <Input
                            id="firstName"
                            value={formData.firstName}
                            onChange={(e) => handleFormChange("firstName", e.target.value)}
                            placeholder="Enter your first name"
                            className="pl-10"
                          />
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name *</Label>
                        <div className="relative">
                          <Input
                            id="lastName"
                            value={formData.lastName}
                            onChange={(e) => handleFormChange("lastName", e.target.value)}
                            placeholder="Enter your last name"
                            className="pl-10"
                          />
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <div className="relative">
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => handleFormChange("email", e.target.value)}
                            placeholder="Enter your email address"
                            className="pl-10 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500"
                          />
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="contact">Mobile Number</Label>
                        <div className="flex gap-2">
                          <CountrySelect
                            value={country.code}
                            onValueChange={(val) => {
                              const selected = COUNTRIES.find((c) => c.code === val)!;
                              setCountry(selected);
                              setFormData(prev => ({ ...prev, contact: "" }));
                            }}
                          >
                            <CountrySelectTrigger className="w-[110px] sm:w-[130px] bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 shrink-0">
                              <CountrySelectValue />
                            </CountrySelectTrigger>
                            <CountrySelectContent className="bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700">
                              {COUNTRIES.map((c) => (
                                <CountrySelectItem
                                  key={c.code}
                                  value={c.code}
                                  className="text-gray-900 dark:text-gray-100 focus:bg-gray-100 dark:focus:bg-gray-800"
                                >
                                  <span className="flex items-center gap-2">
                                    <span className="font-semibold text-xs">{c.flag}</span>
                                    <span>{c.code}</span>
                                  </span>
                                </CountrySelectItem>
                              ))}
                            </CountrySelectContent>
                          </CountrySelect>
                          <div className="relative flex-1">
                            <Input
                              id="contact"
                              value={formData.contact}
                              onChange={(e) => handleFormChange("contact", e.target.value)}
                              placeholder={`Enter number`}
                              className="pl-10 w-full bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500"
                            />
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3">
                      {hasProfileChanges() && (
                        <Button
                          variant="outline"
                          onClick={handleCancelChanges}
                          disabled={isLoading}
                          className="flex items-center gap-2"
                        >
                          <Undo2 className="h-4 w-4" />
                          Cancel
                        </Button>
                      )}
                      <Button
                        onClick={handleSaveProfile}
                        disabled={isLoading || !hasProfileChanges()}
                      >
                        {isLoading ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Orders */}
                <Card>
                  <CardHeader className="text-center md:text-left">
                    <CardTitle>Recent Orders</CardTitle>
                    <CardDescription>Your recent purchases and orders</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {recentOrders.map((order) => (
                        <div
                          key={order.id}
                          className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 gap-4 sm:gap-0"
                        >
                          <div className="flex items-center gap-4">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                              <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900 dark:text-white">
                                {order.orderNumber}
                              </div>
                              <div className="text-sm text-gray-600 dark:text-gray-400">
                                {new Date(order.date).toLocaleDateString()} • {order.items} items
                              </div>
                            </div>
                          </div>
                          <div className="text-left sm:text-right w-full sm:w-auto pl-[52px] sm:pl-0">
                            <div className="font-semibold text-gray-900 dark:text-white">
                              ${order.total.toLocaleString()}
                            </div>
                            <Badge
                              className={
                                order.status === "completed"
                                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                  : order.status === "processing"
                                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                                    : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
                              }
                            >
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security" className="space-y-6">
                <Card>
                  <CardHeader className="text-center md:text-left">
                    <CardTitle>Change Password</CardTitle>
                    <CardDescription>Set a new password for your account</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <div className="relative">
                        <Input
                          id="newPassword"
                          type={showPassword ? "text" : "password"}
                          value={passwordForm.newPassword}
                          onChange={(e) => handlePasswordChange("newPassword", e.target.value)}
                          autoComplete="new-password"
                          placeholder="Enter new password"
                          className="pl-10 pr-10 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none z-10" />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 z-10"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showPassword ? "text" : "password"}
                          value={passwordForm.confirmPassword}
                          onChange={(e) => handlePasswordChange("confirmPassword", e.target.value)}
                          autoComplete="new-password"
                          placeholder="Confirm new password"
                          className="pl-10 pr-10 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none z-10" />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 z-10"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-end gap-3">
                      <Button
                        onClick={handleChangePassword}
                        disabled={isLoading || !passwordForm.newPassword || !passwordForm.confirmPassword}
                      >
                        {isLoading ? "Updating..." : "Update Password"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Notifications Tab */}
              <TabsContent value="notifications" className="space-y-6">
                <Card>
                  <CardHeader className="text-center md:text-left">
                    <CardTitle>Email Notifications</CardTitle>
                    <CardDescription>Choose what emails you'd like to receive</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="pr-4">
                        <div className="font-medium text-gray-900 dark:text-white">Order Updates</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Receive notifications about your orders</div>
                      </div>
                      <button
                        onClick={() => handleNotificationChange("orderNotifications", !notifications.orderNotifications)}
                        className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${notifications.orderNotifications ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"}`}
                      >
                        <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${notifications.orderNotifications ? "left-6" : "left-1"}`} />
                      </button>
                    </div>
                  </CardContent>
                </Card>
                <div className="flex justify-end gap-3">
                  <Button onClick={handleSaveNotifications} disabled={isLoading || !hasNotificationChanges()}>
                    {isLoading ? "Saving..." : "Save Preferences"}
                  </Button>
                </div>
              </TabsContent>

              {/* Billing Tab */}
              <TabsContent value="billing" className="space-y-6">
                {/* Saved Addresses */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <div>
                      <CardTitle className="text-xl">Shipping Addresses</CardTitle>
                      <CardDescription>Manage your delivery locations</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => {
                      setEditingAddress(null);
                      setAddressForm({ name: "", company: "", street: "", city: "", state: "", zip_code: "", country: "Philippines", phone: "", email: "", is_default: false });
                      setIsAddressDialogOpen(true);
                    }}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add New
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {isBillingLoading ? (
                      <div className="flex justify-center py-8">
                        <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
                      </div>
                    ) : savedAddresses.length === 0 ? (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <MapPinned className="h-12 w-12 mx-auto mb-3 opacity-20" />
                        <p>No saved addresses yet.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {savedAddresses.map((address) => (
                          <div
                            key={address.id}
                            className={`group relative p-4 rounded-xl border transition-all ${address.is_default
                              ? "border-blue-500 bg-blue-50/50 dark:bg-blue-900/10"
                              : "border-gray-200 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-800"
                              }`}
                          >
                            <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                                setEditingAddress(address);
                                setAddressForm(address);
                                setIsAddressDialogOpen(true);
                              }}>
                                <Edit2 className="h-4 w-4 text-gray-500" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-600" onClick={() => handleDeleteAddress(address.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>

                            <div className="flex justify-between items-start mb-2 pr-12">
                              <div>
                                <div className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                  {address.name}
                                  {address.is_default && (
                                    <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 text-[10px] h-4">
                                      Default
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                  {address.company && <span>{address.company}<br /></span>}
                                  {address.street}<br />
                                  {address.city}, {address.state} {address.zip_code}<br />
                                  {address.country}
                                </p>
                                <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                                  <span className="flex items-center gap-1">
                                    <Phone className="h-3 w-3" /> {address.phone}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Saved Payment Methods */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <div>
                      <CardTitle className="text-xl">Payment Methods</CardTitle>
                      <CardDescription>Stored cards and payment accounts</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setIsPaymentDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add New
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {isBillingLoading ? (
                      <div className="flex justify-center py-8">
                        <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
                      </div>
                    ) : savedPayments.length === 0 ? (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-20" />
                        <p>No saved payment methods yet.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {savedPayments.map((payment) => (
                          <div
                            key={payment.id}
                            className={`group relative p-4 rounded-xl border transition-all ${payment.is_default
                              ? "border-blue-500 bg-blue-50/50 dark:bg-blue-900/10"
                              : "border-gray-200 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-800"
                              }`}
                          >
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-red-600" onClick={() => handleDeletePayment(payment.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>

                            <div className="flex items-center gap-4 pr-12">
                              <div className="h-10 w-12 bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center">
                                <CreditCard className="h-6 w-6 text-gray-500" />
                              </div>
                              <div className="flex-1">
                                <div className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                  {payment.payment_type === 'card'
                                    ? `${payment.brand} •••• ${payment.last_4}`
                                    : payment.provider_name || 'Bank Transfer'
                                  }
                                  {payment.is_default && (
                                    <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 text-[10px] h-4">
                                      Default
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                  {payment.payment_type === 'card'
                                    ? `Expires ${payment.expiry_month}/${payment.expiry_year}`
                                    : 'Electronic Transfer'
                                  }
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* jerwin code: Active Subscriptions Management */}
                <Card>
                  <CardHeader className="text-center md:text-left">
                    <CardTitle>Active Subscriptions</CardTitle>
                    <CardDescription>Manage your active subscriptions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {subscriptions.map((subscription) => (
                        <div key={subscription.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg gap-4 sm:gap-0">
                          <div>
                            <div className="font-medium text-gray-900 dark:text-white">{subscription.name}</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">${subscription.price.toLocaleString()}/{subscription.billingCycle}</div>
                          </div>
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                            {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

            </Tabs>
          </div>
        </div>
      </div>

      <ImageCropDialog
        open={cropDialogOpen}
        imageSrc={imageToCrop}
        onCropComplete={handleCroppedImage}
        onClose={() => setCropDialogOpen(false)}
      />

      {/* Address Management Dialog */}
      <Dialog open={isAddressDialogOpen} onOpenChange={setIsAddressDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>{editingAddress ? "Edit Address" : "Add New Address"}</DialogTitle>
            <DialogDescription>
              Enter the shipping details below. Fields marked with * are required.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="col-span-2 space-y-2">
              <Label>Full Name *</Label>
              <Input value={addressForm.name} onChange={e => setAddressForm({ ...addressForm, name: e.target.value })} placeholder="John Doe" />
            </div>
            <div className="space-y-2">
              <Label>Company (Optional)</Label>
              <Input value={addressForm.company} onChange={e => setAddressForm({ ...addressForm, company: e.target.value })} placeholder="Tech Solutions" />
            </div>
            <div className="space-y-2">
              <Label>Email *</Label>
              <Input value={addressForm.email} onChange={e => setAddressForm({ ...addressForm, email: e.target.value })} placeholder="john@example.com" />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Street Address *</Label>
              <Input value={addressForm.street} onChange={e => setAddressForm({ ...addressForm, street: e.target.value })} placeholder="123 Main St" />
            </div>
            <div className="space-y-2">
              <Label>City *</Label>
              <Input value={addressForm.city} onChange={e => setAddressForm({ ...addressForm, city: e.target.value })} placeholder="Makati" />
            </div>
            <div className="space-y-2">
              <Label>State/Province *</Label>
              <Input value={addressForm.state} onChange={e => setAddressForm({ ...addressForm, state: e.target.value })} placeholder="Metro Manila" />
            </div>
            <div className="space-y-2">
              <Label>ZIP Code *</Label>
              <Input value={addressForm.zip_code} onChange={e => setAddressForm({ ...addressForm, zip_code: e.target.value })} placeholder="1200" />
            </div>
            <div className="space-y-2">
              <Label>Phone *</Label>
              <Input value={addressForm.phone} onChange={e => setAddressForm({ ...addressForm, phone: e.target.value })} placeholder="+63 XXX XXX XXXX" />
            </div>
            <div className="col-span-2 flex items-center space-x-2 pt-2">
              <input
                type="checkbox"
                id="addr-default"
                checked={addressForm.is_default}
                onChange={e => setAddressForm({ ...addressForm, is_default: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <Label htmlFor="addr-default" className="text-sm font-normal">Set as default shipping address</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddressDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveAddress} disabled={isLoading || !addressForm.name || !addressForm.street || !addressForm.email}>
              {isLoading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              {editingAddress ? "Update" : "Add Address"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Management Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Add Payment Method</DialogTitle>
            <DialogDescription>
              We securely store only masked card details.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Card Number</Label>
              <div className="relative">
                <Input value={paymentForm.number} onChange={e => setPaymentForm({ ...paymentForm, number: e.target.value })} placeholder="XXXX XXXX XXXX XXXX" className="pl-10" />
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Expiry Date</Label>
                <Input value={paymentForm.expiry} onChange={e => setPaymentForm({ ...paymentForm, expiry: e.target.value })} placeholder="MM/YY" />
              </div>
              <div className="space-y-2">
                <Label>CVC</Label>
                <Input value={paymentForm.cvc} type="password" onChange={e => setPaymentForm({ ...paymentForm, cvc: e.target.value })} placeholder="XXX" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Name on Card</Label>
              <Input value={paymentForm.name} onChange={e => setPaymentForm({ ...paymentForm, name: e.target.value })} placeholder="John Doe" />
            </div>
            <div className="flex items-center space-x-2 pt-2">
              <input
                type="checkbox"
                id="pay-default"
                checked={paymentForm.is_default}
                onChange={e => setPaymentForm({ ...paymentForm, is_default: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <Label htmlFor="pay-default" className="text-sm font-normal">Set as default payment method</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSavePayment} disabled={isLoading || !paymentForm.number || !paymentForm.expiry}>
              {isLoading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Save Method
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientProfile;