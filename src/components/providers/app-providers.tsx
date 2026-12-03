"use client";

import type { ReactNode } from "react";
import { LanguageProvider } from "@/components/providers/language-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ServiceWorkerRegister } from "@/components/providers/service-worker-register";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
    <AuthProvider>
      <ThemeProvider disableTransitionOnChange>
        <TooltipProvider>
          <ServiceWorkerRegister />
          {children}
        </TooltipProvider>
      </ThemeProvider>
    </AuthProvider>
    </LanguageProvider>
  );
}
