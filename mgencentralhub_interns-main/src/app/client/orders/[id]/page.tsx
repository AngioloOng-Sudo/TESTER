// app/client/orders/[id]/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Package,
  Truck,
  Calendar,
  CreditCard,
  MapPin,
  Phone,
  Mail,
  Printer,
  Download,
  ArrowLeft,
  CheckCircle,
  Clock,
  AlertCircle,
  Box,
  ChevronRight,
  HelpCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import ClientMarketplaceHeader from "@/components/sections/ClientMarketplaceHeader";
import api from "../../../../lib/api";

// --- Types & Interfaces ---
interface OrderItem {
  id: string;
  product?: string;
  quantity: number;
  product_name: string;
  product_price: number;
  product_image: string;
  product_category: string;
  price_snapshot?: number;
  name_snapshot?: string;
  image_snapshot?: string;
  category_snapshot?: string;
}

interface OrderAddress {
  name: string;
  street: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  phone: string;
  email: string;
}

interface Order {
  id: string;
  order_number: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  payment_status: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total_amount: number;
  payment_method: string;
  tracking_number?: string;
  estimated_delivery?: string;
  delivered_date?: string;
  created_at: string;
  items: OrderItem[];
  shipping_address: OrderAddress;
}

// --- Utility Functions ---
const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatPrice = (price: number | undefined) => {
  if (price === undefined || price === null) return '₱ 0.00';
  return '₱ ' + Number(price).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

const getItemName = (item: OrderItem) => item.name_snapshot || item.product_name || 'Unnamed Product';
const getItemImage = (item: OrderItem) => item.image_snapshot || item.product_image || '';
const getItemCategory = (item: OrderItem) => item.category_snapshot || item.product_category || 'General';
const getItemPrice = (item: OrderItem) => item.price_snapshot || item.product_price || 0;

// --- Sub-Components ---

const StatusBadge = ({ status }: { status: string }) => {
  const styles = {
    delivered: 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800',
    shipped: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800',
    processing: 'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800',
    pending: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800',
    cancelled: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800',
    refunded: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800',
  };
  
  const icons = {
    delivered: CheckCircle,
    shipped: Truck,
    processing: Box,
    pending: Clock,
    cancelled: AlertCircle,
    refunded: AlertCircle,
  };

  const styleClass = styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-700 border-gray-200';
  const Icon = icons[status as keyof typeof icons] || Clock;

  return (
    <div className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide border flex items-center gap-1.5 w-fit ${styleClass}`}>
      <Icon className="w-3.5 h-3.5" />
      {status}
    </div>
  );
};

const OrderTracker = ({ status, dates }: { status: string, dates: any }) => {
  const steps = [
    { key: 'pending', label: 'Placed', icon: Calendar },
    { key: 'processing', label: 'Processing', icon: Box },
    { key: 'shipped', label: 'Shipped', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: CheckCircle },
  ];

  const getCurrentStepIndex = () => {
    if (status === 'cancelled' || status === 'refunded') return -1;
    return steps.findIndex(s => s.key === status) >= 0 
      ? steps.findIndex(s => s.key === status) 
      : (status === 'delivered' ? 3 : 0);
  };

  const currentStep = getCurrentStepIndex();
  const isCancelled = status === 'cancelled' || status === 'refunded';

  if (isCancelled) {
    return (
      <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/50 rounded-xl p-4 flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-red-500" />
        <div>
          <h3 className="font-semibold text-red-700 dark:text-red-400 text-sm">Order {status}</h3>
          <p className="text-xs text-red-600/80 dark:text-red-400/80">This order has been stopped.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 dark:bg-gray-800 -z-0 rounded-full" />
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-600 dark:bg-blue-500 -z-0 rounded-full transition-all duration-500"
          style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, index) => {
          const isActive = index <= currentStep;
          const Icon = step.icon;
          
          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center bg-white dark:bg-gray-900 px-1">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  isActive 
                    ? 'bg-blue-600 border-blue-600 text-white' 
                    : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <p className={`text-xs font-medium mt-2 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400'}`}>
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchOrderDetail = async () => {
      if (!params.id) return;
      try {
        setIsLoading(true);
        const response = await api.get(`/marketplace/orders/${params.id}/`);
        setOrder(response.data);
      } catch (error) {
        console.error("Failed to fetch order:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrderDetail();
  }, [params.id]);

  const handlePrint = () => window.print();

  const handleDownloadInvoice = async () => {
    try {
      const response = await api.get(`/marketplace/orders/${params.id}/invoice/`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${order?.order_number}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert("Invoice download currently unavailable.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <ClientMarketplaceHeader onSearchChange={setSearchQuery} searchQuery={searchQuery} searchResults={[]} onSearchResultClick={() => {}} />
        {/* CHANGED: pt-28 -> pt-36 for mobile loading state */}
        <div className="pt-36 md:pt-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-8">
            <div className="h-4 w-32 bg-gray-200 rounded"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-12 w-1/2 bg-gray-200 rounded"></div>
                <div className="h-64 bg-gray-200 rounded-2xl"></div>
              </div>
              <div className="h-96 bg-gray-200 rounded-2xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
        <ClientMarketplaceHeader onSearchChange={setSearchQuery} searchQuery={searchQuery} searchResults={[]} onSearchResultClick={() => {}} />
        {/* CHANGED: pt-28 -> pt-36 for mobile not found state */}
        <div className="flex-1 flex flex-col items-center justify-center pt-36 md:pt-32">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Order Not Found</h2>
            <Button onClick={() => router.push('/client/orders')} className="mt-4">
              Return to Orders
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const trackerDates = {
    pending: order.created_at,
    processing: order.status !== 'pending' ? order.created_at : null,
    shipped: order.tracking_number ? order.created_at : null,
    delivered: order.delivered_date
  };

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950 flex flex-col">
      <ClientMarketplaceHeader
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
        searchResults={[]}
        onSearchResultClick={() => {}}
      />

      {/* CHANGED: Increased mobile gap from pt-28 to pt-36 to match/exceed desktop spacing for safety */}
      <main className="flex-grow pt-36 md:pt-32 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        
        {/* Responsive Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <Link 
            href="/client/orders" 
            className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center mr-3 group-hover:border-gray-300 dark:group-hover:border-gray-600 transition-colors">
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            </div>
            Back to Orders
          </Link>

          <div className="flex gap-2 w-full sm:w-auto">
            <Button 
              size="sm" 
              onClick={handlePrint} 
              className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white border-transparent"
            >
              <Printer className="w-4 h-4 mr-2" /> Print
            </Button>
            <Button 
              size="sm" 
              onClick={handleDownloadInvoice}
              className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white border-transparent"
            >
              <Download className="w-4 h-4 mr-2" /> Invoice
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN: Main Order Content */}
          <div className="lg:col-span-2 space-y-6">
            
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm"
            >
              {/* Header: Title & Status - Wrapped for Mobile Safety */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white break-all">
                    Order #{order.order_number}
                  </h1>
                  <StatusBadge status={order.status} />
                </div>
                <p className="text-sm text-gray-500 w-full md:w-auto">
                  Placed on {formatDate(order.created_at)}
                </p>
              </div>

              <div className="pt-2 pb-4 overflow-x-auto">
                 {/* Added overflow-x-auto to prevent tracker breaking layout on tiny screens */}
                <div className="min-w-[300px]">
                   <OrderTracker status={order.status} dates={trackerDates} />
                </div>
              </div>

              {order.status === 'shipped' && order.tracking_number && (
                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                        <Truck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1 sm:hidden">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">In Transit</p>
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <p className="hidden sm:block text-sm font-medium text-gray-900 dark:text-white">Package is in transit</p>
                    <p className="text-sm text-gray-500 mt-0.5">Tracking Number: <span className="font-mono text-gray-700 dark:text-gray-300">{order.tracking_number}</span></p>
                  </div>
                  <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 w-full sm:w-auto justify-start sm:justify-center">
                    Track <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              )}
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm"
            >
              <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-800/20">
                <h2 className="font-semibold text-gray-900 dark:text-white">Items ({order.items.length})</h2>
              </div>
              
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {order.items.map((item) => {
                  const price = getItemPrice(item);
                  return (
                    <div key={item.id} className="p-6 flex flex-col sm:flex-row gap-5 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                      <div className="w-20 h-20 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 overflow-hidden flex-shrink-0">
                        {getItemImage(item) ? (
                          <img src={getItemImage(item)} alt={getItemName(item)} className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex items-center justify-center w-full h-full text-gray-400">
                            <Package className="w-8 h-8" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex justify-between items-start gap-4">
                          <h3 className="font-medium text-gray-900 dark:text-white text-base">
                            {getItemName(item)}
                          </h3>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {formatPrice(price * item.quantity)}
                          </p>
                        </div>
                        <p className="text-sm text-gray-500 mb-3">{getItemCategory(item)}</p>
                        
                        <div className="flex items-center text-sm text-gray-500">
                           <span className="bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded text-gray-700 dark:text-gray-300 font-medium text-xs">
                             {item.quantity} x {formatPrice(price)}
                           </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* RIGHT COLUMN: Sidebar */}
          <div className="space-y-6">
            
            <motion.div 
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden sticky top-32"
            >
              {/* Section 1: Order Summary */}
              <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-gray-400" /> Order Summary
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Subtotal</span>
                    <span>{formatPrice(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Shipping</span>
                    <span>{order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Tax</span>
                    <span>{formatPrice(order.tax)}</span>
                  </div>
                  <div className="pt-3 mt-3 border-t border-dashed border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <span className="font-semibold text-gray-900 dark:text-white">Total</span>
                    <span className="text-xl font-bold text-gray-900 dark:text-white">
                      {formatPrice(order.total_amount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 2: Shipping Details (RESPONSIVE FIX) */}
              {order.shipping_address && (
                <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-800/10">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" /> Shipping Details
                  </h3>
                  
                  {/* Layout: Stack on Mobile, Horizontal on Desktop */}
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-6 sm:gap-4 text-sm">
                    
                    {/* LEFT: Name and Address */}
                    <div className="flex-1 min-w-0 w-full">
                      <p className="font-medium text-gray-900 dark:text-white mb-1">{order.shipping_address.name}</p>
                      <p className="text-gray-500 leading-relaxed">
                        {order.shipping_address.street}<br/>
                        {order.shipping_address.city}, {order.shipping_address.state}<br/>
                        {order.shipping_address.zip_code}, {order.shipping_address.country}
                      </p>
                    </div>

                    {/* RIGHT: Contact Info */}
                    <div className="flex flex-col items-start sm:items-end gap-2 flex-shrink-0 w-full sm:w-auto">
                      <p className="text-gray-500 flex items-center gap-2 whitespace-nowrap">
                        <Phone className="w-3.5 h-3.5 text-gray-400" /> 
                        {order.shipping_address.phone}
                      </p>
                      <p className="text-gray-500 flex items-center gap-2 max-w-full">
                        <Mail className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" /> 
                        <span className="truncate max-w-[200px] sm:max-w-[150px] sm:text-right" title={order.shipping_address.email}>
                          {order.shipping_address.email}
                        </span>
                      </p>
                    </div>

                  </div>
                </div>
              )}

              {/* Section 3: Payment Info */}
              <div className="p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-gray-400" /> Payment Info
                </h3>
                <div className="text-sm space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Method</span>
                    <span className="font-medium text-gray-900 dark:text-white capitalize">
                      {order.payment_method?.replace(/_/g, ' ') || 'Credit Card'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">Status</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium uppercase ${
                      order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {order.payment_status}
                    </span>
                  </div>
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                  <Link href="/client/support" className="flex items-center justify-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition-colors font-medium">
                    <HelpCircle className="w-4 h-4" /> Need help with this order?
                  </Link>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                © 2024 MGEN IT Solutions. All rights reserved.
              </p>
              <p className="text-gray-500 dark:text-gray-500 text-xs mt-1">
                Need help with your orders? Contact our support team.
              </p>
            </div>
            <div className="flex gap-6">
              <Link href="/client/support" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Support
              </Link>
              <Link href="/client/help" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Help Center
              </Link>
              <Link href="/client/contact" className="text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}