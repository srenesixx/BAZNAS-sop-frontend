"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 
    | "success" | "warning" | "error" | "info" | "neutral"
    | "terlaksana" | "terjadwal" | "dibatalkan" | "diproses";
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "neutral", ...props }, ref) => {
    const variants = {
      success: "bg-baznas-green-20 text-baznas-green border-baznas-green",
      warning: "bg-baznas-yellow-20 text-baznas-yellow border-baznas-yellow",
      error: "bg-red-50 text-red-600 border-red-500",
      info: "bg-sky-50 text-sky-600 border-sky-500",
      neutral: "bg-zinc-50 text-zinc-500 border-zinc-200",
      terlaksana: "bg-baznas-green-20 text-baznas-green border-baznas-green",
      terjadwal: "bg-baznas-yellow-20 text-baznas-yellow border-baznas-yellow",
      dibatalkan: "bg-red-50 text-red-600 border-red-500",
      diproses: "bg-sky-50 text-sky-600 border-sky-500",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center px-4 py-1 rounded-full text-[10px] font-bold border uppercase tracking-widest leading-none",
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);
Badge.displayName = "Badge";

export { Badge };
export type { BadgeProps };
