// app/components/sections/ProductCard.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Package, 
  TrendingUp, 
  ShoppingCart,
  ShoppingBag, // Added ShoppingBag icon
  CheckCircle, 
  // Zap, removed Zap icon
  Loader2,
  Check
} from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { useCart } from "../ui/cart/CartContext";

// Updated Product interface
export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  tags: string[];
  features: string[];
  image: string;
  featured: boolean;
  inStock: boolean;
  stock: number;
}

interface ProductCardProps {
  product: Product;
  variant?: "default" | "compact";
}

const ProductCard: React.FC<ProductCardProps> = ({ product, variant = "default" }) => {
  const router = useRouter();
  const { addToCart, openCart, items, clearCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  
  // Check if product is already in cart
  const cartItem = items.find(item => item.productId === product.id);
  const isInCart = !!cartItem;

  // Format price
  const formatPricePHP = (price: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Handlers
  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    if (!product.inStock) {
      alert("Sorry, this product is out of stock!");
      return;
    }
    try {
      setIsAdding(true);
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
      if (items.length === 0) setTimeout(() => openCart(), 300);
    } catch (error) {
      console.error("Error adding to cart:", error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async (e: React.MouseEvent) => {
    e.stopPropagation(); 
    if (!product.inStock) {
      alert("Sorry, this product is out of stock!");
      return;
    }
    try {
      setIsBuyingNow(true);
      await clearCart();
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
      router.push("/client/checkout");
    } catch (error) {
      console.error("Error with Buy Now:", error);
    } finally {
      setIsBuyingNow(false);
    }
  };

  const handleViewDetails = () => {
    router.push(`/client/products/${product.id}`);
  };

  // --- Compact View (List) ---
  if (variant === "compact") {
    return (
      <div className="group flex gap-4 p-4 rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-blue-200 dark:hover:border-blue-900 hover:shadow-xl transition-all duration-300">
        <div className="flex-shrink-0 relative">
          <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-50 dark:bg-gray-800 flex items-center justify-center">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            ) : (
              <Package className="w-8 h-8 text-gray-300" />
            )}
          </div>
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <div className="flex justify-between items-start">
            <div className="pr-4">
              <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                {product.category}
              </span>
              <h3 className="font-bold text-gray-900 dark:text-white truncate text-sm sm:text-base">
                {product.name}
              </h3>
            </div>
            <div className="text-right">
                <div className="font-bold text-gray-900 dark:text-white text-base">
                {formatPricePHP(product.price)}
              </div>
            </div>
          </div>
          
          <div className="flex gap-2 mt-auto pt-3">
             <Button 
               size="sm" 
               variant="outline" 
               className="h-8 text-xs flex-1 bg-transparent border-blue-600 text-blue-600 hover:bg-blue-50 hover:border-blue-700 hover:text-blue-700 dark:border-blue-500 dark:text-blue-400 dark:hover:bg-blue-900/20"
               onClick={handleViewDetails}
             >
               View
             </Button>
             <Button
               size="sm"
               onClick={handleBuyNow}
               disabled={!product.inStock || isBuyingNow}
               className="h-8 text-xs flex-1 bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-200 dark:shadow-none"
             >
               {isBuyingNow ? (
                 <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                 <>
                  <ShoppingBag className="w-3 h-3 mr-1.5" /> Buy Now
                 </>
                )}
             </Button>
          </div>
        </div>
      </div>
    );
  }

  // --- Default View (Grid) ---
  return (
    <div className="group relative flex flex-col h-full bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-100 dark:border-gray-800 hover:border-blue-100 dark:hover:border-gray-700 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)] transition-all duration-300 overflow-hidden">
      
      {/* --- Image Section --- */}
      <div 
        className="relative w-full h-[200px] bg-gray-50 dark:bg-gray-800/50 overflow-hidden cursor-pointer" 
        onClick={handleViewDetails}
      >
        {/* Featured Floating Badge */}
        {product.featured && (
          <div className="absolute top-4 left-4 z-10">
            <Badge className="bg-white/90 dark:bg-black/80 backdrop-blur-sm text-gray-900 dark:text-white border-0 text-[10px] font-bold shadow-sm px-2.5 py-1 rounded-full flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-amber-500" />
              FEATURED
            </Badge>
          </div>
        )}

        {/* Stock Floating Badge */}
        <div className="absolute top-4 right-4 z-10">
           <div className={`
             flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold backdrop-blur-md shadow-sm border transition-all
             ${product.inStock 
               ? 'bg-white/95 text-emerald-700 border-emerald-100 dark:bg-zinc-900/90 dark:text-emerald-400 dark:border-emerald-500/30' 
               : 'bg-white/95 text-rose-700 border-rose-100 dark:bg-zinc-900/90 dark:text-rose-400 dark:border-rose-500/30'
             }
           `}>
             {product.inStock ? (
               <>
                 <span className="relative flex h-1.5 w-1.5">
                   <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${product.inStock ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                   <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${product.inStock ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                 </span>
                 {product.stock} LEFT
               </>
             ) : (
               'SOLD OUT'
             )}
           </div>
        </div>

        {/* Product Image */}
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover drop-shadow-sm group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-16 h-16 text-gray-200 dark:text-gray-700" />
          </div>
        )}
      </div>

      {/* --- Content Section --- */}
      <div className="flex flex-col flex-grow p-5 md:p-6 pt-4">
        
        {/* Category */}
        <div className="text-[10px] font-bold tracking-widest text-blue-600 dark:text-blue-400 uppercase mb-2">
          {product.category}
        </div>

        {/* Title */}
        <h3 
          className="font-bold text-gray-900 dark:text-white text-lg leading-tight mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors cursor-pointer"
          onClick={handleViewDetails}
        >
          {product.name}
        </h3>

        {/* Feature/Description */}
        <div className="min-h-[20px] mb-3">
          {product.features && product.features.length > 0 ? (
            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
               <CheckCircle className="w-3.5 h-3.5 text-green-500" />
               <span className="line-clamp-1">{product.features[0]}</span>
            </div>
          ) : (
             <p className="text-xs text-gray-400 line-clamp-1">{product.description}</p>
          )}
        </div>

        {/* Price Area */}
        <div className="flex items-baseline gap-2 mb-5">
           <span className="text-2xl font-bold text-gray-900 dark:text-white">
             {formatPricePHP(product.price)}
           </span>
           <span className="text-[10px] text-gray-400 uppercase">VAT Inc.</span>
        </div>

        {/* Spacer */}
        <div className="mt-auto"></div>

        {/* --- Action Buttons (Updated Layout) --- */}
        <div className="flex items-center gap-2.5 mt-auto">
          
          {/* Buy Now (Left - Flexible Width) */}
          <Button 
            onClick={handleBuyNow}
            disabled={!product.inStock || isBuyingNow}
            className="flex-1 h-11 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 dark:shadow-none hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
          >
              {isBuyingNow ? (
                <div className="flex items-center justify-center">
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </div>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  Buy Now
                </>
              )}
          </Button>

          {/* Cart Button (Right - Square Icon) */}
          {isInCart ? (
             <Button 
               variant="outline" 
               className="w-12 h-11 p-0 rounded-xl border-green-500 text-green-600 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:border-green-500 dark:text-green-400 transition-colors shrink-0"
               onClick={() => openCart()}
               title="In Cart"
             >
               <Check className="w-5 h-5" />
             </Button>
           ) : (
             <Button 
               onClick={handleAddToCart}
               disabled={!product.inStock || isAdding}
               variant="outline"
               className="w-12 h-11 p-0 rounded-xl bg-transparent border-blue-600 text-blue-600 hover:bg-blue-50 hover:border-blue-700 hover:text-blue-700 dark:border-blue-500 dark:text-blue-400 dark:hover:bg-blue-900/20 transition-colors shrink-0"
             >
               {isAdding ? (
                 <Loader2 className="w-5 h-5 animate-spin" />
               ) : (
                 <ShoppingCart className="w-5 h-5" />
               )}
             </Button>
           )}

        </div>
      </div>
    </div>
  );
};

export default ProductCard;