"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Wallet } from "lucide-react";
import { useTranslation } from "@/components/providers/language-provider";

export function SplashScreen() {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Session-based check to only show splash once per session
    const shown = sessionStorage.getItem("diwa-splash-shown");
    if (shown) {
      const skip = setTimeout(() => setIsVisible(false), 0);
      return () => clearTimeout(skip);
    }

    const timer = setTimeout(() => {
      setIsVisible(false);
      sessionStorage.setItem("diwa-splash-shown", "true");
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-background"
        >
          <div className="flex flex-col items-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="brand-mark size-20 rounded-2xl shadow-brutal"
            >
              <Wallet size={40} strokeWidth={2.2} />
            </motion.div>
            
            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="mt-6 flex flex-col items-center"
            >
              <h1 className="text-3xl font-extrabold tracking-tighter text-foreground">
                diwa
              </h1>
              <p className="mt-2 text-sm font-medium text-muted-foreground">
                {t("splash.tagline")}
              </p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="absolute bottom-12"
          >
            <div className="flex gap-1.5 items-center">
              <div className="size-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
              <div className="size-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
              <div className="size-1.5 rounded-full bg-primary animate-bounce" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
