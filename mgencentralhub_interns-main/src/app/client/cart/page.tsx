// app/client/cart/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  Package,
  Truck,
  Shield,
  ArrowLeft,
  CreditCard,
  Tag,
  Percent,
  ChevronRight,
  AlertCircle,
  Loader2,
  Heart,
  ShoppingBag,
  RefreshCw,
  ArrowRight,
  Star,
  CheckCircle,
  X,
  Image as ImageIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import ClientMarketplaceHeader from "@/components/sections/ClientMarketplaceHeader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/ui/cart/CartContext";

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

export default function CartPage() {
  const router = useRouter();
  const { syncCart, items: contextItems } = useCart();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [isRemoving, setIsRemoving] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";
  const getToken = () => localStorage.getItem("accessToken");

  const authFetch = async (url: string, options: RequestInit = {}) => {
    const token = getToken();
    return fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });
  };

  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await authFetch(`${API_BASE}/marketplace/cart/`);
      if (!res.ok) throw new Error("Failed to fetch cart");
      const data = await res.json();
      setCart(data);
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) {
      await removeItem(itemId);
      return;
    }
    
    setUpdatingItemId(itemId);
    try {
      await authFetch(`${API_BASE}/marketplace/cart/item/${itemId}/`, {
        method: "PATCH",
        body: JSON.stringify({ quantity }),
      });
      await fetchCart();
      await syncCart();
    } catch (error) {
      console.error("Error updating quantity:", error);
    } finally {
      setUpdatingItemId(null);
    }
  };

  const removeItem = async (itemId: string) => {
    setIsRemoving(itemId);
    try {
      await authFetch(`${API_BASE}/marketplace/cart/item/${itemId}/delete/`, {
        method: "DELETE",
      });
      await fetchCart();
      await syncCart();
    } catch (error) {
      console.error("Error removing item:", error);
    } finally {
      setIsRemoving(null);
    }
  };

  const applyPromoCode = () => {
    if (promoCode.toLowerCase() === "welcome10") {
      setDiscount(0.1); // 10% discount
    } else if (promoCode.toLowerCase() === "flash15") {
      setDiscount(0.15); // 15% discount
    } else {
      alert("Invalid promo code");
    }
  };

  const clearCart = async () => {
    try {
      await authFetch(`${API_BASE}/marketplace/cart/clear/`, {
        method: "DELETE",
      });
      await fetchCart();
      await syncCart();
    } catch (error) {
      console.error("Error clearing cart:", error);
    }
  };

  const moveToWishlist = (itemId: string) => {
    console.log("Move to wishlist:", itemId);
  };

  const subtotal = cart?.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  ) || 0;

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

  useEffect(() => {
    fetchCart();
  }, []);

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleSearchResultClick = () => {};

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
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-24 bg-gray-200 dark:bg-gray-800 rounded-xl"></div>
                ))}
              </div>
              <div className="h-64 bg-gray-200 dark:bg-gray-800 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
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
              className="w-32 h-32 mx-auto mb-8 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 rounded-full flex items-center justify-center"
            >
              <ShoppingCart className="w-16 h-16 text-blue-600 dark:text-blue-400" />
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
              Looks like you haven't added any items to your cart yet. Start shopping to discover amazing IT solutions!
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/client">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Browse Marketplace
                </Button>
              </Link>
              
              <Link href="/client/products?featured=true">
                <Button size="lg" variant="outline">
                  <Star className="w-5 h-5 mr-2" />
                  View Featured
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
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <Link href="/client" className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 mb-3">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Marketplace
                </Link>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                  Shopping Cart
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                  Review and manage your items before checkout
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchCart}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearCart}
                  className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All
                </Button>
              </div>
            </div>

            {/* Cart Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6"
            >
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {cart.items.length}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Total Items
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Package className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatPricePHP(subtotal)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Subtotal
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                    <Tag className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {shipping === 0 ? "FREE" : formatPricePHP(shipping)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Shipping
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                    <Truck className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Cart Items */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="lg:col-span-2 space-y-4"
            >
              <AnimatePresence>
                {cart.items.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ delay: index * 0.1 }}
                    layout
                    className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden hover:shadow-lg transition-all duration-300"
                  >
                    <div className="p-4">
                      <div className="flex gap-4">
                        {/* Image - Compact like CartContext style */}
                        <div className="flex-shrink-0">
                          <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                            {item.product.image ? (
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ImageIcon className="w-8 h-8 text-gray-400" />
                              </div>
                            )}
                            {item.product.featured && (
                              <div className="absolute top-1 left-1">
                                <Badge className="bg-blue-500 text-white text-xs px-1.5 py-0.5 border-0">
                                  <Star className="w-2.5 h-2.5 mr-0.5" />
                                </Badge>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline" className="text-xs">
                                  {item.product.category}
                                </Badge>
                                <div className={`w-2 h-2 rounded-full ${item.product.in_stock ? 'bg-green-500' : 'bg-red-500'}`} />
                              </div>
                              <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-1">
                                {item.product.name}
                              </h3>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Stock: {item.product.stock} units
                              </p>
                            </div>

                            <div className="text-right sm:text-left sm:min-w-[120px]">
                              <div className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                                {formatPricePHP(item.product.price)}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                Each
                              </div>
                            </div>
                          </div>

                          {/* Quantity Controls & Actions */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 rounded-none border-r border-gray-300 dark:border-gray-700"
                                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                  disabled={updatingItemId === item.id || item.quantity <= 1}
                                >
                                  {updatingItemId === item.id ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Minus className="w-3 h-3" />
                                  )}
                                </Button>
                                
                                <span className="w-10 text-center font-medium text-gray-900 dark:text-white text-sm">
                                  {item.quantity}
                                </span>
                                
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 rounded-none border-l border-gray-300 dark:border-gray-700"
                                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                  disabled={updatingItemId === item.id || item.quantity >= item.product.stock}
                                >
                                  {updatingItemId === item.id ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <Plus className="w-3 h-3" />
                                  )}
                                </Button>
                              </div>
                              
                              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {formatPricePHP(item.product.price * item.quantity)}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => moveToWishlist(item.id)}
                                className="h-8 w-8 text-pink-600 hover:text-pink-700 hover:bg-pink-50 dark:hover:bg-pink-900/20"
                              >
                                <Heart className="w-4 h-4" />
                              </Button>
                              
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeItem(item.id)}
                                disabled={isRemoving === item.id}
                                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                              >
                                {isRemoving === item.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Continue Shopping */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-xl p-5 border border-blue-100 dark:border-blue-800/30"
              >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      Need more IT solutions?
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Continue shopping for more products and services
                    </p>
                  </div>
                  <Link href="/client">
                    <Button variant="outline" className="gap-2">
                      <ShoppingBag className="w-4 h-4" />
                      Continue Shopping
                    </Button>
                  </Link>
                </div>
              </motion.div>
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
                  <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-white mb-1">
                          Order Summary
                        </h2>
                        <p className="text-blue-100 text-xs">
                          {cart.items.length} item{cart.items.length !== 1 ? 's' : ''} in cart
                        </p>
                      </div>
                      <ShoppingCart className="w-6 h-6 text-white/90" />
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
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Try: <span className="font-mono">WELCOME10</span> for 10% off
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

                    {/* Checkout Button */}
             <Button
                size="lg"
                onClick={() => router.push("/client/checkout")}
                className="
                    w-full mt-4 h-11 text-white font-semibold
                    bg-green-600 hover:bg-green-700
                    shadow-lg shadow-green-600/30
                    border border-green-600
                    dark:bg-gradient-to-r dark:from-green-600 dark:to-emerald-600
                    dark:hover:from-green-700 dark:hover:to-emerald-700
                "
                >
                Proceed to Checkout
                <ArrowRight className="ml-2 w-4 h-4" />
                </Button>


                    {/* Payment Security */}
                    <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                      <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <Shield className="w-3 h-3 flex-shrink-0" />
                        <span>Secure checkout powered by Stripe</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 mt-2">
                        <CreditCard className="w-3 h-3 flex-shrink-0" />
                        <span>All major cards accepted</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Info */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mt-4 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/10 dark:to-orange-900/10 rounded-xl p-4 border border-amber-100 dark:border-amber-800/30"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white text-sm mb-1">
                        Important Information
                      </h4>
                      <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                        <li className="flex items-start gap-1">
                          <div className="w-1 h-1 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                          Prices are in PHP inclusive of tax
                        </li>
                        <li className="flex items-start gap-1">
                          <div className="w-1 h-1 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                          Digital products delivered instantly
                        </li>
                        <li className="flex items-start gap-1">
                          <div className="w-1 h-1 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                          30-day money-back guarantee
                        </li>
                      </ul>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Recommended Products Section */}
          {cart.items.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-12"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Frequently Purchased Together
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                    Customers who bought these items also purchased
                  </p>
                </div>
                <Button variant="outline" size="sm" className="text-sm">
                  View All
                </Button>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { name: "Extended Warranty", price: 999, category: "Protection" },
                  { name: "Installation Service", price: 1499, category: "Services" },
                  { name: "Technical Support", price: 1999, category: "Support" },
                  { name: "Training Session", price: 2999, category: "Training" },
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                    className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-3 hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <Package className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white text-sm">{item.name}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{item.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-gray-900 dark:text-white text-sm">
                        {formatPricePHP(item.price)}
                      </div>
                      <Button size="sm" variant="outline" className="h-7 w-7 p-0">
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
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
                Secure shopping with enterprise-grade encryption.
              </p>
            </div>
            <div className="flex gap-4 text-xs">
              <Link href="/client/support" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Support
              </Link>
              <Link href="/client/return-policy" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Return Policy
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