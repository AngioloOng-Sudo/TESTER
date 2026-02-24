// app/components/sections/FeaturedProducts.tsx
"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star, Shield, Server, Zap, Loader2, AlertCircle } from "lucide-react"; 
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
  tags: string[];
  features: string[];
  image: string;
  featured: boolean;
  in_stock: boolean;
  stock: number;
  is_active: boolean;
}

const FeaturedProducts: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch featured products from API
  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await api.get("/marketplace/products/featured/");
        const apiProducts: ApiProduct[] = response.data;
        
        // Transform API products to frontend Product type
        const transformedProducts: Product[] = apiProducts.map(apiProduct => ({
          id: apiProduct.id,
          name: apiProduct.name,
          description: apiProduct.description,
          category: apiProduct.category,
          price: apiProduct.price,
          tags: apiProduct.tags || [],
          features: apiProduct.features || [],
          image: apiProduct.image,
          featured: apiProduct.featured,
          inStock: apiProduct.in_stock,
          stock: apiProduct.stock,
        }));
        
        // Limit to 3 featured products for this section
        setFeaturedProducts(transformedProducts.slice(0, 3));
        
      } catch (err) {
        console.error("Error fetching featured products:", err);
        setError("Failed to load featured products. Please try again later.");
        setFeaturedProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header - UPDATED: Uses lg: breakpoints to keep it centered on Tablet/Half View */}
        <div className="flex flex-col lg:flex-row justify-between items-center lg:items-end mb-10 gap-4">
          <div className="w-full lg:w-auto flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-full mb-3">
              <Star className="w-4 h-4" />
              <span className="text-sm font-bold">FEATURED SOLUTIONS</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Premium IT Solutions
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-2 max-w-2xl">
              Hand-picked enterprise solutions trusted by leading companies
            </p>
          </div>
          
          {/* Button Removed Here */}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center h-80">
            <div className="flex flex-col items-center">
              <Loader2 className="h-12 w-12 animate-spin text-blue-600 mb-4" />
              <p className="text-gray-600 dark:text-gray-400">Loading featured products...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-20 bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/10 dark:to-pink-900/10 rounded-2xl border border-red-100 dark:border-red-800">
            <div className="bg-red-50 dark:bg-red-900/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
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

        {/* Featured Products Grid */}
        {!loading && !error && featuredProducts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {featuredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <ProductCard product={product} variant="default" />
              </motion.div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && featuredProducts.length === 0 && (
          <div className="text-center py-20 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-2xl border border-blue-100 dark:border-blue-800">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-4">
              <Star className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No featured products available
            </h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
              Check back later for new featured products or browse other categories.
            </p>
          </div>
        )}

        {/* Stats */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6"
        >
          {[
            { label: "Active Customers", value: "2,500+", icon: Shield },
            { label: "Solutions Deployed", value: "10,000+", icon: Server },
            { label: "Uptime Guarantee", value: "99.9%", icon: Zap },
            { label: "Client Satisfaction", value: "98%", icon: Star },
          ].map((stat, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 rounded-2xl p-6 text-center border border-gray-200 dark:border-gray-800"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white mb-3">
                <stat.icon className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedProducts;