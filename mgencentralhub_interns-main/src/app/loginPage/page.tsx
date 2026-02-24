// app/loginPage/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Mail, Lock, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import DarkModeToggle from "@/components/DarkModeToggle";
import { useAuth } from "../../contexts/AuthContext";

// --- Interfaces ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "google" | "btn";
}

// --- Components ---
const Button = ({
  children,
  className = "",
  variant = "primary",
  ...props
}: ButtonProps) => {
  const base =
    "w-full h-11 rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center";

  const variants = {
    primary:
      "bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-600 shadow-sm",
    outline:
      "border border-gray-200 dark:border-gray-600 dark:bg-gray-800 bg-white text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 focus-visible:ring-gray-200",
    google:
      "border border-gray-200 dark:border-gray-600 dark:bg-gray-800 bg-white text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 focus-visible:ring-gray-200 flex gap-2",
    btn:
      "border border-gray-200 dark:border-gray-600 dark:bg-gray-800 bg-white text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 focus-visible:ring-gray-200",
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

// --- AUTH INPUT ---
const AuthInput = ({
  Icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  Icon?: React.ElementType;
}) => {
  const isPasswordField = props.type === "password";
  const [inputType, setInputType] = useState(props.type);
  const [isShowing, setIsShowing] = useState(false);

  const toggleVisibility = () => {
    setIsShowing(prev => {
      const newState = !prev;
      setInputType(newState ? "text" : "password");
      return newState;
    });
  };

  const hasLeadingIcon = !!Icon;
  const hasTrailingIcon = isPasswordField;

  const paddingClasses = [
    hasLeadingIcon ? "pl-10" : "pl-3",
    hasTrailingIcon ? "pr-10" : "pr-3",
  ].join(" ");

  return (
    <div className="relative">
      {hasLeadingIcon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none z-10">
          <Icon className="w-5 h-5" />
        </div>
      )}

      <Input
        {...props}
        type={inputType}
        className={`${paddingClasses} dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600`}
      />

      {isPasswordField && (
        <button
          type="button"
          onClick={toggleVisibility}
          className="absolute right-3 inset-y-0 text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors z-10 flex items-center m-auto"
          aria-label={isShowing ? "Hide password" : "Show password"}
        >
          {isShowing ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      )}
    </div>
  );
};

// --- Google Icon SVG ---
const GoogleIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 533.5 544.3"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fill="#4285F4"
      d="M533.5 278.4c0-17.4-1.5-34-4.3-50.2H272v95h147.5c-6.4 34.5-25.9 63.7-55.3 83.2v68h89.1c52.1-48 80.2-118.8 80.2-196z"
    />
    <path
      fill="#34A853"
      d="M272 544.3c74.7 0 137.4-24.7 183.2-67.1l-89.1-68c-24.7 16.6-56.3 26.4-94.1 26.4-72.3 0-133.6-48.7-155.5-114.3H25.4v71.8C71.8 486.6 165.1 544.3 272 544.3z"
    />
    <path
      fill="#FBBC05"
      d="M116.5 321.2c-11.5-34.5-11.5-71.8 0-106.3V143H25.4c-48 95.8-48 209.2 0 305l91.1-68.8z"
    />
    <path
      fill="#EA4335"
      d="M272 107.7c39.6-.6 77.4 14 106.3 40.9l79.1-79.1C410.3 24.1 343.7 0 272 0 165.1 0 71.8 57.7 25.4 143l91.1 71.8c21.9-65.6 83.2-114.3 155.5-114.3z"
    />
  </svg>
);

// --- Microsoft Icon SVG ---
export const MicrosoftIcon = ({ className, ...props }: React.ComponentProps<"svg">) => {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 23 23" className={className} {...props}>
      <path fill="#f35325" d="M1 1h10v10H1z" />
      <path fill="#81bc06" d="M12 1h10v10H12z" />
      <path fill="#05a6f0" d="M1 12h10v10H1z" />
      <path fill="#ffba08" d="M12 12h10v10H12z" />
    </svg>
  );
};

// --- MAIN PAGE ---
export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, userRole } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle login using AuthContext
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      await login(email, password);
      // AuthContext login function handles everything:
      // - API call to /auth/login/
      // - Token storage
      // - User profile fetch
      // - State updates
      // - Redirect to appropriate dashboard
    } catch (err: any) {
      console.error("Login error:", err);

      // Handle specific error messages
      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else if (err.response?.status === 401) {
        setError("Invalid email or password.");
      } else if (err.response?.status === 400) {
        const errors = err.response.data;
        if (errors.email) {
          setError(errors.email[0]);
        } else if (errors.password) {
          setError(errors.password[0]);
        } else if (errors.non_field_errors) {
          setError(errors.non_field_errors[0]);
        } else {
          setError("Invalid credentials. Please check your email and password.");
        }
      } else if (err.response?.status === 403) {
        setError("Account is inactive or suspended.");
      } else if (err.response?.status === 404) {
        setError("Account not found.");
      } else if (err.response?.status === 429) {
        setError("Too many attempts. Please try again later.");
      } else if (err.response?.status === 500) {
        setError("Server error. Please contact support.");
      } else if (err.message === "Network Error") {
        setError("Connection failed. Please check your internet.");
      } else {
        setError("Login failed. Please check your credentials.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Continue as Guest - redirect to landing page
  const handleContinueAsGuest = () => {
    router.push("/"); // Assuming landing page is at root "/"
  };

  // Handle Sign Up - redirect to register page
  const handleSignUp = () => {
    router.push("/register"); // Adjust path if your register page is different
  };

  // Handle Forgot Password - redirect to password reset page
  const handleForgotPassword = () => {
    router.push("/forgot_password"); // Adjust path if your forgot password page is different
  };

  // jerwin code: T-05 - Handle Microsoft SSO Login
  const handleMicrosoftLogin = async () => {
    try {
      setIsLoading(true);
      // Redirect to backend Microsoft login endpoint
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";
      window.location.href = `${apiUrl}/auth/microsoft/login/`;
    } catch (error) {
      console.error("Microsoft login error:", error);
      setError("Failed to initiate Microsoft login");
      setIsLoading(false);
    }
  };
  // jerwin code end

  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4 relative">

      {/* 🌙 DARK MODE TOGGLE (FIXED POSITION) */}
      <div className="fixed top-4 right-4 z-50">
        <DarkModeToggle />
      </div>

      <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-3xl shadow-sm p-6 sm:p-8 md:p-12">
        <div className="flex justify-center items-center flex-col mb-8 gap-3">

          {/* ================= LOGO SECTION ================= */}
          <div className="relative w-full max-w-[280px] h-16 md:max-w-[350px] md:h-20 transition-all duration-300">
            <Image
              src="/logos/mgen-light.png"
              alt="Microgenesis Central Hub"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 350px"
              className="object-contain dark:brightness-0 dark:invert"
            />
          </div>
          {/* ======================================================== */}

          <p className="text-gray-500 dark:text-white text-xs md:text-sm mb-2 font-medium text-center">
            Your All-in-One SuperApp
          </p>
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900 rounded-lg p-3">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-4">
            <AuthInput
              Icon={Mail}
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
            <AuthInput
              Icon={Lock}
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="mt-2 flex items-center justify-between text-xs md:text-sm">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                className="w-3.5 h-3.5 md:w-4 md:h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                disabled={isLoading}
              />
              <span className="text-gray-600 dark:text-gray-300">
                Remember me
              </span>
            </label>

            <button
              type="button"
              onClick={handleForgotPassword}
              className="font-medium text-blue-600 hover:text-blue-500 hover:underline disabled:opacity-50"
              disabled={isLoading}
            >
              Forgot password?
            </button>
          </div>

          <div className="space-y-3 pt-2">
            <Button type="submit" variant="primary" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin w-5 h-5 mr-2" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white dark:bg-gray-800 px-2 text-gray-500 dark:text-gray-400">
                  Or continue with
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button type="button" variant="google" disabled={isLoading}>
                <GoogleIcon />
                Google
              </Button>

              {/* jerwin code: T-05 - Microsoft SSO Button */}
              <Button
                type="button"
                variant="outline"
                disabled={isLoading}
                onClick={handleMicrosoftLogin}
              >
                <MicrosoftIcon className="w-6 h-6 pr-2" />
                Microsoft
              </Button>
              {/* jerwin code end */}
            </div>

            <Button
              type="button"
              variant="btn"
              onClick={handleContinueAsGuest}
              disabled={isLoading}
            >
              Continue as Guest
            </Button>
          </div>
        </form>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-8">
          Don&apos;t have an account?{" "}
          <button
            type="button"
            onClick={handleSignUp}
            className="font-semibold text-blue-600 hover:underline disabled:opacity-50"
            disabled={isLoading}
          >
            Sign up
          </button>
        </p>

        {/* Debug info - remove in production */}
        {/* <div className="mt-8 text-xs text-gray-400 dark:text-gray-500 text-center">
          <p>API Endpoint: {process.env.NEXT_PUBLIC_API_URL || "/api"}</p>
          <p className="mt-1">Login to: /auth/login/</p>
          <p className="mt-1">Auth State: {isAuthenticated ? "Authenticated" : "Not Authenticated"}</p>
          <p className="mt-1">Role: {userRole || "None"}</p>
        </div> */}
      </div>
    </div>
  );
}