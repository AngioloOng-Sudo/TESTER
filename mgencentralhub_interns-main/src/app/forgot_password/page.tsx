"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mail,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import DarkModeToggle from "@/components/DarkModeToggle";
import api from "../../lib/api";

// ---------------- BUTTON ----------------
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

// ---------------- AUTH INPUT (WITH ICON SUPPORT) ----------------
const AuthInput = ({
  Icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  Icon?: React.ElementType;
}) => {
  const hasIcon = !!Icon;

  return (
    <div className="relative">
      {hasIcon && (
        <div
          className="absolute left-3 top-1/2 -translate-y-1/2
                     text-gray-400 dark:text-gray-500
                     pointer-events-none z-10"
        >
          <Icon className="w-5 h-5" />
        </div>
      )}

      <Input
        {...props}
        className={`
          ${hasIcon ? "pl-10" : "pl-3"}
          dark:bg-gray-800
          dark:text-gray-200
          dark:border-gray-600
        `}
      />
    </div>
  );
};

// ---------------- PAGE ----------------
export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    if (!email) return "Email is required.";
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(email))
      return "Enter a valid email address.";
    return "";
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setSubmitted(true);

  const validationError = validate();
  if (validationError) {
    setError(validationError);
    return;
  }

  setError("");
  setLoading(true);

  try {
    // Call the real API endpoint
    const response = await api.post("/auth/password/forgot/", {
      email,
    });

    if (response.status === 200) {
      // Redirect to OTP verification page with email as query param
      router.push(`/verify-otp?email=${encodeURIComponent(email)}`);
    }
  } catch (err: any) {
    // Handle different error statuses
    if (err.response?.status === 429) {
      setError(err.response?.data?.error || "Too many attempts. Please try again later.");
    } else {
      setError(err.response?.data?.error || "Failed to send OTP. Please try again.");
    }
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4 relative">
      {/* 🌙 DARK MODE TOGGLE */}
      <DarkModeToggle />

      {/* UPDATED: Padding is now responsive (p-6 on mobile, sm:p-8, md:p-12 on desktop) */}
      <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-3xl shadow-sm p-6 sm:p-8 md:p-12">
        {!success ? (
          <>
            {/* UPDATED: Title size responsive (text-2xl mobile, sm:text-3xl desktop) and Centered */}
            <h1 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 dark:text-white mb-2">
              Forgot your password?
            </h1>
            
            {/* UPDATED: Description text centered */}
            <p className="text-sm text-center text-gray-500 dark:text-gray-400 mb-8">
              Enter your email and we’ll send instructions to reset your password.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <AuthInput
                Icon={Mail}
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              {submitted && error && (
                <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </p>
              )}

              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="animate-spin w-4 h-4" />
                    Sending instructions...
                  </>
                ) : (
                  "Send reset instructions"
                )}
              </Button>
            </form>

            {/* UPDATED: "Back" link moved to bottom and styled like Register/Login footer */}
            <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
              Remember your password?{" "}
              <span
                onClick={() => router.push("/loginPage")}
                className="text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
              >
                Log in
              </span>
            </p>
          </>
        ) : (
          <div className="text-center py-4">
            <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
            
            {/* UPDATED: Success title responsive sizing */}
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-2">
              Check your email
            </h2>
            
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              If an account exists for{" "}
              <span className="font-medium text-gray-900 dark:text-gray-200">{email}</span>, you’ll receive password
              reset instructions shortly.
            </p>

            <Button onClick={() => router.push("/loginPage")}>
              Return to login
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}