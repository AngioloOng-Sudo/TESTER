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
import { useToast } from "@/src/hooks/use-toast";
import { X, AlertCircle } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Loader2, ChevronDown, Smartphone, Phone } from "lucide-react";

import { Employee } from "@/components/admin/employee-management/EmployeeList";
import api from "@/src/lib/api";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

interface LookupItem {
  id: number;
  name: string;
}

interface EditEmployeeModalProps {
  isOpen: boolean;
  employee: Employee | null;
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
  { code: "+1", label: "USA", flag: "US", mobileDigits: 10, landlineDigits: 9 },
  { code: "+81", label: "Japan", flag: "JP", mobileDigits: 10, landlineDigits: 9 },
  { code: "+65", label: "Singapore", flag: "SG", mobileDigits: 8, landlineDigits: 8 },
];

const getMaxDigits = (type: PhoneType, country: CountryOption): number =>
  type === "mobile" ? country.mobileDigits : country.landlineDigits;

const validatePhone = (
  value: string,
  type: PhoneType,
  country: typeof COUNTRIES[0]
): string | undefined => {
  if (!value) return "Phone number is required.";

  if (type === "mobile") {
    if (value.length !== country.mobileDigits) {
      return `Mobile number must be exactly ${country.mobileDigits} digits`;
    }
  } else if (type === "landline") {
    if (value.length > country.landlineDigits) {
      return `Landline number must not exceed ${country.landlineDigits} digits`;
    }
  }

  return undefined;
};

// --- VALIDATION CONSTANTS & FUNCTIONS ---
const NAME_MAX_LENGTH = 20;
const NAME_REGEX = /^[a-zA-Z\s'-]*$/; // Only letters, spaces, hyphen, apostrophe

const capitalizeWords = (value: string) =>
  value.replace(/\b\w/g, (char) => char.toUpperCase());

const validateName = (name: string, fieldName: string): string | undefined => {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return `${fieldName} is required.`;
  }

  if (trimmedName.length > NAME_MAX_LENGTH) {
    return `${fieldName} must not exceed ${NAME_MAX_LENGTH} characters`;
  }

  if (!NAME_REGEX.test(name)) {
    return `${fieldName} can only contain letters, spaces, hyphens, and apostrophes`;
  }

  return undefined;
};

const validateIdNumber = (value: string) => {
  if (/[^0-9\-\/]/.test(value)) return "Employee ID can only contain numbers and symbols (-, /).";
  return "";
};

export default function EditEmployeeModal({
  isOpen,
  employee,
  onClose,
  onSubmit,
}: EditEmployeeModalProps) {
  const [employeeId, setEmployeeId] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [extension, setExtension] = useState("");
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [departmentId, setDepartmentId] = useState("");

  const [systemRole, setSystemRole] = useState("employee");
  const [status, setStatus] = useState("active");
  const [country, setCountry] = useState<CountryOption>(COUNTRIES[0]);
  const [phoneType, setPhoneType] = useState<PhoneType>("mobile");
  const [phoneTypeOpen, setPhoneTypeOpen] = useState(false);
  const [countrySelectOpen, setCountrySelectOpen] = useState(false);

  const [departments, setDepartments] = useState<LookupItem[]>([]);
  const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [generalError, setGeneralError] = useState("");
  const { toast } = useToast();

  const idRef = useRef<HTMLInputElement>(null);
  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const birthDateRef = useRef<HTMLButtonElement>(null);
  const departmentRef = useRef<HTMLDivElement>(null);
  const systemRoleRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const [showYearDropdown, setShowYearDropdown] = useState(false);
  const [isBirthDateOpen, setIsBirthDateOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".month-dropdown") && !target.closest(".year-dropdown")) {
        setShowMonthDropdown(false);
        setShowYearDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const parseExistingPhoneNumber = (phoneNumber: string) => {
    if (!phoneNumber) return { country: COUNTRIES[0], localNumber: "" };
    const matchedCountry = COUNTRIES.find((c) => phoneNumber.startsWith(c.code));
    if (matchedCountry) {
      const localNumber = phoneNumber.substring(matchedCountry.code.length);
      return { country: matchedCountry, localNumber };
    }
    return { country: COUNTRIES[0], localNumber: phoneNumber };
  };

  function CustomCalendarCaption(props: any) {
    const { displayMonth } = props;
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const years = Array.from({ length: new Date().getFullYear() - 1949 }, (_, i) => 1950 + i);

    return (
      <div className="flex items-center justify-between w-full px-2 pb-3 mb-3 border-b">
        <div className="relative month-dropdown">
          <button className="flex items-center gap-1 text-lg font-medium hover:opacity-70 transition" onClick={(e) => { e.preventDefault(); setShowMonthDropdown(!showMonthDropdown); setShowYearDropdown(false); }}>
            {months[displayMonth.getMonth()]}
            <ChevronDown className={`h-4 w-4 transition-transform ${showMonthDropdown ? "rotate-180" : ""}`} />
          </button>
          {showMonthDropdown && (
            <div className="absolute left-0 top-full mt-1 bg-white dark:bg-gray-800 shadow-md rounded-lg border border-gray-200 dark:border-gray-700 z-20 p-2 w-32 max-h-60 overflow-y-auto">
              {months.map((m, i) => (
                <button key={m} className="w-full px-3 py-1.5 text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-900 dark:text-gray-100" onClick={() => { const d = new Date(displayMonth); d.setMonth(i); setCalendarMonth(d); setShowMonthDropdown(false); }}>{m}</button>
              ))}
            </div>
          )}
        </div>
        <div className="relative year-dropdown">
          <button className="flex items-center gap-1 text-lg font-medium hover:opacity-70 transition" onClick={(e) => { e.preventDefault(); setShowYearDropdown(!showYearDropdown); setShowMonthDropdown(false); }}>
            {displayMonth.getFullYear()}
            <ChevronDown className={`h-4 w-4 transition-transform ${showYearDropdown ? "rotate-180" : ""}`} />
          </button>
          {showYearDropdown && (
            <div className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 shadow-md rounded-lg border border-gray-200 dark:border-gray-700 z-20 p-2 w-24 max-h-60 overflow-y-auto">
              {years.map((year) => (
                <button key={year} className="w-full px-3 py-1.5 text-left rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-900 dark:text-gray-100" onClick={() => { const d = new Date(displayMonth); d.setFullYear(year); setCalendarMonth(d); setShowYearDropdown(false); }}>{year}</button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (isOpen && employee) {
      const fetchData = async () => {
        setIsLoadingDropdowns(true);
        try {
          // Only fetch departments
          const [deptRes] = await Promise.all([api.get("/auth/departments/")]);
          setDepartments(deptRes.data);
        } catch (err) { console.error("Failed to load dropdowns", err); }
        finally { setIsLoadingDropdowns(false); }
      };
      fetchData();
      setEmployeeId(employee.employee_id);
      setFirstName(employee.first_name);
      setLastName(employee.last_name);
      setMiddleName(employee.middle_name || "");
      setExtension(employee.extension || "");
      setEmail(employee.email);
      const { country: parsedCountry, localNumber } = parseExistingPhoneNumber(employee.contact || "");
      setCountry(parsedCountry);
      setContact(localNumber);

      // Detect saved phone type
      let detectedPhoneType: PhoneType = "mobile";
      if (localNumber) {
        if (localNumber.length === parsedCountry.landlineDigits &&
          localNumber.length !== parsedCountry.mobileDigits) {
          detectedPhoneType = "landline";
        } else if (localNumber[0] !== "9") {
          detectedPhoneType = "landline";
        }
      }
      setPhoneType(detectedPhoneType);
      setBirthDate(employee.birth_date || "");
      setDepartmentId(employee.department ? employee.department.id.toString() : "");

      setSystemRole(employee.system_role || "");
      setStatus(employee.status);
      setPhoneTypeOpen(false);
      setCountrySelectOpen(false);
      setErrors({});
    }
  }, [isOpen, employee]);

  // NEW: Handler for name fields with validation
  const handleNameChange = (field: 'firstName' | 'lastName' | 'middleName', value: string) => {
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
    const titleCased = capitalizeWords(value);

    // Update state
    if (field === 'firstName') setFirstName(titleCased);
    else if (field === 'lastName') setLastName(titleCased);
    else if (field === 'middleName') setMiddleName(titleCased);

    // Real-time validation
    const fieldLabel = field === 'firstName' ? 'First name' : field === 'lastName' ? 'Last name' : 'Middle name';
    const error = validateName(titleCased, fieldLabel);

    setErrors(prev => {
      const newErrors = { ...prev };
      if (error) {
        newErrors[field] = error;
      } else {
        delete newErrors[field];
      }
      return newErrors;
    });
  };

  const handleSubmit = async () => {
    if (!employee) return;
    const newErrors: { [key: string]: string } = {};

    // Validate names
    const firstErr = validateName(firstName, "First name");
    const lastErr = validateName(lastName, "Last name");

    if (firstErr) newErrors.firstName = firstErr;
    if (lastErr) newErrors.lastName = lastErr;

    // Validate middle name only if provided
    if (middleName.trim()) {
      const middleErr = validateName(middleName, "Middle name");
      if (middleErr) newErrors.middleName = middleErr;
    }

    // Other validations
    if (!employeeId) newErrors.employeeId = "Employee ID is required.";
    if (!email) newErrors.email = "Email is required.";
    if (!departmentId) newErrors.departmentId = "Department is required.";
    if (!systemRole) newErrors.systemRole = "System Role is required.";

    const idErr = validateIdNumber(employeeId);
    if (idErr) newErrors.employeeId = idErr;

    const phoneErr = validatePhone(contact, phoneType, country);
    if (phoneErr) newErrors.contact = phoneErr;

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

    // Handle Scrolling to errors
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Scroll to first error
      const firstErrorKey = Object.keys(newErrors)[0];
      if (firstErrorKey === 'firstName' && firstNameRef.current) {
        firstNameRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (firstErrorKey === 'lastName' && lastNameRef.current) {
        lastNameRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (firstErrorKey === 'systemRole' && systemRoleRef.current) {
        systemRoleRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        employee_id: employeeId,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        middle_name: middleName.trim() || null,
        extension: extension || null,
        email,
        contact: contact ? `${country.code}${contact}` : null,
        birth_date: birthDate || null,
        department_id: parseInt(departmentId),
        roles: [], // Send empty array
        system_role: systemRole,
        status
      };
      await api.patch(`/auth/employees/${employee.id}/`, payload);

      // Clear errors on success
      setErrors({});

      // Show success toast
      toast({
        title: "Success",
        description: "Employee updated successfully",
        variant: "default",
      });

      onSubmit();
      onClose();
    } catch (err: any) {
      // Show error toast
      toast({
        title: "Error",
        description: "Failed to update employee. Please try again.",
        variant: "destructive",
      });
      setGeneralError("Failed to update employee.");
    }
    finally { setIsSubmitting(false); }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm md:backdrop-blur-none p-4">
      {/* Modal Container */}
      <div className="bg-background rounded-xl w-full max-w-[800px] max-h-[90vh] flex flex-col relative shadow-lg border border-border overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border flex-shrink-0">
          <h2 className="text-lg font-semibold leading-none tracking-tight">
            Edit Employee
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-muted-foreground hover:text-foreground transition-colors hover:bg-accent rounded-lg"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto modern-scrollbar p-6 space-y-6">
          {/* Employee Info Section */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Employee Info</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div ref={idRef} className="space-y-1">
                <Label>Employee ID</Label>
                <Input
                  value={employeeId}
                  readOnly
                  disabled
                  className="cursor-not-allowed bg-muted text-muted-foreground"
                />
              </div>

              <div ref={emailRef} className="space-y-1">
                <Label>Email Address</Label>
                <Input
                  type="email"
                  value={email}
                  readOnly
                  disabled
                  className="cursor-not-allowed bg-muted text-muted-foreground"
                />
              </div>

            </div>
          </section>

          {/* Full Name Section */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Full Name</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div ref={firstNameRef} className="space-y-1">
                <Label>First Name <span className="text-red-500 font-bold">*</span></Label>
                <Input
                  value={firstName}
                  onChange={(e) => handleNameChange('firstName', e.target.value)}
                  placeholder="Enter First Name"
                  maxLength={NAME_MAX_LENGTH}
                  className={errors.firstName ? 'border-red-500 focus-visible:ring-red-500' : ''}
                />
                {errors.firstName && (
                  <div className="flex items-center gap-1 text-red-500 text-xs mt-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span>{errors.firstName}</span>
                  </div>
                )}
                <p className="text-xs text-muted-foreground text-right">
                  {firstName.trim().length}/{NAME_MAX_LENGTH} characters
                </p>
              </div>

              <div ref={lastNameRef} className="space-y-1">
                <Label>Last Name <span className="text-red-500 font-bold">*</span></Label>
                <Input
                  value={lastName}
                  onChange={(e) => handleNameChange('lastName', e.target.value)}
                  placeholder="Enter Last Name"
                  maxLength={NAME_MAX_LENGTH}
                  className={errors.lastName ? 'border-red-500 focus-visible:ring-red-500' : ''}
                />
                {errors.lastName && (
                  <div className="flex items-center gap-1 text-red-500 text-xs mt-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span>{errors.lastName}</span>
                  </div>
                )}
                <p className="text-xs text-muted-foreground text-right">
                  {lastName.trim().length}/{NAME_MAX_LENGTH} characters
                </p>
              </div>

              <div className="space-y-1">
                <Label>Middle Name (Optional)</Label>
                <Input
                  value={middleName}
                  onChange={(e) => handleNameChange('middleName', e.target.value)}
                  placeholder="Enter Middle Name"
                  maxLength={NAME_MAX_LENGTH}
                  className={errors.middleName ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}
                />
                {errors.middleName && (
                  <div className="flex items-center gap-1 text-red-500 text-xs mt-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span>{errors.middleName}</span>
                  </div>
                )}
                {middleName && (
                  <p className="text-xs text-muted-foreground text-right">
                    {middleName.trim().length}/{NAME_MAX_LENGTH} characters
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <Label>Extension (Optional)</Label>
                <Input value={extension} onChange={(e) => setExtension(e.target.value)} placeholder="Jr., III" />
              </div>
            </div>
          </section>

          {/* Contact & Birth Section */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Contact & Birth</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div ref={contactRef} className="space-y-1">
                <Label>Phone Number <span className="text-red-500 font-bold">*</span></Label>
                <div className="flex gap-2">

                  {/* Country selector */}
                  <Select
                    open={countrySelectOpen}
                    onOpenChange={(open) => {
                      setCountrySelectOpen(open);
                      if (open) setPhoneTypeOpen(false);
                    }}
                    value={country.code}
                    onValueChange={(val) => {
                      const selected = COUNTRIES.find((c) => c.code === val)!;
                      setCountry(selected);
                      // Trim to new max, never clear
                      const maxDigits = getMaxDigits(phoneType, selected);
                      setContact(prev => prev.slice(0, maxDigits));
                      setErrors((prev) => ({ ...prev, contact: "" }));
                      setCountrySelectOpen(false);
                    }}
                  >
                    <SelectTrigger className="w-[100px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c.code} value={c.code}>
                          <span className="flex items-center gap-2">
                            <span className="font-semibold text-xs">{c.flag}</span>
                            <span>{c.code}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Unified type toggle + input */}
                  <div className="flex-1 min-w-0">
                    <div className={`flex items-center h-10 rounded-md border bg-background overflow-visible ${errors.contact ? "border-red-500 focus:border-red-500 focus:ring-red-500" : ""}`}>

                      {/* Phone type toggle button */}
                      <div className="relative flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setPhoneTypeOpen(prev => !prev);
                            setCountrySelectOpen(false);
                          }}
                          className="flex items-center gap-1 h-10 px-3 text-muted-foreground hover:text-foreground transition-colors focus:outline-none rounded-l-md"
                          title={phoneType === "mobile" ? "Mobile" : "Landline"}
                        >
                          {phoneType === "mobile"
                            ? <Smartphone className="h-4 w-4" />
                            : <Phone className="h-4 w-4" />
                          }
                          <ChevronDown className="h-3 w-3" />
                        </button>

                        {/* Dropdown */}
                        {phoneTypeOpen && (
                          <div className="absolute top-full left-0 mt-1 w-36 bg-background border border-border rounded-lg shadow-lg z-50 overflow-hidden">
                            <button
                              type="button"
                              onClick={() => {
                                setPhoneType("mobile");
                                setPhoneTypeOpen(false);
                                const maxDigits = getMaxDigits("mobile", country);
                                const trimmed = contact.slice(0, maxDigits);
                                setContact(trimmed);
                                if (!trimmed) setErrors(prev => ({ ...prev, contact: "Phone number is required." }));
                                else if (trimmed.length !== country.mobileDigits) setErrors(prev => ({ ...prev, contact: `Mobile number must be exactly ${country.mobileDigits} digits` }));
                                else setErrors(prev => ({ ...prev, contact: "" }));
                              }}
                              className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors
                              ${phoneType === "mobile" ? "text-gray-900 dark:text-white font-bold" : "text-foreground"}`}
                            >
                              <Smartphone className="h-4 w-4" />
                              Mobile
                              {phoneType === "mobile" && <span className="ml-auto text-gray-900 dark:text-white">✓</span>}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPhoneType("landline");
                                setPhoneTypeOpen(false);
                                const maxDigits = getMaxDigits("landline", country);
                                const trimmed = contact.slice(0, maxDigits);
                                setContact(trimmed);
                                if (!trimmed) setErrors(prev => ({ ...prev, contact: "Phone number is required." }));
                                else if (trimmed.length > country.landlineDigits) setErrors(prev => ({ ...prev, contact: `Landline number must not exceed ${country.landlineDigits} digits` }));
                                else setErrors(prev => ({ ...prev, contact: "" }));
                              }}
                              className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors
                              ${phoneType === "landline" ? "text-gray-900 dark:text-white font-bold" : "text-foreground"}`}
                            >
                              <Phone className="h-4 w-4" />
                              Landline
                              {phoneType === "landline" && <span className="ml-auto text-gray-900 dark:text-white">✓</span>}
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Divider */}
                      <div className="w-px h-5 bg-border flex-shrink-0" />

                      {/* Number input */}
                      <input
                        value={contact}
                        onChange={(e) => {
                          let value = e.target.value.replace(/[^0-9]/g, "");
                          if (phoneType === "mobile") {
                            // Silently ignore first digit if not 9
                            if (value.length > 0 && value[0] !== "9") return;
                          }
                          const maxDigits = getMaxDigits(phoneType, country);
                          if (value.length > maxDigits) return;
                          setContact(value);
                          if (!value) {
                            setErrors(prev => ({ ...prev, contact: "Phone number is required." }));
                          } else if (phoneType === "mobile" && value.length !== country.mobileDigits) {
                            setErrors(prev => ({ ...prev, contact: `Mobile number must be exactly ${country.mobileDigits} digits` }));
                          } else if (phoneType === "landline" && value.length > country.landlineDigits) {
                            setErrors(prev => ({ ...prev, contact: `Landline number must not exceed ${country.landlineDigits} digits` }));
                          } else {
                            setErrors(prev => ({ ...prev, contact: "" }));
                          }
                        }}
                        placeholder={
                          phoneType === "mobile"
                            ? `9XXXXXXXXX`
                            : `Landline number`
                        }
                        className="flex-1 h-full px-3 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none min-w-0"
                      />
                    </div>

                    {/* Hint */}
                    <p className="text-[11px] text-muted-foreground mt-1">
                      {phoneType === "mobile"
                        ? `Enter Mobile Number`
                        : `Enter Landline Number`
                      }
                    </p>

                    {errors.contact && (
                      <div className="flex items-center mt-1">
                        <AlertCircle className="h-3 w-3 text-red-500 mr-1" />
                        <span className="text-xs text-red-500">{errors.contact}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <Label>Birth Date <span className="text-red-500 font-bold">*</span></Label>
                <Popover open={isBirthDateOpen} onOpenChange={setIsBirthDateOpen}>
                  <PopoverTrigger asChild>
                    <Button ref={birthDateRef} variant="outline" className="w-full justify-start text-left font-normal">
                      {birthDate || "Select Birth Date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      month={calendarMonth}
                      onMonthChange={setCalendarMonth}
                      selected={birthDate ? new Date(birthDate) : undefined}
                      onSelect={(date) => {
                        if (date) {
                          const y = date.getFullYear(),
                            m = String(date.getMonth() + 1).padStart(2, '0'),
                            d = String(date.getDate()).padStart(2, '0');
                          setBirthDate(`${y}-${m}-${d}`);
                          setIsBirthDateOpen(false); // Close the popover after date selection
                        }
                      }}
                      disabled={(date) => date > new Date()}
                      components={{ Caption: CustomCalendarCaption }}
                      className="rounded-xl border bg-white dark:bg-gray-800 p-4"
                    />
                  </PopoverContent>
                </Popover>
                {errors.birthDate && <p className="text-xs text-red-500">{errors.birthDate}</p>}
              </div>
            </div>
          </section>

          {/* Organization Section */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Organization</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div ref={departmentRef} className="space-y-1">
                <Label>Department <span className="text-red-500 font-bold">*</span></Label>
                <Select value={departmentId} onValueChange={setDepartmentId}>
                  <SelectTrigger><SelectValue placeholder="Select Department" /></SelectTrigger>
                  <SelectContent>{departments.map(dept => (<SelectItem key={dept.id} value={dept.id.toString()}>{dept.name}</SelectItem>))}</SelectContent>
                </Select>
                {errors.departmentId && <p className="text-xs text-red-500">{errors.departmentId}</p>}
              </div>

              {/* System Role - Moved Here */}
              <div ref={systemRoleRef} className="space-y-1">
                <Label>System Role <span className="text-red-500 font-bold">*</span></Label>
                <Select value={systemRole} onValueChange={setSystemRole}>
                  <SelectTrigger><SelectValue placeholder="Select System Role" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
                {errors.systemRole && <p className="text-xs text-red-500">{errors.systemRole}</p>}
              </div>
            </div>
          </section>

          {/* Access & Security Section */}
          <section className="p-4 bg-muted/5 rounded-lg border border-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Access & Security</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue placeholder="Select Status" /></SelectTrigger>
                  <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem></SelectContent>
                </Select>
              </div>
              {/* Empty placeholder for grid layout balance */}
              <div></div>
            </div>
          </section>

          {generalError && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">{generalError}</div>}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-background flex justify-end gap-2">
          <Button variant="cancel" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="confirm" onClick={handleSubmit} disabled={isSubmitting || isLoadingDropdowns}>
            {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : "Save Changes"}
          </Button>
        </div>

        <style jsx global>{`
        .modern-scrollbar::-webkit-scrollbar { display: none; }
        .modern-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      </div>
    </div>
  );
}