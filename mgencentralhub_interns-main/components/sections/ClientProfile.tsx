// app/components/sections/ClientProfile.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Save,
  User,
  ShoppingBag,
  CreditCard,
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import api from "@/src/lib/api";
// 🔹 ADD: Import ImageCropDialog and country config
import ImageCropDialog from "@/components/profile/ImageCropDialog";
import {
  Select as CountrySelect,
  SelectTrigger as CountrySelectTrigger,
  SelectValue as CountrySelectValue,
  SelectContent as CountrySelectContent,
  SelectItem as CountrySelectItem,
} from "@/components/ui/select";

interface UserData {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  system_role?: string;
  job_title_name?: string;
  profile_picture_url?: string;
  contact?: string;
  company_name?: string;
  company_size?: string;
  industry?: string;
  country?: string;
  timezone?: string;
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

// 🔹 ADD: Country configuration matching ProfileSettings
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
  
  // 🔹 ADD: Image cropping states
  const [currentAvatar, setCurrentAvatar] = useState<string>("");
  const [tempAvatar, setTempAvatar] = useState<string>("");
  const [pendingAvatarBlob, setPendingAvatarBlob] = useState<Blob | null>(null);
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState("");
  
  // 🔹 ADD: Country state
  const [country, setCountry] = useState(COUNTRIES[0]);

  // User Data
  const [user, setUser] = useState<UserData | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    companySize: "",
    industry: "",
    country: "Philippines",
    timezone: "GMT+8",
  });

  // 🔹 FIX: Change password state to prevent autofill
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Notifications
  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    orderNotifications: true,
    securityAlerts: true,
    marketingEmails: false,
    newsletter: false,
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

  // Fetch user profile
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setIsFetching(true);
        const response = await api.get("/auth/me/");
        const userData: UserData = response.data;
        
        // Parse phone number with country code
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
        setCountry(matchedCountry);
        
        // Set avatar states
        const avatar = userData.profile_picture_url || "";
        setCurrentAvatar(avatar);
        setTempAvatar(avatar);
        
        setUser(userData);
        setFormData({
          firstName: userData.first_name || "",
          lastName: userData.last_name || "",
          email: userData.email || "",
          phone: displayContact,
          company: userData.company_name || "",
          companySize: userData.company_size || "1-10",
          industry: userData.industry || "Technology",
          country: userData.country || "Philippines",
          timezone: userData.timezone || "GMT+8",
        });
      } catch (error) {
        console.error("Failed to fetch user profile", error);
      } finally {
        setIsFetching(false);
      }
    };

    fetchUserProfile();
  }, []);

  // Format role for display
  const formatRole = (role: string | undefined) => {
    if (!role) return "Client";
    switch (role.toLowerCase()) {
      case "client":
      case "customer":
        return "Client";
      case "admin":
        return "Administrator";
      case "employee":
        return "Employee";
      default:
        return role.charAt(0).toUpperCase() + role.slice(1);
    }
  };

  // User initials
  const initials = user
    ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase()
    : "U";

  // 🔹 ADD: Avatar change handler
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setSuccessMessage("Please select a valid image file.");
      setTimeout(() => setSuccessMessage(""), 3000);
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setSuccessMessage("Image size should be less than 5MB.");
      setTimeout(() => setSuccessMessage(""), 3000);
      return;
    }

    // Create preview URL and open crop dialog
    const reader = new FileReader();
    reader.onload = () => {
      setImageToCrop(reader.result as string);
      setCropDialogOpen(true);
    };
    reader.readAsDataURL(file);

    // Reset the input
    e.target.value = "";
  };

  // 🔹 ADD: Cropped image handler
  const handleCroppedImage = (croppedImageBlob: Blob) => {
    setCropDialogOpen(false);

    const previewUrl = URL.createObjectURL(croppedImageBlob);
    setTempAvatar(previewUrl);
    setPendingAvatarBlob(croppedImageBlob);

    setImageToCrop("");
  };

  // Handle form changes
  const handleFormChange = (field: string, value: string) => {
    // Auto-capitalize first letter of each word for names
    if (field === "firstName" || field === "lastName") {
      value = value.replace(/\b\w/g, (char) => char.toUpperCase());
    }
    
    // Phone number validation
    if (field === "phone") {
      // Block input if trying to type more than country.digits
      if (value.length > country.digits) {
        return;
      }
      // Only allow digits
      if (value !== "" && !/^\d+$/.test(value)) {
        return;
      }
    }
    
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNotificationChange = (field: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [field]: value }));
  };

  // 🔹 FIX: Password handler with autocomplete="new-password"
  const handlePasswordChange = (field: string, value: string) => {
    setPasswordForm(prev => ({ ...prev, [field]: value }));
  };

  // Save profile
  const handleSaveProfile = async () => {
    setIsLoading(true);
    try {
      // 🔹 ADD: Upload avatar if pending
      if (pendingAvatarBlob) {
        const avatarData = new FormData();
        avatarData.append("profile_picture", pendingAvatarBlob, "profile.jpg");
        await api.patch("/auth/me/", avatarData);
      }

      // Update profile
      await api.patch("/auth/me/", {
        first_name: formData.firstName,
        last_name: formData.lastName,
        contact: `${country.code}${formData.phone}`,
        company_name: formData.company,
        company_size: formData.companySize,
        industry: formData.industry,
        country: formData.country,
        timezone: formData.timezone,
      });

      // Refresh user data
      const response = await api.get("/auth/me/");
      const userData = response.data;
      
      // Update avatar states
      if (pendingAvatarBlob) {
        const finalAvatar = userData.profile_picture_url 
          ? `${userData.profile_picture_url}?t=${Date.now()}`
          : "";
        setCurrentAvatar(finalAvatar);
        setTempAvatar(finalAvatar);
        setPendingAvatarBlob(null);
      }
      
      setUser(userData);

      setSuccessMessage("Profile updated successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error updating profile", error);
      setSuccessMessage("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  // Change password
  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setSuccessMessage("Passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      await api.post("/auth/change-password/", {
        current_password: passwordForm.currentPassword,
        new_password: passwordForm.newPassword,
      });

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setSuccessMessage("Password changed successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      console.error("Error changing password", error);
      setSuccessMessage("Failed to change password");
    } finally {
      setIsLoading(false);
    }
  };

  // Save notifications
  const handleSaveNotifications = () => {
    // In a real app, you would save these to the backend
    setSuccessMessage("Notification preferences saved!");
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Success Message */}
      {successMessage && (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-right">
          <div className="bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            <span>{successMessage}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Account Settings</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your account information, security, and preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar - Profile Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="relative">
                    <Avatar className="h-24 w-24 border-4 border-blue-500">
                      <AvatarImage src={tempAvatar} alt={formData.firstName} />
                      <AvatarFallback className="bg-blue-500 text-white text-2xl">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    {/* 🔹 ADD: Avatar upload input */}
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
                      {formatRole(user?.system_role)}
                    </Badge>
                  </div>

                  <Separator />

                  {/* Quick Stats */}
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

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-4 mb-8">
                <TabsTrigger value="profile" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Profile
                </TabsTrigger>
                <TabsTrigger value="security" className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Security
                </TabsTrigger>
                <TabsTrigger value="notifications" className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Notifications
                </TabsTrigger>
                <TabsTrigger value="billing" className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Billing
                </TabsTrigger>
              </TabsList>

              {/* Profile Tab */}
              <TabsContent value="profile" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>Update your personal details and company information</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                          id="firstName"
                          value={formData.firstName}
                          onChange={(e) => handleFormChange("firstName", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                          id="lastName"
                          value={formData.lastName}
                          onChange={(e) => handleFormChange("lastName", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          disabled
                          className="bg-gray-50 dark:bg-gray-800"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <div className="flex gap-2">
                          {/* 🔹 UPDATED: Country selector with flags */}
                          <CountrySelect
                            value={country.code}
                            onValueChange={(val) => {
                              const selected = COUNTRIES.find((c) => c.code === val)!;
                              setCountry(selected);
                              setFormData(prev => ({ ...prev, phone: "" }));
                            }}
                          >
                            <CountrySelectTrigger className="w-[130px] dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100">
                              <CountrySelectValue />
                            </CountrySelectTrigger>
                            <CountrySelectContent className="dark:bg-gray-800 dark:border-gray-700">
                              {COUNTRIES.map((c) => (
                                <CountrySelectItem key={c.code} value={c.code} className="dark:text-gray-100 dark:focus:bg-gray-700">
                                  <span className="flex items-center gap-2">
                                    <span className="font-semibold text-xs">{c.flag}</span>
                                    <span>{c.code}</span>
                                  </span>
                                </CountrySelectItem>
                              ))}
                            </CountrySelectContent>
                          </CountrySelect>
                          <Input
                            id="phone"
                            value={formData.phone}
                            onChange={(e) => handleFormChange("phone", e.target.value)}
                            placeholder={`Enter ${country.digits}-digit number`}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="company">Company Name</Label>
                        <Input
                          id="company"
                          value={formData.company}
                          onChange={(e) => handleFormChange("company", e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="companySize">Company Size</Label>
                        <Select
                          value={formData.companySize}
                          onValueChange={(value) => handleFormChange("companySize", value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1-10">1-10 employees</SelectItem>
                            <SelectItem value="11-50">11-50 employees</SelectItem>
                            <SelectItem value="51-200">51-200 employees</SelectItem>
                            <SelectItem value="201-500">201-500 employees</SelectItem>
                            <SelectItem value="501+">501+ employees</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="industry">Industry</Label>
                        <Select
                          value={formData.industry}
                          onValueChange={(value) => handleFormChange("industry", value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Technology">Technology</SelectItem>
                            <SelectItem value="Finance">Finance</SelectItem>
                            <SelectItem value="Healthcare">Healthcare</SelectItem>
                            <SelectItem value="Retail">Retail</SelectItem>
                            <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                            <SelectItem value="Education">Education</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="country">Country</Label>
                        <Select
                          value={formData.country}
                          onValueChange={(value) => handleFormChange("country", value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Philippines">Philippines</SelectItem>
                            <SelectItem value="United States">United States</SelectItem>
                            <SelectItem value="Singapore">Singapore</SelectItem>
                            <SelectItem value="Japan">Japan</SelectItem>
                            <SelectItem value="Australia">Australia</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button onClick={handleSaveProfile} disabled={isLoading}>
                        {isLoading ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Orders */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Orders</CardTitle>
                    <CardDescription>Your recent purchases and orders</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {recentOrders.map((order) => (
                        <div
                          key={order.id}
                          className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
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
                          <div className="text-right">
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
                    <div className="mt-4 text-center">
                      <Button variant="outline" onClick={() => router.push("/client/orders")}>
                        View All Orders
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Security Tab */}
              <TabsContent value="security" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Change Password</CardTitle>
                    <CardDescription>Update your password to keep your account secure</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* 🔹 FIX: Add autocomplete attributes to prevent autofill */}
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <div className="relative">
                        <Input
                          id="currentPassword"
                          type={showPassword ? "text" : "password"}
                          value={passwordForm.currentPassword}
                          onChange={(e) => handlePasswordChange("currentPassword", e.target.value)}
                          autoComplete="current-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <div className="relative">
                        <Input
                          id="newPassword"
                          type={showPassword ? "text" : "password"}
                          value={passwordForm.newPassword}
                          onChange={(e) => handlePasswordChange("newPassword", e.target.value)}
                          autoComplete="new-password"
                        />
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
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button onClick={handleChangePassword} disabled={isLoading}>
                        {isLoading ? "Updating..." : "Update Password"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Two-Factor Authentication</CardTitle>
                    <CardDescription>Add an extra layer of security to your account</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">2FA Status</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Currently disabled
                        </div>
                      </div>
                      <Button variant="outline">Enable 2FA</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Active Sessions</CardTitle>
                    <CardDescription>Manage your active login sessions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">Current Session</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Chrome • Windows • Metro Manila, PH
                          </div>
                          <div className="text-xs text-gray-500">Active now</div>
                        </div>
                        <Badge variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                          Current
                        </Badge>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">Mobile Session</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Safari • iOS • Makati City, PH
                          </div>
                          <div className="text-xs text-gray-500">2 hours ago</div>
                        </div>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                          Revoke
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Notifications Tab */}
              <TabsContent value="notifications" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Email Notifications</CardTitle>
                    <CardDescription>Choose what emails you'd like to receive</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">Order Updates</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Receive notifications about your orders
                        </div>
                      </div>
                      <Switch
                        checked={notifications.orderNotifications}
                        onCheckedChange={(checked) =>
                          handleNotificationChange("orderNotifications", checked)
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">Security Alerts</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Important security and privacy updates
                        </div>
                      </div>
                      <Switch
                        checked={notifications.securityAlerts}
                        onCheckedChange={(checked) =>
                          handleNotificationChange("securityAlerts", checked)
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">Product Updates</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          New features and product announcements
                        </div>
                      </div>
                      <Switch
                        checked={notifications.emailUpdates}
                        onCheckedChange={(checked) =>
                          handleNotificationChange("emailUpdates", checked)
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">Marketing Emails</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Promotions, offers, and marketing communications
                        </div>
                      </div>
                      <Switch
                        checked={notifications.marketingEmails}
                        onCheckedChange={(checked) =>
                          handleNotificationChange("marketingEmails", checked)
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">Newsletter</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Weekly newsletter with tips and insights
                        </div>
                      </div>
                      <Switch
                        checked={notifications.newsletter}
                        onCheckedChange={(checked) =>
                          handleNotificationChange("newsletter", checked)
                        }
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Push Notifications</CardTitle>
                    <CardDescription>Control push notifications in your browser</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Push notifications are currently enabled in your browser settings.
                      </p>
                      <Button variant="outline" size="sm">
                        Manage Browser Settings
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex justify-end">
                  <Button onClick={handleSaveNotifications}>Save Preferences</Button>
                </div>
              </TabsContent>

              {/* Billing Tab */}
              <TabsContent value="billing" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Active Subscriptions</CardTitle>
                    <CardDescription>Manage your active subscriptions and billing</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {subscriptions.map((subscription) => (
                        <div
                          key={subscription.id}
                          className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                        >
                          <div>
                            <div className="font-medium text-gray-900 dark:text-white">
                              {subscription.name}
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              ${subscription.price}/{subscription.billingCycle}
                            </div>
                            <div className="text-xs text-gray-500">
                              Next billing: {new Date(subscription.nextBilling).toLocaleDateString()}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge
                              className={
                                subscription.status === "active"
                                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                  : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
                              }
                            >
                              {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                            </Badge>
                            <Button variant="outline" size="sm">
                              Manage
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Payment Methods</CardTitle>
                    <CardDescription>Your saved payment methods</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <CreditCard className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900 dark:text-white">Visa •••• 4242</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Expires 12/2025</div>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                          Remove
                        </Button>
                      </div>
                      <Button variant="outline" className="w-full">
                        <CreditCard className="h-4 w-4 mr-2" />
                        Add New Payment Method
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Billing History</CardTitle>
                    <CardDescription>Your recent invoices and payments</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">INV-2024-001</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Enterprise Security Suite • November 2024
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-gray-900 dark:text-white">$899.00</div>
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                            Paid
                          </Badge>
                        </div>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">INV-2024-002</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Cloud Infrastructure • November 2024
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-gray-900 dark:text-white">$649.00</div>
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                            Paid
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 text-center">
                      <Button variant="outline" onClick={() => router.push("/client/billing")}>
                        View All Invoices
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {/* 🔹 ADD: Image Crop Dialog */}
      <ImageCropDialog
        open={cropDialogOpen}
        imageSrc={imageToCrop}
        onCropComplete={handleCroppedImage}
        onClose={() => setCropDialogOpen(false)}
      />
    </div>
  );
};

export default ClientProfile;