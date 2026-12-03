"use client";

import { useEffect, type ReactNode } from "react";
import { motion, useDragControls, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { useTranslation } from "@/components/providers/language-provider";

type GlassSheetProps = {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
};

// Frosted-glass bottom sheet. It must be rendered conditionally inside an
// <AnimatePresence> by the parent for the exit animation to play.
export function GlassSheet({ title, subtitle, onClose, children }: GlassSheetProps) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const dragControls = useDragControls();

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/50 backdrop-blur-sm md:items-center md:p-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border-t border-white/60 bg-white/90 px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-foreground shadow-[0_-8px_32px_0_rgba(0,0,0,0.2)] backdrop-blur-2xl md:rounded-3xl md:border dark:border-white/20 dark:bg-slate-900/90 dark:shadow-[0_-8px_32px_0_rgba(0,0,0,0.36)]"
        initial={reduceMotion ? false : { y: "100%" }}
        animate={{ y: 0 }}
        exit={reduceMotion ? { opacity: 0 } : { y: "100%" }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: "spring", damping: 28, stiffness: 320 }
        }
        drag={reduceMotion ? false : "y"}
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.4 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 120 || info.velocity.y > 600) onClose();
        }}
      >
        <div
          className="mx-auto mb-3 flex h-5 w-16 cursor-grab touch-none items-center justify-center md:hidden"
          onPointerDown={(event) => dragControls.start(event)}
          aria-hidden="true"
        >
          <span className="h-1.5 w-10 rounded-full bg-slate-400/60 dark:bg-white/30" />
        </div>
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold">{title}</h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>
          <motion.button
            type="button"
            onClick={onClose}
            whileTap={{ scale: 0.92 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="icon-button"
            aria-label={t("common.close")}
          >
            <X size={18} />
          </motion.button>
        </div>
        {children}
      </motion.section>
    </motion.div>
  );
}
