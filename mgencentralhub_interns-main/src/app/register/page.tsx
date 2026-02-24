"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  UserCheck,
  AlertCircle,
  ArrowRight,
  Phone,
  X,
  Check,
  AlertTriangle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DarkModeToggle from "@/components/DarkModeToggle";
import api from "@/src/lib/api";

/* ---------------- TYPES ---------------- */

type CountryOption = {
  code: string;
  label: string;
  flag: string;
  digits: number;
};

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirm: string;
  country: CountryOption;
  contact: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;
type FormKey = keyof FormState;

/* ---------------- COUNTRIES CONFIG ---------------- */

const COUNTRIES: CountryOption[] = [
  { code: "+63", label: "Philippines", flag: "🇵🇭", digits: 10 },
  { code: "+1", label: "USA", flag: "🇺🇸", digits: 10 },
  { code: "+81", label: "Japan", flag: "🇯🇵", digits: 10 },
  { code: "+65", label: "Singapore", flag: "🇸🇬", digits: 8 },
];

/* ---------------- NAME HELPERS ---------------- */

const capitalizeWords = (value: string) =>
  value.replace(/\b\w/g, (char) => char.toUpperCase());

const normalizeName = (value: string) => {
  let v = value.replace(/[<>"'`]/g, "");
  v = v.replace(/^\s+/, "");
  v = v.replace(/\s{2,}/g, " ");
  return capitalizeWords(v);
};

const normalizeBasic = (value: string) => value.replace(/[<>"'`]/g, "");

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

/* ---------------- BUTTON ---------------- */

const Button = ({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    className="w-full h-11 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
    {...props}
  >
    {children}
  </button>
);

/* ---------------- AUTH INPUT ---------------- */

const AuthInput = ({
  Icon,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  Icon?: React.ElementType;
  error?: boolean;
}) => {
  const isPassword = props.type === "password";
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10 text-gray-500 dark:text-gray-300 pointer-events-none">
          <Icon className="w-5 h-5" />
        </div>
      )}

      <Input
        {...props}
        aria-invalid={error}
        type={isPassword && show ? "text" : props.type}
        className={`pl-10 pr-10 h-11 rounded-lg dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600
        ${error ? "border-red-500 focus-visible:ring-red-500" : ""}
        `}
      />

      {isPassword && (
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-10 text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      )}
    </div>
  );
};

/* ---------------- PAGE ---------------- */

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormState>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirm: "",
    country: COUNTRIES[0], // Philippines as default
    contact: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState<"success" | "error">("success");
  const [modalLoading, setModalLoading] = useState(false);

  // Check if all required fields are filled (including contact)
  const isFilled =
    form.firstName.trim() !== "" &&
    form.lastName.trim() !== "" &&
    form.email.trim() !== "" &&
    form.password.trim() !== "" &&
    form.confirm.trim() !== "" &&
    form.contact.trim() !== "";

  const passwordState = getPasswordStrength(form.password);
  const canSubmitPassword = passwordState.canSubmit;

  /* ---------------- VALIDATORS ---------------- */

  const nameRegex = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;

  const validators: Record<FormKey, (v: any) => string> = {
    firstName: (v) => {
      const clean = v.trim();
      if (!clean) return "First name is required.";
      if (!nameRegex.test(clean))
        return "Only letters, spaces, hyphens, and apostrophes are allowed.";
      return "";
    },
    lastName: (v) => {
      const clean = v.trim();
      if (!clean) return "Last name is required.";
      if (!nameRegex.test(clean))
        return "Only letters, spaces, hyphens, and apostrophes are allowed.";
      return "";
    },
    email: (v) => {
      const clean = v.trim();
      if (!clean) return "Email is required.";
      if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(clean))
        return "Enter a valid email address.";
      return "";
    },
    password: (v) => {
      if (!v) return "Password is required.";
      if (/\s/.test(v)) return "Password must not contain spaces.";
      if (COMMON_PASSWORDS.includes(v.toLowerCase()))
        return "This password is too common.";
      if (v.length < 8) return "Password must be at least 8 characters.";
      if (!/[A-Z]/.test(v)) return "Include at least 1 uppercase letter.";
      if (!/[0-9]/.test(v)) return "Include at least 1 number.";
      if (!/[^A-Za-z0-9]/.test(v)) return "Include at least 1 special character.";
      return "";
    },
    confirm: (v) => {
      if (!v) return "Please confirm your password.";
      if (v !== form.password) return "Passwords do not match.";
      return "";
    },
    country: (v) => {
      if (!v) return "Country is required.";
      return "";
    },
    contact: (v) => {
      if (!v) return "Phone number is required.";
      if (!/^\d*$/.test(v)) return "Contact number can contain digits only.";
      if (v.length !== form.country.digits)
        return `Mobile number must be exactly ${form.country.digits} digits.`;
      return "";
    },
  };

  const validateAll = () => {
    const newErrors: FormErrors = {};
    (Object.keys(form) as FormKey[]).forEach((key) => {
      const err = validators[key](form[key]);
      if (err) newErrors[key] = err;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0 && canSubmitPassword;
  };

  /* ---------------- HANDLERS ---------------- */

  const handleChange = (key: FormKey, value: string) => {
    let processedValue = value;

    if (key === "firstName" || key === "lastName") {
      processedValue = normalizeName(value);
    } else if (key === "contact") {
      // Only allow digits, and limit to country's digit count
      processedValue = value.replace(/[^\d]/g, "");
      if (processedValue.length > form.country.digits) {
        processedValue = processedValue.slice(0, form.country.digits);
      }
    } else {
      processedValue = normalizeBasic(value);
    }

    setForm((prev) => ({ ...prev, [key]: processedValue }));

    // Clear error for this field when user starts typing
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const handleModalClose = () => {
    if (modalType === "success") {
      // Reset form
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirm: "",
        country: COUNTRIES[0], // Reset to Philippines
        contact: "",
      });
      setSubmitted(false);
      setErrors({});
      router.push("/loginPage");
    }
    setShowModal(false);
  };

  /* ---------------- SUBMIT ---------------- */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    if (!validateAll()) {
      setShake(true);
      setTimeout(() => setShake(false), 450);
      return;
    }

    try {
      setLoading(true);
      const fullContact = `${form.country.code}${form.contact}`;

      await api.post("/auth/clients/register/", {
        first_name: form.firstName.trim(),
        last_name: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        contact: fullContact,
      });

      // Updated Success Copy
      setModalTitle("Welcome Aboard!");
      setModalMessage("Your account has been successfully created. You can now log in and explore.");
      setModalType("success");
      setShowModal(true);

    } catch (err: any) {
      // Updated Error Copy
      setModalTitle("Registration Failed");
      if (err?.response?.status === 400) {
        if (err.response.data?.email) {
          setModalMessage(err.response.data.email[0] || "This email is already in use.");
        } else if (err.response.data?.contact) {
          setModalMessage(err.response.data.contact[0] || "This phone number is already registered.");
        } else {
          setModalMessage("This email or phone number is already registered.");
        }
      } else {
        setModalMessage("We couldn't create your account. Please check your connection and try again.");
      }
      setModalType("error");
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <DarkModeToggle />

      <motion.div
        animate={shake ? { x: [-10, 10, -8, 8, -4, 4, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white dark:bg-gray-800 rounded-3xl shadow-sm p-6 sm:p-8"
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-center mb-2 dark:text-white">
          Create Account
        </h1>
        <p className="text-center text-gray-500 dark:text-gray-400 mb-8">
          Sign up to get started
        </p>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* FIRST NAME */}
          <div>
            <AuthInput
              Icon={User}
              placeholder="First name"
              value={form.firstName}
              error={submitted && !!errors.firstName}
              onChange={(e) => handleChange("firstName", e.target.value)}
            />
            {submitted && errors.firstName && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle size={14} /> {errors.firstName}
              </p>
            )}
          </div>

          {/* LAST NAME */}
          <div>
            <AuthInput
              Icon={UserCheck}
              placeholder="Last name"
              value={form.lastName}
              error={submitted && !!errors.lastName}
              onChange={(e) => handleChange("lastName", e.target.value)}
            />
            {submitted && errors.lastName && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle size={14} /> {errors.lastName}
              </p>
            )}
          </div>

          {/* EMAIL */}
          <div>
            <AuthInput
              Icon={Mail}
              type="email"
              placeholder="Email address"
              value={form.email}
              error={submitted && !!errors.email}
              onChange={(e) => handleChange("email", e.target.value)}
            />
            {submitted && errors.email && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle size={14} /> {errors.email}
              </p>
            )}
          </div>

          {/* CONTACT NUMBER */}
          <div>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10 text-gray-500 dark:text-gray-300 pointer-events-none">
                <Phone className="w-5 h-5" />
              </div>
              <div className="flex gap-2">
                <Select
                  value={form.country.code}
                  onValueChange={(val) => {
                    const selected = COUNTRIES.find((c) => c.code === val)!;
                    setForm((p) => ({ ...p, country: selected, contact: "" }));
                    setErrors((prev) => ({ ...prev, contact: "" }));
                  }}
                >
                  <SelectTrigger className="w-[120px] pl-10 h-11 rounded-lg bg-white text-gray-900 border-gray-300 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        <span className="flex items-center gap-2">
                          <span>{c.flag}</span>
                          <span>{c.code}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  value={form.contact}
                  onChange={(e) => {
                    if (/^\d*$/.test(e.target.value) && e.target.value.length <= form.country.digits) {
                      setForm((p) => ({ ...p, contact: e.target.value }));
                      setErrors((prev) => ({ ...prev, contact: "" }));
                    }
                  }}
                  placeholder={`Enter ${form.country.digits} digits`}
                  className="h-11 rounded-lg bg-white text-gray-900 border-gray-300 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600"
                />
              </div>
            </div>
            {submitted && errors.contact && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle size={14} /> {errors.contact}
              </p>
            )}
          </div>

          {/* PASSWORD */}
          <div>
            <AuthInput
              Icon={Lock}
              type="password"
              placeholder="Password"
              value={form.password}
              error={submitted && !!errors.password}
              onChange={(e) => handleChange("password", e.target.value)}
            />
            {form.password && (
              <>
                <p className={`mt-1 text-xs font-semibold ${passwordState.color}`}>
                  Password strength: {passwordState.level}
                </p>
                <PasswordRules password={form.password} />
              </>
            )}
            {submitted && errors.password && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle size={14} /> {errors.password}
              </p>
            )}
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <AuthInput
              Icon={Lock}
              type="password"
              placeholder="Confirm password"
              value={form.confirm}
              error={submitted && !!errors.confirm}
              onChange={(e) => handleChange("confirm", e.target.value)}
            />
            {submitted && errors.confirm && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle size={14} /> {errors.confirm}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={!isFilled || loading || !canSubmitPassword}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Create account <ArrowRight size={16} />
              </>
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
          Already have an account?{" "}
          <button
            onClick={() => router.push("/loginPage")}
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-1"
          >
            Sign in
          </button>
        </p>
      </motion.div>

      {/* ========================================================= */}
      {/* 🌟 REDESIGNED PREMIUM MODALS 🌟 */}
      {/* ========================================================= */}
      <Dialog 
        open={showModal} 
        onOpenChange={(open) => { 
          if (!open) handleModalClose(); 
        }}
      >
        <DialogContent className="w-[90%] sm:w-[400px] p-0 border border-gray-100 dark:border-gray-700 rounded-3xl bg-white dark:bg-gray-800 shadow-2xl overflow-hidden focus:outline-none">
          <div className="flex flex-col items-center justify-center p-8 text-center space-y-6">
            
            {/* Animated Icon Circle */}
            <div className="relative">
              {/* Spinning decorative ring */}
              <motion.div 
                 initial={{ opacity: 0, rotate: 0 }}
                 animate={{ opacity: 1, rotate: 360 }}
                 transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                 className={`absolute inset-[-8px] rounded-full border-2 border-dashed opacity-30 ${
                   modalType === "success" 
                     ? "border-green-400" 
                     : "border-red-400"
                 }`}
              />
              
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className={`relative flex h-20 w-20 items-center justify-center rounded-full ${
                  modalType === "success" 
                    ? "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400" 
                    : "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                }`}
              >
                {modalType === "success" ? (
                  <Check className="h-10 w-10 stroke-[3px]" />
                ) : (
                  <AlertTriangle className="h-10 w-10 stroke-[3px]" />
                )}
              </motion.div>
            </div>

            {/* Content */}
            <div className="space-y-2">
              <DialogTitle className="text-xl font-bold tracking-tight dark:text-white">
                {modalTitle}
              </DialogTitle>
              <DialogDescription className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed max-w-[260px] mx-auto">
                {modalMessage}
              </DialogDescription>
            </div>

            {/* Action Button */}
            <button
              onClick={async () => {
                setModalLoading(true);
                await handleModalClose();
                setModalLoading(false);
              }}
              disabled={modalLoading}
              className={`w-full rounded-xl py-3 text-sm font-semibold text-white shadow-md transition-all 
              hover:shadow-lg hover:translate-y-[-1px] active:translate-y-[1px]
              disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                modalType === "success"
                  ? "bg-green-600 hover:bg-green-700 shadow-green-200 dark:shadow-none"
                  : "bg-red-600 hover:bg-red-700 shadow-red-200 dark:shadow-none"
              }`}
            >
              {modalLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                modalType === "success" ? "Continue to Login" : "Try Again"
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}