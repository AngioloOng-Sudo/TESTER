// app/components/sections/RecommendedCarousel.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles, Clock, TrendingUp, Users, Loader2 } from "lucide-react";
import { Button } from "../ui/button";
import ProductCard, { Product } from "./ProductCard";
import api from "@/src/lib/api";

// Interface for API response
interface ApiProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  monthly_price?: number;
  rating: number;
  review_count: number;
  tags: string[];
  features: string[];
  image: string;
  popular: boolean;
  featured: boolean;
  in_stock: boolean;
  stock: number; // ✅ ADDED STOCK FIELD
}

const RecommendedCarousel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"recommended" | "popular" | "trending">("recommended");
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch products based on active tab
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        let endpoint = "";
        
        switch (activeTab) {
          case "recommended":
            // For now, fetch featured products as recommended
            endpoint = "/marketplace/products/featured/";
            break;
          case "popular":
            endpoint = "/marketplace/products/popular/";
            break;
          case "trending":
            // You might want to create a trending endpoint
            // For now, fetch popular with limit
            endpoint = "/marketplace/products/popular/";
            break;
          default:
            endpoint = "/marketplace/products/featured/";
        }

        const response = await api.get(endpoint);
        const apiProducts: ApiProduct[] = response.data;
        
        // Transform API products to frontend Product type WITH STOCK FIELD
        const transformedProducts: Product[] = apiProducts.map(apiProduct => ({
          id: apiProduct.id,
          name: apiProduct.name,
          description: apiProduct.description,
          category: apiProduct.category,
          price: apiProduct.price,
          monthlyPrice: apiProduct.monthly_price,
          rating: apiProduct.rating,
          reviewCount: apiProduct.review_count,
          tags: apiProduct.tags || [],
          features: apiProduct.features || [],
          image: apiProduct.image,
          popular: apiProduct.popular,
          featured: apiProduct.featured,
          inStock: apiProduct.in_stock,
          stock: apiProduct.stock, // ✅ ADDED STOCK FIELD
        }));
        
        // Limit to 5 products for carousel
        setRecommendedProducts(transformedProducts.slice(0, 5));
        
      } catch (err) {
        console.error(`Error fetching ${activeTab} products:`, err);
        setError(`Failed to load ${activeTab} products. Please try again later.`);
        setRecommendedProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [activeTab]);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -300, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };

  const tabs = [
    { id: "recommended", label: "Recommended for You", icon: Sparkles },
    { id: "popular", label: "Popular", icon: Users },
    { id: "trending", label: "Trending", icon: TrendingUp },
  ];

  return (
    <section className="py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header with Tabs */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4">
          
          {/* Tabs Container - Scrollable on mobile */}
          <div className="w-full sm:w-auto -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto scrollbar-hide">
            <div className="flex items-center gap-2 sm:gap-3 w-max sm:w-auto pb-2 sm:pb-0">
                {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                    <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all whitespace-nowrap text-sm sm:text-base ${isActive
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                    >
                    <Icon className="w-4 h-4" />
                    <span className="font-medium">{tab.label}</span>
                    </button>
                );
                })}
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={scrollLeft}
              className="rounded-full"
              disabled={loading || recommendedProducts.length === 0}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={scrollRight}
              className="rounded-full"
              disabled={loading || recommendedProducts.length === 0}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Carousel */}
        <div className="relative -mx-4 sm:mx-0">
          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center h-80">
              <div className="flex flex-col items-center">
                <Loader2 className="h-12 w-12 animate-spin text-blue-600 mb-4" />
                <p className="text-gray-600 dark:text-gray-400">Loading {activeTab} products...</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="text-center py-20 bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/10 dark:to-pink-900/10 rounded-2xl border border-red-100 dark:border-red-800">
              <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
              <Button 
                onClick={() => window.location.reload()} 
                variant="outline"
                className="border-red-300 text-red-600 hover:bg-red-50"
              >
                Retry
              </Button>
            </div>
          )}

          {/* Products Carousel */}
          {!loading && !error && recommendedProducts.length > 0 && (
            <div
              ref={scrollRef}
              className="flex gap-3 sm:gap-6 overflow-x-auto px-4 sm:px-0 pb-6 scrollbar-hide scroll-smooth snap-x snap-mandatory"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {recommendedProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="flex-shrink-0 w-[85vw] sm:w-80 snap-center sm:snap-start"
                >
                  <ProductCard product={product} variant="default" />
                </motion.div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && recommendedProducts.length === 0 && (
            <div className="text-center py-20 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-2xl border border-blue-100 dark:border-blue-800">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-4">
                <Sparkles className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No {activeTab} products found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Check back later for new {activeTab.toLowerCase()} products or browse other categories.
              </p>
            </div>
          )}

          {/* Gradient Fades - Only visible on desktop */}
          {recommendedProducts.length > 0 && (
            <>
              <div className="hidden sm:block absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-white dark:from-gray-950 to-transparent pointer-events-none" />
              <div className="hidden sm:block absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-white dark:from-gray-950 to-transparent pointer-events-none" />
            </>
          )}
        </div>

        {/* Time-based Recommendation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-6 sm:mt-10 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-4 sm:p-6 border border-blue-100 dark:border-blue-800"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-blue-100 dark:bg-blue-800 p-2 rounded-lg">
              <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">
                Based on your recent activity
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 hidden sm:block">
                Customers who viewed security solutions also purchased these
              </p>
            </div>
          </div>
          {/* CHANGED: gap-3 (mobile) vs gap-4 (desktop) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-4">
            {["Endpoint Protection", "Security Training", "VPN Service", "Backup Solution"].map(
              (item, index) => (
                <div
                  key={index}
                  className="bg-white dark:bg-gray-900 rounded-xl p-3 text-center border border-gray-200 dark:border-gray-800 hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer"
                >
                  <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {item}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    View details →
                  </div>
                </div>
              )
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default RecommendedCarousel;