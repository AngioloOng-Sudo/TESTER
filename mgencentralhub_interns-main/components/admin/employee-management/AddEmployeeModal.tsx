"use client";

import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertCircle, X } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import api from "@/src/lib/api";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  ChevronDown,
  Loader2,
  Eye,
  EyeOff,
  Smartphone,
  Phone,
} from "lucide-react";

interface LookupItem {
  id: number;
  name: string;
}

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

type CountryOption = {
  code: string;
  label: string;
  flag: string;
  mobileDigits: number;
  landlineDigits: number;
};

type PhoneType = "mobile" | "landline";

const COUNTRIES: CountryOption[] = [
  { code: "+63", label: "Philippines", flag: "PH", mobileDigits: 10, landlineDigits: 8 },
  { code: "+1",  label: "USA",         flag: "US", mobileDigits: 10, landlineDigits: 9 },
  { code: "+81", label: "Japan",       flag: "JP", mobileDigits: 10, landlineDigits: 9 },
  { code: "+65", label: "Singapore",   flag: "SG", mobileDigits: 8,  landlineDigits: 8 },
];

const getMaxDigits = (type: PhoneType, country: CountryOption): number =>
  type === "mobile" ? country.mobileDigits : country.landlineDigits;

const capitalizeWords = (value: string) =>
  value.replace(/\b\w/g, (char) => char.toUpperCase());

const NAME_MAX_LENGTH = 20;

const normalizeName = (value: string) => {
  let v = value.replace(/[^A-Za-z\s\-']/g, "");
  v = v.replace(/^\s+/, "");
  v = v.replace(/\s{2,}/g, " ");
  v = capitalizeWords(v);
  if (v.length > NAME_MAX_LENGTH) v = v.slice(0, NAME_MAX_LENGTH);
  return v;
};

const nameRegex = /^[A-Za-z]+(?:[\s\-'][A-Za-z]+)*$/;

const validateEmail = (value: string): string => {
  const trimmed = value.trim();
  if (!trimmed) return "Email is required.";
  if (/\s/.test(trimmed)) return "Email must not contain spaces.";
  if ((trimmed.match(/@/g) || []).length !== 1)
    return "Email must contain exactly one @ symbol.";
  const emailRegex = /^[a-zA-Z0-9._+\-]+@mgenesis\.com$/;
  if (!emailRegex.test(trimmed))
    return "Email must be a valid @mgenesis.com address.";
  return "";
};

const validateNameStrict = (value: string, fieldLabel?: string) => {
  const clean = value.trim();
  if (!clean) return fieldLabel ? `${fieldLabel} is required.` : "This field is required.";
  if (clean.length > NAME_MAX_LENGTH)
    return `Name must not exceed ${NAME_MAX_LENGTH} characters.`;
  if (!nameRegex.test(clean))
    return "Only letters, spaces, hyphens (-), and apostrophes (') are allowed.";
  return "";
};

export default function AddEmployeeModal({ isOpen, onClose, onSubmit }: AddEmployeeModalProps) {
  const [idNumber,     setIdNumber]     = useState("");
  const [firstName,    setFirstName]    = useState("");
  const [lastName,     setLastName]     = useState("");
  const [middleName,   setMiddleName]   = useState("");
  const [extension,    setExtension]    = useState("");
  const [email,        setEmail]        = useState("");
  const [contact,      setContact]      = useState("");
  const [birthDate,    setBirthDate]    = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [systemRole,   setSystemRole]   = useState("");
  const [status,       setStatus]       = useState("active");
  const [password,     setPassword]     = useState("");
  const [country,      setCountry]      = useState<CountryOption>(COUNTRIES[0]);
  const [phoneType,    setPhoneType]    = useState<PhoneType>("mobile");
  const [phoneTypeOpen,      setPhoneTypeOpen]      = useState(false);
  const [countrySelectOpen,  setCountrySelectOpen]  = useState(false);
  const [departments,        setDepartments]        = useState<LookupItem[]>([]);
  const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(false);
  const [isSubmitting,       setIsSubmitting]       = useState(false);
  const [errors,             setErrors]             = useState<{ [key: string]: string }>({});
  const [generalError,       setGeneralError]       = useState("");
  const [calendarMonth,      setCalendarMonth]      = useState<Date>(new Date());
  const [showMonthDropdown,  setShowMonthDropdown]  = useState(false);
  const [showYearDropdown,   setShowYearDropdown]   = useState(false);
  const [showPassword,       setShowPassword]       = useState(false);
  const [isBirthDateOpen,    setIsBirthDateOpen]    = useState(false);

  const idRef            = useRef<HTMLInputElement>(null);
  const firstNameRef     = useRef<HTMLInputElement>(null);
  const lastNameRef      = useRef<HTMLInputElement>(null);
  const emailRef         = useRef<HTMLInputElement>(null);
  const contactRef       = useRef<HTMLDivElement>(null);
  const birthDateRef     = useRef<HTMLButtonElement>(null);
  const departmentRef    = useRef<HTMLDivElement>(null);
  const systemRoleRef    = useRef<HTMLDivElement>(null);
  const passwordRef      = useRef<HTMLInputElement>(null);
  const scrollContainerRef  = useRef<HTMLDivElement>(null);
  const phoneTypeRef        = useRef<HTMLDivElement>(null);
  const countrySelectRef    = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".month-dropdown") && !target.closest(".year-dropdown")) {
        setShowMonthDropdown(false);
        setShowYearDropdown(false);
      }
      if (phoneTypeRef.current && !phoneTypeRef.current.contains(event.target as Node)) {
        setPhoneTypeOpen(false);
      }
      if (countrySelectRef.current && !countrySelectRef.current.contains(event.target as Node)) {
        setCountrySelectOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function CustomCalendarCaption(props: any) {
    const { displayMonth } = props;
    const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    const years = Array.from({ length: new Date().getFullYear() - 1949 }, (_, i) => 1950 + i);

    return (
      <div className="flex items-center justify-between w-full px-2 pb-3 mb-3 border-b">
        <div className="relative month-dropdown">
          <button
            className="flex items-center gap-1 text-lg font-medium hover:opacity-70 transition"
            onClick={() => { setShowMonthDropdown(!showMonthDropdown); setShowYearDropdown(false); }}
          >
            {months[displayMonth.getMonth()]}
            <ChevronDown className={`h-4 w-4 transition-transform ${showMonthDropdown ? "rotate-180" : ""}`} />
          </button>
          {showMonthDropdown && (
            <div className="absolute left-0 top-full mt-1 bg-white dark:bg-gray-800 shadow-md rounded-lg border border-gray-200 dark:border-gray-700 z-20 p-2 w-32 max-h-60 overflow-y-auto">
              {months.map((m, i) => (
                <button key={m} className="w-full px-3 py-1.5 text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-900 dark:text-gray-100"
                  onClick={() => { const d = new Date(displayMonth); d.setMonth(i); setCalendarMonth(d); setShowMonthDropdown(false); }}>
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="relative year-dropdown">
          <button
            className="flex items-center gap-1 text-lg font-medium hover:opacity-70 transition"
            onClick={() => { setShowYearDropdown(!showYearDropdown); setShowMonthDropdown(false); }}
          >
            {displayMonth.getFullYear()}
            <ChevronDown className={`h-4 w-4 transition-transform ${showYearDropdown ? "rotate-180" : ""}`} />
          </button>
          {showYearDropdown && (
            <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 shadow-md rounded-lg border border-gray-200 dark:border-gray-700 z-20 p-2 w-24 max-h-60 overflow-y-auto">
              {years.map((year) => (
                <button key={year} className="w-full px-3 py-1.5 text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-900 dark:text-gray-100"
                  onClick={() => { const d = new Date(displayMonth); d.setFullYear(year); setCalendarMonth(d); setShowYearDropdown(false); }}>
                  {year}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (isOpen) {
      setIdNumber(""); setFirstName(""); setLastName(""); setMiddleName("");
      setExtension(""); setEmail(""); setContact(""); setBirthDate("");
      setDepartmentId(""); setSystemRole(""); setStatus("active"); setPassword("");
      setCountry(COUNTRIES[0]); setPhoneType("mobile"); setPhoneTypeOpen(false);
      setCountrySelectOpen(false); setErrors({}); setShowPassword(false);
      setGeneralError(""); setIsBirthDateOpen(false);

      const fetchData = async () => {
        setIsLoadingDropdowns(true);
        try {
          const [deptRes] = await Promise.all([api.get("/auth/departments/")]);
          setDepartments(deptRes.data);
        } catch (error) {
          console.error("Failed to load dropdowns", error);
        } finally {
          setIsLoadingDropdowns(false);
        }
      };
      fetchData();
    }
  }, [isOpen]);

  const validateIdNumber = (value: string) => {
    if (/[^0-9\-\/]/.test(value)) return "Employee ID can only contain numbers and symbols (-, /).";
    return "";
  };

  const validatePasswordLive = (value: string): string => {
    if (!value) return "Password is required.";
    if (value.length < 8) return "Password must be at least 8 characters long.";
    if (!/[A-Z]/.test(value)) return "Password must contain at least one uppercase letter.";
    if (!/[a-z]/.test(value)) return "Password must contain at least one lowercase letter.";
    if (!/[0-9]/.test(value)) return "Password must contain at least one number.";
    if (!/[!@#$%^&*(),.?\":{}|<>]/.test(value)) return "Password must contain at least one special character.";
    return "";
  };

  const scrollToRef = (ref: React.RefObject<HTMLElement>) => {
    if (ref.current && scrollContainerRef.current) {
      const topPos = ref.current.offsetTop - 20;
      scrollContainerRef.current.scrollTo({ top: topPos, behavior: "smooth" });
      ref.current.focus?.();
    }
  };

  const handleSubmit = async () => {
    const newErrors: { [key: string]: string } = {};

    const idErr = validateIdNumber(idNumber);
    if (idErr) newErrors.employeeId = idErr;
    if (!idNumber) newErrors.employeeId = "Employee ID is required.";
    if (!firstName) newErrors.firstName = "First Name is required.";
    if (!lastName)  newErrors.lastName  = "Last Name is required.";
    if (!email)     newErrors.email     = "Email is required.";
    if (!contact) {
      newErrors.contact = "Phone number is required.";
    } else if (phoneType === "mobile" && contact.length !== country.mobileDigits) {
      newErrors.contact = `Mobile number must be exactly ${country.mobileDigits} digits.`;
    } else if (phoneType === "landline" && contact.length > country.landlineDigits) {
      newErrors.contact = `Landline number must not exceed ${country.landlineDigits} digits.`;
    }
    if (!birthDate)    newErrors.birthDate    = "Birth date is required.";
    if (!departmentId) newErrors.departmentId = "Department is required.";
    if (!systemRole)   newErrors.systemRole   = "System Role is required.";

    const firstErr = validateNameStrict(firstName, "First name");
    if (firstErr) newErrors.firstName = firstErr;
    const lastErr  = validateNameStrict(lastName, "Last name");
    if (lastErr) newErrors.lastName = lastErr;
    if (middleName) {
      const middleErr = validateNameStrict(middleName);
      if (middleErr) newErrors.middleName = middleErr;
    }

    const emailErr = validateEmail(email);
    if (emailErr) newErrors.email = emailErr;

    if (birthDate) {
      const today = new Date();
      const dob = new Date(birthDate);
      if (dob > today) {
        newErrors.birthDate = "Birth date cannot be in the future.";
      } else {
        const age = today.getFullYear() - dob.getFullYear();
        const monthDiff = today.getMonth() - dob.getMonth();
        const dayDiff = today.getDate() - dob.getDate();
        const isUnder18 = age < 18 || (age === 18 && (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)));
        if (isUnder18) newErrors.birthDate = "Employee must be at least 18 years old.";
      }
    }

    if (!password) {
      newErrors.password = "Password is required.";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters long.";
    } else if (!/[A-Z]/.test(password)) {
      newErrors.password = "Password must contain at least one uppercase letter.";
    } else if (!/[a-z]/.test(password)) {
      newErrors.password = "Password must contain at least one lowercase letter.";
    } else if (!/[0-9]/.test(password)) {
      newErrors.password = "Password must contain at least one number.";
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      newErrors.password = "Password must contain at least one special character.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setGeneralError("Please correct the highlighted errors.");
      const firstErrorKey = Object.keys(newErrors)[0];
      const refMap: Record<string, React.RefObject<HTMLElement>> = {
        employeeId:   idRef,
        firstName:    firstNameRef,
        lastName:     lastNameRef,
        email:        emailRef,
        contact:      contactRef,
        birthDate:    birthDateRef,
        departmentId: departmentRef,
        systemRole:   systemRoleRef,
        password:     passwordRef,
        middleName:   firstNameRef,
      };
      if (refMap[firstErrorKey]) scrollToRef(refMap[firstErrorKey]);
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    setGeneralError("");

    try {
      const payload = {
        employee_id:   idNumber,
        first_name:    firstName,
        last_name:     lastName,
        middle_name:   middleName || null,
        extension:     extension  || null,
        email,
        contact:       `${country.code}${contact}`,
        birth_date:    birthDate  || null,
        department_id: parseInt(departmentId),
        roles:         [],
        system_role:   systemRole,
        status,
        password,
      };

      await api.post("/auth/employees/", payload);

      try {
        await api.post("/notifications/", {
          message: `Added new employee: ${firstName} ${lastName}`,
          user: null,
        });
      } catch (error: any) {
        console.error("Failed to send notification", error);
      }

      onSubmit();
      onClose();
    } catch (error: any) {
      console.error("Failed to add employee:", error);
      let errorMessage = "Failed to create employee. Please try again.";

      if (error.response?.data) {
        const errorData = error.response.data;
        if (typeof errorData === "object" && !Array.isArray(errorData)) {
          let hasFieldError = false;
          let firstErrorField = "";
          const fieldMapping: { [key: string]: string } = {
            employee_id: "employeeId", first_name: "firstName", last_name: "lastName",
            middle_name: "middleName", birth_date: "birthDate", department: "departmentId",
            system_role: "systemRole",
          };
          for (const [backendKey, errorValue] of Object.entries(errorData)) {
            if (errorValue) {
              const frontendKey = fieldMapping[backendKey] || backendKey;
              const errorText = Array.isArray(errorValue) ? errorValue[0] : errorValue;
              setErrors((prev) => ({ ...prev, [frontendKey]: errorText }));
              if (!hasFieldError) { firstErrorField = frontendKey; hasFieldError = true; }
            }
          }
          if (firstErrorField) {
            const refMap: Record<string, React.RefObject<HTMLElement>> = {
              employeeId: idRef, firstName: firstNameRef, lastName: lastNameRef,
              email: emailRef, contact: contactRef, birthDate: birthDateRef,
              departmentId: departmentRef, systemRole: systemRoleRef, password: passwordRef,
            };
            if (refMap[firstErrorField]) scrollToRef(refMap[firstErrorField]);
          }
          if (hasFieldError) errorMessage = "";
        } else if (typeof errorData === "string") {
          errorMessage = errorData;
        }
      }
      if (errorMessage) setGeneralError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reusable error row with AlertCircle
  const NameErrorRow = ({ error, length }: { error?: string; length: number }) => (
    <div className="flex justify-between items-center mt-1">
      {error ? (
        <div className="flex items-center gap-1 text-red-500 text-xs">
          <AlertCircle className="h-3 w-3 shrink-0" />
          <span>{error}</span>
        </div>
      ) : (
        <span />
      )}
      <p className={`text-xs ml-auto ${length >= NAME_MAX_LENGTH ? "text-red-500" : "text-muted-foreground"}`}>
        {length}/{NAME_MAX_LENGTH}
      </p>
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      {/* Modal Container */}
      <div className="bg-background rounded-xl w-full max-w-[800px] max-h-[90vh] flex flex-col relative shadow-lg border border-border overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border flex-shrink-0">
          <h2 className="text-lg font-semibold leading-none tracking-tight">Add New Employee</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground hover:text-foreground transition-colors hover:bg-accent rounded-lg" title="Close">
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto modern-scrollbar p-6 space-y-6">

          {/* ── Employee Info ── */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Employee Info</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Employee ID */}
              <div className="space-y-1">
                <Label>Employee ID <span className="text-red-500 font-bold">*</span></Label>
                <Input
                  ref={idRef}
                  value={idNumber}
                  className={errors.employeeId ? "border-red-500 focus-visible:ring-red-500" : ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    setIdNumber(value);
                    setErrors((prev) => ({ ...prev, employeeId: validateIdNumber(value) }));
                    
                  }}
                  placeholder="e.g. 2023-001"
                />
                {errors.employeeId && (
                  <div className="flex items-center gap-1 text-red-500 text-xs">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.employeeId}</span>
                  </div>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1">
                <Label>Email Address <span className="text-red-500 font-bold">*</span></Label>
                <Input
                  ref={emailRef}
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, email: validateEmail(e.target.value) }));
                  }}
                  onBlur={() => setErrors((prev) => ({ ...prev, email: validateEmail(email) }))}
                  placeholder="user@mgenesis.com"
                  className={errors.email ? "border-red-500 focus-visible:ring-red-500" : ""}
                />
                {errors.email && (
                  <div className="flex items-center gap-1 text-red-500 text-xs">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.email}</span>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ── Full Name ── */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Full Name</h3>

            {/* First Name + Last Name */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* First Name */}
              <div className="space-y-1">
                <Label>First Name <span className="text-red-500 font-bold">*</span></Label>
                <Input
                  ref={firstNameRef}
                  className={errors.firstName ? "border-red-500 focus-visible:ring-red-500" : ""}
                  value={firstName}
                  maxLength={NAME_MAX_LENGTH}
                  onChange={(e) => {
                    const cleaned = normalizeName(e.target.value);
                    setFirstName(cleaned);
                    setErrors((prev) => ({ ...prev, firstName: validateNameStrict(cleaned, "First name") }));
                  }}
                  onBlur={() => setErrors((prev) => ({ ...prev, firstName: validateNameStrict(firstName, "First name") }))}
                  placeholder="Enter First Name"
                />
                <NameErrorRow error={errors.firstName} length={firstName.length} />
              </div>

              {/* Last Name */}
              <div className="space-y-1">
                <Label>Last Name <span className="text-red-500 font-bold">*</span></Label>
                <Input
                  ref={lastNameRef}
                  value={lastName}
                  className={errors.lastName ? "border-red-500 focus-visible:ring-red-500" : ""}
                  maxLength={NAME_MAX_LENGTH}
                  onChange={(e) => {
                    const cleaned = normalizeName(e.target.value);
                    setLastName(cleaned);
                    setErrors((prev) => ({ ...prev, lastName: validateNameStrict(cleaned, "Last name") }));
                  }}
                  onBlur={() => setErrors((prev) => ({ ...prev, lastName: validateNameStrict(lastName, "Last name") }))}
                  placeholder="Enter Last Name"
                />
                <NameErrorRow error={errors.lastName} length={lastName.length} />
              </div>
            </div>{/* end First+Last grid */}

            {/* Middle Name + Extension */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Middle Name */}
              <div className="space-y-1">
                <Label>Middle Name (Optional)</Label>
                <Input
                  value={middleName}
                  maxLength={NAME_MAX_LENGTH}
                  onChange={(e) => {
                    const cleaned = normalizeName(e.target.value);
                    setMiddleName(cleaned);
                    setErrors((prev) => ({ ...prev, middleName: cleaned ? validateNameStrict(cleaned) : "" }));
                  }}
                  onBlur={() => {
                    if (!middleName) { setErrors((prev) => ({ ...prev, middleName: "" })); return; }
                    setErrors((prev) => ({ ...prev, middleName: validateNameStrict(middleName) }));
                  }}
                  placeholder="Enter Middle Name"
                />
                <NameErrorRow error={errors.middleName} length={middleName.length} />
              </div>

              {/* Extension */}
              <div className="space-y-1">
                <Label>Extension (Optional)</Label>
                <Input value={extension} onChange={(e) => setExtension(e.target.value)} placeholder="Jr., III" />
              </div>
            </div>{/* end Middle+Extension grid */}

          </section>{/* end Full Name section */}

          {/* ── Contact & Birth ── */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Contact & Birth</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Phone Number */}
              <div ref={contactRef} className="space-y-1">
                <Label>Phone Number <span className="text-red-500 font-bold">*</span></Label>
                <div className="flex gap-2">
                  {/* Country selector */}
                  <div className="relative flex-shrink-0" ref={countrySelectRef}>
                    <button type="button"
                      onClick={() => { setCountrySelectOpen((prev) => !prev); setPhoneTypeOpen(false); }}
                      className="flex items-center gap-1.5 h-10 px-3 rounded-md border border-input bg-background text-sm text-foreground hover:bg-muted transition-colors focus:outline-none"
                    >
                      <span className="font-semibold text-xs">{country.flag}</span>
                      <span>{country.code}</span>
                      <ChevronDown className="h-3 w-3 text-muted-foreground" />
                    </button>
                    {countrySelectOpen && (
                      <div className="absolute top-full left-0 mt-1 w-36 bg-background border border-border rounded-lg shadow-lg z-50 overflow-hidden">
                        {COUNTRIES.map((c) => (
                          <button key={c.code} type="button"
                            onClick={() => { setCountry(c); setContact((prev) => prev.slice(0, getMaxDigits(phoneType, c))); setErrors((prev) => ({ ...prev, contact: "" })); setCountrySelectOpen(false); }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors text-foreground"
                          >
                            <span className="font-semibold text-xs w-6">{c.flag}</span>
                            <span>{c.code}</span>
                            {country.code === c.code && <span className="ml-auto">✓</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Type toggle + input */}
                  <div className="flex-1 min-w-0">
                    <div className={`flex items-center h-10 rounded-md border bg-background overflow-visible ${errors.contact ? "border-red-500" : "border-input"}`}>
                      <div className="relative flex-shrink-0" ref={phoneTypeRef}>
                        <button type="button"
                          onClick={() => { setPhoneTypeOpen((prev) => !prev); setCountrySelectOpen(false); }}
                          className="flex items-center gap-1 h-10 px-3 text-muted-foreground hover:text-foreground transition-colors focus:outline-none rounded-l-md"
                          title={phoneType === "mobile" ? "Mobile" : "Landline"}
                        >
                          {phoneType === "mobile" ? <Smartphone className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
                          <ChevronDown className="h-3 w-3" />
                        </button>
                        {phoneTypeOpen && (
                          <div className="absolute top-full left-0 mt-1 w-36 bg-background border border-border rounded-lg shadow-lg z-50 overflow-hidden">
                            <button type="button"
                              onClick={() => {
                                setPhoneType("mobile"); setPhoneTypeOpen(false);
                                const trimmed = contact.slice(0, getMaxDigits("mobile", country));
                                setContact(trimmed);
                                setErrors((prev) => ({ ...prev, contact: !trimmed ? "Phone number is required." : trimmed.length !== country.mobileDigits ? `Mobile number must be exactly ${country.mobileDigits} digits` : "" }));
                              }}
                              className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors ${phoneType === "mobile" ? "text-gray-900 dark:text-white font-bold" : "text-foreground"}`}
                            >
                              <Smartphone className="h-4 w-4" /> Mobile
                              {phoneType === "mobile" && <span className="ml-auto">✓</span>}
                            </button>
                            <button type="button"
                              onClick={() => {
                                setPhoneType("landline"); setPhoneTypeOpen(false);
                                const trimmed = contact.slice(0, getMaxDigits("landline", country));
                                setContact(trimmed);
                                setErrors((prev) => ({ ...prev, contact: !trimmed ? "Phone number is required." : trimmed.length > country.landlineDigits ? `Landline number must not exceed ${country.landlineDigits} digits` : "" }));
                              }}
                              className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors ${phoneType === "landline" ? "text-gray-900 dark:text-white font-bold" : "text-foreground"}`}
                            >
                              <Phone className="h-4 w-4" /> Landline
                              {phoneType === "landline" && <span className="ml-auto">✓</span>}
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="w-px h-5 bg-border flex-shrink-0" />
                      <input
                        value={contact}
                        onChange={(e) => {
                          let value = e.target.value.replace(/[^0-9]/g, "");
                          if (phoneType === "mobile" && value.length > 0 && value[0] !== "9") return;
                          const maxDigits = getMaxDigits(phoneType, country);
                          if (value.length > maxDigits) return;
                          setContact(value);
                          setErrors((prev) => ({
                            ...prev,
                            contact: !value ? "Phone number is required."
                              : phoneType === "mobile" && value.length !== country.mobileDigits ? `Mobile number must be exactly ${country.mobileDigits} digits`
                              : phoneType === "landline" && value.length > country.landlineDigits ? `Landline number must not exceed ${country.landlineDigits} digits`
                              : "",
                          }));
                        }}
                        placeholder={phoneType === "mobile" ? "9XXXXXXXXX" : "Landline number"}
                        className="flex-1 h-full px-3 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none min-w-0"
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      {phoneType === "mobile" ? "Enter Mobile Number" : "Enter Landline Number"}
                    </p>
                    {errors.contact && <p className="text-xs text-red-500 mt-1">{errors.contact}</p>}
                  </div>
                </div>
              </div>{/* end Phone Number */}

              {/* Birth Date */}
              <div className="space-y-1">
                <Label>Birth Date <span className="text-red-500 font-bold">*</span></Label>
                <Popover open={isBirthDateOpen}  onOpenChange={setIsBirthDateOpen}>
                  <PopoverTrigger asChild>
                    <Button ref={birthDateRef} variant="outline" className={`w-full justify-start text-left font-normal cursor-pointer ${errors.birthDate ? "border-red-500 focus-visible:ring-red-500" : ""}`}>
                      {birthDate ? birthDate : <span className="text-muted-foreground">Select Birth Date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      month={calendarMonth}
                      
                      onMonthChange={setCalendarMonth}
                      selected={birthDate ? new Date(birthDate) : undefined}
                      onSelect={(date) => {
                        if (!date) return;
                        const today = new Date(); today.setHours(0, 0, 0, 0);
                        if (date > today) { setErrors((prev) => ({ ...prev, birthDate: "Birth date cannot be in the future." })); return; }
                        const y = date.getFullYear();
                        const m = String(date.getMonth() + 1).padStart(2, "0");
                        const d = String(date.getDate()).padStart(2, "0");
                        setBirthDate(`${y}-${m}-${d}`);
                        setErrors((prev) => ({ ...prev, birthDate: "" }));
                        setIsBirthDateOpen(false);
                      }}
                      disabled={(date) => date > new Date()}
                      components={{ Caption: CustomCalendarCaption }}
                      className="rounded-xl border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-700 p-4 shadow-sm text-gray-900 dark:text-gray-100"
                    />
                  </PopoverContent>
                </Popover>
                {errors.birthDate && (
                  <div className="flex items-center gap-1 text-red-500 text-xs">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.birthDate}</span>
                  </div>
                )}
              </div>

            </div>
          </section>{/* end Contact & Birth */}

          {/* ── Organization ── */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Organization</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Department */}
              <div ref={departmentRef} className="space-y-1">
                <Label>Department <span className="text-red-500 font-bold">*</span></Label>
                <Select value={departmentId} onValueChange={(value) => { setDepartmentId(value); setErrors((prev) => ({ ...prev, departmentId: "" })); }} disabled={isLoadingDropdowns}>
                  <SelectTrigger className={errors.departmentId ? "border-red-500 focus-visible:ring-red-500" : ""}>
                    <SelectValue placeholder={isLoadingDropdowns ? "Loading..." : "Select Department"} />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id.toString()}>{dept.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.departmentId && (
                  <div className="flex items-center gap-1 text-red-500 text-xs">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.departmentId}</span>
                  </div>
                )}
              </div>

              {/* System Role */}
              <div ref={systemRoleRef} className="space-y-1">
                <Label>System Role <span className="text-red-500 font-bold">*</span></Label>
                <Select value={systemRole} onValueChange={(val) => { setSystemRole(val); setErrors((prev) => ({ ...prev, systemRole: "" })); }}>
                  <SelectTrigger className={errors.systemRole ? "border-red-500 focus-visible:ring-red-500" : ""} >
                    <SelectValue placeholder="Select System Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
                {errors.systemRole && (
                  <div className="flex items-center gap-1 text-red-500 text-xs">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.systemRole}</span>
                  </div>
                )}
              </div>
            </div>
          </section>{/* end Organization */}

          {/* ── Access & Security ── */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Access & Security</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Status */}
              <div className="space-y-1">
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue placeholder="Select Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Password */}
              <div className="space-y-1 relative">
                <Label>Password <span className="text-red-500 font-bold">*</span></Label>
                <div className="relative">
                  <Input
                    ref={passwordRef}
                    type={showPassword ? "text" : "password"}
                    value={password}
                    className={errors.password ? "border-red-500 focus-visible:ring-red-500" : ""}
                    onChange={(e) => { setPassword(e.target.value); setErrors((prev) => ({ ...prev, password: validatePasswordLive(e.target.value) })); }}
                    placeholder="Enter password"
                    autoComplete="new-password"
                  />
                  <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    onClick={(e) => { e.preventDefault(); setShowPassword((prev) => !prev); }}>
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <div className="flex items-center gap-1 text-red-500 text-xs">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    <span>{errors.password}</span>
                  </div>
                )}
              </div>
            </div>
          </section>{/* end Access & Security */}

          {/* General Error */}
          {generalError && (
            <div className="p-3 bg-red-600/80 border border-red-700 rounded-lg transition-all transition-discrete">
              <p className="text-sm text-white">{generalError}</p>
            </div>
          )}

        </div>{/* end Scrollable Body */}

        {/* Footer */}
        <div className="p-4 border-t border-border bg-background flex justify-end gap-2">
          <Button variant="cancel" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button variant="confirm" onClick={handleSubmit} disabled={isSubmitting || isLoadingDropdowns}>
            {isSubmitting ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Adding...</>) : "Add Employee"}
          </Button>
        </div>

        <style jsx global>{`
          .modern-scrollbar::-webkit-scrollbar { display: none; }
          .modern-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>

      </div>{/* end Modal Container */}
    </div>
  );
}