"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import api from "@/src/lib/api";
import { Loader2 } from "lucide-react";

/* ================= TYPES ================= */

export interface Client {
  id: number;
  client_id: string;
  email: string;
  first_name: string;
  last_name: string;
  contact: string; // ✅ ADDED: Contact number field
  status: "active" | "inactive";
  date_joined: string;
}

interface EditClientModalProps {
  isOpen: boolean;
  client: Client | null;
  onClose: () => void;
  onUpdated: () => void;
}

// Country configuration (same as Employee modal)
type CountryOption = {
  code: string;
  label: string;
  flag: string;
  digits: number;
};

const COUNTRIES: CountryOption[] = [
  { code: "+63", label: "Philippines", flag: "🇵🇭", digits: 10 },
  { code: "+1", label: "USA", flag: "🇺🇸", digits: 10 },
  { code: "+81", label: "Japan", flag: "🇯🇵", digits: 10 },
  { code: "+65", label: "Singapore", flag: "🇸🇬", digits: 8 },
];

/* ================= COMPONENT ================= */

export default function EditClientModal({
  isOpen,
  client,
  onClose,
  onUpdated,
}: EditClientModalProps) {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    contact: "", // ✅ ADDED: Contact field
    status: "active",
  });

  const [country, setCountry] = useState<CountryOption>(COUNTRIES[0]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  /* ---------- Parse existing phone number ---------- */
  const parseExistingPhoneNumber = (phoneNumber: string) => {
    if (!phoneNumber) return { country: COUNTRIES[0], localNumber: "" };
    const matchedCountry = COUNTRIES.find((country) =>
      phoneNumber.startsWith(country.code)
    );
    if (matchedCountry) {
      const localNumber = phoneNumber.substring(matchedCountry.code.length);
      return { country: matchedCountry, localNumber };
    }
    return { country: COUNTRIES[0], localNumber: phoneNumber };
  };

  /* ---------- Fill form when client changes ---------- */
  useEffect(() => {
    if (client) {
      // Parse contact number into country code and local number
      const { country: parsedCountry, localNumber } = parseExistingPhoneNumber(client.contact || "");
      
      setCountry(parsedCountry);
      setForm({
        first_name: client.first_name,
        last_name: client.last_name,
        email: client.email,
        contact: localNumber, // Set only the local number part
        status: client.status,
      });
    }
  }, [client]);

  /* ---------- Handlers ---------- */
  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    // Validate first name
    if (!form.first_name.trim()) {
      newErrors.first_name = "First name is required";
    }

    // Validate last name
    if (!form.last_name.trim()) {
      newErrors.last_name = "Last name is required";
    }

    // Validate email
    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Validate contact number (optional but must be valid if provided)
    if (form.contact) {
      if (!/^\d*$/.test(form.contact)) {
        newErrors.contact = "Contact number can contain digits only";
      } else if (form.contact.length !== country.digits) {
        newErrors.contact = `Contact number must be exactly ${country.digits} digits`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!client) return;

    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      // Combine country code with local number
      const fullContactNumber = form.contact ? `${country.code}${form.contact}` : "";

      await api.patch(`/auth/clients/${client.id}/`, {
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        contact: fullContactNumber, // ✅ Send combined contact number
        status: form.status,
      });

      onUpdated();
      onClose();
    } catch (err) {
      console.error("Failed to update client:", err);
      alert("Failed to update client.");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Edit Client</DialogTitle>
        </DialogHeader>

        {client && (
          <div className="space-y-4">
            {/* Client ID (read only) */}
            <div>
              <Label className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Client ID
              </Label>
              <Input value={client.client_id} disabled />
            </div>

            {/* First Name */}
            <div>
              <Label className="text-sm font-medium">First name</Label>
              <Input
                value={form.first_name}
                onChange={(e) => handleChange("first_name", e.target.value)}
                className={errors.first_name ? "border-red-500" : ""}
              />
              {errors.first_name && (
                <p className="text-xs text-red-500 mt-1">{errors.first_name}</p>
              )}
            </div>

            {/* Last Name */}
            <div>
              <Label className="text-sm font-medium">Last name</Label>
              <Input
                value={form.last_name}
                onChange={(e) => handleChange("last_name", e.target.value)}
                className={errors.last_name ? "border-red-500" : ""}
              />
              {errors.last_name && (
                <p className="text-xs text-red-500 mt-1">{errors.last_name}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <Label className="text-sm font-medium">Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className={errors.email ? "border-red-500" : ""}
              />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1">{errors.email}</p>
              )}
            </div>

            {/* ✅ ADDED: Contact Number Input (same as Employee modal) */}
            <div>
              <Label className="text-sm font-medium">Mobile Number (Optional)</Label>
              <div className="flex gap-2">
                <Select
                  value={country.code}
                  onValueChange={(val) => {
                    const selected = COUNTRIES.find((c) => c.code === val)!;
                    setCountry(selected);
                    // Clear contact when country changes
                    handleChange("contact", "");
                    setErrors((prev) => ({ ...prev, contact: "" }));
                  }}
                >
                  <SelectTrigger className="w-[100px] sm:w-[130px]">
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
                    // Allow only digits and limit to country's digit length
                    if (/^\d*$/.test(e.target.value) && e.target.value.length <= country.digits) {
                      handleChange("contact", e.target.value);
                      setErrors((prev) => ({ ...prev, contact: "" }));
                    }
                  }}
                  onBlur={() => {
                    if (form.contact && form.contact.length !== country.digits) {
                      setErrors((prev) => ({
                        ...prev,
                        contact: `Must be ${country.digits} digits`,
                      }));
                    }
                  }}
                  placeholder={`Enter ${country.digits} digits`}
                  className={errors.contact ? "border-red-500" : ""}
                />
              </div>
              {errors.contact && (
                <p className="text-xs text-red-500 mt-1">{errors.contact}</p>
              )}
            </div>

            {/* Status */}
            <div>
              <Label className="text-sm font-medium">Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => handleChange("status", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <DialogFooter className="mt-6">
          <Button variant="cancel" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="confirm" onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}