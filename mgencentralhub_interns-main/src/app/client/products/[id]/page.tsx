// app/client/products/[id]/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShoppingCart,
  CheckCircle,
  Package,
  Star,
  Heart,
  Share2,
  AlertCircle,
  ZoomIn,
  Minus,
  Plus,
  Zap,
  Info,
  CreditCard,
  ChevronRight,
  Tag
} from "lucide-react";

// --- Imports ---
import { Button } from "../../../../../components/ui/button";
import { Badge } from "../../../../../components/ui/badge";
import { useCart } from "../../../../../components/ui/cart/CartContext";
import ClientMarketplaceHeader from "../../../../../components/sections/ClientMarketplaceHeader";
import api from "@/src/lib/api";

// --- Types ---
interface Product {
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

// --- Helpers ---
const formatPricePHP = (price: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart, openCart, items } = useCart();
  
  // -- Data State --
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // -- Search State --
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);

  // -- Gallery State --
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const images = product ? [product.image] : [];

  // -- Actions State --
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showShareTooltip, setShowShareTooltip] = useState(false);

  // -- Derived State --
  const cartItem = items.find(item => item.productId === product?.id);
  const isInCart = !!cartItem;
  const cartQuantity = cartItem?.quantity || 0;
  const maxQuantity = product ? Math.min(product.stock, 10) : 0;

  // -- Fetch Data --
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await api.get(`/marketplace/products/${params.id}/`);
        const data = response.data;
        setProduct(data);
        
        const relatedResponse = await api.get("/marketplace/products/", {
          params: { category: data.category, in_stock: true, limit: 4 },
        });
        const relatedData = relatedResponse.data;
        const filteredRelated = (relatedData.products || relatedData)
          .filter((p: Product) => p.id !== data.id)
          .slice(0, 4);
        setRelatedProducts(filteredRelated);
      } catch (err) {
        console.error("Error fetching product:", err);
        setError(err instanceof Error ? err.message : "Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) fetchProduct();
  }, [params.id]);

  // -- Handlers --
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    if (query.length > 2) setSearchResults([]); 
    else setSearchResults([]);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed || window.matchMedia("(pointer: coarse)").matches) return;
    
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPosition({ x, y });
  };

  const handleQuantityChange = (type: 'increase' | 'decrease') => {
    if (type === 'increase' && quantity < maxQuantity) setQuantity(prev => prev + 1);
    else if (type === 'decrease' && quantity > 1) setQuantity(prev => prev - 1);
  };

  const handleAddToCart = async () => {
    if (!product) return;
    if (!product.in_stock) {
      alert("Sorry, this product is out of stock!");
      return;
    }

    setIsAdding(true);
    try {
      for (let i = 0; i < quantity; i++) {
        await addToCart({
          id: product.id,
          productId: product.id,
          name: product.name,
          description: product.description,
          price: product.price,
          category: product.category,
          image: product.image,
          quantity: 1,
        } as any);
      }
      setTimeout(() => openCart(), 300);
    } catch (error) {
      console.error("❌ Error adding to cart:", error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;
    if (!product.in_stock) {
      alert("Sorry, this product is out of stock!");
      return;
    }

    setIsBuyingNow(true);
    try {
      for (let i = 0; i < quantity; i++) {
        await addToCart({
          id: product.id,
          productId: product.id,
          name: product.name,
          description: product.description,
          price: product.price,
          category: product.category,
          image: product.image,
          quantity: 1,
        } as any);
      }
      // UPDATED: Redirect to Checkout instead of Cart
      router.push('/client/checkout'); 
    } catch (error) {
      console.error("❌ Error processing buy now:", error);
    } finally {
      setIsBuyingNow(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product?.name,
        text: product?.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      setShowShareTooltip(true);
      setTimeout(() => setShowShareTooltip(false), 2000);
    }
  };

  if (loading) {
    return (
      <>
        <ClientMarketplaceHeader
          onSearchChange={handleSearchChange}
          searchQuery={searchQuery}
          searchResults={searchResults}
          onSearchResultClick={(r) => router.push(`/client/products/${r.id}`)}
        />
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-32 md:pt-36">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 animate-pulse">
             <div className="h-[500px] bg-gray-200 dark:bg-gray-800 rounded-3xl" />
          </div>
        </div>
      </>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-32 md:pt-36 flex items-center justify-center">
        <div className="text-center px-4">
           <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
           <h2 className="text-xl font-bold mb-3">Product Not Found</h2>
           <Button size="sm" onClick={() => router.push("/client")}>Back to Marketplace</Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <ClientMarketplaceHeader
        onSearchChange={handleSearchChange}
        searchQuery={searchQuery}
        searchResults={searchResults}
        onSearchResultClick={(r) => router.push(`/client/products/${r.id}`)}
      />
      
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 pt-32 md:pt-36 pb-12">
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Back Button */}
          <div className="flex justify-start w-full sm:w-auto mb-4">
            <Button
              variant="outline"
              onClick={() => router.push("/client")}
              className="h-8 w-8 p-0 rounded-full border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* MAIN CARD */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden flex flex-col md:flex-row mb-6">
              
              {/* Image Section */}
              <div className="w-full md:w-[45%] p-4 md:p-6 bg-white dark:bg-gray-900 border-b md:border-b-0 md:border-r border-gray-100 dark:border-gray-800 flex flex-col justify-center">
                <div className="w-full relative group">
                  <div
                    className="w-full h-[250px] sm:h-[280px] lg:h-[350px] flex items-center justify-center bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 cursor-zoom-in overflow-hidden relative"
                    onMouseEnter={() => setIsZoomed(true)}
                    onMouseLeave={() => setIsZoomed(false)}
                    onMouseMove={handleMouseMove}
                  >
                    {images[selectedImageIndex] ? (
                      <>
                        <img
                          src={images[selectedImageIndex]}
                          alt={product.name}
                          className={`max-w-full max-h-full object-contain p-4 transition-transform duration-200 ${
                            isZoomed ? 'scale-150' : 'scale-100'
                          }`}
                          style={{
                            transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                          }}
                        />
                        <div className={`hidden md:block absolute bottom-3 right-3 transition-opacity duration-300 ${isZoomed ? 'opacity-0' : 'opacity-100'}`}>
                          <div className="bg-black/70 text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                            <ZoomIn className="w-3 h-3" /> Zoom
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-gray-400">
                        <Package className="w-10 h-10 mb-2 opacity-50" />
                        <span className="text-xs">No image</span>
                      </div>
                    )}
                  </div>
                </div>
                {images.length > 1 && (
                  <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide w-full justify-center">
                    {images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImageIndex(idx)}
                        className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                          selectedImageIndex === idx
                            ? 'border-blue-500'
                            : 'border-transparent hover:border-gray-300'
                        }`}
                      >
                        <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Info Section */}
              <div className="w-full md:w-[55%] p-4 md:p-6 flex flex-col h-full">
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="secondary" className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-[10px] sm:text-xs px-2 py-0.5">
                        {product.category}
                    </Badge>
                    <div className="flex gap-2">
                       {product.featured && (
                         <span className="flex items-center text-[10px] uppercase font-bold text-amber-600 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">
                           <Star className="w-3 h-3 mr-1 fill-current" /> Featured
                         </span>
                       )}
                       <button 
                          onClick={() => setIsWishlisted(!isWishlisted)}
                          className={`hover:bg-gray-100 dark:hover:bg-gray-800 p-1.5 rounded-full transition-colors ${isWishlisted ? 'text-red-500' : 'text-gray-400'}`}
                       >
                         <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                       </button>
                    </div>
                  </div>
                  
                  {/* UPDATED: Centered Title on Mobile (text-center md:text-left) */}
                  <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-2 leading-tight text-center md:text-left">
                    {product.name}
                  </h1>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-4">
                     <span className="flex items-center gap-1">
                        <Package className="w-3.5 h-3.5" /> SKU: {product.id.slice(0,8).toUpperCase()}
                     </span>
                     <span className="flex items-center gap-1">
                        <div className={`w-1.5 h-1.5 rounded-full ${product.in_stock ? 'bg-green-500' : 'bg-red-500'}`} />
                        {product.in_stock ? "In Stock" : "Out of Stock"}
                     </span>
                  </div>
                  <div className="flex items-baseline gap-2 pb-4 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                      {formatPricePHP(product.price)}
                    </span>
                    <span className="text-xs text-gray-500">VAT Inclusive</span>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                  {product.description}
                </p>
                
                {/* ACTION BUTTONS */}
                <div className="flex flex-col gap-3 mb-6 w-full">
                  <div className="flex flex-row gap-3 w-full">
                    {/* Quantity */}
                    <div className="flex items-center justify-between bg-gray-100 dark:bg-gray-800 rounded-lg px-1 w-[90px] sm:w-28 shrink-0 h-10">
                        <button 
                        onClick={() => handleQuantityChange('decrease')}
                        disabled={quantity <= 1}
                        className="p-1 sm:p-2 hover:text-blue-600 disabled:opacity-30 flex items-center justify-center w-8"
                        >
                        <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-semibold text-center text-sm flex-1">{quantity}</span>
                        <button 
                        onClick={() => handleQuantityChange('increase')}
                        disabled={quantity >= maxQuantity}
                        className="p-1 sm:p-2 hover:text-blue-600 disabled:opacity-30 flex items-center justify-center w-8"
                        >
                        <Plus className="w-3.5 h-3.5" />
                        </button>
                    </div>
                    
                    {/* Add to Cart */}
                    <Button
                        size="lg"
                        variant="outline"
                        className="flex-1 h-10 text-xs sm:text-sm rounded-lg border-blue-600 text-blue-600 bg-transparent hover:bg-blue-50 dark:bg-transparent dark:hover:bg-blue-900/20 dark:border-blue-500 dark:text-blue-400 px-2 sm:px-3 whitespace-nowrap overflow-hidden"
                        onClick={handleAddToCart}
                        disabled={!product.in_stock || isAdding || isBuyingNow}
                    >
                        {isAdding ? "Adding..." : (
                            <>
                            <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 flex-shrink-0" /> 
                            {isInCart ? `Added` : "Add to Cart"}
                            </>
                        )}
                    </Button>
                  </div>

                  {/* Buy Now */}
                  <Button
                        size="lg"
                        className="w-full h-10 text-sm rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200 dark:shadow-none transition-all"
                        onClick={handleBuyNow}
                        disabled={!product.in_stock || isAdding || isBuyingNow}
                    >
                          {isBuyingNow ? (
                             <span className="animate-pulse">Processing...</span>
                          ) : (
                             <>
                               <Zap className="w-4 h-4 mr-2 fill-current" /> Buy Now
                             </>
                          )}
                  </Button>
                </div>

                {product.features && product.features.length > 0 && (
                  <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-800">
                    <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                      Highlights
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {product.features.slice(0, 4).map((feature, i) => (
                        <div key={i} className="flex items-start gap-1.5 text-xs text-gray-700 dark:text-gray-300">
                          <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-3 pt-3 flex justify-between items-center text-[10px] text-gray-400">
                    <button onClick={handleShare} className="flex items-center gap-1 hover:text-gray-600 dark:hover:text-gray-200">
                        <Share2 className="w-3 h-3" /> {showShareTooltip ? "Link Copied" : "Share"}
                    </button>
                    <span>Free Shipping & Returns</span>
                </div>
              </div>
          </div>

          {/* LOWER SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
             <div className="lg:col-span-8 space-y-6">
                <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 md:p-6 border border-gray-100 dark:border-gray-800 shadow-sm h-full">
                  <h3 className="text-base md:text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                    <div className="p-1.5 bg-yellow-50 dark:bg-yellow-900/20 rounded-md">
                      <Zap className="w-4 h-4 text-yellow-600 dark:text-yellow-400" /> 
                    </div>
                    Technical Specifications
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                    <div>
                      <h4 className="flex items-center gap-2 text-xs font-semibold text-gray-900 dark:text-white mb-3 pb-2 border-b border-gray-100 dark:border-gray-800">
                        <Info className="w-3.5 h-3.5 text-blue-500" /> General Info
                      </h4>
                      <div className="space-y-3">
                          <div className="flex justify-between items-center text-xs group">
                            <span className="text-gray-500 dark:text-gray-400">Category</span>
                            <span className="font-medium text-gray-900 dark:text-white">{product.category}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs group">
                            <span className="text-gray-500 dark:text-gray-400">Listed Date</span>
                            <span className="font-medium text-gray-900 dark:text-white">{new Date(product.created_at).toLocaleDateString()}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs group">
                             <span className="text-gray-500 dark:text-gray-400">SKU</span>
                             <span className="font-mono text-[10px] text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                                {product.id.slice(0,8).toUpperCase()}
                             </span>
                          </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="flex items-center gap-2 text-xs font-semibold text-gray-900 dark:text-white mb-3 pb-2 border-b border-gray-100 dark:border-gray-800">
                        <CreditCard className="w-3.5 h-3.5 text-purple-500" /> Purchase Details
                      </h4>
                      <div className="space-y-3">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-gray-500 dark:text-gray-400">Warranty</span>
                            <span className="font-medium text-gray-900 dark:text-white">1 Year Limited</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-gray-500 dark:text-gray-400">Tax Included</span>
                            <span className="font-medium text-gray-900 dark:text-white">Yes (VAT)</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-gray-500 dark:text-gray-400">Return Policy</span>
                            <span className="font-medium text-gray-900 dark:text-white">30 Days</span>
                          </div>
                      </div>
                    </div>
                  </div>

                  {product.tags && product.tags.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                          <Tag className="w-3 h-3" /> Related Tags
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {product.tags.map((tag, i) => (
                            <span key={i} className="px-2.5 py-0.5 rounded-full text-xs bg-gray-50 text-gray-600 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-default">
                              #{tag}
                            </span>
                          ))}
                        </div>
                    </div>
                  )}
                </div>
             </div>

             <div className="lg:col-span-4">
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-4 border border-gray-100 dark:border-gray-800 h-full">
                   <h3 className="text-base font-bold text-gray-900 dark:text-white mb-4">You Might Also Like</h3>
                   
                   <div className="flex flex-col gap-3">
                     {relatedProducts.length > 0 ? relatedProducts.map((p) => (
                       <div 
                         key={p.id} 
                         onClick={() => router.push(`/client/products/${p.id}`)}
                         className="group relative bg-white dark:bg-gray-900 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-sm transition-all cursor-pointer flex gap-3 items-center"
                       >
                         <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 p-1">
                             {p.image ? (
                               <img src={p.image} className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" alt={p.name} />
                             ) : (
                               <Package className="w-6 h-6 text-gray-300" />
                             )}
                         </div>
                         
                         <div className="flex-1 min-w-0 py-0.5">
                             <h4 className="font-semibold text-gray-900 dark:text-white truncate pr-4 text-xs mb-0.5 group-hover:text-blue-600 transition-colors">{p.name}</h4>
                             <p className="text-blue-600 dark:text-blue-400 font-bold text-xs">{formatPricePHP(p.price)}</p>
                             <div className="flex items-center gap-1 mt-1">
                                <span className="text-[10px] text-gray-400 bg-gray-100 dark:bg-gray-800 px-1 py-0 rounded">
                                  {p.category}
                                </span>
                             </div>
                         </div>

                         <div className="absolute right-3 text-gray-300 group-hover:text-blue-500 transition-colors">
                            <ChevronRight className="w-4 h-4" />
                         </div>
                       </div>
                     )) : (
                       <div className="text-center py-8">
                          <Package className="w-10 h-10 text-gray-300 mx-auto mb-2 opacity-50" />
                          <p className="text-gray-500 text-xs">No related products found.</p>
                       </div>
                     )}
                   </div>
                   
                   <Button variant="ghost" size="sm" className="w-full mt-4 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20" onClick={() => router.push("/client")}>
                      View All Products <ArrowLeft className="w-3 h-3 ml-2 rotate-180" />
                   </Button>
                </div>
             </div>
             <div className="mb-6"></div>
          </div>

        </main>
      </div>
    </>
  );
}