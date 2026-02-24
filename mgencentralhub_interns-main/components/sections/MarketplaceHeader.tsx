"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  User,
  Shield,
  Server,
  Wifi,
  TrendingUp,
  Monitor,
  Users,
  BookOpen,
  Code,
  CornerDownRight,
  Sun,
  Moon,
  X,
} from "lucide-react";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { SearchResult } from "../../src/types/system";
import { useTheme } from "../ThemeContext"; // ✅ GLOBAL CONTEXT
import Link from "next/link";

const iconMap: Record<string, React.FC<any>> = {
  Security: Shield,
  Infrastructure: Server,
  Networking: Wifi,
  Transformation: TrendingUp,
  Computing: Monitor,
  Services: Users,
  Training: BookOpen,
  Software: Code,
};

const SearchResultsList: React.FC<{
  results: SearchResult[];
  onResultClick: (result: SearchResult) => void;
}> = ({ results, onResultClick }) => {
  if (results.length === 0) return null;

  return (
    <div className="absolute top-12 left-0 right-0 z-50 max-h-80 overflow-y-auto rounded-xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-800">
      <div className="p-2">
        <h3 className="px-3 py-2 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
          Top Results
        </h3>
        {results.map((result) => {
          const Icon =
            iconMap[result.category.split("/")[0].trim()] ||
            CornerDownRight;

          return (
            <div
              key={result.id}
              className="group flex cursor-pointer items-center space-x-3 rounded-lg p-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
              onClick={() => onResultClick(result)}
            >
              <div className={`p-2 rounded-full ${result.color} text-white`}>
                <Icon size={16} />
              </div>

              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {result.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {result.description}
                </p>
              </div>

              <span className="text-xs font-medium text-gray-400 bg-gray-100 dark:bg-gray-800 dark:text-gray-300 px-2 py-0.5 rounded-full">
                {result.category}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface MarketplaceHeaderProps {
  onSignInClick: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  searchResults: SearchResult[];
  onSearchResultClick: (result: SearchResult) => void;
}

const MarketplaceHeader: React.FC<MarketplaceHeaderProps> = ({
  onSignInClick,
  searchQuery,
  onSearchChange,
  searchResults,
  onSearchResultClick,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  // ✅ GLOBAL DARK MODE
  const { isDarkMode, toggleDarkMode } = useTheme();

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

  // Handle clicking a result (closes mobile search)
  const handleMobileResultClick = (result: SearchResult) => {
    setIsMobileSearchOpen(false);
    onSearchResultClick(result);
  };

  return (
    <header
      className={`fixed top-0 w-full z-50 
      bg-white dark:bg-gray-950
      border-b border-gray-200 dark:border-gray-800
      transition-transform duration-700 ease-in-out
      ${isVisible ? "translate-y-0" : "-translate-y-full"}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* LOGO */}
        <div className="flex items-center">
          <Link href="/" className="cursor-pointer flex items-center">
            
            {/* MOBILE LOGO (Icon Only) */}
            {/* Updated: 'brightness-0' makes it black in light mode. 'dark:invert' flips that black to white in dark mode. */}
            <img
              src="/logos/microgen-iconlogo.png"
              alt="MGEN Icon"
              className="block md:hidden h-8 w-auto transition-all brightness-0 dark:invert"
            />

            {/* DESKTOP LOGO (The "Real" Full Logo) */}
            <img
              src="https://www.mgenesis.com/wp-content/uploads/2024/07/mgenlogowhite-1-2048x530-1.png"
              alt="MGEN Marketplace Logo"
              className="hidden md:block ml-2 h-10 w-auto invert dark:invert-0 transition-all"
            />
          </Link>
        </div>

        {/* SEARCH SECTION */}
        <div className="flex-1 max-w-lg mx-4 md:mx-8 relative flex justify-end md:justify-center">
          
          {/* DESKTOP SEARCH (Visible on md+) */}
          <div className="hidden md:block relative w-full">
            {/* Input rendered first */}
            <Input
              type="text"
              placeholder="Search for services or solutions..."
              className="bg-gray-100 dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus-visible:ring-blue-600 focus-visible:ring-offset-0 pl-10 placeholder:text-gray-500 dark:placeholder:text-gray-400"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {/* Icon rendered second (on top) */}
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
            
            {/* Desktop Results Dropdown */}
            <SearchResultsList
              results={searchResults}
              onResultClick={onSearchResultClick}
            />
          </div>

          {/* MOBILE SEARCH TRIGGER (Visible on sm-) */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-gray-500 dark:text-gray-400"
            onClick={() => setIsMobileSearchOpen(true)}
          >
            <Search className="h-5 w-5" />
          </Button>
        </div>

        {/* ACTIONS */}
        <div className="flex items-center gap-2 md:gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
            className="text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            {isDarkMode ? (
              <Sun className="h-5 w-5 text-yellow-500" />
            ) : (
              <Moon className="h-5 w-5 text-gray-700" />
            )}
            <span className="sr-only">Toggle theme</span>
          </Button>

          <Button onClick={onSignInClick} className="px-3 md:px-6 h-10">
            <User size={16} className="mr-0 md:mr-2" />
            <span className="hidden md:inline">Sign In</span>
          </Button>
        </div>
      </div>

      {/* MOBILE SEARCH OVERLAY */}
      {isMobileSearchOpen && (
        <div className="absolute inset-0 z-50 bg-white dark:bg-gray-950 flex items-start pt-3 px-4 md:hidden border-b border-gray-200 dark:border-gray-800 h-20">
          <div className="relative w-full max-w-none flex items-center gap-2">
            <div className="relative flex-1">
              {/* Input First */}
              <Input
                type="text"
                autoFocus
                placeholder="Search..."
                className="bg-gray-100 dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus-visible:ring-blue-600 focus-visible:ring-offset-0 pl-10 placeholder:text-gray-500 dark:placeholder:text-gray-400"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
              />
              {/* Icon Second (on top) */}
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
            </div>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileSearchOpen(false)}
              className="shrink-0"
            >
              <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            </Button>

            {/* Mobile Results Dropdown */}
            <SearchResultsList
              results={searchResults}
              onResultClick={handleMobileResultClick}
            />
          </div>
        </div>
      )}
    </header>
  );
};

export default MarketplaceHeader;