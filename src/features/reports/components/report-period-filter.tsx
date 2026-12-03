"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { CalendarDays } from "lucide-react";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { enUS, id as idLocale } from "date-fns/locale";
import { useTranslation } from "@/components/providers/language-provider";
import { NeoSheet } from "@/components/layout/neo-sheet";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { today } from "@/lib/utils/date";
import { resolvePeriodRange } from "../services/report.service";
import type { ReportPeriod, ReportRange } from "../types";
import { DateRangeCalendar, type DateRange } from "./date-range-calendar";

type ReportPeriodFilterProps = {
  value: ReportPeriod;
  onChange: (period: ReportPeriod) => void;
  className?: string;
};

const parseKey = (key: string) => parseISO(`${key}T00:00:00`);

/**
 * 1D / 1W / 1M / 1Y presets plus a calendar button that opens the custom range picker.
 * The chosen period drives the dashboard summary and the Reports page.
 */
export function ReportPeriodFilter({ value, onChange, className }: ReportPeriodFilterProps) {
  const { t, language } = useTranslation();
  const locale = language === "id" ? idLocale : enUS;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange>({ start: "", end: "" });

  const resolved = resolvePeriodRange(value, today);
  const fmt = (key: string) => format(parseKey(key), "d MMM yyyy", { locale });
  const summary =
    resolved.from === resolved.to ? fmt(resolved.from) : `${fmt(resolved.from)} – ${fmt(resolved.to)}`;

  function handleSelect(range: ReportRange) {
    if (range === "Custom") {
      setDraft(
        value.range === "Custom" && value.from && value.to
          ? { start: value.from, end: value.to }
          : { start: "", end: "" },
      );
      setOpen(true);
      return;
    }
    onChange({ range, from: "", to: "" });
  }

  function apply() {
    if (!draft.start || !draft.end) return;
    onChange({ range: "Custom", from: draft.start, to: draft.end });
    setOpen(false);
  }

  const complete = Boolean(draft.start && draft.end);
  const days = complete
    ? differenceInCalendarDays(parseKey(draft.end), parseKey(draft.start)) + 1
    : 0;

  return (
    <div className={className}>
      <SegmentedControl<ReportRange>
        value={value.range}
        onValueChange={handleSelect}
        ariaLabel={t("period.aria")}
        layoutId="report-period"
        className="dashboard-range"
        options={[
          { value: "1D", label: "1D" },
          { value: "1W", label: "1W" },
          { value: "1M", label: "1M" },
          { value: "1Y", label: "1Y" },
          { value: "Custom", label: "", icon: CalendarDays, ariaLabel: t("period.calendar") },
        ]}
      />
      <p className="period-caption" aria-live="polite">
        <CalendarDays size={12} aria-hidden="true" />
        {t("period.showing", { range: summary })}
      </p>

      <AnimatePresence>
        {open && (
        <NeoSheet
          title={t("calendar.title")}
          subtitle={t("calendar.subtitle")}
          onClose={() => setOpen(false)}
        >
          <div className="space-y-4">
            <div className="range-summary" role="status" aria-live="polite">
              <div>
                <p className="range-summary-label">{t("calendar.start")}</p>
                <p className="range-summary-value">
                  {draft.start ? fmt(draft.start) : t("calendar.pickStart")}
                </p>
              </div>
              <div>
                <p className="range-summary-label">{t("calendar.end")}</p>
                <p className="range-summary-value">
                  {draft.end ? fmt(draft.end) : draft.start ? t("calendar.pickEnd") : "—"}
                </p>
              </div>
            </div>

            <DateRangeCalendar value={draft} onChange={setDraft} maxDate={today} />

            <p className="text-center text-xs font-bold text-muted-foreground">
              {complete
                ? `${t("calendar.selected")}: ${days === 1 ? t("calendar.oneDay") : t("calendar.days", { count: days })}`
                : t("calendar.none")}
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                className="secondary-button flex-1"
                onClick={() => setOpen(false)}
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setDraft({ start: "", end: "" })}
                disabled={!draft.start && !draft.end}
              >
                {t("calendar.reset")}
              </button>
              <button
                type="button"
                className="primary-button flex-1"
                onClick={apply}
                disabled={!complete}
              >
                {t("calendar.apply")}
              </button>
            </div>
          </div>
        </NeoSheet>
        )}
      </AnimatePresence>
    </div>
  );
}
