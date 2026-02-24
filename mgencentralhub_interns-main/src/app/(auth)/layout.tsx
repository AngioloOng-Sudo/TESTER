// src/app/(auth)/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Microgenesis Central Hub",
  description: "Sign in to Microgenesis Central Hub Admin",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // No <html> or <body> here anymore!
    // You can add a specific div here if you need layout styling for the login page
    <div className="flex min-h-screen flex-col items-center justify-center p-24">
       {children}
    </div>
  );
}