// app/components/sections/ProductGrid.tsx
"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Filter,
  Grid,
  List,
  TrendingUp,
  Clock,
  DollarSign,
  X,
  Check,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "../ui/button";
import ProductCard, { Product } from "./ProductCard";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../ui/select";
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
  created_at: string;
}

// --- Sub-component: FilterPanel (Category = Dropdown) ---
const FilterPanel = ({
  categories,
  selectedCategory,
  setSelectedCategory,
  priceRange,
  setPriceRange,
  sortOptions,
  sortBy,
  setSortBy,
  onClose,
  onClear,
}: any) => {
  const handlePriceChange = (index: 0 | 1, value: string) => {
    const cleanValue = value.replace(/[^0-9]/g, "");
    const numValue = cleanValue === "" ? 0 : parseInt(cleanValue, 10);
    const next = [...priceRange] as [number, number];
    next[index] = numValue;
    setPriceRange(next);
  };

  const isActive =
    selectedCategory !== "all" ||
    sortBy !== "featured" ||
    priceRange[0] !== 0 ||
    priceRange[1] !== 300000;

  const displayCategory =
    selectedCategory === "all"
      ? "All Products"
      : selectedCategory.charAt(0).toUpperCase() +
        selectedCategory.slice(1);

  return (
    <div className="space-y-7">
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-10 -mx-6 px-6 py-3 bg-white/95 dark:bg-gray-900/95 backdrop-blur border-b border-gray-200/70 dark:border-white/10">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              Filters
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Refine results quickly
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="-mr-2">
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Category Dropdown */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-semibold tracking-wide uppercase text-gray-500 dark:text-gray-400">
            Category
          </h4>
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {categories?.length ?? 0}
          </span>
        </div>

        <Select
          value={selectedCategory}
          onValueChange={(val) => setSelectedCategory(val)}
        >
          <SelectTrigger className="h-11 rounded-xl border-gray-200/70 dark:border-white/10 bg-white dark:bg-gray-900">
            <SelectValue placeholder="Select category">
              {displayCategory}
            </SelectValue>
          </SelectTrigger>

          <SelectContent className="max-h-72">
            <SelectItem value="all">All Products</SelectItem>
            {categories?.map((cat: string) => (
              <SelectItem key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="h-px bg-gray-200/70 dark:bg-white/10" />

      {/* Price Range */}
      <div>
        <h4 className="text-xs font-semibold tracking-wide uppercase text-gray-500 dark:text-gray-400 mb-4">
          Price range
        </h4>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1.5">
              Min
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 text-sm">
                ₱
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={priceRange[0] === 0 ? "" : priceRange[0]}
                onChange={(e) => handlePriceChange(0, e.target.value)}
                placeholder="0"
                className="w-full h-11 pl-7 pr-3 rounded-xl border border-gray-200/70 dark:border-white/10 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1.5">
              Max
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 text-sm">
                ₱
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={priceRange[1] === 0 ? "" : priceRange[1]}
                onChange={(e) => handlePriceChange(1, e.target.value)}
                placeholder="Any"
                className="w-full h-11 pl-7 pr-3 rounded-xl border border-gray-200/70 dark:border-white/10 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-600 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-gray-200/70 dark:border-white/10 bg-gray-50 dark:bg-white/5 p-4">
          <input
            type="range"
            min="0"
            max="300000"
            step="1000"
            value={priceRange[1]}
            onChange={(e) =>
              setPriceRange([priceRange[0], parseInt(e.target.value, 10)])
            }
            className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-blue-600"
          />

          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="inline-flex items-center rounded-full bg-white dark:bg-gray-900 border border-gray-200/70 dark:border-white/10 px-2.5 py-1 font-medium text-gray-600 dark:text-gray-300">
              Min: ₱{priceRange[0].toLocaleString()}
            </span>
            <span className="inline-flex items-center rounded-full bg-white dark:bg-gray-900 border border-gray-200/70 dark:border-white/10 px-2.5 py-1 font-medium text-gray-600 dark:text-gray-300">
              Max: ₱{priceRange[1].toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <div className="h-px bg-gray-200/70 dark:bg-white/10" />

      {/* Sort Options */}
      <div>
        <h4 className="text-xs font-semibold tracking-wide uppercase text-gray-500 dark:text-gray-400 mb-3">
          Sort
        </h4>

        <div className="space-y-2">
          {sortOptions.map((option: any) => {
            const Icon = option.icon;
            const selected = sortBy === option.id;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setSortBy(option.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition border
                  ${
                    selected
                      ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200/70 dark:border-blue-900/30 text-blue-700 dark:text-blue-300"
                      : "bg-transparent border-gray-200/70 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
                  }`}
              >
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border
                    ${
                      selected
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 border-gray-200/70 dark:border-white/10"
                    }`}
                >
                  <Icon className="h-4 w-4" />
                </span>

                <span className="font-medium">{option.label}</span>

                <span
                  className={`ml-auto h-5 w-5 rounded-full border flex items-center justify-center
                    ${
                      selected
                        ? "border-blue-600 bg-blue-600"
                        : "border-gray-300 dark:border-gray-700 bg-transparent"
                    }`}
                >
                  {selected && <Check className="h-3.5 w-3.5 text-white" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="pt-2 space-y-2">
        <Button
          type="button"
          variant="outline"
          className="w-full h-11 rounded-xl border-gray-200/70 dark:border-white/10 bg-transparent"
          onClick={onClear}
          disabled={!isActive}
        >
          Reset filters
        </Button>
      </div>
    </div>
  );
};

// --- Main Component: ProductGrid ---
const ProductGrid: React.FC = () => {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 300000]);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.overflow = showMobileFilters ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [showMobileFilters]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, priceRange, sortBy]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (selectedCategory !== "all")
          params.append("category", selectedCategory);
        params.append("in_stock", "true");
        params.append("min_price", priceRange[0].toString());
        params.append("max_price", priceRange[1].toString());

        if (sortBy === "featured") params.append("featured", "true");
        else if (sortBy === "newest") params.append("sort_by", "-created_at");
        else if (sortBy === "price-low") params.append("sort_by", "price");
        else if (sortBy === "price-high") params.append("sort_by", "-price");

        const response = await api.get("/marketplace/products/", {
          params,
        });

        const data = response.data;
        const apiProducts: ApiProduct[] = data.products || data;

        const transformedProducts: Product[] = apiProducts.map((apiProduct) => ({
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

        setProducts(transformedProducts);
        setCategories([...new Set(apiProducts.map((p) => p.category))]);
      } catch (err) {
        console.error("Error fetching products:", err);
        setError("Failed to load products. Please try again later.");
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    const t = setTimeout(fetchProducts, 500);
    return () => clearTimeout(t);
  }, [selectedCategory, priceRange, sortBy]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
            const response = await api.get(
              "/marketplace/products/categories/"
            );
            const data = response.data;
            setCategories(data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  const sortOptions = [
    { id: "featured", label: "Featured", icon: TrendingUp },
    { id: "newest", label: "Newest Arrivals", icon: Clock },
    { id: "price-low", label: "Price: Low to High", icon: DollarSign },
    { id: "price-high", label: "Price: High to Low", icon: DollarSign },
  ];

  const clearFilters = () => {
    setSelectedCategory("all");
    setPriceRange([0, 300000]);
    setSortBy("featured");
    setCurrentPage(1);
  };

  const filteredProducts = useMemo(() => {
    let filtered = [...products];
    filtered = filtered.filter(
      (p) => p.price >= priceRange[0] && p.price <= priceRange[1]
    );

    switch (sortBy) {
      case "featured":
        filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
        break;
      case "newest":
        filtered.sort((a, b) => a.id.localeCompare(b.id));
        break;
      case "price-low":
        filtered.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        filtered.sort((a, b) => b.price - a.price);
        break;
    }
    return filtered;
  }, [products, priceRange, sortBy]);

  const totalItems = filteredProducts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    document
      .getElementById("product-grid-top")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="-mt-12 pt-0 pb-8 bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-black min-h-screen relative z-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div id="product-grid-top"></div>

        {/* Header - UPDATED: Centered on Tablet/Mobile, Left aligned on Desktop */}
        <div className="flex flex-col lg:flex-row justify-between items-center lg:items-end mb-6 gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
          <div className="text-center lg:text-left w-full lg:w-auto">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
              Marketplace
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2 text-lg">
              Find the perfect IT solution for your business needs
            </p>
          </div>

          <div className="flex items-center justify-center lg:justify-end gap-3 w-full lg:w-auto">
            <Button
              variant="outline"
              onClick={() => setShowMobileFilters(true)}
              className="lg:hidden flex-1 h-10 border-dashed"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
            </Button>

            <div className="flex bg-white dark:bg-gray-900 p-1 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm md:ml-0">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-md transition-all ${
                  viewMode === "grid"
                    ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-md transition-all ${
                  viewMode === "list"
                    ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Content Row */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar - Stays as a sidebar, not full width */}
          <aside className="hidden lg:block w-72 flex-shrink-0">
            <div className="sticky top-24">
              <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-6">
                  Filters
                </h3>

                <FilterPanel
                  categories={categories}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  priceRange={priceRange}
                  setPriceRange={setPriceRange}
                  sortOptions={sortOptions}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  onClose={clearFilters}
                />
              </div>
            </div>
          </aside>

          {/* Mobile Filter Drawer - Full width overlay with high z-index */}
          <AnimatePresence>
            {showMobileFilters && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowMobileFilters(false)}
                  className="fixed inset-0 bg-black/60 z-[9998] lg:hidden backdrop-blur-sm"
                />
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="fixed inset-0 z-[9999] w-full h-full bg-white dark:bg-gray-900 shadow-2xl p-6 overflow-y-auto"
                >
                  <FilterPanel
                    categories={categories}
                    selectedCategory={selectedCategory}
                    setSelectedCategory={setSelectedCategory}
                    priceRange={priceRange}
                    setPriceRange={setPriceRange}
                    sortOptions={sortOptions}
                    sortBy={sortBy}
                    setSortBy={setSortBy}
                    onClose={() => setShowMobileFilters(false)}
                    onClear={clearFilters}
                  />
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Content Area */}
          <div className="flex-1">
            {loading && (
              <div className="flex flex-col items-center justify-center py-32 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
                <Loader2 className="h-10 w-10 animate-spin text-blue-600 mb-4" />
                <p className="text-sm font-medium text-gray-500">
                  Updating catalog...
                </p>
              </div>
            )}

            {error && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-24 bg-white dark:bg-gray-900 rounded-2xl border border-red-100 dark:border-red-900/30"
              >
                <div className="bg-red-50 dark:bg-red-900/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-7 h-7 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Unable to load products
                </h3>
                <p className="text-gray-500 mt-2 mb-6">{error}</p>
                <Button onClick={() => window.location.reload()}>
                  Try Again
                </Button>
              </motion.div>
            )}

            {!loading && !error && (
              <>
                {filteredProducts.length > 0 ? (
                  <>
                    <div
                      className={
                        viewMode === "grid"
                          ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
                          : "space-y-4"
                      }
                    >
                      <AnimatePresence mode="popLayout">
                        {currentProducts.map((product) => (
                          <motion.div
                            key={product.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                            layout
                          >
                            <ProductCard
                              product={product}
                              variant={
                                viewMode === "list" ? "compact" : "default"
                              }
                            />
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>

                    {/* Pagination */}
                    <div className="mt-8 flex flex-col sm:flex-row items-center justify-between border-t border-gray-200 dark:border-gray-800 pt-6 gap-4">
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Showing{" "}
                        <span className="font-medium">
                          {startIndex + 1}
                        </span>{" "}
                        to{" "}
                        <span className="font-medium">
                          {Math.min(endIndex, totalItems)}
                        </span>{" "}
                        of{" "}
                        <span className="font-medium">{totalItems}</span> results
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage === 1}
                          className="h-9 px-3 gap-1 rounded-lg border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-500 dark:text-blue-400 dark:hover:bg-blue-900/50 disabled:border-gray-200 disabled:text-gray-400 disabled:bg-transparent dark:disabled:border-gray-800 dark:disabled:text-gray-600"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          Previous
                        </Button>

                        <div className="flex items-center gap-1">
                          {Array.from(
                            { length: Math.min(totalPages, 5) },
                            (_, i) => {
                              const pageNum = i + 1;
                              return (
                                <button
                                  key={pageNum}
                                  onClick={() =>
                                    handlePageChange(pageNum)
                                  }
                                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                                    currentPage === pageNum
                                      ? "bg-blue-600 text-white"
                                      : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                                  }`}
                                >
                                  {pageNum}
                                </button>
                              );
                            }
                          )}
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === totalPages}
                          className="h-9 px-3 gap-1 rounded-lg border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-500 dark:text-blue-400 dark:hover:bg-blue-900/50 disabled:border-gray-200 disabled:text-gray-400 disabled:bg-transparent dark:disabled:border-gray-800 dark:disabled:text-gray-600"
                        >
                          Next
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-24 bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800"
                  >
                    <div className="bg-gray-50 dark:bg-gray-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Filter className="w-6 h-6 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                      No products match your filters
                    </h3>
                    <p className="text-gray-500 mt-1 mb-6">
                      Try changing your search parameters or clear filters.
                    </p>
                    <Button onClick={clearFilters} variant="outline">
                      Clear All Filters
                    </Button>
                  </motion.div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductGrid;