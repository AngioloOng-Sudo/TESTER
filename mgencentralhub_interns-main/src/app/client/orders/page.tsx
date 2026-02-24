// app/client/orders/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  Download,
  Eye,
  Calendar,
  CreditCard,
  ChevronRight,
  Search,
  RefreshCw,
  AlertCircle,
  ArrowLeft,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import Link from "next/link";
import ClientMarketplaceHeader from "@/components/sections/ClientMarketplaceHeader";
import { useRouter } from "next/navigation";
import api from "../../../lib/api";

// Types matching your Django backend
type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
type PaymentStatus = "paid" | "pending" | "failed";

interface OrderItem {
  id: string;
  name_snapshot: string;
  price_snapshot: number;
  quantity: number;
  image_snapshot: string;
  category_snapshot: string;
  product?: {
    id: string;
    name: string;
    description: string;
  };
}

interface Order {
  id: string;
  order_number: string;
  created_at: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  total_amount: number;
  subtotal: number;
  tax: number;
  shipping: number;
  items: OrderItem[];
  shipping_address?: {
    name: string;
    street: string;
    city: string;
    state: string;
    zip_code: string;
    country: string;
    phone: string;
    email: string;
  };
  tracking_number?: string;
  estimated_delivery?: string;
  delivered_date?: string;
  payment_method?: string;
}

export default function OrdersPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch orders from your Django backend
  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.get("/marketplace/orders/");
      
      if (Array.isArray(response.data)) {
        setOrders(response.data);
        setFilteredOrders(response.data);
      } else {
        setError("Invalid data format received from server");
      }
    } catch (error: any) {
      console.error("Failed to fetch orders:", error);
      setError(error.response?.data?.error || "Failed to load orders. Please try again.");
      
      // For development, use mock data if API fails
      if (process.env.NODE_ENV === "development") {
        const mockOrders = getMockOrders();
        setOrders(mockOrders);
        setFilteredOrders(mockOrders);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Mock data for development
  const getMockOrders = (): Order[] => [
    {
      id: "1",
      order_number: "ORD-2024-00123",
      created_at: "2024-03-15T10:30:00Z",
      status: "delivered",
      payment_status: "paid",
      total_amount: 8999,
      subtotal: 8999,
      tax: 899.9,
      shipping: 0,
      items: [
        {
          id: "1",
          name_snapshot: "Advanced Firewall Protection",
          price_snapshot: 8999,
          quantity: 1,
          image_snapshot: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop",
          category_snapshot: "Security",
        },
      ],
      shipping_address: {
        name: "John Doe",
        street: "123 Business St",
        city: "San Francisco",
        state: "CA",
        zip_code: "94107",
        country: "Philippines",
        phone: "+63 912 345 6789",
        email: "john.doe@company.com",
      },
      tracking_number: "TRK789456123",
      estimated_delivery: "2024-03-20",
      delivered_date: "2024-03-19",
      payment_method: "Credit Card ending in 4242",
    },
    {
      id: "2",
      order_number: "ORD-2024-00124",
      created_at: "2024-03-18T14:20:00Z",
      status: "processing",
      payment_status: "paid",
      total_amount: 299,
      subtotal: 299,
      tax: 29.9,
      shipping: 0,
      items: [
        {
          id: "2",
          name_snapshot: "Managed Cloud Hosting",
          price_snapshot: 299,
          quantity: 1,
          image_snapshot: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop",
          category_snapshot: "Cloud",
        },
      ],
      estimated_delivery: "2024-03-25",
      payment_method: "Credit Card",
    },
  ];

  useEffect(() => {
    fetchOrders();
  }, []);

  // Filter orders based on search and status
  useEffect(() => {
    let filtered = orders;

    if (statusFilter !== "all") {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(order =>
        order.order_number.toLowerCase().includes(query) ||
        order.items.some(item => item.name_snapshot.toLowerCase().includes(query))
      );
    }

    setFilteredOrders(filtered);
  }, [searchQuery, statusFilter, orders]);

  const statusConfig: Record<OrderStatus, { label: string; color: string; icon: any; bgColor: string }> = {
    pending: { label: "Pending", color: "text-amber-600", icon: Clock, bgColor: "bg-amber-100 dark:bg-amber-900/30" },
    processing: { label: "Processing", color: "text-blue-600", icon: Clock, bgColor: "bg-blue-100 dark:bg-blue-900/30" },
    shipped: { label: "Shipped", color: "text-indigo-600", icon: Truck, bgColor: "bg-indigo-100 dark:bg-indigo-900/30" },
    delivered: { label: "Delivered", color: "text-green-600", icon: CheckCircle, bgColor: "bg-green-100 dark:bg-green-900/30" },
    cancelled: { label: "Cancelled", color: "text-red-600", icon: XCircle, bgColor: "bg-red-100 dark:bg-red-900/30" },
    refunded: { label: "Refunded", color: "text-purple-600", icon: RefreshCw, bgColor: "bg-purple-100 dark:bg-purple-900/30" },
  };

  const paymentStatusConfig: Record<PaymentStatus, { label: string; color: string; bgColor: string }> = {
    paid: { label: "Paid", color: "text-green-600", bgColor: "bg-green-100 dark:bg-green-900/30" },
    pending: { label: "Pending", color: "text-amber-600", bgColor: "bg-amber-100 dark:bg-amber-900/30" },
    failed: { label: "Failed", color: "text-red-600", bgColor: "bg-red-100 dark:bg-red-900/30" },
  };

  const handleSearchChange = (query: string) => setSearchQuery(query);
  const handleSearchResultClick = () => {};

  const toggleOrderDetails = (orderId: string) => {
    setSelectedOrder(selectedOrder === orderId ? null : orderId);
  };

  const downloadInvoice = async (orderId: string) => {
    try {
      const response = await api.get(`/marketplace/orders/${orderId}/invoice/`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Failed to download invoice:", error);
      alert("Invoice download will be available soon. For now, you can contact support.");
    }
  };

  const viewOrderDetails = (orderId: string) => {
    router.push(`/client/orders/${orderId}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <ClientMarketplaceHeader
          onSearchChange={handleSearchChange}
          searchQuery={searchQuery}
          searchResults={[]}
          onSearchResultClick={handleSearchResultClick}
        />
        <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/3"></div>
            <div className="h-12 bg-gray-200 dark:bg-gray-800 rounded"></div>
            <div className="h-40 bg-gray-200 dark:bg-gray-800 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <ClientMarketplaceHeader
        onSearchChange={handleSearchChange}
        searchQuery={searchQuery}
        searchResults={[]}
        onSearchResultClick={handleSearchResultClick}
      />

      <main className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg border border-red-200 dark:border-red-800 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={fetchOrders}
                className="text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800"
              >
                Retry
              </Button>
            </motion.div>
          )}

          {/* Header - Layout Updated */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            {/* Structure: 
                Mobile: Flex-col, w-full ensures content fills width.
                Desktop: Flex-row, behaves like standard inline block.
            */}
            <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-4 mb-6">
              
              <div className="flex flex-col w-full md:w-auto md:block">
                {/* Back Link: self-start forces it Left on mobile, md:self-auto resets for desktop */}
                <Link 
                  href="/client" 
                  className="self-start md:self-auto inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 mb-2"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Marketplace
                </Link>

                {/* Title & Desc: Text Center on mobile, Text Left on desktop */}
                <div className="text-center md:text-left">
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                    My Orders
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-2 max-w-xl">
                    Track and manage all your purchases in one place
                  </p>
                </div>
              </div>
              
              {/* Refresh Button */}
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 shrink-0 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                onClick={fetchOrders}
                title="Refresh Orders"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>

            {/* Stats Overview */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
            >
                {[
                { 
                    label: "Total Orders", 
                    value: orders.length.toString(), 
                    color: "bg-blue-500", 
                    icon: Package 
                },
                { 
                    label: "To Ship", 
                    value: orders.filter(o => o.status === "processing").length.toString(), 
                    color: "bg-amber-500", 
                    icon: Truck 
                },
                { 
                    label: "Delivered", 
                    value: orders.filter(o => o.status === "delivered").length.toString(), 
                    color: "bg-green-500", 
                    icon: CheckCircle 
                },
                { 
                    label: "Pending Payment", 
                    value: orders.filter(o => o.payment_status === "pending").length.toString(), 
                    color: "bg-purple-500", 
                    icon: CreditCard 
                },
                ].map((stat, index) => {
                const Icon = stat.icon;
                return (
                    <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 + index * 0.1 }}
                    className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md transition-all duration-200"
                    >
                    <div className="flex items-center justify-between">
                        <div>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                            {stat.value}
                        </p>
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            {stat.label}
                        </p>
                        </div>
                        <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center shadow-inner`}>
                        <Icon className="w-5 h-5 text-white" />
                        </div>
                    </div>
                    </motion.div>
                );
                })}
            </motion.div>
          </motion.div>

          {/* Filters and Search - Updated UI */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-gray-900 p-2 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
              {/* Search with Icon */}
              <div className="w-full md:flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <Input
                  type="text"
                  placeholder="Search by order number or product name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11 border-none focus-visible:ring-0 bg-transparent placeholder:text-gray-400"
                />
              </div>

              <div className="h-8 w-px bg-gray-200 dark:bg-gray-800 hidden md:block" />

              {/* Enhanced UI Filter */}
              <div className="w-full md:w-[240px]">
                <Select
                  value={statusFilter}
                  onValueChange={(value) => setStatusFilter(value as OrderStatus | "all")}
                >
                  <SelectTrigger className="w-full h-11 border-none bg-transparent focus:ring-0 shadow-none hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <Filter className="w-4 h-4" />
                      <SelectValue placeholder="All Statuses" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      <span className="font-medium">All Statuses</span>
                    </SelectItem>
                    {Object.entries(statusConfig).map(([status, config]) => {
                      const Icon = config.icon;
                      return (
                        <SelectItem key={status} value={status}>
                          <div className="flex items-center gap-2">
                            <Icon className={`w-4 h-4 ${config.color}`} />
                            <span>{config.label}</span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </motion.div>

          {/* Orders List */}
          <AnimatePresence mode="wait">
            {filteredOrders.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="text-center py-20 bg-white dark:bg-gray-900/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800"
              >
                <div className="w-20 h-20 mx-auto mb-6 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center">
                  <Search className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  No orders found
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
                  {searchQuery || statusFilter !== "all"
                    ? "We couldn't find any orders matching your filters. Try adjusting your search criteria."
                    : "You haven't placed any orders yet."}
                </p>
                {(searchQuery || statusFilter !== "all") && (
                  <Button 
                    variant="outline" 
                    onClick={() => { setSearchQuery(""); setStatusFilter("all"); }}
                  >
                    Clear Filters
                  </Button>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {filteredOrders.map((order, index) => {
                  const StatusIcon = statusConfig[order.status].icon;
                  const statusColor = statusConfig[order.status].color;
                  const statusBgColor = statusConfig[order.status].bgColor;
                  const paymentColor = paymentStatusConfig[order.payment_status].color;
                  const paymentBgColor = paymentStatusConfig[order.payment_status].bgColor;

                  return (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      layout
                      className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow-md transition-shadow duration-300"
                    >
                      {/* Order Header */}
                      <div
                        className="p-5 md:p-6 cursor-pointer hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors"
                        onClick={() => toggleOrderDetails(order.id)}
                      >
                        <div className="flex flex-col md:flex-row gap-6">
                          {/* Order ID & Meta */}
                          <div className="flex-1 space-y-4">
                            <div className="flex flex-wrap items-center gap-3">
                               <h3 className="text-lg font-bold text-gray-900 dark:text-white font-mono">
                                #{order.order_number}
                              </h3>
                              <div className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border border-transparent ${statusBgColor} ${statusColor}`}>
                                <StatusIcon className="w-3.5 h-3.5" />
                                {statusConfig[order.status].label}
                              </div>
                              <div className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border border-transparent ${paymentBgColor} ${paymentColor}`}>
                                <CreditCard className="w-3.5 h-3.5" />
                                {paymentStatusConfig[order.payment_status].label}
                              </div>
                            </div>
                            
                            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 gap-4">
                              <span className="flex items-center gap-1.5">
                                <Calendar className="w-4 h-4" />
                                {formatDate(order.created_at)}
                              </span>
                              <span className="hidden md:inline text-gray-300">|</span>
                              <span>
                                {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                              </span>
                            </div>
                          </div>

                          {/* Price & Toggle */}
                          <div className="flex items-center justify-between md:justify-end gap-6 md:min-w-[200px]">
                            <div className="text-right">
                              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Amount</p>
                              <p className="text-xl font-bold text-gray-900 dark:text-white">
                                {formatCurrency(order.total_amount)}
                              </p>
                            </div>
                            <div className={`p-2 rounded-full transition-colors ${selectedOrder === order.id ? 'bg-gray-100 dark:bg-gray-800' : ''}`}>
                                <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
                                  selectedOrder === order.id ? 'rotate-90 text-blue-500' : ''
                                }`} />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Order Details (Collapsible) */}
                      <AnimatePresence>
                        {selectedOrder === order.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="border-t border-gray-100 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-800/10"
                          >
                            <div className="p-5 md:p-6 space-y-8">
                              {/* Items List */}
                              <div>
                                <h4 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">
                                  Items Ordered
                                </h4>
                                <div className="space-y-3">
                                  {order.items.map((item, itemIndex) => (
                                    <motion.div
                                      key={item.id}
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ delay: itemIndex * 0.05 }}
                                      className="flex items-start gap-4 p-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm"
                                    >
                                      <div className="w-16 h-16 rounded-lg bg-gray-100 dark:bg-gray-700 overflow-hidden flex-shrink-0">
                                        <img
                                          src={item.image_snapshot}
                                          alt={item.name_snapshot}
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <h5 className="font-medium text-gray-900 dark:text-white truncate">
                                          {item.name_snapshot}
                                        </h5>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                          {item.category_snapshot}
                                        </p>
                                      </div>
                                      <div className="text-right whitespace-nowrap">
                                        <p className="font-semibold text-gray-900 dark:text-white">
                                          {formatCurrency(item.price_snapshot * item.quantity)}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                          {item.quantity} x {formatCurrency(item.price_snapshot)}
                                        </p>
                                      </div>
                                    </motion.div>
                                  ))}
                                </div>
                              </div>

                              {/* Info Grid */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Shipping Info */}
                                <div className="space-y-4">
                                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider border-b border-gray-200 dark:border-gray-700 pb-2">
                                    Delivery Details
                                  </h4>
                                  <div className="space-y-3 text-sm">
                                    {order.tracking_number && (
                                      <div className="flex justify-between items-center bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                                        <span className="text-blue-700 dark:text-blue-300 font-medium flex items-center gap-2">
                                          <Truck className="w-4 h-4" /> Tracking Number
                                        </span>
                                        <span className="font-mono font-bold text-blue-800 dark:text-blue-200">{order.tracking_number}</span>
                                      </div>
                                    )}
                                    <div className="grid grid-cols-[120px_1fr] gap-2">
                                        <span className="text-gray-500">Estimated:</span>
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {order.estimated_delivery ? formatDate(order.estimated_delivery) : 'TBA'}
                                        </span>
                                    </div>
                                    {order.shipping_address && (
                                      <div className="grid grid-cols-[120px_1fr] gap-2">
                                        <span className="text-gray-500">Address:</span>
                                        <div className="text-gray-900 dark:text-white">
                                          <p className="font-medium">{order.shipping_address.name}</p>
                                          <p>{order.shipping_address.street}</p>
                                          <p>{order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip_code}</p>
                                          <p>{order.shipping_address.country}</p>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* Payment Info */}
                                <div className="space-y-4">
                                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider border-b border-gray-200 dark:border-gray-700 pb-2">
                                    Payment Summary
                                  </h4>
                                  <div className="space-y-2 text-sm bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl">
                                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                      <span>Subtotal</span>
                                      <span>{formatCurrency(order.subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                      <span>Tax</span>
                                      <span>{formatCurrency(order.tax)}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                      <span>Shipping</span>
                                      <span>{order.shipping === 0 ? 'Free' : formatCurrency(order.shipping)}</span>
                                    </div>
                                    <div className="flex justify-between items-center border-t border-gray-200 dark:border-gray-700 pt-3 mt-2">
                                      <span className="font-bold text-gray-900 dark:text-white text-base">Total</span>
                                      <span className="font-bold text-blue-600 dark:text-blue-400 text-lg">
                                        {formatCurrency(order.total_amount)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Actions Bar - Blue Buttons */}
                              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <Button
                                  size="sm"
                                  onClick={() => viewOrderDetails(order.id)}
                                  className="bg-blue-600 hover:bg-blue-700 text-white border-transparent"
                                >
                                  <Eye className="w-4 h-4 mr-2" />
                                  Full Details
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => downloadInvoice(order.id)}
                                  className="bg-blue-600 hover:bg-blue-700 text-white border-transparent"
                                >
                                  <Download className="w-4 h-4 mr-2" />
                                  Invoice
                                </Button>
                                {order.status === "pending" && order.payment_status === "pending" && (
                                  <Button
                                    size="sm"
                                    onClick={() => router.push(`/client/checkout?order=${order.id}`)}
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                  >
                                    <CreditCard className="w-4 h-4 mr-2" />
                                    Pay Now
                                  </Button>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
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