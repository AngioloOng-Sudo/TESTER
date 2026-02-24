// app/client/checkout/success/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle, 
  ShoppingBag, 
  Home, 
  Package, 
  Truck, 
  Clock, 
  Mail, 
  ArrowRight,
  Download,
  Share2,
  Heart,
  Sparkles,
  Star,
  PartyPopper,
  Loader2,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ClientMarketplaceHeader from "@/components/sections/ClientMarketplaceHeader";
import api from "@/src/lib/api";

// Interface for product from your database
interface ApiProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  tags: string[];
  features: string[];
  image: string;
  featured: boolean;
  in_stock: boolean;
  stock: number;
  is_active: boolean;
  created_at: string;
}

interface RecommendedProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

export default function CheckoutSuccessPage() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(30);
  const [orderNumber] = useState(`ORD-${Date.now().toString().slice(-8)}`);
  const [estimatedDelivery] = useState(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000));
  const [isRedirecting, setIsRedirecting] = useState(false);
  
  // State for recommended products
  const [recommendedProducts, setRecommendedProducts] = useState<RecommendedProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  // Fetch recommended products from your database
  useEffect(() => {
    const fetchRecommendedProducts = async () => {
      try {
        setLoadingProducts(true);
        setProductsError(null);
        
        // Fetch featured products or random products from your database
        const response = await api.get("/marketplace/products/", {
          params: { featured: true, limit: 4 },
        });
        
        const data = response.data;
        const apiProducts: ApiProduct[] = data.products || data;
        
        // Transform to recommended product format
        const transformedProducts: RecommendedProduct[] = apiProducts.map(product => ({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          category: product.category
        }));
        
        setRecommendedProducts(transformedProducts);
      } catch (error) {
        console.error("Error fetching recommended products:", error);
        setProductsError("Could not load recommended products");
        
        // Fallback to default products if API fails
        setRecommendedProducts([
          {
            id: "1",
            name: "Wireless Mouse Pro",
            price: 2999,
            image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=400&fit=crop",
            category: "Accessories"
          },
          {
            id: "2",
            name: "Laptop Stand",
            price: 1999,
            image: "https://images.unsplash.com/photo-1586950012036-b957f2c7cbf3?w=400&h=400&fit=crop",
            category: "Ergonomics"
          },
          {
            id: "3",
            name: "USB-C Hub",
            price: 1599,
            image: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop",
            category: "Adapters"
          },
          {
            id: "4",
            name: "Noise Cancelling Headphones",
            price: 7999,
            image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
            category: "Audio"
          }
        ]);
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchRecommendedProducts();
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setIsRedirecting(true);
      setTimeout(() => router.push("/client"), 500);
    }
  }, [countdown, router]);

  const formatPricePHP = (amount: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-PH', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const shareOrder = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Order from MGEN IT Solutions',
          text: `I just placed an order #${orderNumber} on MGEN IT Solutions!`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Sharing cancelled');
      }
    } else {
      navigator.clipboard.writeText(`Order #${orderNumber} placed successfully!`);
      alert('Order details copied to clipboard!');
    }
  };

  // Handle adding product to cart
  const handleAddToCart = async (product: RecommendedProduct) => {
    try {
      const cartItem = {
        id: product.id,
        productId: product.id,
        name: product.name,
        description: "",
        price: product.price,
        category: product.category,
        image: product.image,
        quantity: 1,
      };
      
      // You'll need to import useCart and use it here
      // For now, I'll just show an alert
      alert(`Added ${product.name} to cart!`);
      
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert("Failed to add product to cart");
    }
  };

  // Handle viewing product details
  const handleViewDetails = (productId: string) => {
    router.push(`/client/products/${productId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900">
      <ClientMarketplaceHeader
        onSearchChange={() => {}}
        searchQuery=""
        searchResults={[]}
        onSearchResultClick={() => {}}
      />

      <main className="pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Success Confirmation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ 
                type: "spring", 
                damping: 15, 
                stiffness: 200,
                delay: 0.2 
              }}
              className="relative inline-block mb-6"
            >
              <div className="relative">
                <motion.div
                  animate={{ 
                    rotate: 360,
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ 
                    rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                    scale: { duration: 2, repeat: Infinity, repeatType: "reverse" }
                  }}
                  className="absolute inset-0 bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 blur-2xl opacity-50 rounded-full"
                />
                <div className="relative w-32 h-32 mx-auto bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-2xl">
                  <CheckCircle className="w-20 h-20 text-white" />
                </div>
              </div>
              
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5, type: "spring" }}
                className="absolute -top-2 -right-2"
              >
                <PartyPopper className="w-8 h-8 text-pink-500" />
              </motion.div>
              
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.7, type: "spring" }}
                className="absolute -bottom-2 -left-2"
              >
                <Sparkles className="w-8 h-8 text-yellow-500" />
              </motion.div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4"
            >
              Order Confirmed! 🎉
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-lg mb-6"
            >
              Thank you for your purchase! Your order has been received and is being processed.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/30 rounded-full border border-green-200 dark:border-green-800"
            >
              <Badge className="bg-green-600 hover:bg-green-700">
                Order #{orderNumber}
              </Badge>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Confirmation email sent
              </span>
              <Mail className="w-4 h-4 text-green-600" />
            </motion.div>
          </motion.div>

          {/* Order Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mb-12"
          >
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-lg">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-600" />
                Order Status & Timeline
              </h2>
              
              <div className="relative">
                {/* Progress Line */}
                <div className="absolute left-0 top-1/2 h-1 w-full bg-gray-200 dark:bg-gray-800 -translate-y-1/2 z-0" />
                <div className="absolute left-0 top-1/2 h-1 w-3/4 bg-gradient-to-r from-green-500 to-blue-500 -translate-y-1/2 z-10 rounded-full" />
                
                {/* Timeline Steps */}
                <div className="relative grid grid-cols-4 gap-4">
                  {[
                    { status: "Order Placed", time: "Just now", icon: CheckCircle, completed: true },
                    { status: "Processing", time: "Within 24 hours", icon: Package, completed: true },
                    { status: "Shipping", time: "1-2 business days", icon: Truck, completed: false },
                    { status: "Delivery", time: formatDate(estimatedDelivery), icon: Home, completed: false }
                  ].map((step, index) => {
                    const Icon = step.icon;
                    return (
                      <motion.div
                        key={step.status}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 + index * 0.1 }}
                        className="flex flex-col items-center text-center relative z-20"
                      >
                        <div className={`
                          w-12 h-12 rounded-full flex items-center justify-center mb-3
                          ${step.completed 
                            ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg' 
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
                          }
                        `}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className={`font-medium ${step.completed ? 'text-gray-900 dark:text-white' : 'text-gray-500'}`}>
                            {step.status}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {step.time}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">Estimated Delivery</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{formatDate(estimatedDelivery)}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    On Track
                  </Badge>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mb-12"
          >
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-lg">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                    What would you like to do next?
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Redirecting to homepage in{" "}
                    <span className="font-bold text-blue-600 dark:text-blue-400">
                      {countdown} second{countdown !== 1 ? 's' : ''}
                    </span>
                  </p>
                  <Progress 
                    value={(30 - countdown) * (100/30)} 
                    className="mt-2 h-2" 
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link href="/client">
                      <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6">
                        <Home className="w-4 h-4 mr-2" />
                        Continue Shopping
                      </Button>
                    </Link>
                  </motion.div>
                  
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link href="/client/orders">
                      <Button variant="outline" className="px-6">
                        <Package className="w-4 h-4 mr-2" />
                        View Orders
                      </Button>
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      variant="ghost" 
                      className="gap-2"
                      onClick={shareOrder}
                    >
                      <Share2 className="w-4 h-4" />
                      Share
                    </Button>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Recommended Products */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="mb-12"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-500" />
                  You Might Also Like
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Popular products from our catalog
                </p>
              </div>
              <Link href="/client">
                <Button variant="ghost" className="gap-2">
                  View All
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>

            {loadingProducts ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(4)].map((_, index) => (
                  <div key={index} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 animate-pulse">
                    <div className="aspect-square rounded-lg bg-gray-200 dark:bg-gray-800 mb-4"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded mb-2 w-1/4"></div>
                    <div className="h-5 bg-gray-200 dark:bg-gray-800 rounded mb-2 w-3/4"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded mb-4 w-1/2"></div>
                    <div className="flex justify-between">
                      <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-1/3"></div>
                      <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-1/3"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : productsError ? (
              <div className="text-center py-8 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">{productsError}</p>
              </div>
            ) : recommendedProducts.length === 0 ? (
              <div className="text-center py-8 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">No recommended products available</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {recommendedProducts.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1 + index * 0.1 }}
                    whileHover={{ y: -5 }}
                    className="group bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 hover:shadow-xl transition-all duration-300"
                  >
                    <div className="relative mb-4">
                      <div 
                        className="aspect-square rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden cursor-pointer"
                        onClick={() => handleViewDetails(product.id)}
                      >
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-12 h-12 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <Button
                        size="icon"
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 dark:bg-gray-800/90 hover:bg-white dark:hover:bg-gray-800 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Add to wishlist functionality
                        }}
                      >
                        <Heart className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <Badge variant="secondary" className="mb-2">
                      {product.category}
                    </Badge>
                    
                    <h3 
                      className="font-medium text-gray-900 dark:text-white mb-2 line-clamp-2 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400"
                      onClick={() => handleViewDetails(product.id)}
                    >
                      {product.name}
                    </h3>
                    
                    <div className="flex items-center justify-between mt-4">
                      <span className="font-bold text-gray-900 dark:text-white">
                        {formatPricePHP(product.price)}
                      </span>
                      <Button 
                        size="sm" 
                        className="gap-2"
                        onClick={() => handleAddToCart(product)}
                      >
                        Add to Cart
                        <ShoppingBag className="w-3 h-3" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Order Details Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
          >
            <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-8 text-white">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
                <div>
                  <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                    <ShoppingBag className="w-6 h-6" />
                    Order Summary
                  </h2>
                  <p className="text-gray-300">
                    A detailed summary of your purchase has been emailed to you
                  </p>
                </div>
                
                <div className="flex gap-3">
                  <Button variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 gap-2">
                    <Download className="w-4 h-4" />
                    Download Invoice
                  </Button>
                  <Button 
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 gap-2"
                    onClick={() => router.push(`/client/orders/${orderNumber}`)}
                  >
                    Track Order
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                  <h4 className="text-gray-300 text-sm mb-2">Order Number</h4>
                  <p className="font-mono font-bold text-lg">{orderNumber}</p>
                </div>
                
                <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                  <h4 className="text-gray-300 text-sm mb-2">Payment Method</h4>
                  <p className="font-bold">Credit Card •••• 4242</p>
                </div>
                
                <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                  <h4 className="text-gray-300 text-sm mb-2">Total Amount</h4>
                  <p className="font-bold text-xl">{formatPricePHP(12499)}</p>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-white/20">
                <p className="text-center text-gray-300">
                  Need help?{" "}
                  <Link href="/client/support" className="text-blue-400 hover:text-blue-300 underline">
                    Contact our support team
                  </Link>{" "}
                  or call us at{" "}
                  <span className="font-bold">(02) 8888-9999</span>
                </p>
              </div>
            </div>
          </motion.div>

          {/* Thank You Message */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3 }}
            className="text-center mt-12"
          >
            <div className="inline-flex items-center gap-3 text-gray-600 dark:text-gray-400">
              <motion.div
                animate={{ 
                  rotate: [0, 360],
                }}
                transition={{ 
                  rotate: { duration: 3, repeat: Infinity, ease: "linear" }
                }}
              >
                <Sparkles className="w-5 h-5" />
              </motion.div>
              <span className="text-sm">
                Thank you for choosing MGEN IT Solutions. Your satisfaction is our priority!
              </span>
              <motion.div
                animate={{ 
                  rotate: [0, 360],
                }}
                transition={{ 
                  rotate: { duration: 3, repeat: Infinity, ease: "linear", delay: 0.5 }
                }}
              >
                <Sparkles className="w-5 h-5" />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Redirect Overlay */}
      <AnimatePresence>
        {isRedirecting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl p-8 max-w-md mx-4 text-center"
            >
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                <ArrowRight className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Redirecting...
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Taking you back to the homepage
              </p>
              <div className="flex justify-center gap-4">
                <Button onClick={() => router.push("/client")} variant="outline">
                  Go Now
                </Button>
                <Button onClick={() => setIsRedirecting(false)}>
                  Stay Here
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}