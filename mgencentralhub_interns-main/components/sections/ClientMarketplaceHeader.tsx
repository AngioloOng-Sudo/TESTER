// app/components/sections/ClientMarketplaceHeader.tsx
"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Search,
  ShoppingCart,
  Bell,
  User,
  LogOut,
  Package,
  Shield,
  Sun,
  Moon,
  ChevronDown,
  Trash2,
  CheckSquare,
  Square,
  X,
  CreditCard,
  Clock,
  Loader2,
} from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useTheme } from "../ThemeContext";
import Link from "next/link";
import { useCart } from "../ui/cart/CartContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import api from "@/src/lib/api";
import { useAuth } from "../../src/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ClientNotificationPanel from "../ClientNotificationPanel";
import { useToast } from "@/src/hooks/use-toast";

// Helper to format timestamp
const formatTimestamp = (timestamp?: number) => {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

interface SearchResult {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string;
  featured: boolean;
  in_stock: boolean;
  stock: number;
}

interface ClientMarketplaceHeaderProps {
  onSearchChange: (query: string) => void;
  searchQuery: string;
  searchResults: SearchResult[];
  onSearchResultClick: (result: SearchResult) => void;
}

interface UserData {
  id: number;
  client_id: string;
  email: string;
  first_name: string;
  last_name: string;
  contact: string | null;
  profile_picture: string | null;
  status: "active" | "inactive";
}

const ClientMarketplaceHeader: React.FC<ClientMarketplaceHeaderProps> = ({
  onSearchChange,
  searchQuery,
  searchResults,
  onSearchResultClick,
}) => {
  const router = useRouter();
  const pathname = usePathname(); 
  const { logout } = useAuth();
  
  // --- SCROLL ANIMATION STATES ---
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isCartMenuOpen, setIsCartMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [hasNewNotification, setHasNewNotification] = useState(false);
  const { isDarkMode, toggleDarkMode } = useTheme();
  const toastedIdsRef = useRef<Set<any>>(new Set());
  const isInitialSyncRef = useRef(true);
  const { toast } = useToast();
  const isSyncingRef = useRef(false);
  
  // --- CART CONTEXT ---
  const { 
    items, 
    removeFromCart, 
    updateQuantity, 
    clearCart 
  } = useCart();

  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  
  // --- CART LOADING STATE ---
  const [isCartUpdating, setIsCartUpdating] = useState(false);
  // Track previous length to detect additions/removals
  const prevCartLength = useRef(items.length);

  const [avatarTimestamp, setAvatarTimestamp] = useState(0);

  // The actual number to show (always current from context)
  const cartCount = items.length; 

  const sortedItems = [...items].sort((a: any, b: any) => {
    const timeA = a.timestamp || 0;
    const timeB = b.timestamp || 0;
    return timeB - timeA;
  });

  // --- REAL SEARCH STATES ---
  const [realSearchQuery, setRealSearchQuery] = useState("");
  const [realSearchResults, setRealSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout>();

  // --- REAL SEARCH FUNCTION ---
  const performSearch = useCallback(async (query: string) => {
    if (!query || query.trim().length < 2) {
      setRealSearchResults([]);
      return;
    }

    try {
      setIsSearching(true);
      const response = await api.get("/marketplace/products/", {
        params: { search: query, in_stock: true, limit: 8 },
      });
      const data = response.data;
      const products = data.products || data;
      setRealSearchResults(products);
    } catch (error) {
      console.error("Search error:", error);
      setRealSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Handle search input with debounce
  const handleRealSearchChange = (query: string) => {
    setRealSearchQuery(query);
    
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Debounce search
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(query);
    }, 300);
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // --- 1. DETECT CART CHANGES (Add/Remove) ---
  useEffect(() => {
    // Only trigger if the count actually changed
    if (items.length !== prevCartLength.current) {
      setIsCartUpdating(true);
      
      const timer = setTimeout(() => {
        setIsCartUpdating(false);
        // Update ref AFTER animation to ensure we captured the change
        prevCartLength.current = items.length;
      }, 800); // 800ms loading duration
      
      return () => clearTimeout(timer);
    }
  }, [items.length]);

  // --- REAL-TIME SYNC ---
  useEffect(() => {
    setSelectedItems(prev => prev.filter(id => items.some(item => item.id === id)));
  }, [items]);

  // --- SCROLL ANIMATION LOGIC ---
  useEffect(() => {
    const controlNavbar = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 10) {
        setIsVisible(true);
        setLastScrollY(currentScrollY);
        return;
      }
      setIsVisible(currentScrollY <= lastScrollY);
      setLastScrollY(currentScrollY);
    };
    window.addEventListener("scroll", controlNavbar);
    return () => window.removeEventListener("scroll", controlNavbar);
  }, [lastScrollY]);

  // --- LOCK BODY SCROLL ON MOBILE CART OPEN ---
  useEffect(() => {
    const handleBodyScrollLock = () => {
      if (isCartMenuOpen && window.innerWidth < 768) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
      }
    };
    handleBodyScrollLock();
    window.addEventListener('resize', handleBodyScrollLock);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener('resize', handleBodyScrollLock);
    };
  }, [isCartMenuOpen]);

  // --- USER DATA FETCHING ---
  const fetchUserProfile = useCallback(async (isBackgroundRefresh = false) => {
    try {
      if (!isBackgroundRefresh) {
        setIsLoadingUser(true);
      }
      
      const response = await api.get(`/auth/me/?t=${new Date().getTime()}`);
      const userData: UserData = response.data;
      setUser(userData);
      
      localStorage.setItem("user", JSON.stringify({
        id: userData.id,
        client_id: userData.client_id,
        email: userData.email,
        first_name: userData.first_name,
        last_name: userData.last_name,
        system_role: "client"
      }));
    } catch (error) {
      console.error("Failed to fetch user profile", error);
      try {
        const userData = localStorage.getItem("user");
        if (userData && !user) {
          const parsedUser = JSON.parse(userData);
          setUser({
            ...parsedUser,
            profile_picture: null,
            contact: null,
            status: "active" as const
          });
        }
      } catch (localError) {
        console.error("Failed to load user from localStorage", localError);
      }
    } finally {
      setIsLoadingUser(false);
    }
  }, [user]);

  // --- FETCH NOTIFICATIONS ---
  const fetchNotifications = useCallback(async () => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;
    try {
      const response = await api.get("/notifications/client/");
      const notifications = response.data;
      const unreadList = notifications.filter((n: any) => !n.is_read);
      const unreadCount = unreadList.length;

      // Check if we have new notifications (for badge animation)
      if (unreadCount > unreadNotifications) {
        setHasNewNotification(true);
        setTimeout(() => setHasNewNotification(false), 3000);
      }

      // Toasting logic with session dedupe
      if (isInitialSyncRef.current) {
        // Register existing unread notifications so they don't toast on initial load
        unreadList.forEach((n: any) => toastedIdsRef.current.add(n.id));
        try {
          sessionStorage.setItem(
            "toastedNotificationIds",
            JSON.stringify(Array.from(toastedIdsRef.current.values()))
          );
        } catch (e) {
          console.error("Failed to persist toasted ids to sessionStorage", e);
        }
        isInitialSyncRef.current = false;
      } else {
        const toToast = unreadList.filter((n: any) => !toastedIdsRef.current.has(n.id));
        toToast.forEach((n: any) => {
          try {
            toast({
              title: "New Notification",
              description: n.message,
              variant: "info",
              className:
                "border-l-4 border-blue-500 bg-gradient-to-r from-blue-50 to-white dark:from-blue-900 dark:to-gray-800 text-blue-900 dark:text-blue-100 rounded-lg shadow-md",
            });
          } catch (e) {
            console.error("Failed to show toast", e);
          }
          toastedIdsRef.current.add(n.id);
          try {
            sessionStorage.setItem(
              "toastedNotificationIds",
              JSON.stringify(Array.from(toastedIdsRef.current.values()))
            );
          } catch (e) {
            console.error("Failed to persist toasted ids to sessionStorage", e);
          }
        });
      }

      setUnreadNotifications(unreadCount);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
      setUnreadNotifications(0);
    } finally {
      isSyncingRef.current = false;
    }
  }, [unreadNotifications]);

  // Load toasted IDs from sessionStorage on mount
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("toastedNotificationIds");
      if (raw) {
        const arr: any[] = JSON.parse(raw);
        toastedIdsRef.current = new Set(arr);
      }
    } catch (e) {
      console.error("Failed to load toasted ids from sessionStorage", e);
    }
  }, []);

  // --- 2. HANDLE NAVIGATION (Pathname Change) ---
  useEffect(() => {
    // Trigger SKELETON update on page navigation
    setIsCartUpdating(true);
    const cartTimer = setTimeout(() => {
      setIsCartUpdating(false);
    }, 800); 

    // Background refresh user data
    if (user) {
        fetchUserProfile(true); 
    } else {
        fetchUserProfile(false);
    }

    // Close menus
    setIsUserMenuOpen(false);
    setIsCartMenuOpen(false);
    setIsMobileSearchOpen(false);

    return () => clearTimeout(cartTimer);
  }, [pathname]);

  // Initial Load
  useEffect(() => {
      fetchUserProfile(false);
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 1000);
      return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleProfileUpdate = () => {
      fetchUserProfile(true);
      setAvatarTimestamp(Date.now());
    };
    window.addEventListener("user-profile-updated", handleProfileUpdate);
    return () => {
      window.removeEventListener("user-profile-updated", handleProfileUpdate);
    };
  }, [fetchUserProfile]);

  const formatRole = () => "Client";

  const initials = user
    ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase()
    : "U";

  const displayName = user
    ? `${user.first_name || ""} ${user.last_name || ""}`.trim() || "User"
    : "";

  const avatarUrl = user?.profile_picture
    ? `${user.profile_picture}${avatarTimestamp > 0 ? `?t=${avatarTimestamp}` : ''}`
    : undefined;

  const userMenuItems = [
    { icon: User, label: "Profile & Settings", href: "/client/profile" },
    { icon: Package, label: "My Orders", href: "/client/orders" },
    { icon: LogOut, label: "Logout", href: "/logout", destructive: true },
  ];

  const handleLogout = () => {
    logout(); // Use the AuthContext logout instead
    setIsUserMenuOpen(false);

  };

  // --- CART HELPERS ---
  const toggleItemSelection = (itemId: string) => {
    setSelectedItems(prev =>
      prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]
    );
  };

  const selectAllItems = () => {
    if (selectedItems.length === items.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(items.map(item => item.id));
    }
  };

  const deleteSelectedItems = () => {
    selectedItems.forEach(id => removeFromCart(id));
    setSelectedItems([]);
  };

  const getSelectedTotal = () => {
    return items
      .filter(item => selectedItems.includes(item.id))
      .reduce((total, item) => total + (item.price * item.quantity), 0);
  };
  
  const getCartSubtotal = () => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const isAllSelected = items.length > 0 && selectedItems.length === items.length;

  // Get category color
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Cybersecurity': 'bg-red-500',
      'Cloud & Servers': 'bg-blue-500',
      'Networking': 'bg-purple-500',
      'Software Solutions': 'bg-green-500',
      'Hardware / Devices': 'bg-amber-500',
      'Training & Certification': 'bg-indigo-500',
      'Infrastructure': 'bg-gray-500',
      'Business Packages': 'bg-pink-500',
    };
    return colors[category] || 'bg-gray-500';
  };

  // Format price to PHP
  const formatPricePHP = (price: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  // --- COMPONENT: Search Results ---
  const SearchResultsList = () => {
    if (realSearchResults.length === 0 || !realSearchQuery.trim()) return null;

    return (
      <div className="absolute top-12 left-0 right-0 z-50 max-h-80 overflow-y-auto rounded-xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-800">
        <div className="p-2">
          <div className="px-3 py-2 flex justify-between items-center">
            <h3 className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
              Search Results
            </h3>
            {isSearching && (
              <div className="flex items-center gap-1">
                <Loader2 className="h-3 w-3 animate-spin text-gray-400" />
                <span className="text-xs text-gray-400">Searching...</span>
              </div>
            )}
          </div>
          {realSearchResults.map((result) => (
            <button
              key={result.id}
              className="w-full text-left"
              onClick={() => {
                onSearchResultClick(result);
                router.push(`/client/products/${result.id}`);
                setRealSearchQuery("");
                setRealSearchResults([]);
              }}
            >
              <div className="group flex items-center space-x-3 rounded-lg p-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800">
                <div className={`p-2 rounded-full ${getCategoryColor(result.category)} text-white shrink-0`}>
                  <Shield size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate">
                    {result.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {result.description}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-medium text-gray-400 bg-gray-100 dark:bg-gray-800 dark:text-gray-300 px-2 py-0.5 rounded-full">
                      {result.category}
                    </span>
                    <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                      {formatPricePHP(result.price)}
                    </span>
                  </div>
                </div>
                <div className="shrink-0">
                  {result.featured && (
                    <span className="text-xs font-medium bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-0.5 rounded-full">
                      Featured
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <header className={`fixed top-0 left-0 right-0 w-full max-w-[100vw] z-50 bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 transition-transform duration-700 ease-in-out ${isVisible ? "translate-y-0" : "-translate-y-full"}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between flex-nowrap">
        
        {/* --- LEFT: LOGO --- */}
        <div className="flex items-center shrink-0">
          <Link href="/client" className="flex items-center cursor-pointer shrink-0">
            <div className="relative h-10 w-10 md:h-32 md:w-[200px] transition-all duration-300">
              <Image src="/logos/microgen-iconlogo.png" alt="Microgenesis" fill priority className="block md:hidden object-contain dark:brightness-0 dark:invert" />
              <Image src="/logos/microgen-client-logo.png" alt="MGEN Marketplace" fill priority className="hidden md:block object-contain object-left dark:brightness-0 dark:invert" />
            </div>
          </Link>
        </div>

        {/* --- MIDDLE: SEARCH --- */}
        <div className="flex-1 max-w-4xl mx-4 md:mx-12 relative hidden md:block">
            <div className="relative w-full">
              <Input
                type="text"
                placeholder="Search products, services, or solutions..."
                className="bg-gray-100 dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus-visible:ring-blue-600 focus-visible:ring-offset-0 pl-10 placeholder:text-gray-500 dark:placeholder:text-gray-400"
                value={realSearchQuery}
                onChange={(e) => handleRealSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && realSearchQuery.trim()) {
                    router.push(`/client?search=${encodeURIComponent(realSearchQuery)}`);
                    setRealSearchQuery("");
                    setRealSearchResults([]);
                  }
                }}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
              {isSearching && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                </div>
              )}
              <SearchResultsList />
            </div>
        </div>

        {/* --- RIGHT: ACTIONS --- */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          
          {/* Mobile Search Trigger */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
            onClick={() => setIsMobileSearchOpen(true)}
          >
            <Search className="h-5 w-5" />
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
            className="text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
          >
            <div className="relative w-5 h-5">
              <Moon className={`absolute inset-0 h-5 w-5 transition-all duration-300 ${!isDarkMode ? "scale-100 rotate-0" : "scale-0 -rotate-90 opacity-0"}`} />
              <Sun className={`absolute inset-0 h-5 w-5 text-yellow-500 transition-all duration-300 ${isDarkMode ? "scale-100 rotate-0" : "scale-0 rotate-90 opacity-0"}`} />
            </div>
          </Button>

          {/* NOTIFICATIONS */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="relative p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                <Bell className="h-5 w-5" />
                {unreadNotifications > 0 && (
                  <span
                    className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ring-2 ring-white dark:ring-gray-950 ${
                      hasNewNotification
                        ? "bg-red-500 animate-ping"
                        : "bg-red-500"
                    }`}
                  ></span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-80 p-0 border-none shadow-xl rounded-xl"
            >
              <ClientNotificationPanel
                onNotificationsUpdate={fetchNotifications}
              />
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Shopping Cart */}
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="relative text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
              onClick={() => setIsCartMenuOpen(!isCartMenuOpen)}
            >
              <ShoppingCart className="h-5 w-5" />
              
              {/* --- CART BADGE LOGIC --- */}
              {isCartUpdating ? (
                // SKELETON LOADER BADGE (Gray pulsing circle)
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse border-2 border-white dark:border-gray-950" />
              ) : cartCount > 0 ? (
                // ACTUAL NUMBER BADGE
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-blue-600 text-white text-xs font-bold rounded-full flex items-center justify-center animate-in zoom-in-50 duration-200">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              ) : null}
            </Button>
            
            {/* INLINED CART DROPDOWN */}
            {isCartMenuOpen && (
              <>
                <div 
                  className="fixed inset-0 top-16 bg-black/40 backdrop-blur-sm z-40 md:hidden"
                  onClick={() => setIsCartMenuOpen(false)}
                />
                
                <div className="
                  fixed inset-x-0 top-16 z-50 flex flex-col w-full bg-white dark:bg-gray-950 shadow-2xl 
                  h-[calc(100dvh-4rem)] sm:h-[calc(100dvh-4rem)]
                  md:absolute md:inset-auto md:right-0 md:top-full md:mt-4 md:bottom-auto md:h-auto md:max-h-[85vh] md:w-[450px] md:rounded-2xl md:border md:border-gray-200 md:dark:border-gray-800
                  animate-in slide-in-from-top-2 fade-in duration-200
                ">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800 bg-white/95 dark:bg-gray-950/95 backdrop-blur-md shrink-0 z-20 rounded-t-none md:rounded-t-2xl">
                    <div className="flex items-center gap-2 shrink-0">
                      <ShoppingCart className="h-5 w-5 text-gray-900 dark:text-gray-100" />
                      <h3 className="font-bold text-base sm:text-lg text-gray-900 dark:text-gray-100">
                        My Cart 
                        {isCartUpdating ? (
                           // SKELETON COUNT in Header
                           <span className="inline-block w-6 h-4 ml-2 bg-gray-200 dark:bg-gray-700 rounded animate-pulse align-middle" />
                        ) : (
                           <span className="text-gray-400 font-normal text-xs sm:text-sm ml-1">({items.length})</span>
                        )}
                      </h3>
                    </div>
                    {items.length > 0 && (
                      <div className="flex items-center gap-2 sm:gap-3">
                        <button
                          onClick={selectAllItems}
                          className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          {isAllSelected ? <CheckSquare className="h-4 w-4 text-blue-600 shrink-0" /> : <Square className="h-4 w-4 shrink-0" />}
                          <span className="whitespace-nowrap">Select All</span>
                        </button>
                        <div className="h-4 w-px bg-gray-200 dark:bg-gray-700 hidden xs:block" />
                        {selectedItems.length > 0 ? (
                          <button
                            onClick={deleteSelectedItems}
                            className="flex items-center gap-1 text-xs sm:text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 px-1.5 py-1 rounded-md transition-colors"
                          >
                            <Trash2 className="h-4 w-4 shrink-0" />
                            <span className="hidden sm:inline">Delete</span>
                          </button>
                        ) : (
                          <button onClick={clearCart} className="text-xs sm:text-sm font-medium text-gray-400 hover:text-red-500 transition-colors px-1">Clear</button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4 space-y-3 bg-gray-50/50 dark:bg-gray-900/20">
                    {sortedItems.length > 0 ? (
                      <div className="space-y-3 pb-8"> 
                        {sortedItems.map((item: any) => (
                          <div key={item.id} className={`group relative flex gap-3 p-3 rounded-xl border transition-all duration-200 ${selectedItems.includes(item.id) ? "bg-blue-50/40 border-blue-200 dark:bg-blue-900/10 dark:border-blue-800" : "bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 shadow-sm"}`}>
                            <div className="flex items-start justify-center pt-2">
                              <button onClick={() => toggleItemSelection(item.id)} className="p-1 -ml-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                {selectedItems.includes(item.id) ? <CheckSquare className="h-5 w-5 text-blue-600" /> : <Square className="h-5 w-5 text-gray-300 dark:text-gray-600 hover:text-gray-400" />}
                              </button>
                            </div>
                            <div className="h-20 w-20 shrink-0 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden border border-gray-100 dark:border-gray-700 relative">
                              {item.image ? <Image src={item.image} alt={item.name} fill className="object-cover" /> : <div className="flex h-full w-full items-center justify-center text-gray-400"><Package className="h-8 w-8 opacity-50" /></div>}
                            </div>
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div className="flex justify-between items-start gap-2">
                                <div className="min-w-0 flex-1">
                                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm leading-tight line-clamp-2 break-words">{item.name}</h4>
                                  <div className="flex items-center gap-2 mt-1">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[80px]">{item.category}</p>
                                    {item.timestamp && (
                                      <div className="flex items-center gap-1 text-[10px] text-gray-400 dark:text-gray-500">
                                        <Clock className="w-3 h-3" />
                                        <span>{formatTimestamp(item.timestamp)}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <button 
                                  onClick={() => removeFromCart(item.id)} 
                                  className="text-gray-300 hover:text-red-500 dark:text-gray-600 dark:hover:text-red-400 transition-colors p-1.5 -mr-1 -mt-1 shrink-0 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                              <div className="flex items-center justify-between mt-2">
                                  <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-base">
                                    ₱{(item.price * item.quantity).toLocaleString()}
                                  </span>
                                <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700 h-7 sm:h-8">
                                  <button 
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      updateQuantity(item.id, Math.max(1, item.quantity - 1));
                                    }}
                                    className="w-6 sm:w-8 h-full flex items-center justify-center hover:bg-white dark:hover:bg-gray-700 rounded-l-md text-gray-600 dark:text-gray-300 transition-colors active:scale-95"
                                  >
                                    -
                                  </button>
                                  <span className="w-6 sm:w-8 text-center text-xs font-semibold text-gray-900 dark:text-white select-none">
                                    {item.quantity}
                                  </span>
                                  <button 
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      updateQuantity(item.id, item.quantity + 1);
                                    }}
                                    className="w-6 sm:w-8 h-full flex items-center justify-center hover:bg-white dark:hover:bg-gray-700 rounded-r-md text-gray-600 dark:text-gray-300 transition-colors active:scale-95"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4 min-h-[300px]">
                        <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center">
                          <ShoppingCart className="h-10 w-10 text-gray-300 dark:text-gray-600" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Your cart is empty</h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-[200px] mx-auto">Add items to get started</p>
                        </div>
                        <Button variant="outline" onClick={() => setIsCartMenuOpen(false)} className="mt-4">Browse Products</Button>
                      </div>
                    )}
                  </div>

                  {items.length > 0 && (
                    <div className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] shrink-0 z-20 pb-6 md:pb-4 md:rounded-b-2xl">
                      <div className="space-y-3 mb-4">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 dark:text-gray-400 text-sm">Subtotal</span>
                          <span className="font-bold text-xl text-gray-900 dark:text-white">₱{getCartSubtotal().toLocaleString()}</span>
                        </div>
                        {selectedItems.length > 0 && (
                          <div className="flex justify-between items-center px-3 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
                            <span className="text-xs font-medium text-blue-600 dark:text-blue-400">Selected ({selectedItems.length})</span>
                            <span className="text-sm font-bold text-blue-700 dark:text-blue-300">₱{getSelectedTotal().toLocaleString()}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex flex-col gap-3 sm:grid sm:grid-cols-2">
                        <Button 
                          variant="outline" 
                          className="w-full h-12 md:h-11 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800" 
                          onClick={() => {
                            setIsCartMenuOpen(false);
                            router.push("/client/cart");
                          }}
                        >
                          View Details
                        </Button>
                        
                        <Button 
                          className="w-full h-12 md:h-11 bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20" 
                          onClick={() => {
                            setIsCartMenuOpen(false);
                            router.push("/client/checkout");
                          }}
                        >
                          Checkout <CreditCard className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* User Profile - WITH SKELETON LOADING */}
          <div className="relative">
            <button
              className="group flex items-center space-x-3 
              md:pl-4 md:pr4 md:py-2 md:border-l border-gray-200 dark:border-gray-700 
              text-left outline-none rounded-md hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors"
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            >
              {isLoadingUser && !user ? (
                // SKELETON: Avatar
                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse border-2 border-transparent shrink-0" />
              ) : (
                <Avatar className="w-8 h-8 border-2 border-blue-500 shrink-0">
                  <AvatarImage src={avatarUrl} alt={displayName} />
                  <AvatarFallback className="bg-blue-500 text-white text-xs font-medium">{initials}</AvatarFallback>
                </Avatar>
              )}

              <div className="hidden md:block">
                {isLoadingUser && !user ? (
                   // SKELETON: Name & Role
                   <div className="space-y-1.5 py-0.5">
                     <div className="h-3.5 w-24 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
                     <div className="h-2.5 w-16 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
                   </div>
                ) : (
                  <>
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors max-w-[120px] truncate">
                      {displayName}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {formatRole()}
                    </div>
                  </>
                )}
              </div>
              <ChevronDown className={`hidden md:block h-4 w-4 text-gray-400 transition-transform ${isUserMenuOpen ? "rotate-180" : ""}`} />
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 top-12 w-56 rounded-xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-800 z-50">
                <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                  {isLoadingUser && !user ? (
                    // SKELETON: Dropdown Content
                    <div className="space-y-2">
                      <div className="h-4 w-32 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
                      <div className="h-3 w-40 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
                      <div className="h-3 w-20 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
                    </div>
                  ) : (
                    <>
                      <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {displayName}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                        {user?.email || ""}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {formatRole()}
                      </div>
                    </>
                  )}
                </div>
                
                <div className="py-2">
                  {userMenuItems.slice(0, -1).map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        className={`flex items-center px-4 py-2 text-sm transition-colors
                          ${isActive 
                            ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 font-medium" 
                            : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                          }
                        `}
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <item.icon className={`h-4 w-4 mr-3 ${isActive ? "text-blue-600 dark:text-blue-400" : "text-gray-400"}`} />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>

                <div className="border-t border-gray-100 dark:border-gray-800 py-2">
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white dark:hover:bg-red-600 transition-colors"
                  >
                    <LogOut className="h-4 w-4 mr-3" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE SEARCH OVERLAY */}
      {isMobileSearchOpen && (
        <div className="absolute inset-0 z-50 bg-white dark:bg-gray-950 flex items-start pt-3 px-4 md:hidden border-b border-gray-200 dark:border-gray-800 h-16">
          <div className="relative w-full flex items-center gap-2">
            <div className="relative flex-1">
              <Input
                type="search"
                autoFocus
                value={realSearchQuery}
                onChange={(e) => handleRealSearchChange(e.target.value)}
                placeholder="Search products..."
                className="bg-gray-100 dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus-visible:ring-blue-600 focus-visible:ring-offset-0 pl-10 placeholder:text-gray-500 dark:placeholder:text-gray-400"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && realSearchQuery.trim()) {
                    router.push(`/client?search=${encodeURIComponent(realSearchQuery)}`);
                    setRealSearchQuery("");
                    setRealSearchResults([]);
                    setIsMobileSearchOpen(false);
                  }
                }}
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              </div>
              {isSearching && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                </div>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setIsMobileSearchOpen(false);
                setSelectedItems([]);
              }}
              className="shrink-0 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <X className="h-5 w-5" />
            </Button>
            
            {realSearchQuery.trim().length > 0 && realSearchResults.length > 0 && (
              <div className="absolute top-12 left-0 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-[60vh] overflow-y-auto z-50">
                <div className="p-2">
                  {realSearchResults.map((result) => (
                    <button
                      key={result.id}
                      onClick={() => {
                        onSearchResultClick(result);
                        router.push(`/client/products/${result.id}`);
                        setRealSearchQuery("");
                        setRealSearchResults([]);
                        setIsMobileSearchOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-0 flex items-center gap-3"
                    >
                      <div className={`p-2 rounded-full ${getCategoryColor(result.category)} text-white`}>
                        <Shield size={16} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800 dark:text-gray-200 text-sm">
                          {result.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {result.description}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {result.category}
                          </span>
                          <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                            {formatPricePHP(result.price)}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {(isUserMenuOpen || (isCartMenuOpen && window.innerWidth >= 768)) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setIsUserMenuOpen(false);
            setIsCartMenuOpen(false);
          }}
        />
      )}
    </header>
  );
};

export default ClientMarketplaceHeader;