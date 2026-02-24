import * as React from "react";
import { cn } from "@/src/lib/utils";

// --- UPDATED INTERFACE ---
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  // NEW: Prop for the left icon (e.g., Mail, Lock)
  LeadingIcon?: React.ElementType; 
  // NEW: Prop for the right icon (e.g., Eye, EyeOff button)
  TrailingIcon?: React.ReactNode; 
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, LeadingIcon, TrailingIcon, ...props }, ref) => {
    
    // --- PADDING CALCULATION ---
    // If LeadingIcon is present, start padding is pl-10. Default is px-3 (pl-3)
    const leadingPadding = LeadingIcon ? "pl-10" : "pl-3";
    // If TrailingIcon is present (the Eye button), end padding is pr-10. Default is px-3 (pr-3)
    const trailingPadding = TrailingIcon ? "pr-10" : "pr-3";

    return (
      <div className="relative w-full">
        {/* 1. Leading Icon (LEFT SIDE) */}
        {LeadingIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none z-10">
            <LeadingIcon className="w-5 h-5" />
          </div>
        )}

        {/* 2. INPUT FIELD */}
        <input
          type={type}
          className={cn(
            "flex h-10 w-full rounded-md border border-input bg-background py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            
            // Apply calculated padding, overwriting the default px-3
            leadingPadding, 
            trailingPadding, 
            className // Apply any custom classes passed in
          )}
          ref={ref}
          {...props}
        />

        {/* 3. Trailing Icon/Button (RIGHT SIDE) */}
        {TrailingIcon && (
          <div className="absolute right-3 inset-y-0 z-10 flex items-center">
            {TrailingIcon}
          </div>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };