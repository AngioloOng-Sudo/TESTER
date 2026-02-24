// app/components/ui/cart/CartContext.tsx
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// FIX: Use relative path to go back to src/lib
import api from "../../../src/lib/api";

export interface CartItem {
  id: string;           // ✅ cart item id
  productId: string;    // ✅ product id
  name: string;
  description: string;
  price: number;
  category: string;
  quantity: number;
  image?: string;
}

interface CartContextType {
  items: CartItem[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: Omit<CartItem, 'quantity'>) => Promise<void>;
  removeFromCart: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  isLoading: boolean;
  syncCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Function to sync with backend
  const syncCart = async () => {
    try {
      setIsLoading(true);
      console.log("🎯 CartContext: Starting syncCart");
      console.log("📡 API baseURL:", api.defaults.baseURL);
      
      // Get token for debugging
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("accessToken");
        console.log("🔑 Token exists:", !!token);
      }
      
      const response = await api.get("/marketplace/cart/");
      console.log("✅ Backend cart response:", response.data);
      
      if (response.data && response.data.items) {
        // ✅ FIX 1: Store correct IDs from backend
        const backendItems = response.data.items.map((item: any) => ({
          id: item.id,                      // ✅ cart item id
          productId: item.product.id,      // ✅ product id
          name: item.product.name,
          description: item.product.description || "",
          price: parseFloat(item.price_snapshot),
          category: item.product.category,
          quantity: item.quantity,
          image: item.product.image,
        }));
        
        console.log("🛒 Transformed cart items:", backendItems);
        setItems(backendItems);
      }
    } catch (error: any) {
      console.error("❌ Failed to sync cart:", error);
      
      // Detailed error logging
      if (error.code === 'ERR_NETWORK') {
        console.error("🌐 Network Error! Check if:");
        const apiBase = process.env.NEXT_PUBLIC_API_URL || "current origin";
        console.error(`   1. Django server is running: ${apiBase}`);
        console.error("   2. Server is accessible");
        console.error("   3. No CORS issues (install django-cors-headers)");
      } else if (error.response) {
        console.error(`📊 Server responded with ${error.response.status}:`, error.response.data);
        
        if (error.response.status === 404) {
          console.log("ℹ️ Cart doesn't exist yet - that's okay for first-time users");
        } else if (error.response.status === 401) {
          console.error("🔐 Unauthorized - user needs to login");
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Sync on mount
  useEffect(() => {
    console.log("🚀 CartProvider mounted, syncing cart...");
    syncCart();
  }, []);

  const openCart = () => {
    console.log("📦 Opening cart, current items:", items);
    setIsCartOpen(true);
  };

  const closeCart = () => setIsCartOpen(false);

  const addToCart = async (product: Omit<CartItem, 'quantity'>) => {
    console.log("➕ Attempting to add to cart:", product);
    
    try {
      console.log("📤 Sending to backend...");
      const response = await api.post("/marketplace/cart/add/", {
        product_id: product.id, // This should be product ID
        quantity: 1
      });
      console.log("✅ Backend response:", response.data);
      
      // Sync with backend to get updated cart
      await syncCart();
      
      openCart();
      console.log("🎉 Successfully added to cart!");
      
    } catch (error: any) {
      console.error("❌ Error adding to cart:", error);
      
      if (error.response?.status === 401) {
        alert("Please log in to add items to cart.");
        window.location.href = "/login";
      } else {
        alert("Failed to add item to cart. Please try again.");
      }
    }
  };

  const removeFromCart = async (id: string) => {
    console.log("➖ Removing item from cart:", id);
    
    try {
      // ✅ Now uses cart item id (correct)
      await api.delete(`/marketplace/cart/item/${id}/delete/`);
      
      // Sync with backend
      await syncCart();
      console.log("✅ Successfully removed from cart");
      
    } catch (error) {
      console.error("❌ Error removing from cart:", error);
      // Fallback to local removal
      setItems(current => current.filter(item => item.id !== id));
    }
  };

  const updateQuantity = async (id: string, quantity: number) => {
    if (quantity < 1) {
      await removeFromCart(id);
      return;
    }
    
    console.log(`📊 Updating quantity for ${id} to ${quantity}`);
    
    try {
      // ✅ Now uses cart item id (correct)
      await api.patch(`/marketplace/cart/item/${id}/`, {
        quantity
      });
      
      // Sync with backend
      await syncCart();
      
    } catch (error) {
      console.error("❌ Error updating quantity:", error);
      // Fallback to local update
      setItems(current =>
        current.map(item =>
          item.id === id ? { ...item, quantity } : item
        )
      );
    }
  };

  const clearCart = async () => {
    console.log("🗑️ Clearing cart...");
    
    try {
      // Get all items
      const cartResponse = await api.get("/marketplace/cart/");
      
      // Remove each item using cart item ID
      for (const item of cartResponse.data.items) {
        // ✅ Use cart item id, not product id
        await api.delete(`/marketplace/cart/item/${item.id}/delete/`);
      }
      
      // Clear local state
      setItems([]);
      console.log("✅ Cart cleared successfully");
      
    } catch (error) {
      console.error("❌ Error clearing cart:", error);
      // Fallback to local clear
      setItems([]);
    }
  };

  const getTotalItems = () => 
    items.reduce((total, item) => total + item.quantity, 0);

  const getTotalPrice = () => 
    items.reduce((total, item) => total + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{
      items,
      isCartOpen,
      openCart,
      closeCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getTotalItems,
      getTotalPrice,
      isLoading,
      syncCart,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};