"use client";

import { Check, Pipette } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { useTranslation } from "@/components/providers/language-provider";
import { ACCENT_LABEL_KEYS, ACCENT_PRESETS } from "@/lib/theme/accents";

/** 18 preset swatches plus a custom colour picker. Colours come from globals.css tokens. */
export function AccentPicker() {
  const { accent, setAccent, customAccent, setCustomAccent } = useTheme();
  const { t } = useTranslation();
  return (
    <div className="grid gap-2.5">
      <div className="accent-grid" role="group" aria-label={t("accent.title")}>
        {ACCENT_PRESETS.map((preset) => {
          const label = t(ACCENT_LABEL_KEYS[preset]);
          const selected = accent === preset;
          return (
            <button
              key={preset}
              type="button"
              data-accent={preset}
              className="accent-swatch"
              aria-label={label}
              aria-pressed={selected}
              title={label}
              onClick={() => setAccent(preset)}
            >
              {selected && <Check size={16} strokeWidth={3.5} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      <label className="accent-custom">
        <input
          type="color"
          value={customAccent}
          aria-label={t("accent.customPick")}
          onChange={(event) => setCustomAccent(event.target.value)}
        />
        <Pipette size={15} aria-hidden="true" />
        <span>{t("accent.customTitle")}</span>
        {accent === "custom" ? <Check size={15} strokeWidth={3} aria-hidden="true" /> : null}
        <code>{customAccent}</code>
      </label>
    </div>
  );
}
