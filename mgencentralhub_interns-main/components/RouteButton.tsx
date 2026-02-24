"use client";

import { useRouter } from "next/navigation";
import { ButtonHTMLAttributes, ReactNode } from "react";
import clsx from "clsx";

type Variant = "primary" | "secondary";

interface RouteButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  href: string;
  children: ReactNode;
  variant?: Variant;
}

export function RouteButton({
  href,
  children,
  variant = "primary",
  className,
  ...props
}: RouteButtonProps) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    router.push(href);
  };

  const baseStyles =
    "rounded-lg px-6 py-3 font-semibold transition-all duration-200 ease-in-out focus:outline-none";

  const variantStyles = {
    primary:
      "bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-md",
    secondary:
      "bg-gray-200 text-gray-800 hover:bg-gray-300 active:scale-95 shadow-sm",
  };

  return (
    <button
      {...props}
      onClick={handleClick}
      className={clsx(baseStyles, variantStyles[variant], className)}
    >
      {children}
    </button>
  );
}
