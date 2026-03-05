"use client";

import React from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  blur?: boolean;
  maxWidth?: string;
  className?: string;
}

export const Modal = ({ isOpen, onClose, title, children, blur = true, maxWidth = "max-w-lg", className = "" }: ModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className={`fixed inset-0 bg-black/20 ${blur ? 'backdrop-blur-sm' : ''} z-50`}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className={`fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full ${maxWidth} bg-white rounded-3xl shadow-2xl z-50 p-8 ${className}`}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-zinc-900">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                className="p-2 hover:bg-zinc-100 rounded-xl transition-colors"
              >
                <X className="h-5 w-5 text-zinc-400" />
              </button>
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
