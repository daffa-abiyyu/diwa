"use client";

import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/components/providers/language-provider";
import { LANGUAGES } from "@/lib/i18n/translations";
import { IDFlag, UKFlag } from "@/components/shared/flags";

/** Segmented Indonesian / English switch. `compact` shows short codes. Persisted by LanguageProvider. */
export function LanguageSwitcher({
  compact = false,
  idPrefix = "language-pill",
  className,
}: {
  compact?: boolean;
  idPrefix?: string;
  className?: string;
}) {
  const { language, setLanguage, t } = useTranslation();
  return (
    <div
      role="group"
      aria-label={t("settings.languageSwitcher")}
      data-id={idPrefix}
      className={cn("segmented-control segmented-control-sm w-auto", className)}
      style={{ "--segments": LANGUAGES.length } as CSSProperties}
    >
      {LANGUAGES.map(({ code, label }) => {
        const selected = language === code;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={selected}
            onClick={() => setLanguage(code)}
            className={`neo-button segmented-control-item px-3 ${selected ? "active bg-primary" : ""}`}
          >
            {!compact && (code === "id" ? <IDFlag /> : <UKFlag />)}
            <span className="segmented-control-label">{compact ? code.toUpperCase() : label}</span>
            {selected && !compact && <Check size={13} strokeWidth={3} className="segmented-control-icon" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}
