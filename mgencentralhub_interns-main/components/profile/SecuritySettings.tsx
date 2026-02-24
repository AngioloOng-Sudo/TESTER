"use client";

import { useState } from "react";
import { Lock, Shield, Loader2, Eye, EyeOff } from "lucide-react";
import api from "@/src/lib/api";
import { Button } from "@/components/ui/button";

type Role = "admin" | "employee" | "it_employee" | "hr_employee";

interface SecuritySettingsProps {
  role: Role;
}

// Password strength regex: Minimum 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 symbol
const PASSWORD_STRENGTH_REGEX = /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}/;

// --- Reusable Password Input Field with Toggle ---
const PasswordField = ({
  label,
  placeholder,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}) => {
    // Independent state for each field's visibility
    const [showPassword, setShowPassword] = useState(false);

    const autoCompleteHint = 
        (label === 'New Password' || label === 'Confirm New Password') 
        ? 'new-password' 
        : 'off';

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
            </label>
            <div className="flex items-center bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg px-3.5 py-3">
                <Lock className="w-5 h-5 text-gray-400 dark:text-gray-500 mr-2 shrink-0" />
                <input
                    type={showPassword ? "text" : "password"}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    autoComplete={autoCompleteHint} 
                    disabled={disabled}
                    className="flex-1 bg-transparent outline-none text-sm text-gray-700 dark:text-gray-300 placeholder-gray-400 dark:placeholder-gray-500 border-none disabled:opacity-50 min-w-0"
                />
                <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="ml-2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors focus:outline-none"
                    disabled={disabled}
                >
                    {showPassword ? (
                        <EyeOff className="w-5 h-5 shrink-0" />
                    ) : (
                        <Eye className="w-5 h-5 shrink-0" />
                    )}
                </button>
            </div>
        </div>
    );
};

// --- Main Component ---
export default function SecuritySettings(_: SecuritySettingsProps) {
  const [twoFactor, setTwoFactor] = useState(false);
  
  // State for Consolidated Password Change Form
  const [currentPassword, setCurrentPassword] = useState(""); 
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  
  // Submission & Error State
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false); 

  // --- Consolidated Submission Logic ---
  const handleUpdatePassword = async () => {
    setFormError("");
    setIsSuccess(false);

    // 1. Basic Required Field Validation
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setFormError("All password fields are required.");
      return;
    }

    // 2. New Password Match Validation
    if (newPassword !== confirmNewPassword) {
      setFormError("New passwords do not match.");
      return;
    }
    
    // 3. New Password Strength Validation
    if (!PASSWORD_STRENGTH_REGEX.test(newPassword)) {
      setFormError(
        "New password must be at least 8 characters long and contain: uppercase, lowercase, number, and a symbol."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post("/auth/change-password/", {
        old_password: currentPassword, 
        new_password: newPassword,
        confirm_new_password: confirmNewPassword,
      });

      // Handle Success
      setIsSuccess(true);
      
      // Clear all state after success
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      
    } catch (error: any) {
      const responseData = error.response?.data;
      
      if (responseData?.old_password) {
        setFormError(responseData.old_password[0] || "Incorrect current password. Please try again.");
      } else if (responseData?.new_password) {
        setFormError(responseData.new_password[0] || "New password does not meet complexity requirements.");
      } else {
        setFormError("An unexpected error occurred during password change.");
        console.error("Change password error:", responseData);
      }
      
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors duration-300">
      {/* UPDATED: Reduced padding on mobile (p-4), kept p-6 on desktop */}
      <div className="p-4 sm:p-6 space-y-6">
        {/* UPDATED: Added text-center sm:text-left */}
        <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 text-center sm:text-left">
          Security Settings
        </h2>
        
        {/* --- Password Change Form (Consolidated) --- */}
        {/* UPDATED: Adjusted gap for mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          
          <PasswordField 
            label="Current Password" 
            placeholder="Enter current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            disabled={isSubmitting}
          />

          <PasswordField 
            label="New Password" 
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={isSubmitting}
          />
          <PasswordField 
            label="Confirm New Password" 
            placeholder="Confirm new password"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        {(formError || isSuccess) && (
          <p className={`text-sm mb-4 p-2 rounded border ${
            formError 
              ? "text-red-600 bg-red-50 dark:bg-red-900/30 border-red-300 dark:border-red-700"
              : "text-green-600 bg-green-50 dark:bg-green-900/30 border-green-300 dark:border-green-700"
          }`}>
            {formError || "Password updated successfully! Please note the change."}
          </p>
        )}

        <div className="w-full border-t border-gray-200 dark:border-gray-700 mt-6 mb-8"></div>

        {/* --- 2FA Section --- */}
        {/* UPDATED: Flex-col on mobile to stack text and switch, row on desktop */}
        <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 sm:px-5 py-4 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
          <div className="flex items-start gap-3 flex-1">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full shrink-0">
              <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm m-0">
                Two-Factor Authentication
              </p>
              <p className="text-gray-600 dark:text-gray-400 text-sm mt-1 leading-snug">
                Add an extra layer of security to your account (recommended)
              </p>
            </div>
          </div>

          {/* Wrapper to align switch properly on mobile */}
          <div className="flex justify-end w-full sm:w-auto">
            <button
              onClick={() => setTwoFactor(!twoFactor)}
              className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${
                twoFactor ? "bg-blue-600" : "bg-gray-300 dark:bg-gray-600"
              }`}
              disabled={isSubmitting}
            >
              <span
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                  twoFactor ? "left-6" : "left-1"
                }`}
              />
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          {/* UPDATED: w-full on mobile, w-auto on desktop */}
          <Button 
            onClick={handleUpdatePassword}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium text-sm h-10 px-6 py-3 rounded-md shadow-sm transition"
            disabled={isSubmitting || !currentPassword || !newPassword || !confirmNewPassword}
          >
            {isSubmitting ? (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            {isSubmitting ? "Updating Password..." : "Update Password"}
          </Button>
        </div>
      </div>
    </div>
  );
}