"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  message?: string;
  subMessage?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const BACKDROP = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.2 },
};

const DIALOG = {
  initial: { opacity: 0, scale: 0.92, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.92, y: 20 },
  transition: { duration: 0.25, ease: [0.4, 0, 0.2, 1] as const },
};

export function ConfirmDialog({
  open,
  title = "Konfirmasi Hapus",
  message = "Apakah anda yakin akan menghapus item ini?",
  subMessage = "Tindakan ini tidak dapat dibatalkan.",
  confirmLabel = "Ya",
  cancelLabel = "Batal",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  // Close on Escape key
  React.useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          {...BACKDROP}
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={onCancel}
        >
          <motion.div
            {...DIALOG}
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={onCancel}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-lg transition-all"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Content */}
            <div className="px-8 pt-8 pb-6 flex flex-col items-center text-center">
              {/* Title */}
              <h3 className="text-xl font-bold text-zinc-900 mb-6">
                {title}
              </h3>

              {/* Warning icon */}
              <div className="h-16 w-16 rounded-full bg-red-50 flex items-center justify-center mb-5">
                <AlertTriangle className="h-8 w-8 text-red-500" />
              </div>

              {/* Message */}
              <p className="text-sm font-semibold text-zinc-700 leading-relaxed">
                {message}
              </p>
              {subMessage && (
                <p className="text-xs text-zinc-400 font-medium mt-1.5">
                  {subMessage}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="px-8 pb-8 flex items-center justify-center gap-3">
              <button
                onClick={onCancel}
                className="px-8 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-zinc-600 hover:bg-zinc-50 transition-all"
              >
                {cancelLabel}
              </button>
              <button
                onClick={onConfirm}
                className="px-8 py-2.5 bg-baznas-green hover:bg-baznas-green-125 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-baznas-green/20"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
