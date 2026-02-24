"use client";

import React, { useState } from "react";
import { 
  Mail, MapPin, Clock, Send, Globe, Server, Shield, ArrowLeft 
} from "lucide-react";
import { Button } from "../ui/button";
import MarketplaceHeader from "./MarketplaceHeader";
import { useRouter } from "next/navigation";
import { SearchResult } from "../../src/types/system"; 
import { useTheme } from "../ThemeContext";

/* ---------------- PHONE COUNTRY CONFIG ---------------- */

const COUNTRY_CODES = [
  { code: "+63", country: "Philippines", maxLength: 10 },
  { code: "+1", country: "USA", maxLength: 10 },
  { code: "+81", country: "Japan", maxLength: 10 },
  { code: "+44", country: "UK", maxLength: 10 },
];

const ContactUs = () => {
  const router = useRouter();
  const { isDarkMode } = useTheme();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_CODES[0]);
  const [phoneNumber, setPhoneNumber] = useState("");

  const handleSignInClick = () => {
    router.push("/loginPage"); 
  };

  const handleSearchResultClick = (result: SearchResult) => {
    console.log("Clicked result:", result.name);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    if (query.length > 2) {
      setSearchResults([
        { 
          id: "1", 
          name: "Cloud Migration", 
          description: "Seamless transition to cloud", 
          category: "Infrastructure", 
          color: "bg-indigo-600",
          icon: Server 
        },
        { 
          id: "2", 
          name: "Cyber Security Audit", 
          description: "Full system analysis", 
          category: "Security", 
          color: "bg-red-600",
          icon: Shield
        }
      ]);
    } else {
      setSearchResults([]);
    }
  };

  /* ---------------- PHONE HANDLERS ---------------- */

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numbersOnly = e.target.value.replace(/\D/g, "");
    setPhoneNumber(numbersOnly.slice(0, selectedCountry.maxLength));
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const found = COUNTRY_CODES.find(c => c.code === e.target.value);
    if (found) {
      setSelectedCountry(found);
      setPhoneNumber("");
    }
  };

  return (
    // Added overflow-x-hidden to prevent horizontal scroll at the root level
    <div className="min-h-screen w-full overflow-x-hidden transition-colors duration-300 bg-gray-50 dark:bg-gray-950 flex flex-col items-center text-gray-900 dark:text-gray-100">
      
      <MarketplaceHeader
        onSignInClick={handleSignInClick}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        searchResults={searchResults}
        onSearchResultClick={handleSearchResultClick}
      />

      {/* Adjusted padding: px-4 for mobile, px-6 for larger screens */}
      {/* Adjusted pt: pt-24 for mobile, pt-32 for desktop to reduce white space on small screens */}
      <main className="pt-24 md:pt-32 w-full max-w-5xl px-4 sm:px-6 pb-24 mx-auto flex flex-col gap-8 md:gap-12">
        
        {/* Back Button */}
        <div className="flex justify-start">
          <button
            onClick={() => router.back()}
            className="h-10 w-10 flex items-center justify-center rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4 text-gray-700 dark:text-gray-300" />
          </button>
        </div>

        {/* Header - Added break-words to ensure long words don't overflow */}
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-4 break-words">
          <h2 className="text-blue-600 dark:text-blue-400 font-semibold tracking-wide uppercase text-sm">
            Get in Touch
          </h2>
          <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Let's Start a Conversation
          </h1>
          <p className="text-base md:text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
            Have a project in mind or need technical assistance? We are here to help you navigate your digital transformation journey.
          </p>
        </div>

        {/* Main Grid Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">
          
          {/* LEFT COLUMN: Contact Info */}
          <div className="lg:col-span-1 flex flex-col gap-6 w-full">
            
            {/* Address */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex items-start space-x-4 hover:shadow-md transition-shadow">
              <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-xl shrink-0">
                <MapPin className="w-6 h-6 text-blue-600 dark:text-blue-500" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-gray-900 dark:text-white">Visit Us</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                  Unit 1007 & 1202 Paragon Plaza<br />
                  162 EDSA, Cor Reliance St,<br />
                  Mandaluyong City, 1550
                </p>
              </div>
            </div>

            {/* Contact */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex items-start space-x-4 hover:shadow-md transition-shadow">
              <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-xl shrink-0">
                <Mail className="w-6 h-6 text-blue-600 dark:text-blue-500" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-gray-900 dark:text-white">Contact</h3>
                {/* break-all ensures long emails don't push width */}
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 break-all">
                  info@mgenesis.com
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 whitespace-nowrap">
                  +63 (02) 8658-7000
                </p>
              </div>
            </div>

            {/* Hours */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex items-start space-x-4 hover:shadow-md transition-shadow">
              <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-xl shrink-0">
                <Clock className="w-6 h-6 text-blue-600 dark:text-blue-500" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">Business Hours</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Mon - Fri: 9:00 AM - 6:00 PM
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Weekend: Closed
                </p>
              </div>
            </div>

            {/* Global */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <p className="font-bold text-lg text-gray-900 dark:text-white">Global Reach</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Serving clients worldwide</p>
              </div>
              <Globe className="w-10 h-10 text-blue-600 dark:text-blue-500 opacity-80 shrink-0" />
            </div>
          </div>

          {/* RIGHT COLUMN: Form */}
          {/* Adjusted padding: p-4 on mobile to give inputs maximum width, p-10 on sm+ */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 p-4 sm:p-10">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Send us a Message
            </h3>
            
            <form className="space-y-6 w-full">

              {/* Names - Grid cols 1 on mobile, 2 on md */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input 
                  type="text" 
                  placeholder="First Name" 
                  className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 outline-none transition-all text-gray-900 dark:text-gray-100"
                />
                <input 
                  type="text" 
                  placeholder="Last Name" 
                  className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 outline-none transition-all text-gray-900 dark:text-gray-100"
                />
              </div>

              {/* Email */}
              <input 
                type="email" 
                placeholder="Email Address" 
                className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 outline-none transition-all text-gray-900 dark:text-gray-100"
              />

              {/* Phone Container */}
              <div className="flex gap-3 w-full">
                {/* Fixed width for country code, but responsive safe */}
                <div className="shrink-0">
                  <select 
                    value={selectedCountry.code}
                    onChange={handleCountryChange}
                    className="w-[100px] sm:w-auto px-2 sm:px-4 py-3 h-full rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-blue-600 dark:focus:border-blue-500 outline-none transition-all text-gray-900 dark:text-gray-100 text-sm sm:text-base"
                  >
                    {COUNTRY_CODES.map(c => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </div>

                {/* min-w-0 ensures the flex child shrinks properly on very small screens */}
                <div className="flex-1 min-w-0">
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    placeholder="Phone Number"
                    className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 outline-none transition-all text-gray-900 dark:text-gray-100"
                  />
                </div>
              </div>

              {/* Topic */}
              <div className="relative">
                <select className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 outline-none transition-all text-gray-900 dark:text-gray-100 appearance-none">
                  <option>Digital Transformation Strategy</option>
                  <option>Cloud Infrastructure</option>
                  <option>Custom Software Development</option>
                  <option>General Inquiry</option>
                </select>
                {/* Chevron indicator for better UX */}
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500 dark:text-gray-400">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>

              {/* Message */}
              <textarea 
                rows={4} 
                placeholder="Tell us about your project or inquiry..." 
                className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 outline-none transition-all text-gray-900 dark:text-gray-100 resize-none"
              />

              <Button className="w-full md:w-auto px-8 py-6 bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg shadow-blue-200 dark:shadow-none transition-all transform hover:-translate-y-1 flex justify-center items-center">
                Send Message
                <Send className="ml-2 w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ContactUs;