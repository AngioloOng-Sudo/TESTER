"use client";

import React, { useState } from "react";
import NotificationsPage from "@/components/notifications/ClientNotificationsPage";
import ClientMarketplaceHeader from "@/components/sections/ClientMarketplaceHeader";

export default function ClientNotificationsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <ClientMarketplaceHeader
        onSearchChange={(q) => {
          setSearchQuery(q);
          setSearchResults([]);
        }}
        searchQuery={searchQuery}
        searchResults={searchResults}
        onSearchResultClick={() => {}}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-10">
        <NotificationsPage role="client" />
      </main>
    </div>
  );
}
