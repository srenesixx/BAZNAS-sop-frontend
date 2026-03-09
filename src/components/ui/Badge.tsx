"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
  | "success" | "warning" | "error" | "info" | "neutral"
  | "terlaksana" | "terjadwal" | "dibatalkan" | "diproses" | "proceed";
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "neutral", ...props }, ref) => {
    const variants = {
      success: "bg-baznas-green-20 text-baznas-green border-baznas-green",
      warning: "bg-baznas-yellow-20 text-baznas-yellow border-baznas-yellow",
      error: "bg-red-50 text-red-600 border-red-500",
      info: "bg-sky-50 text-sky-600 border-sky-500",
      neutral: "bg-zinc-50 text-zinc-500 border-zinc-200",
    };

    // Re-map localized/specific status to standard variants if needed
    const variantMap: Record<string, keyof typeof variants> = {
      terlaksana: "success",
      terjadwal: "warning",
      dibatalkan: "error",
      diproses: "info",
      proceed: "info",
      success: "success",
      warning: "warning",
      error: "error",
      info: "info",
      neutral: "neutral"
    };

    const activeVariant = variantMap[variant] || "neutral";

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center px-4 py-1.5 rounded-full text-[10px] font-bold border uppercase tracking-widest leading-none h-fit",
          variants[activeVariant],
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
