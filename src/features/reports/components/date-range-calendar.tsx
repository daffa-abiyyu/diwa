"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { enUS, id as idLocale } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "@/components/providers/language-provider";
import { toDateKey } from "@/lib/utils/date";

export type DateRange = { start: string; end: string };

type DateRangeCalendarProps = {
  value: DateRange;
  onChange: (range: DateRange) => void;
  /** Last selectable day (yyyy-MM-dd). Later days are disabled. */
  maxDate: string;
};

const parseKey = (key: string) => parseISO(`${key}T00:00:00`);

/**
 * Two-step range picker: first tap sets the start, second tap sets the end.
 * Tapping a day before the start restarts the range from that day, so an inverted
 * range can never be produced. Days are handled as yyyy-MM-dd strings built from
 * local calendar fields, which avoids UTC off-by-one errors.
 */
export function DateRangeCalendar({ value, onChange, maxDate }: DateRangeCalendarProps) {
  const { t, language } = useTranslation();
  const reduceMotion = useReducedMotion();
  const locale = language === "id" ? idLocale : enUS;
  const [month, setMonth] = useState(() => startOfMonth(parseKey(value.start || maxDate)));
  const [direction, setDirection] = useState(1);
  const [hover, setHover] = useState("");
  // Roving tabindex: one day is tabbable; arrow keys move focus between days.
  const [focusKey, setFocusKey] = useState(() => value.end || value.start || maxDate);
  const gridRef = useRef<HTMLDivElement>(null);
  const shouldFocus = useRef(false);

  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-key="${focusKey}"]`)?.focus();
  }, [focusKey, month]);

  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(month, { weekStartsOn: 1 }),
        end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
      }),
    [month],
  );
  const weekdays = days.slice(0, 7).map((day) => format(day, "EEEEE", { locale }));
  const awaitingEnd = Boolean(value.start) && !value.end;
  const previewEnd = awaitingEnd && hover >= value.start ? hover : value.end;
  const canGoNext = toDateKey(addMonths(month, 1)) <= maxDate;

  function shift(step: number) {
    setDirection(step);
    setMonth((current) => addMonths(current, step));
  }

  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    const current = parseKey(focusKey);
    const steps: Record<string, Date> = {
      ArrowLeft: addDays(current, -1),
      ArrowRight: addDays(current, 1),
      ArrowUp: addDays(current, -7),
      ArrowDown: addDays(current, 7),
      Home: startOfWeek(current, { weekStartsOn: 1 }),
      End: endOfWeek(current, { weekStartsOn: 1 }),
      PageUp: addMonths(current, -1),
      PageDown: addMonths(current, 1),
    };
    const target = steps[event.key];
    if (!target) return;
    event.preventDefault();
    let nextKey = toDateKey(target);
    if (nextKey > maxDate) nextKey = maxDate;
    shouldFocus.current = true;
    setFocusKey(nextKey);
    const nextMonth = startOfMonth(parseKey(nextKey));
    if (nextMonth.getTime() !== month.getTime()) {
      setDirection(nextMonth > month ? 1 : -1);
      setMonth(nextMonth);
    }
  }

  function pick(key: string) {
    if (key > maxDate) return;
    if (!value.start || value.end || key < value.start) {
      onChange({ start: key, end: "" });
    } else {
      onChange({ start: value.start, end: key });
    }
    setHover("");
  }

  return (
    <div className="range-calendar">
      <div className="range-calendar-nav">
        <button
          type="button"
          className="icon-button"
          onClick={() => shift(-1)}
          aria-label={t("calendar.prevMonth")}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <p className="range-calendar-title" aria-live="polite">
          {format(month, "MMMM yyyy", { locale })}
        </p>
        <button
          type="button"
          className="icon-button"
          onClick={() => shift(1)}
          disabled={!canGoNext}
          aria-label={t("calendar.nextMonth")}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="range-calendar-weekdays" aria-hidden="true">
        {weekdays.map((label, index) => (
          <span key={index}>{label}</span>
        ))}
      </div>

      <div className="range-calendar-viewport">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={format(month, "yyyy-MM")}
            role="grid"
            aria-label={`${t("calendar.gridAria")} ${format(month, "MMMM yyyy", { locale })}`}
            className="range-calendar-grid"
            ref={gridRef}
            onKeyDown={moveFocus}
            custom={direction}
            initial={reduceMotion ? false : { opacity: 0, x: direction * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * -28 }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
          >
            {days.map((day) => {
              const key = toDateKey(day);
              const outside = !isSameMonth(day, month);
              const disabled = key > maxDate;
              const isStart = key === value.start;
              const isEnd = key === value.end;
              const inRange =
                Boolean(value.start) &&
                Boolean(previewEnd) &&
                key > value.start &&
                key < previewEnd;
              const state = isStart || isEnd ? "edge" : inRange ? "range" : "idle";
              return (
                <motion.button
                  key={key}
                  type="button"
                  role="gridcell"
                  disabled={disabled}
                  data-state={state}
                  data-key={key}
                  tabIndex={key === focusKey ? 0 : -1}
                  data-outside={outside || undefined}
                  data-today={key === maxDate || undefined}
                  data-start={isStart || undefined}
                  data-end={isEnd || (isStart && !value.end) || undefined}
                  aria-selected={isStart || isEnd || inRange}
                  aria-label={format(day, "EEEE, d MMMM yyyy", { locale })}
                  className="range-day"
                  onClick={() => {
                    setFocusKey(key);
                    pick(key);
                  }}
                  onPointerEnter={() => awaitingEnd && setHover(key)}
                  whileTap={reduceMotion || disabled ? undefined : { scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 500, damping: 28 }}
                >
                  {format(day, "d")}
                </motion.button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
