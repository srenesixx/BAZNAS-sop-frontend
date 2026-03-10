"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  children?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading, children, ...props }, ref) => {
    const variants = {
      primary: "bg-baznas-green text-white hover:bg-baznas-green-125 shadow-sm shadow-baznas-green/20",
      secondary: "bg-baznas-yellow text-zinc-900 hover:bg-baznas-yellow-125 shadow-sm shadow-baznas-yellow/20",
      outline: "border border-zinc-200 bg-transparent hover:bg-zinc-50 text-zinc-600",
      danger: "bg-red-50 text-red-600 border border-red-100 hover:bg-red-100",
      ghost: "hover:bg-zinc-100 text-zinc-600",
    };

    const sizes = {
      sm: "h-9 px-3 text-xs",
      md: "h-10 px-4 py-2 text-sm", // QUI4-3: py: 8px, QUI4-2: px: 16px, QUI4-4: height min: 40px
      lg: "h-12 px-6 text-base",
    };

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        suppressHydrationWarning={true}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-baznas-green rounded-baznas disabled:opacity-50 disabled:pointer-events-none cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        disabled={isLoading}
        {...props}
      >
        {isLoading ? (
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : null}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";

export { Button };
