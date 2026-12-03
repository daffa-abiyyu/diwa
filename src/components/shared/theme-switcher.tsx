"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { useTranslation } from "@/components/providers/language-provider";
import { SegmentedControl } from "@/components/ui/segmented-control";

/** Light / Dark / System quick switch. State persists via the ThemeProvider. */
export function ThemeSwitcher({
  layoutId = "theme-switcher",
  size,
}: {
  layoutId?: string;
  size?: "sm" | "default" | "lg";
}) {
  const { theme, setTheme } = useTheme();
  const { t } = useTranslation();
  return (
    <SegmentedControl
      ariaLabel={t("settings.themeAria")}
      layoutId={layoutId}
      size={size}
      value={theme}
      onValueChange={setTheme}
      options={[
        { value: "light", label: t("settings.themeLight"), icon: Sun },
        { value: "dark", label: t("settings.themeDark"), icon: Moon },
        { value: "system", label: t("settings.themeSystem"), icon: Monitor },
      ]}
    />
  );
}
