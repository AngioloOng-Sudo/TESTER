"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Loader2,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Mail,
  Eye,
  EyeOff,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import DarkModeToggle from "@/components/DarkModeToggle";
import api from "../../lib/api";

/* ---------------- COMMON PASSWORDS ---------------- */

const COMMON_PASSWORDS = [
  "123456", "12345678", "password", "qwerty", "abc123", "111111", "123123",
  "password1", "admin", "letmein", "welcome", "iloveyou", "000000", "1234",
  "12345", "123456789", "qwerty123", "admin123", "user", "passw0rd"
];

/* ---------------- PASSWORD STRENGTH ---------------- */

const getPasswordStrength = (password: string) => {
  const lengthOk = password.length >= 8;
  const longOk = password.length >= 12;
  const upperOk = /[A-Z]/.test(password);
  const numberOk = /[0-9]/.test(password);
  const specialOk = /[^A-Za-z0-9]/.test(password);
  const noSpace = !/\s/.test(password);
  const notCommon = password && !COMMON_PASSWORDS.includes(password.toLowerCase());

  const baseRulesMet = lengthOk && upperOk && numberOk && specialOk && noSpace && notCommon;

  if (!password || password.length < 6)
    return { level: "Weak", color: "text-red-500", canSubmit: false };

  if (!baseRulesMet)
    return { level: "Moderate", color: "text-yellow-500", canSubmit: false };

  if (baseRulesMet && !longOk)
    return { level: "Strong", color: "text-green-500", canSubmit: true };

  return { level: "Very Strong", color: "text-green-600", canSubmit: true };
};

/* ---------------- PASSWORD RULES COMPONENT ---------------- */

const PasswordRules = ({ password }: { password: string }) => {
  const rules = [
    { met: password.length >= 8, text: "At least 8 characters" },
    { met: /[A-Z]/.test(password), text: "Uppercase letter" },
    { met: /[0-9]/.test(password), text: "Number" },
    { met: /[^A-Za-z0-9]/.test(password), text: "Special character" },
    { met: !/\s/.test(password), text: "No spaces" },
    { met: !COMMON_PASSWORDS.includes(password.toLowerCase()), text: "Not common" },
  ];

  return (
    <div className="mt-2 space-y-1">
      {rules.map((rule, idx) => (
        <div key={idx} className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${rule.met ? 'bg-green-500' : 'bg-gray-300'}`} />
          <span className={`text-xs ${rule.met ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
            {rule.text}
          </span>
        </div>
      ))}
    </div>
  );
};

// Button Component
const Button = ({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    className={`w-full h-11 rounded-lg bg-blue-600 text-white text-sm font-semibold
      hover:bg-blue-700 transition-all focus-visible:outline-none
      focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-50
      disabled:pointer-events-none flex items-center justify-center gap-2 ${className}`}
    {...props}
  >
    {children}
  </button>
);

// Password Input Component with show/hide toggle
const PasswordInput = ({
  value,
  onChange,
  placeholder,
  error = false,
  required = false,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  error?: boolean;
  required?: boolean;
  className?: string;
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <Input
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        aria-invalid={error}
        className={`pl-4 pr-10 h-11 rounded-lg dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600
          ${error ? "border-red-500 focus-visible:ring-red-500" : ""} ${className}`}
      />
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white"
        aria-label={showPassword ? "Hide password" : "Show password"}
      >
        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
};

// OTP Input Component
const OTPInput = ({
  value,
  onChange,
  length = 6,
  disabled = false,
}: {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
}) => {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, char: string) => {
    if (!/^\d*$/.test(char)) return;

    const newValue = value.split("");
    newValue[index] = char;
    const newValueStr = newValue.join("").slice(0, length);
    onChange(newValueStr);

    // Auto focus next input
    if (char && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace") {
      if (!value[index] && index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").slice(0, length);
    if (/^\d+$/.test(pasteData)) {
      onChange(pasteData);
      inputsRef.current[Math.min(pasteData.length, length - 1)]?.focus();
    }
  };

  return (
    <div className="flex justify-center gap-2 mb-6">
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          ref={(el) => (inputsRef.current[index] = el)}
          type="text"
          inputMode="numeric"
          pattern="\d*"
          maxLength={1}
          value={value[index] || ""}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          disabled={disabled}
          className="w-12 h-14 text-center text-2xl font-semibold
            bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600
            rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500
            disabled:opacity-50 transition-all duration-200"
          autoFocus={index === 0}
        />
      ))}
    </div>
  );
};

export default function VerifyOTPPage() {
}

// export default function VerifyOTPPage() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const email = searchParams.get("email") || "";

//   const [otp, setOtp] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [verifying, setVerifying] = useState(false);
//   const [otpVerified, setOtpVerified] = useState(false);
//   const [countdown, setCountdown] = useState(0);
  
//   // Password state for validation
//   const [passwordError, setPasswordError] = useState("");

//   // Countdown timer for resend OTP
//   useEffect(() => {
//     if (countdown > 0) {
//       const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
//       return () => clearTimeout(timer);
//     }
//   }, [countdown]);

//   // Clear errors when password changes
//   useEffect(() => {
//     if (passwordError && newPassword) {
//       const passwordState = getPasswordStrength(newPassword);
//       if (passwordState.canSubmit) {
//         setPasswordError("");
//       }
//     }
//   }, [newPassword, passwordError]);

//   const handleVerifyOTP = async () => {
//     if (otp.length !== 6 || !/^\d+$/.test(otp)) {
//       setError("OTP must be exactly 6 digits");
//       return;
//     }

//     setVerifying(true);
//     setError("");

//     try {
//       const response = await api.post("/auth/password/verify-otp/", {
//         email,
//         otp,
//       });

//       if (response.status === 200) {
//         setOtpVerified(true);
//         setError("");
//       }
//     } catch (err: any) {
//       setError(err.response?.data?.error || "Invalid OTP. Please try again.");
//     } finally {
//       setVerifying(false);
//     }
//   };

//   const handleResendOTP = async () => {
//     if (countdown > 0) return;

//     setLoading(true);
//     setError("");

//     try {
//       const response = await api.post("/auth/password/resend-otp/", { email });
      
//       if (response.status === 200) {
//         setCountdown(30); // 30 seconds cooldown
//         setError(""); // Clear any previous errors
//       }
//     } catch (err: any) {
//       if (err.response?.status === 429) {
//         setError(err.response?.data?.error || "Too many requests. Please wait.");
//       } else {
//         setError(err.response?.data?.error || "Failed to resend OTP");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleResetPassword = async (e: React.FormEvent) => {
//     e.preventDefault();
    
//     if (!otpVerified) {
//       setError("Please verify OTP first");
//       return;
//     }

//     // ✅ REPLACED: Comprehensive password validation
//     const passwordState = getPasswordStrength(newPassword);
    
//     if (!passwordState.canSubmit) {
//       setError("Password does not meet security requirements.");
//       setPasswordError("Please check the password rules below.");
//       return;
//     }

//     if (newPassword !== confirmPassword) {
//       setError("Passwords do not match");
//       return;
//     }

//     setLoading(true);
//     setError("");

//     try {
//       const response = await api.post("/auth/password/reset/", {
//         email,
//         otp,
//         password: newPassword,
//         confirm_password: confirmPassword,
//       });

//       if (response.status === 200) {
//         setSuccess(true);
//         setTimeout(() => {
//           router.push("/loginPage");
//         }, 3000);
//       }
//     } catch (err: any) {
//       if (err.response?.status === 400) {
//         const errorData = err.response.data;
//         if (Array.isArray(errorData.error)) {
//           setError(errorData.error.join(", "));
//         } else {
//           setError(errorData.error || "Failed to reset password");
//         }
//       } else {
//         setError(err.response?.data?.error || "Failed to reset password");
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const passwordState = getPasswordStrength(newPassword);

//   // If no email in URL, show error
//   if (!email) {
//     return (
//       <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4 relative">
//         <DarkModeToggle />
//         <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-3xl shadow-sm p-8 text-center">
//           <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
//           <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
//             Invalid Request
//           </h2>
//           <p className="text-gray-500 dark:text-gray-400 mb-6">
//             No email address provided in the URL.
//           </p>
//           <Button onClick={() => router.push("/forgot-password")}>
//             <ArrowLeft className="w-4 h-4" />
//             Go back to Forgot Password
//           </Button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4 relative">
//       {/* Dark Mode Toggle */}
//       <DarkModeToggle />

//       <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-3xl shadow-sm p-6 sm:p-8">
//         {!success ? (
//           <>
//             {/* Header with back button */}
//             <div className="mb-8">
//               <div className="flex items-center gap-2 mb-6">
//                 <button
//                   onClick={() => router.push("/forgot-password")}
//                   className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
//                   aria-label="Go back"
//                 >
//                   <ArrowLeft className="w-5 h-5" />
//                 </button>
//                 <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
//                   Reset Your Password
//                 </h1>
//               </div>

//               {/* Email display */}
//               <div className="flex items-center gap-3 mb-6 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
//                 <Mail className="w-5 h-5 text-gray-400" />
//                 <span className="text-sm text-gray-900 dark:text-white truncate">
//                   {email}
//                 </span>
//               </div>

//               {/* Instructions */}
//               <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
//                 Enter the 6-digit OTP sent to your email address
//               </p>

//               {/* OTP Input */}
//               <OTPInput
//                 value={otp}
//                 onChange={setOtp}
//                 length={6}
//                 disabled={otpVerified}
//               />

//               {/* Step 1: Verify OTP */}
//               {!otpVerified ? (
//                 <div className="space-y-4">
//                   <Button
//                     onClick={handleVerifyOTP}
//                     disabled={verifying || otp.length !== 6}
//                   >
//                     {verifying ? (
//                       <>
//                         <Loader2 className="animate-spin w-4 h-4" />
//                         Verifying...
//                       </>
//                     ) : (
//                       "Verify OTP"
//                     )}
//                   </Button>

//                   {/* Resend OTP button */}
//                   <div className="text-center pt-4">
//                     <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
//                       Didn't receive the code?
//                     </p>
//                     <button
//                       onClick={handleResendOTP}
//                       disabled={loading || countdown > 0}
//                       className="text-sm text-blue-600 hover:text-blue-700 font-semibold 
//                         disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                     >
//                       {loading ? (
//                         "Sending..."
//                       ) : countdown > 0 ? (
//                         `Resend OTP in ${countdown}s`
//                       ) : (
//                         "Resend OTP"
//                       )}
//                     </button>
//                   </div>
//                 </div>
//               ) : (
//                 /* Step 2: Reset Password (after OTP verification) */
//                 <form onSubmit={handleResetPassword} className="space-y-4">
//                   {/* New Password */}
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                       New Password
//                     </label>
//                     <PasswordInput
//                       value={newPassword}
//                       onChange={setNewPassword}
//                       placeholder="Enter new password"
//                       error={!!passwordError}
//                       required
//                     />
                    
//                     {/* ✅ ADDED: Password strength indicator */}
//                     {newPassword && (
//                       <>
//                         <p className={`mt-2 text-xs font-semibold ${passwordState.color}`}>
//                           Password strength: {passwordState.level}
//                         </p>
//                         {/* ✅ ADDED: Password rules checklist */}
//                         <PasswordRules password={newPassword} />
//                       </>
//                     )}
                    
//                     {passwordError && (
//                       <p className="text-xs text-red-500 dark:text-red-400 mt-1">
//                         {passwordError}
//                       </p>
//                     )}
//                   </div>

//                   {/* Confirm Password */}
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
//                       Confirm Password
//                     </label>
//                     <PasswordInput
//                       value={confirmPassword}
//                       onChange={setConfirmPassword}
//                       placeholder="Confirm new password"
//                       required
//                     />
//                     {/* ✅ ADDED: Match indicator */}
//                     {confirmPassword && newPassword === confirmPassword && (
//                       <p className="text-xs text-green-500 dark:text-green-400 mt-1">
//                         ✓ Passwords match
//                       </p>
//                     )}
//                   </div>

//                   {/* Reset Password Button */}
//                   <Button 
//                     type="submit" 
//                     disabled={loading || !passwordState.canSubmit || newPassword !== confirmPassword}
//                     className="mt-4"
//                   >
//                     {loading ? (
//                       <>
//                         <Loader2 className="animate-spin w-4 h-4" />
//                         Resetting Password...
//                       </>
//                     ) : (
//                       "Reset Password"
//                     )}
//                   </Button>
//                 </form>
//               )}

//               {/* Error Display */}
//               {error && (
//                 <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
//                   <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
//                     <AlertCircle className="w-4 h-4 flex-shrink-0" />
//                     {error}
//                   </p>
//                 </div>
//               )}
//             </div>
//           </>
//         ) : (
//           /* Success Message */
//           <div className="text-center py-8">
//             <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4 animate-bounce" />
//             <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
//               Password Reset Successful!
//             </h2>
//             <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
//               Your password has been updated successfully. You will be redirected to login in 3 seconds...
//             </p>
//             <div className="space-y-3">
//               <Button onClick={() => router.push("/loginPage")}>
//                 Go to Login
//               </Button>
//               <p className="text-xs text-gray-500 dark:text-gray-400">
//                 Didn't get redirected?{" "}
//                 <button
//                   onClick={() => router.push("/loginPage")}
//                   className="text-blue-600 hover:text-blue-700 font-medium"
//                 >
//                   Click here
//                 </button>
//               </p>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }