// app/client/checkout/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CreditCard,
  Lock,
  Shield,
  Truck,
  CheckCircle,
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Building,
  FileText,
  Calendar,
  Package,
  Loader2,
  AlertCircle,
  ChevronRight,
  Clock,
  Gift,
  Bell,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  MapPinned
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
// jerwin code:
import ClientMarketplaceHeader from "@/components/sections/ClientMarketplaceHeader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/ui/cart/CartContext";
import api from "@/src/lib/api";
// jerwin code end

interface CartItem {
  id: string;
  quantity: number;
  price_snapshot: number;
  product: {
    id: string;
    name: string;
    price: number;
    image: string;
    in_stock: boolean;
    stock: number;
    category: string;
    featured: boolean;
  };
}

interface Cart {
  id: string;
  status: string;
  items: CartItem[];
}

interface ShippingAddress {
  id?: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  street: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  is_default: boolean;
}

// jerwin code:
interface PaymentMethod {
  id: string;
  payment_type: 'card' | 'bank_transfer';
  last_4?: string;
  brand?: string;
  expiry_month?: number;
  expiry_year?: number;
  provider_name?: string;
  is_default: boolean;
}
// jerwin code end


export default function CheckoutPage() {
  const router = useRouter();
  // jerwin code:
  const { items: cartItems, getTotalPrice, clearCart, syncCart } = useCart();
  const addressFormRef = React.useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);

  const [placingOrder, setPlacingOrder] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  // jerwin code end

  // Form states
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [notes, setNotes] = useState("");
  const [saveAddress, setSaveAddress] = useState(true);
  const [sameAsBilling, setSameAsBilling] = useState(true);
  const [showCardDetails, setShowCardDetails] = useState(false);

  // Shipping Address
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    name: "",
    email: "",
    phone: "",
    company: "",
    street: "",
    city: "",
    state: "",
    zip_code: "",
    country: "Philippines",
    is_default: true
  });

  // Card Details
  const [cardDetails, setCardDetails] = useState({
    number: "",
    name: "",
    expiry: "",
    cvc: ""
  });

  // Saved addresses
  const [savedAddresses, setSavedAddresses] = useState<ShippingAddress[]>([]);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);


  // jerwin code:
  // Saved payment methods
  const [savedPayments, setSavedPayments] = useState<PaymentMethod[]>([]);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);
  const [savePayment, setSavePayment] = useState(true);
  // jerwin code end


  const getToken = () => localStorage.getItem("accessToken");

  // jerwin code:
  const fetchSavedAddresses = async () => {
    try {
      const response = await api.get("/marketplace/saved-addresses/");
      setSavedAddresses(response.data);

      // If no shipping address is set, use the default one
      if (response.data.length > 0 && !shippingAddress.name) {
        const defaultAddr = response.data.find((a: any) => a.is_default) || response.data[0];
        setShippingAddress(defaultAddr);
      }
    } catch (error) {
      console.error("Error fetching addresses:", error);
    }
  };

  const fetchSavedPayments = async () => {
    try {
      const response = await api.get("/marketplace/saved-payments/");
      setSavedPayments(response.data);

      if (response.data.length > 0 && !selectedPaymentId) {
        const defaultPay = response.data.find((p: any) => p.is_default) || response.data[0];
        setSelectedPaymentId(defaultPay.id);

        // Auto-fill card details if it's a card
        if (defaultPay.payment_type === 'card') {
          // We don't have the full number, but we can show it's selected
        }
      }
    } catch (error) {
      console.error("Error fetching payments:", error);
    }
  };


  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await syncCart();
      await fetchSavedAddresses();
      await fetchSavedPayments();
      setLoading(false);
    };

    init();
  }, []);
  // jerwin code end


  const applyPromoCode = () => {
    if (promoCode.toLowerCase() === "welcome10") {
      setDiscount(0.1);
    } else if (promoCode.toLowerCase() === "flash15") {
      setDiscount(0.15);
    } else {
      alert("Invalid promo code");
    }
  };

  // jerwin code:
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  // jerwin code ends

  const discountAmount = subtotal * discount;
  const tax = (subtotal - discountAmount) * 0.12;
  const shipping = subtotal > 10000 ? 0 : 250;
  const total = subtotal - discountAmount + tax + shipping;

  const formatPricePHP = (amount: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleSearchResultClick = () => { };

  // jerwin code:
  const selectAddress = (address: ShippingAddress) => {
    setShippingAddress(address);
    setEditingAddressId(null); // Stop editing if selecting another
  };
  // jerwin code end


  // jerwin code:
  const resetAddressForm = () => {
    setShippingAddress({
      name: "", email: "", phone: "", company: "", street: "",
      city: "", state: "", zip_code: "", country: "Philippines", is_default: false
    });
    setEditingAddressId(null);
    setSaveAddress(true);

    // Scroll to form
    addressFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // jerwin code end


  // jerwin code:
  const handleDeleteAddress = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this address?")) return;

    try {
      await api.delete(`/marketplace/saved-addresses/${id}/delete/`);
      await fetchSavedAddresses();
      if (shippingAddress.id === id) {
        setShippingAddress({
          name: "", email: "", phone: "", company: "", street: "",
          city: "", state: "", zip_code: "", country: "Philippines", is_default: false
        });
      }
    } catch (error) {
      console.error("Error deleting address:", error);
      alert("Failed to delete address");
    }
  };

  const handleDeletePayment = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this payment method?")) return;

    try {
      await api.delete(`/marketplace/saved-payments/${id}/delete/`);
      await fetchSavedPayments();
      if (selectedPaymentId === id) {
        setSelectedPaymentId(null);
      }
    } catch (error) {
      console.error("Error deleting payment method:", error);
      alert("Failed to delete payment method");
    }
  };


  const handleEditAddress = (e: React.MouseEvent, address: ShippingAddress) => {
    e.stopPropagation();
    setShippingAddress(address);
    setEditingAddressId(address.id || null);
    setSaveAddress(true);
  };
  // jerwin code end

  // jerwin code:
  const [savingAddress, setSavingAddress] = useState(false);
  const handleSaveAddressOnly = async () => {

    if (!shippingAddress.name || !shippingAddress.email || !shippingAddress.phone || !shippingAddress.street) {
      alert("Please fill in the required fields (*)");
      return;
    }

    setSavingAddress(true);
    try {
      const addrData = {
        name: shippingAddress.name,
        company: shippingAddress.company,
        street: shippingAddress.street,
        city: shippingAddress.city,
        state: shippingAddress.state,
        zip_code: shippingAddress.zip_code,
        country: shippingAddress.country,
        phone: shippingAddress.phone,
        email: shippingAddress.email,
        is_default: shippingAddress.is_default
      };

      if (editingAddressId) {
        await api.patch(`/marketplace/saved-addresses/${editingAddressId}/`, addrData);
        alert("Address updated successfully!");
      } else {
        await api.post("/marketplace/saved-addresses/create/", addrData);
        alert("Address saved successfully!");
      }
      await fetchSavedAddresses();
      setEditingAddressId(null);
    } catch (error: any) {
      console.error("Error saving address:", error);
      if (error.response?.data) {
        const validationErrors = Object.entries(error.response.data)
          .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
          .join('\n');
        alert(`Validation Error:\n${validationErrors}`);
      } else {
        alert("Failed to save address. Please check your inputs.");
      }
    } finally {
      setSavingAddress(false);
    }
  };
  // jerwin code end


  // jerwin code:
  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) return;

    setPlacingOrder(true);
    try {
      // 1. If "Save this address" is checked, save it first
      if (saveAddress) {
        const addrData = {
          name: shippingAddress.name,
          company: shippingAddress.company,
          street: shippingAddress.street,
          city: shippingAddress.city,
          state: shippingAddress.state,
          zip_code: shippingAddress.zip_code,
          country: shippingAddress.country,
          phone: shippingAddress.phone,
          email: shippingAddress.email,
          is_default: shippingAddress.is_default
        };

        if (editingAddressId) {
          await api.patch(`/marketplace/saved-addresses/${editingAddressId}/`, addrData);
        } else {
          // Check if it already exists in saved (rudimentary check by street/city)
          const exists = savedAddresses.some(a => a.street === addrData.street && a.city === addrData.city);
          if (!exists) {
            await api.post("/marketplace/saved-addresses/create/", addrData);
          }
        }
      }

      // 2. If "Save this payment" is checked and it's a new card, save it
      if (savePayment && paymentMethod === 'card' && !selectedPaymentId && cardDetails.number) {
        try {
          const cardNum = cardDetails.number.replace(/\s/g, '');
          const brand = cardNum.startsWith('4') ? 'Visa' : cardNum.startsWith('5') ? 'Mastercard' : 'Card';
          const last4 = cardNum.slice(-4);
          const [month, year] = cardDetails.expiry.split('/');

          await api.post("/marketplace/saved-payments/create/", {
            payment_type: 'card',
            brand: brand,
            last_4: last4,
            expiry_month: parseInt(month),
            expiry_year: parseInt(year),
            is_default: false
          });
        } catch (err) {
          console.error("Failed to save payment method:", err);
          // Don't block the order if saving payment fails
        }
      }

      // 3. Proceed with Checkout
      const shippingData = {
        name: shippingAddress.name,
        company: shippingAddress.company,
        street: shippingAddress.street,
        city: shippingAddress.city,
        state: shippingAddress.state,
        zip_code: shippingAddress.zip_code,
        country: shippingAddress.country,
        phone: shippingAddress.phone,
        email: shippingAddress.email
      };

      let paymentMethodStr = paymentMethod === 'bank_transfer' ? 'Bank Transfer' :
        paymentMethod === 'cod' ? 'COD' : 'Card';

      if (selectedPaymentId) {
        const saved = savedPayments.find(p => p.id === selectedPaymentId);
        if (saved) {
          paymentMethodStr = `Card (${saved.brand} ending in ${saved.last_4})`;
        }
      }

      const response = await api.post("/marketplace/checkout/", {
        shipping: shippingData,
        payment_method: paymentMethodStr
      });

      if (response.status === 201) {
        await clearCart();
        router.push("/client/checkout/success");
      }
    } catch (error: any) {
      console.error("Error placing order:", error);

      // jerwin code:
      // If saving address failed, show detailed validation errors
      if (error.response?.data && typeof error.response.data === 'object' && !error.response.data.error) {
        const validationErrors = Object.entries(error.response.data)
          .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
          .join('\n');
        alert(`Address Validation Error:\n${validationErrors}`);
      } else {
        const errorMessage = error.response?.data?.error || "Failed to place order. Please try again.";
        alert(errorMessage);
      }
      // jerwin code end
    } finally {

      setPlacingOrder(false);
    }
  };
  // jerwin code end


  const steps = [
    { number: 1, label: "Shipping", icon: Truck },
    { number: 2, label: "Payment", icon: CreditCard },
    { number: 3, label: "Review", icon: CheckCircle }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900">
        <ClientMarketplaceHeader
          onSearchChange={handleSearchChange}
          searchQuery={searchQuery}
          searchResults={searchResults}
          onSearchResultClick={handleSearchResultClick}
        />
        <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/3"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-xl"></div>
                <div className="h-48 bg-gray-200 dark:bg-gray-800 rounded-xl"></div>
              </div>
              <div className="h-96 bg-gray-200 dark:bg-gray-800 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // jerwin code:
  if (!loading && cartItems.length === 0) {
    // jerwin code end
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900">
        <ClientMarketplaceHeader
          onSearchChange={handleSearchChange}
          searchQuery={searchQuery}
          searchResults={searchResults}
          onSearchResultClick={handleSearchResultClick}
        />

        <div className="pt-24 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", damping: 12 }}
              className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/20 dark:to-orange-900/20 rounded-full flex items-center justify-center"
            >
              <AlertCircle className="w-16 h-16 text-amber-600 dark:text-amber-400" />
            </motion.div>

            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4"
            >
              Your cart is empty
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-8"
            >
              You need to have items in your cart before proceeding to checkout.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/client/cart">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Back to Cart
                </Button>
              </Link>

              <Link href="/client">
                <Button size="lg" variant="outline">
                  Browse Products
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900">
      <ClientMarketplaceHeader
        onSearchChange={handleSearchChange}
        searchQuery={searchQuery}
        searchResults={searchResults}
        onSearchResultClick={handleSearchResultClick}
      />

      <main className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="mb-8">
              <Link href="/client/cart" className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Cart
              </Link>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                Checkout
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Complete your purchase in just a few steps
              </p>
            </div>

            {/* Progress Steps */}
            <div className="flex flex-col sm:flex-row items-center justify-between mb-8">
              {steps.map((stepItem, index) => {
                const Icon = stepItem.icon;
                const isActive = step === stepItem.number;
                const isCompleted = step > stepItem.number;

                return (
                  <motion.div
                    key={stepItem.number}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-4 mb-4 sm:mb-0"
                  >
                    <div className={`
                      w-10 h-10 rounded-full flex items-center justify-center border-2
                      ${isActive || isCompleted
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-400'
                      }
                    `}>
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>

                    <div className="hidden sm:block">
                      <div className="text-xs text-gray-500 dark:text-gray-400">Step {stepItem.number}</div>
                      <div className={`font-medium ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}>
                        {stepItem.label}
                      </div>
                    </div>

                    {index < steps.length - 1 && (
                      <div className="hidden sm:block w-16 h-0.5 bg-gray-300 dark:bg-gray-700 mx-4" />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Checkout Forms */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-2 space-y-6"
            >
              {/* Step 1: Shipping Address */}
              {step === 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <Truck className="w-5 h-5 text-blue-600" />
                          Shipping Address
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                          Where should we deliver your order?
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        Step 1 of 3
                      </Badge>
                    </div>

                    {/* Saved Addresses */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          Select from saved addresses
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {savedAddresses.map((address) => (
                          <motion.div
                            key={address.id}
                            whileHover={{ scale: 1.01 }}
                            className={`
                              relative p-4 rounded-lg border text-left transition-all duration-200 group cursor-pointer
                              ${shippingAddress.id === address.id
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
                              }
                            `}
                            onClick={() => selectAddress(address)}
                          >
                            <div className="flex items-start justify-between">
                              <div className="pr-8">
                                <div className="font-medium text-gray-900 dark:text-white">
                                  {address.name}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                                  {address.street}, {address.city}
                                </div>
                                <div className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                                  {address.phone}
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                {address.is_default && (
                                  <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-[10px] px-1.5 py-0">
                                    Default
                                  </Badge>
                                )}

                                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                  <button
                                    onClick={(e) => handleEditAddress(e, address)}
                                    className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-blue-600 transition-colors"
                                    title="Edit address"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={(e) => handleDeleteAddress(e, address.id!)}
                                    className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-red-600 transition-colors"
                                    title="Delete address"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}

                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={resetAddressForm}
                          className="w-full p-4 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-all duration-200 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 flex items-center justify-center gap-2 cursor-pointer bg-transparent"
                        >
                          <Plus className="w-4 h-4" />
                          <span className="text-sm font-medium">Add New Address</span>
                        </motion.button>

                      </div>
                    </div>

                    {/* Or Enter New Address */}
                    <div ref={addressFormRef} className="scroll-mt-24">

                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {editingAddressId ? "Edit address details" : "Or enter a new address"}
                        </h3>
                        {editingAddressId && (
                          <Button variant="ghost" size="sm" onClick={resetAddressForm} className="text-gray-500 hover:text-gray-700">
                            Cancel Edit
                          </Button>
                        )}
                      </div>


                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <Label htmlFor="name">Full Name *</Label>
                          <Input
                            id="name"
                            value={shippingAddress.name}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, name: e.target.value })}
                            placeholder="John Doe"
                            className="mt-1"
                          />
                        </div>

                        <div>
                          <Label htmlFor="company">Company</Label>
                          <Input
                            id="company"
                            value={shippingAddress.company}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, company: e.target.value })}
                            placeholder="Tech Solutions Inc."
                            className="mt-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <Label htmlFor="email">Email Address *</Label>
                          <Input
                            id="email"
                            type="email"
                            value={shippingAddress.email}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, email: e.target.value })}
                            placeholder="john@example.com"
                            className="mt-1"
                          />
                        </div>

                        <div>
                          <Label htmlFor="phone">Phone Number *</Label>
                          <Input
                            id="phone"
                            value={shippingAddress.phone}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                            placeholder="+63 912 345 6789"
                            className="mt-1"
                          />
                        </div>
                      </div>

                      <div className="mb-4">
                        <Label htmlFor="street">Street Address *</Label>
                        <Input
                          id="street"
                          value={shippingAddress.street}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                          placeholder="123 Business Ave, Suite 100"
                          className="mt-1"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div>
                          <Label htmlFor="city">City *</Label>
                          <Input
                            id="city"
                            value={shippingAddress.city}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                            placeholder="Makati"
                            className="mt-1"
                          />
                        </div>

                        <div>
                          <Label htmlFor="state">State/Province *</Label>
                          <Input
                            id="state"
                            value={shippingAddress.state}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                            placeholder="Metro Manila"
                            className="mt-1"
                          />
                        </div>

                        <div>
                          <Label htmlFor="zip_code">ZIP Code *</Label>
                          <Input
                            id="zip_code"
                            value={shippingAddress.zip_code}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, zip_code: e.target.value })}
                            placeholder="1200"
                            className="mt-1"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="saveAddress"
                            checked={saveAddress}
                            onChange={(e) => setSaveAddress(e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <Label htmlFor="saveAddress" className="text-sm">
                            {editingAddressId ? "Update this saved address" : "Save this address for future orders"}
                          </Label>
                        </div>

                        {saveAddress && (
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              id="isDefault"
                              checked={shippingAddress.is_default}
                              onChange={(e) => setShippingAddress({ ...shippingAddress, is_default: e.target.checked })}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <Label htmlFor="isDefault" className="text-sm">
                              Make this my default address
                            </Label>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-end mt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleSaveAddressOnly}
                          disabled={savingAddress}
                          className="w-full md:w-auto border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white dark:text-blue-400 dark:border-blue-400 dark:hover:bg-blue-600 dark:hover:text-white transition-colors"
                        >
                          {savingAddress ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Save className="w-4 h-4 mr-2" />
                          )}
                          {editingAddressId ? "Update Address Only" : "Save Address Now"}
                        </Button>
                      </div>


                    </div>
                  </div>

                  {/* Order Notes */}
                  <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-gray-400" />
                      Order Notes (Optional)
                    </h3>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Special instructions, delivery preferences, or additional information..."
                      rows={3}
                    />
                  </div>

                  {/* Navigation */}
                  <div className="flex justify-end">
                    <Button
                      onClick={() => setStep(2)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-8"
                      disabled={!shippingAddress.name || !shippingAddress.email || !shippingAddress.phone}
                    >
                      Continue to Payment
                      <ChevronRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Payment Method */}
              {step === 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-blue-600" />
                          Payment Method
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                          How would you like to pay?
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        Step 2 of 3
                      </Badge>
                    </div>

                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                      {/* Credit/Debit Card */}
                      <div className={`
                        p-4 rounded-lg border transition-all duration-200
                        ${paymentMethod === 'card'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
                        }
                      `}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value="card" id="card" />
                            <Label htmlFor="card" className="font-medium text-gray-900 dark:text-white cursor-pointer">
                              Credit/Debit Card
                            </Label>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-5 bg-blue-600 rounded"></div>
                            <div className="w-8 h-5 bg-red-600 rounded"></div>
                            <div className="w-8 h-5 bg-yellow-600 rounded"></div>
                          </div>
                        </div>

                        {paymentMethod === 'card' && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4"
                          >
                            {/* jerwin code: Saved Cards */}
                            {savedPayments.map((method) => (
                              <button
                                key={method.id}
                                type="button"
                                onClick={() => setSelectedPaymentId(method.id)}
                                className={`w-full p-3 rounded-lg border text-left transition-all duration-200 group relative
                                  ${selectedPaymentId === method.id
                                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                    : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'}
                                `}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <CreditCard className={`w-5 h-5 ${selectedPaymentId === method.id ? 'text-blue-600' : 'text-gray-400'}`} />
                                    <div>
                                      <div className="font-medium text-gray-900 dark:text-white">
                                        {method.brand} •••• {method.last_4}
                                      </div>
                                      <div className="text-sm text-gray-500 dark:text-gray-400">
                                        Expires {method.expiry_month}/{method.expiry_year}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {method.is_default && (
                                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-[10px] px-1.5 py-0">
                                        Default
                                      </Badge>
                                    )}
                                    <button
                                      onClick={(e) => handleDeletePayment(e, method.id)}
                                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-red-600 transition-all"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </button>
                            ))}
                            {/* jerwin code end */}

                            {/* Add New Card */}
                            <div className={`space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800 ${selectedPaymentId ? 'opacity-50 pointer-events-none' : ''}`}>
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                                  {selectedPaymentId ? "Selected from saved cards" : "Use a new card"}
                                </h4>
                                {selectedPaymentId && (
                                  <Button variant="ghost" size="sm" onClick={() => setSelectedPaymentId(null)} className="text-blue-600 hover:text-blue-700 h-auto p-0">
                                    Use new card instead
                                  </Button>
                                )}
                              </div>

                              <div>
                                <Label htmlFor="cardNumber">Card Number</Label>
                                <div className="relative mt-1">
                                  <Input
                                    id="cardNumber"
                                    value={cardDetails.number}
                                    onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                                    placeholder="1234 5678 9012 3456"
                                    className="pl-10"
                                  />
                                  <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <Label htmlFor="cardName">Name on Card</Label>
                                  <Input
                                    id="cardName"
                                    value={cardDetails.name}
                                    onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                                    placeholder="John Doe"
                                    className="mt-1"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <Label htmlFor="cardExpiry">Expiry Date</Label>
                                    <Input
                                      id="cardExpiry"
                                      value={cardDetails.expiry}
                                      onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                                      placeholder="MM/YY"
                                      className="mt-1"
                                    />
                                  </div>

                                  <div>
                                    <Label htmlFor="cardCVC">CVC</Label>
                                    <div className="relative mt-1">
                                      <Input
                                        id="cardCVC"
                                        type={showCardDetails ? "text" : "password"}
                                        value={cardDetails.cvc}
                                        onChange={(e) => setCardDetails({ ...cardDetails, cvc: e.target.value })}
                                        placeholder="123"
                                        className="pr-10"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => setShowCardDetails(!showCardDetails)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                      >
                                        {showCardDetails ? (
                                          <EyeOff className="w-4 h-4" />
                                        ) : (
                                          <Eye className="w-4 h-4" />
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* jerwin code: */}
                              <div className="flex flex-col gap-3">
                                <div className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    id="savePayment"
                                    checked={savePayment}
                                    onChange={(e) => setSavePayment(e.target.checked)}
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                  />
                                  <Label htmlFor="savePayment" className="text-sm">
                                    Save this payment method for future orders
                                  </Label>
                                </div>
                              </div>
                              {/* jerwin code end */}
                            </div>
                          </motion.div>
                        )}
                      </div>

                      {/* Bank Transfer */}
                      <div className={`
                        p-4 rounded-lg border transition-all duration-200
                        ${paymentMethod === 'bank_transfer'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
                        }
                      `}>
                        <div className="flex items-center gap-3">
                          <RadioGroupItem value="bank_transfer" id="bank_transfer" />
                          <Label htmlFor="bank_transfer" className="font-medium text-gray-900 dark:text-white cursor-pointer">
                            Bank Transfer
                          </Label>
                        </div>

                        {paymentMethod === 'bank_transfer' && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
                          >
                            <div className="space-y-3 text-sm">
                              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                <div className="font-medium text-gray-900 dark:text-white">Bank Details:</div>
                                <div className="mt-1 space-y-1 text-gray-600 dark:text-gray-400">
                                  <div>Bank: BDO (Banco de Oro)</div>
                                  <div>Account Name: MGEN IT Solutions Inc.</div>
                                  <div>Account Number: 0012 3456 7890</div>
                                  <div>Branch: Makati Main Branch</div>
                                </div>
                              </div>
                              <p className="text-gray-500 dark:text-gray-500">
                                Please use your order number as reference. Orders will be processed once payment is confirmed.
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </div>

                      {/* Cash on Delivery */}
                      <div className={`
                        p-4 rounded-lg border transition-all duration-200
                        ${paymentMethod === 'cod'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
                        }
                      `}>
                        <div className="flex items-center gap-3">
                          <RadioGroupItem value="cod" id="cod" />
                          <Label htmlFor="cod" className="font-medium text-gray-900 dark:text-white cursor-pointer">
                            Cash on Delivery
                          </Label>
                        </div>

                        {paymentMethod === 'cod' && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
                          >
                            <div className="space-y-3 text-sm">
                              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                <div className="font-medium text-green-700 dark:text-green-300 flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4" />
                                  Available for your location
                                </div>
                                <p className="text-green-600 dark:text-green-400 mt-1">
                                  Pay when your order arrives. Additional ₱50 service fee applies.
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </RadioGroup>
                  </div>

                  {/* Navigation */}
                  <div className="flex justify-between">
                    <Button
                      variant="outline"
                      onClick={() => setStep(1)}
                      className="gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Shipping
                    </Button>

                    <Button
                      onClick={() => setStep(3)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-8"
                    >
                      Review Order
                      <ChevronRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Review Order */}
              {step === 3 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-blue-600" />
                          Review Your Order
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                          Please review all information before placing your order
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        Step 3 of 3
                      </Badge>
                    </div>

                    {/* Order Summary */}
                    <div className="space-y-6">
                      {/* Shipping Address */}
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white mb-3">Shipping Address</h3>
                        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="font-medium text-gray-900 dark:text-white">{shippingAddress.name}</div>
                          <div className="text-gray-600 dark:text-gray-400 mt-1">
                            {shippingAddress.street}<br />
                            {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zip_code}<br />
                            {shippingAddress.country}
                          </div>
                          <div className="text-gray-500 dark:text-gray-500 mt-2">
                            {shippingAddress.phone} • {shippingAddress.email}
                          </div>
                        </div>
                      </div>

                      {/* Payment Method */}
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white mb-3">Payment Method</h3>
                        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <CreditCard className="w-5 h-5 text-gray-400" />
                              <div>
                                <div className="font-medium text-gray-900 dark:text-white">
                                  {paymentMethod === 'card' && 'Credit/Debit Card'}
                                  {paymentMethod === 'bank_transfer' && 'Bank Transfer'}
                                  {paymentMethod === 'cod' && 'Cash on Delivery'}
                                </div>
                                {paymentMethod === 'card' && cardDetails.number && (
                                  <div className="text-sm text-gray-500 dark:text-gray-400">
                                    •••• {cardDetails.number.slice(-4)}
                                  </div>
                                )}
                              </div>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => setStep(2)}>
                              Edit
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* jerwin code: Order Items */}
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white mb-3">Order Items</h3>
                        <div className="space-y-3">
                          {cartItems.map((item) => (
                            <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                              <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 overflow-hidden flex-shrink-0">
                                {item.image && (
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="font-medium text-gray-900 dark:text-white">{item.name}</div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                  Quantity: {item.quantity} × {formatPricePHP(item.price)}
                                </div>
                              </div>
                              <div className="font-bold text-gray-900 dark:text-white">
                                {formatPricePHP(item.price * item.quantity)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      {/* jerwin code end */}

                      {/* Notes */}
                      {notes && (
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-white mb-3">Order Notes</h3>
                          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-gray-600 dark:text-gray-400">
                            {notes}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Terms & Conditions */}
                  <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                          Terms & Conditions
                        </h3>
                        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                          <p>
                            By placing this order, you agree to our Terms of Service and Privacy Policy.
                          </p>
                          <div className="flex items-start gap-2">
                            <input
                              type="checkbox"
                              id="terms"
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-0.5"
                            />
                            <Label htmlFor="terms" className="cursor-pointer">
                              I have read and agree to the terms and conditions
                            </Label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Navigation */}
                  <div className="flex justify-between">
                    <Button
                      variant="outline"
                      onClick={() => setStep(2)}
                      className="gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Payment
                    </Button>

                    <Button
                      onClick={handlePlaceOrder}
                      disabled={placingOrder}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-8"
                    >
                      {placingOrder ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          Place Order
                          <CheckCircle className="ml-2 w-4 h-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}
            </motion.div>

            {/* Right Column - Order Summary */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-1"
            >
              <div className="sticky top-24">
                <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg overflow-hidden">
                  {/* Header */}
                  <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-white mb-1">
                          Order Summary
                        </h2>
                        <p className="text-green-100 text-xs">
                          {/* jerwin code: */}
                          {cartItems.length} item{cartItems.length !== 1 ? 's' : ''}
                          {/* jerwin code end */}
                        </p>
                      </div>
                      <Package className="w-6 h-6 text-white/90" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 space-y-4">
                    {/* Promo Code */}
                    <div className="space-y-3">
                      <h3 className="font-medium text-gray-900 dark:text-white text-sm">
                        Promo Code
                      </h3>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter promo code"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value)}
                          className="flex-1 h-9 text-sm"
                        />
                        <Button
                          onClick={applyPromoCode}
                          variant="outline"
                          className="h-9 text-sm whitespace-nowrap px-3"
                        >
                          Apply
                        </Button>
                      </div>
                    </div>

                    {/* Order Breakdown */}
                    <div className="space-y-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                          <span className="font-medium">{formatPricePHP(subtotal)}</span>
                        </div>

                        {discount > 0 && (
                          <div className="flex justify-between text-sm text-green-600 dark:text-green-400">
                            <span>Discount ({Math.round(discount * 100)}%)</span>
                            <span>-{formatPricePHP(discountAmount)}</span>
                          </div>
                        )}

                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Tax (12%)</span>
                          <span className="font-medium">{formatPricePHP(tax)}</span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Shipping</span>
                          <span className="font-medium">
                            {shipping === 0 ? (
                              <span className="text-green-600 dark:text-green-400">FREE</span>
                            ) : (
                              formatPricePHP(shipping)
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Total */}
                      <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-800">
                        <div>
                          <div className="font-bold text-base text-gray-900 dark:text-white">
                            Total
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {shipping === 0 && (
                              <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                Free shipping applied
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-xl font-bold text-gray-900 dark:text-white">
                          {formatPricePHP(total)}
                        </div>
                      </div>
                    </div>

                    {/* Security Badge */}
                    <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                      <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <Lock className="w-3 h-3 flex-shrink-0" />
                        <span>256-bit SSL secured checkout</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 mt-2">
                        <Shield className="w-3 h-3 flex-shrink-0" />
                        <span>Your data is protected and encrypted</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Delivery Info */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mt-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-xl p-4 border border-blue-100 dark:border-blue-800/30"
                >
                  <div className="flex items-start gap-2">
                    <Truck className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white text-sm mb-1">
                        Delivery Information
                      </h4>
                      <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                        <li className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Estimated delivery: 1-3 business days
                        </li>
                        <li className="flex items-center gap-1">
                          <Gift className="w-3 h-3" />
                          Free shipping on orders over ₱10,000
                        </li>
                        <li className="flex items-center gap-1">
                          <Bell className="w-3 h-3" />
                          Real-time tracking available
                        </li>
                      </ul>
                    </div>
                  </div>
                </motion.div>

                {/* Need Help */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="mt-4 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/10 dark:to-orange-900/10 rounded-xl p-4 border border-amber-100 dark:border-amber-800/30"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white text-sm mb-1">
                        Need Help?
                      </h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                        Our support team is available 24/7
                      </p>
                      <div className="flex gap-2">
                        <Link href="/client/support">
                          <Button size="sm" variant="outline" className="h-7 text-xs">
                            Contact Support
                          </Button>
                        </Link>
                        <Link href="/client/help">
                          <Button size="sm" variant="ghost" className="h-7 text-xs">
                            FAQ
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-xs">
                © 2024 MGEN IT Solutions. All rights reserved.
              </p>
              <p className="text-gray-500 dark:text-gray-500 text-xs mt-1">
                Secure checkout with enterprise-grade protection.
              </p>
            </div>
            <div className="flex gap-4 text-xs">
              <Link href="/client/privacy" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/client/terms" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Terms of Service
              </Link>
              <Link href="/client/contact" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}