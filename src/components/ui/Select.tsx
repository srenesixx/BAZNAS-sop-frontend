"use client";

import * as React from "react";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface Option {
    value: string;
    label: string;
}

interface SelectProps {
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    variant?: "green" | "yellow" | "zinc";
}

const Select = ({ options, value, onChange, placeholder = "Pilih...", className, variant = "zinc" }: SelectProps) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);

    const selectedOption = options.find((opt) => opt.value === value);

    // Close when clicking outside
    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const variantStyles = {
        green: {
            trigger: "focus:ring-baznas-green/20 focus:border-baznas-green",
            item: "hover:bg-baznas-green/10 text-baznas-green",
            selected: "bg-baznas-green/5 text-baznas-green",
        },
        yellow: {
            trigger: "focus:ring-baznas-yellow/20 focus:border-baznas-yellow",
            item: "hover:bg-baznas-yellow/10 text-baznas-yellow",
            selected: "bg-baznas-yellow/5 text-baznas-yellow",
        },
        zinc: {
            trigger: "focus:ring-zinc-200/50 focus:border-zinc-300",
            item: "hover:bg-zinc-100 text-zinc-900",
            selected: "bg-zinc-50 text-zinc-900",
        },
    };

    return (
        <div className={cn("relative min-w-[140px]", className)} ref={containerRef}>
            {/* Trigger */}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "flex items-center justify-between w-full h-10 px-4 bg-white border border-zinc-200 rounded-lg outline-none transition-all cursor-pointer shadow-sm hover:border-zinc-300 text-sm font-semibold text-zinc-700",
                    isOpen && "ring-2",
                    variantStyles[variant].trigger
                )}
            >
                <span className={cn(!selectedOption && "text-zinc-400")}>
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <ChevronDown className={cn("h-4 w-4 text-zinc-400 transition-transform duration-200", isOpen && "rotate-180")} />
            </button>

            {/* Options Dropdown */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 4, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="absolute z-50 w-full bg-white border border-zinc-100 rounded-xl shadow-2xl overflow-hidden py-1.5 min-w-max"
                    >
                        <div className="max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-200 scrollbar-track-transparent">
                            {options.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => {
                                        onChange(option.value);
                                        setIsOpen(false);
                                    }}
                                    className={cn(
                                        "flex items-center justify-between w-full px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                                        value === option.value ? variantStyles[variant].selected : variantStyles[variant].item,
                                        "text-zinc-600 hover:text-zinc-900"
                                    )}
                                >
                                    <span>{option.label}</span>
                                    {value === option.value && <Check className="h-3.5 w-3.5" />}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export { Select };
