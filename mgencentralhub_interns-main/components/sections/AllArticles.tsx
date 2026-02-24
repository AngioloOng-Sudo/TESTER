"use client";

import React, { useState } from "react";
import { Calendar, ArrowLeft, Filter } from "lucide-react";
import Link from "next/link"; 
import { useRouter } from "next/navigation";

// --- IMPORTS ---
import MarketplaceHeader from "./MarketplaceHeader";
import { useTheme } from "../ThemeContext";

// --- TYPE DEFINITIONS ---
interface Article {
  id: number;
  img: string;
  tag: string;
  title: string;
  desc: string;
  author: string;
  date: string;
  readTime: string;
}

// --- MOCK DATA ---
const ALL_ARTICLES: Article[] = [
  {
    id: 1,
    img: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2070&auto=format&fit=crop",
    tag: "INNOVATE",
    title: "Digital Transformation: A Complete Guide for Businesses",
    desc: "Transform your business with digital technologies and modernize your workflows.",
    author: "Emma Rodriguez",
    date: "Nov 3, 2025",
    readTime: "5 min read",
  },
  {
    id: 2,
    img: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop",
    tag: "CLOUD",
    title: "The Future of Cloud Computing in 2025",
    desc: "Explore how serverless architecture and edge computing are redefining infrastructure.",
    author: "Sarah Jenkins",
    date: "Oct 28, 2025",
    readTime: "7 min read",
  },
  {
    id: 3,
    img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop",
    tag: "SECURITY",
    title: "Zero Trust Security Models Explained",
    desc: "Why traditional perimeter security is failing and how Zero Trust saves businesses.",
    author: "Michael Chang",
    date: "Oct 15, 2025",
    readTime: "6 min read",
  },
  {
    id: 4,
    img: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?q=80&w=2070&auto=format&fit=crop",
    tag: "DEV",
    title: "Mastering React Server Components",
    desc: "A deep dive into the architecture of modern React applications.",
    author: "David Kim",
    date: "Oct 10, 2025",
    readTime: "8 min read",
  },
  {
    id: 5,
    img: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=2070&auto=format&fit=crop",
    tag: "AI",
    title: "The Ethics of Generative AI",
    desc: "Navigating the moral landscape of artificial intelligence in creative industries.",
    author: "Jessica Lee",
    date: "Oct 05, 2025",
    readTime: "4 min read",
  },
  {
    id: 6,
    img: "https://images.unsplash.com/photo-1531297424005-063472fa28fa?q=80&w=2070&auto=format&fit=crop",
    tag: "INNOVATE",
    title: "Tech Trends to Watch in 2026",
    desc: "Early predictions for the next big wave of technological advancement.",
    author: "Tom Baker",
    date: "Sep 28, 2025",
    readTime: "6 min read",
  },
];

const CATEGORIES: string[] = ["All", "Innovate", "Cloud", "Security", "Dev", "AI"];

const AllArticles = () => {
  const router = useRouter();
  const { isDarkMode } = useTheme();
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const handleSignInClick = () => router.push("/loginPage");

  const filteredArticles = ALL_ARTICLES.filter((article: Article) => {
    const matchesCategory =
      activeCategory === "All" ||
      article.tag.toLowerCase() === activeCategory.toLowerCase();
    
    const matchesSearch =
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.desc.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  return (
    // Root Container
    <div className="min-h-screen w-full transition-colors duration-300 bg-gray-50 dark:bg-gray-950 flex flex-col items-center">
      
      {/* GLOBAL HEADER */}
      <MarketplaceHeader
        onSignInClick={handleSignInClick}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        searchResults={[]} 
        onSearchResultClick={() => {}}
      />

      {/* Main Content Container */}
      <main className="pt-32 w-full max-w-5xl px-6 pb-24 mx-auto flex flex-col gap-10">
        
        {/* RESPONSIVE HEADER SECTION */}
        <div className="flex flex-col sm:flex-row sm:items-start gap-6">
          
          {/* Back Button - Left on Mobile, Left on Desktop */}
          {/* UPDATED: justify-start ensures it is left-aligned on mobile */}
          <div className="flex justify-start w-full sm:w-auto">
            <button
              onClick={() => router.push("/")}
              className="h-10 w-10 flex items-center justify-center rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-4 h-4 text-gray-700 dark:text-gray-300" />
            </button>
          </div>

          {/* Title & Description - Centered on Mobile, Left on Desktop */}
          {/* items-center/text-center handles the mobile centering */}
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-2 w-full">
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Latest Insights
            </h1>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl">
              Explore our collection of articles about the latest in technology.
            </p>
          </div>
        </div>

        {/* FILTERS */}
        <div className="flex overflow-x-auto pb-2 gap-2 no-scrollbar border-b border-gray-200 dark:border-gray-800">
          {CATEGORIES.map((cat: string) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 mb-2 ${
                activeCategory === cat
                  ? "bg-blue-600 text-white shadow-md shadow-blue-200 dark:shadow-none"
                  : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* GRID SECTION */}
        {filteredArticles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredArticles.map((article: Article) => (
              <article
                key={article.id}
                className="group bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 dark:border-gray-800 transition-all duration-300 flex flex-col h-full"
              >
                {/* Image */}
                <div className="relative h-32 overflow-hidden">
                  <div className="absolute top-4 left-4 z-10">
                    <span className="px-3 py-1 text-xs font-bold text-white bg-blue-600/90 backdrop-blur-sm rounded-full uppercase">
                      {article.tag}
                    </span>
                  </div>
                  <img
                    src={article.img}
                    alt={article.title}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Content */}
                <div className="p-4 flex flex-col flex-grow">
                  <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-3 space-x-3">
                    <span className="flex items-center">
                      <Calendar className="w-3.5 h-3.5 mr-1" />
                      {article.date}
                    </span>
                    <span>•</span>
                    <span>{article.readTime}</span>
                  </div>
                  
                  <h3 className="text-base font-bold text-gray-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                    {article.title}
                  </h3>
                  
                  <p className=" text-gray-600 dark:text-gray-300 text-xs line-clamp-3 mb-6 flex-grow">
                    {article.desc}
                  </p>
                  
                  <div className="flex items-center pt-4 border-t border-gray-100 dark:border-gray-800 mt-auto">
                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xs">
                      {article.author.charAt(0)}
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200 ml-2">
                      {article.author}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          // Empty State
          <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
            <div className="bg-gray-100 dark:bg-gray-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Filter className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No articles found</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-2">
              We couldn't find any articles matching "{searchQuery}"
            </p>
            <button
              onClick={() => { setSearchQuery(""); setActiveCategory("All"); }}
              className="mt-4 text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default AllArticles;