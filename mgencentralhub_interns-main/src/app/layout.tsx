// app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "./providers"; // Import the new client component

const inter = Inter({ subsets: ["latin"] });

// --- SET GLOBAL TITLE HERE ---
export const metadata: Metadata = {
  title: "Microgenesis Central Hub",
  description: "Microgenesis Central Hub Admin Portal",
  icons: {
    icon: "/favicon.ico", // Optional: Add if you have a favicon
  },
};

export default function RootLayout({ 
  children 
}: { 
  children: React.ReactNode 
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} antialiased`}
        suppressHydrationWarning
      >
        {/* Pass children to the client-side Providers wrapper */}
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}