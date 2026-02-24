"use client";

import api from "@/src/lib/api";
import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, Bell, User, LogOut, Sun, Moon, X } from "lucide-react";
import { systemsStore } from "@/src/lib/systemsStore";
import { System } from "@/src/types/system";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import NotificationPanel from "@/components/NotificationPanel";
import { useToast } from "@/src/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { useTheme } from "./useTheme";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "../src/contexts/AuthContext";

type Role = "admin" | "employee" | "it_employee" | "hr_employee";

interface NavbarProps {
  role: Role;
}

const formatRole = (role: string | undefined) => {
  switch (role) {
    case "admin":
      return "Administrator";
    case "employee":
      return "Employee";
    default:
      return "Guest";
  }
};

export default function Navbar({ role }: NavbarProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const [systems, setSystems] = useState<System[]>([]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<System[]>([]);
  const { theme, toggleTheme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // State for mobile search visibility
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  // State for unread notifications count
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [hasNewNotification, setHasNewNotification] = useState(false);

  // Local session set to avoid repeating toasts for same notification IDs
  const toastedIdsRef = useRef<Set<number>>(new Set());
  const isInitialSyncRef = useRef(true);

  // Guard to avoid overlapping sync calls and store timeout ID
  const isSyncingRef = useRef(false);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { toast } = useToast();

  // Load toasted IDs from sessionStorage for this browser session
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("toastedNotificationIds");
      if (raw) {
        const arr: number[] = JSON.parse(raw);
        toastedIdsRef.current = new Set(arr);
      }
    } catch (e) {
      console.error("Failed to load toasted ids from sessionStorage", e);
    }
  }, []);

  // --- SCROLL ANIMATION STATES ---
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  const [user, setUser] = useState<{
    first_name: string;
    last_name: string;
    system_role: string;
    job_title_name?: string;
    profile_picture_url?: string;
  } | null>(null);

  // --- SCROLL ANIMATION LOGIC ---
  useEffect(() => {
    const controlNavbar = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 10) {
        setIsVisible(true);
        setLastScrollY(currentScrollY);
        return;
      }

      // Hide if scrolling down, show if scrolling up
      setIsVisible(currentScrollY <= lastScrollY);
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", controlNavbar);
    return () => window.removeEventListener("scroll", controlNavbar);
  }, [lastScrollY]);

  const fetchUserProfile = async () => {
    try {
      const response = await api.get("/auth/me/");
      const userData = response.data;
      if (userData.profile_picture_url) {
        userData.profile_picture_url = `${userData.profile_picture_url}?t=${new Date().getTime()}`;
      }
      setUser(userData);
    } catch (error) {
      console.error("Failed to fetch user profile", error);
    }
  };

  // Fetch unread notifications count (Manually called by NotificationPanel)
  const fetchUnreadNotifications = async () => {
    try {
      const response = await api.get("/notifications/");
      const notifications = response.data;
      const unreadCount = notifications.filter((n: any) => !n.is_read).length;

      // Check if we have new notifications
      if (unreadCount > unreadNotifications) {
        setHasNewNotification(true);
        // Clear the "new" flag after 3 seconds
        setTimeout(() => setHasNewNotification(false), 3000);
      }

      setUnreadNotifications(unreadCount);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
      // Keep existing count on error instead of resetting to 0 to avoid UI flicker
    }
  };

  // --- REFACTORED NOTIFICATION SYNC ---
  // Uses useCallback to be stable, and recursive setTimeout to prevent overlaps
  const syncNotifications = useCallback(async () => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;

    try {
      const res = await api.get("/notifications/");
      const data = res.data;

      const unreadList = data.filter((n: any) => !n.is_read);
      const unread = unreadList.length;

      if (unread > unreadNotifications) {
        setHasNewNotification(true);
        setTimeout(() => setHasNewNotification(false), 3000);
      }

      // On initial sync, register existing unread notifications so they don't toast
      if (isInitialSyncRef.current) {
        unreadList.forEach((n: any) => toastedIdsRef.current.add(n.id));
        // persist initial unread ids so they won't be re-toasted in this session
        try {
          sessionStorage.setItem(
            "toastedNotificationIds",
            JSON.stringify(Array.from(toastedIdsRef.current.values())),
          );
        } catch (e) {
          console.error("Failed to persist toasted ids to sessionStorage", e);
        }
        isInitialSyncRef.current = false;
      } else {
        // Toast only truly new unread notifications that haven't been toasted in this session
        const toToast = unreadList.filter(
          (n: any) => !toastedIdsRef.current.has(n.id),
        );
        toToast.forEach((n: any) => {
          try {
            toast({
              title: "New Notification",
              description: n.message,
              variant: "default",
            });
          } catch (e) {
            console.error("Failed to show toast", e);
          }
          toastedIdsRef.current.add(n.id);
          // persist updated toasted ids
          try {
            sessionStorage.setItem(
              "toastedNotificationIds",
              JSON.stringify(Array.from(toastedIdsRef.current.values())),
            );
          } catch (e) {
            console.error("Failed to persist toasted ids to sessionStorage", e);
          }
        });
      }

      setUnreadNotifications(unread);

      // broadcast fresh data
      window.dispatchEvent(
        new CustomEvent("notifications-sync", { detail: data }),
      );
    } catch (e: any) {
      // Check specifically for 500 error to avoid console flooding
      if (e.response && e.response.status === 500) {
        console.warn(
          "Notification sync encountered Server Error (500). Retrying later.",
        );
      } else {
        console.error("Notification sync failed", e);
      }
    } finally {
      isSyncingRef.current = false;
      // Schedule next sync in 30 seconds (increased from 1s to prevent load/crashes)
      syncTimeoutRef.current = setTimeout(syncNotifications, 30000);
    }
  }, [unreadNotifications, toast]);

  // Start Sync Loop
  useEffect(() => {
    syncNotifications();

    // Refresh strictly on window focus
    const onFocus = () => {
      if (!isSyncingRef.current) {
        if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
        syncNotifications();
      }
    };

    document.addEventListener("visibilitychange", onFocus);

    return () => {
      if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [syncNotifications]);

  useEffect(() => {
    setSystems(systemsStore.getAll());
    const unsubscribe = systemsStore.subscribe(() => {
      setSystems(systemsStore.getAll());
    });

    fetchUserProfile();
    const handleUserUpdate = () => fetchUserProfile();
    window.addEventListener("user-profile-updated", handleUserUpdate);

    return () => {
      unsubscribe();
      window.removeEventListener("user-profile-updated", handleUserUpdate);
    };
  }, []);

  // Debounce helper
  const debounce = (fn: Function, delay: number) => {
    let timeoutId: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  };

  // Fetch search results
  const fetchSearchResults = async (query: string) => {
    const normalize = (s: string) =>
      (s || "").toLowerCase().trim().replace(/\s+/g, " ");

    const q = normalize(query);

    if (!q) {
      setResults([]);
      setSearchError(null);
      return;
    }

    setIsLoading(true);
    setSearchError(null);

    try {
      const response = await api.get("/inventory/apps/search/", {
        params: { q },
      });

      const mappedResults = (response.data.results || []).map((app: any) => ({
        id: app.id,
        title: app.app_name || app.title || app.name || "",
        description: app.description || "",
        category: app.category_name || "",
        is_favorite: app.isFavorite,
        icon_name: app.icon_name,
        color: app.color,
        url: app.app_url,
        comingSoonDate: "",
        availability: "now",
        iconUrl: app.system_logo || "",
        isActive: app.is_active,
      }));

      setResults(mappedResults); // ← backend already filtered & ranked
    } catch (err) {
      console.error("Search error:", err);
      setSearchError("Failed to fetch search results.");
    } finally {
      setIsLoading(false);
    }
  };

  const debouncedFetch = useRef(debounce(fetchSearchResults, 300)).current;

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    debouncedFetch(value);
  };

  const handleResultClick = (system: System) => {
    if (system.url) window.open(system.url, "_blank");
    else router.push(`/${role}/system/${system.id}`);
    setQuery("");
    setIsMobileSearchOpen(false); // Close mobile search on selection
  };

  const handleProfile = () => {
    setIsVisible(true); // Ensure navbar doesn't hide immediately
    router.push(`/${role}/profile`);
  };

  const handleSignOut = async () => {
    // Add a small delay or loading state if your logout is async
    await logout();
    router.push("/login");
  };

  // jerwin code
  const toTitleCase = (str: string) => {
    if (!str) return "";
    return str.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const displayName = user
    ? toTitleCase(`${user.first_name} ${user.last_name}`)
    : "Loading...";
  // jerwin code end
  const displayRole = user ? formatRole(user.system_role) : "";
  const displayJobTitle = user?.job_title_name || "";
  const initials = user
    ? `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase()
    : "U";

  // Helper to render search results list to avoid duplication
  const renderSearchResultsList = () => {
    if (isLoading) {
      return (
        <p className="p-3 text-gray-500 dark:text-gray-400 text-sm">
          Loading...
        </p>
      );
    }
    if (searchError) {
      return <p className="p-3 text-red-500 text-sm">{searchError}</p>;
    }
    if (results.length > 0) {
      return results.map((system) => (
        <button
          key={system.id}
          onClick={() => handleResultClick(system)}
          className="w-full text-left px-4 py-2 hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-0"
        >
          <p className="font-medium text-gray-800 dark:text-gray-200">
            {system.title}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {system.description} —{" "}
            <span className="italic">{system.category}</span>
          </p>
        </button>
      ));
    }
    return (
      <p className="p-3 text-gray-500 dark:text-gray-400 text-sm">
        No matches found.
      </p>
    );
  };

  // Update favicon when there are unread notifications
  useEffect(() => {
    const favicons = document.querySelectorAll("link[rel='icon']");
    const newHref =
      unreadNotifications > 0
        ? "/logos/microgen-icon-notiflogo.png"
        : "/logos/microgen-iconlogo.png";

    favicons.forEach((favicon) => {
      (favicon as HTMLLinkElement).href = newHref;
    });
  }, [unreadNotifications]);

  return (
    <nav
      className={`bg-white border-b border-gray-200 dark:bg-gray-950 dark:border-gray-800 transition-all duration-300 fixed top-0 w-full z-50 ${isVisible ? "translate-y-0" : "-translate-y-full"
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* ================= LOGO SECTION ================= */}
          <Link
            href={`/${role}`}
            className="flex items-center cursor-pointer shrink-0"
          >
            {/* Responsive Container */}
            <div className="relative h-10 w-10 md:h-11 md:w-[180px] lg:w-[190px] transition-all duration-300">
              {/* MOBILE LOGO (Icon Only) */}
              <Image
                src="/logos/microgen-iconlogo.png"
                alt="Microgenesis"
                fill
                priority
                className="block md:hidden object-contain dark:brightness-0 dark:invert"
              />

              {/* DESKTOP LOGO (Light version used in both modes, turned white in dark mode via CSS) */}
              <Image
                src="/logos/mgen-light.png"
                alt="Microgenesis Central Hub"
                fill
                priority
                className="hidden md:block object-contain object-left dark:brightness-0 dark:invert"
              />
            </div>
          </Link>

          {/* ================= DESKTOP SEARCH ================= */}
          {/* Changed hidden md:block -> hidden lg:block to hide search bar on medium screens (half desktop) */}
          <div className="hidden lg:block flex-1 max-w-2xl mx-8 relative">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              </div>
              <input
                type="search"
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
                value={query}
                onChange={handleSearch}
                placeholder="Search systems, modules, or categories..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Desktop Results dropdown */}
            {query.trim().length > 0 && (
              <div className="absolute mt-2 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                {renderSearchResultsList()}
              </div>
            )}
          </div>

          {/* ================= RIGHT SIDE ACTIONS ================= */}
          <div className="flex items-center space-x-1 sm:space-x-4">
            {/* MOBILE/TABLET SEARCH TRIGGER */}
            {/* Changed md:hidden -> lg:hidden to show icon on medium screens (half desktop) */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              onClick={() => setIsMobileSearchOpen(true)}
            >
              <Search className="h-5 w-5" />
            </Button>

            {/* DARK MODE TOGGLE */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-full text-gray-600 dark:text-gray-400"
            >
              <div className="relative w-5 h-5">
                <Moon
                  className={`absolute inset-0 h-5 w-5 transition-all duration-300 ${theme === "light"
                    ? "scale-100 rotate-0"
                    : "scale-0 -rotate-90 opacity-0"
                    }`}
                />
                <Sun
                  className={`absolute inset-0 h-5 w-5 text-yellow-500 transition-all duration-300 ${theme === "dark"
                    ? "scale-100 rotate-0"
                    : "scale-0 rotate-90 opacity-0"
                    }`}
                />
              </div>
            </Button>

            {/* NOTIFICATIONS */}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <button className="relative p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                  <Bell className="h-5 w-5" />
                  {unreadNotifications > 0 && (
                    <span
                      className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ring-2 ring-white dark:ring-gray-950 ${hasNewNotification
                        ? "bg-red-500 animate-ping"
                        : "bg-red-500"
                        }`}
                    ></span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="center"
                sideOffset={8}
                className="p-0 border-none shadow-xl rounded-xl overflow-hidden w-[calc(100vw-24px)] sm:w-[285px] max-w-[285px] -translate-x-4 sm:translate-x-0">
                <NotificationPanel
                  role={role}
                  onNotificationsUpdate={fetchUnreadNotifications}
                />
              </DropdownMenuContent>
            </DropdownMenu>

            {/* USER PROFILE */}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <button className="group flex items-center space-x-3 pl-1 sm:pl-4 pr-1 sm:pr-4 py-2 sm:border-l border-gray-200 dark:border-gray-700 text-left outline-none rounded-md hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors">
                  <Avatar className="w-8 h-8  border-blue-500">
                    <AvatarImage
                      src={user?.profile_picture_url || undefined}
                      alt={user ? toTitleCase(user.first_name) : "User"}
                    />
                    <AvatarFallback className="bg-blue-500 text-white text-xs font-medium">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  <div className="hidden md:block">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors max-w-[120px] truncate">
                      {user ? toTitleCase(user.first_name) : "Loading..."}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {displayRole}
                    </div>
                  </div>
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                className="w-56 dark:bg-gray-800 dark:border-gray-700"
                align="end"
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {displayName}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {displayRole}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {displayJobTitle}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="dark:bg-gray-700" />
                <DropdownMenuItem
                  onClick={handleProfile}
                  className="hover:bg-blue-500 hover:text-white focus:bg-blue-500 focus:text-white cursor-pointer dark:hover:bg-blue-600 dark:text-gray-200"
                >
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile & Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="dark:bg-gray-700" />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white focus:bg-red-500 focus:text-white cursor-pointer dark:hover:bg-red-600 dark:focus:bg-red-600 dark:hover:text-white dark:focus:text-white"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* ================= MOBILE/TABLET SEARCH OVERLAY ================= */}
      {isMobileSearchOpen && (
        // Changed md:hidden -> lg:hidden to show overlay on medium screens
        <div className="absolute inset-0 z-50 bg-white dark:bg-gray-950 flex items-center px-4 lg:hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="relative w-full flex items-center gap-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="search"
                autoFocus
                value={query}
                onChange={handleSearch}
                placeholder="Search systems..."
                className="block w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setIsMobileSearchOpen(false);
                setQuery("");
              }}
              className="shrink-0 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>

          {/* Mobile Results Dropdown */}
          {query.trim().length > 0 && (
            <div className="absolute top-16 left-0 right-0 mx-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-[60vh] overflow-y-auto z-50">
              {renderSearchResultsList()}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
