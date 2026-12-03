"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import {
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "motion/react";
import { X } from "lucide-react";
import { useTranslation } from "@/components/providers/language-provider";

type NeoSheetProps = {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
};

// Dismiss when the sheet is dragged past this share of its own height (clamped in px),
// or when it is flicked down faster than FLICK_VELOCITY.
const DISMISS_RATIO = 0.4;
const DISMISS_MIN = 96;
const DISMISS_MAX = 280;
const FLICK_VELOCITY = 500; // px/s
const FLICK_MIN_OFFSET = 24; // px, so a tap-like twitch never closes the sheet

// Neo-Brutalism bottom sheet. It must be rendered conditionally inside an
// <AnimatePresence> by the parent for the exit animation to play.
//
// Dragging starts only from the header (grip + title row), never from the scrollable
// body, so scrolling, inputs, selects and buttons inside the sheet are unaffected.
// The sheet's `y` is a motion value driven 1:1 by the pointer while dragging; the
// backdrop opacity is derived from the same value.
export function NeoSheet({ title, subtitle, onClose, children }: NeoSheetProps) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const dragControls = useDragControls();
  const sheetRef = useRef<HTMLElement>(null);
  const y = useMotionValue(0);

  // 1 at rest → 0 when the sheet has been dragged fully off-screen.
  const backdropOpacity = useTransform(y, (value) => {
    if (typeof value !== "number") return 0; // exit animation target ("100%")
    const height = sheetRef.current?.offsetHeight || 1;
    return 1 - Math.min(1, Math.max(0, value / height));
  });

  useEffect(() => {
    sheetRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  function startDrag(event: PointerEvent<HTMLElement>) {
    // Let the close button (and any control in the header) behave normally.
    if ((event.target as HTMLElement).closest("button, a, input, select, textarea")) return;
    dragControls.start(event);
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    const height = sheetRef.current?.offsetHeight ?? 0;
    const threshold = Math.min(Math.max(height * DISMISS_RATIO, DISMISS_MIN), DISMISS_MAX);
    const flicked = info.velocity.y > FLICK_VELOCITY && info.offset.y > FLICK_MIN_OFFSET;
    if (info.offset.y > threshold || flicked) onClose();
    // Otherwise motion returns the sheet to y = 0 (see dragTransition).
  }

  return (
    <motion.div
      className="neo-scrim"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
    >
      <motion.div
        className="neo-scrim-backdrop"
        style={{ opacity: backdropOpacity }}
        onMouseDown={onClose}
        aria-hidden="true"
      />
      <motion.section
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="neo-sheet"
        style={{ y }}
        initial={reduceMotion ? false : { y: "100%" }}
        animate={{ y: 0 }}
        exit={reduceMotion ? { opacity: 0 } : { y: "100%" }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: "spring", damping: 30, stiffness: 340, mass: 0.9 }
        }
        drag={reduceMotion ? false : "y"}
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        // top: 0 → cannot be pulled upward; bottom: 1 → follows the finger 1:1 downward.
        dragElastic={{ top: 0, bottom: 1 }}
        dragMomentum={false}
        dragTransition={{ bounceStiffness: 520, bounceDamping: 42 }}
        onDragEnd={handleDragEnd}
      >
        <div className="neo-sheet-header" onPointerDown={startDrag}>
          <div className="neo-sheet-grip-area" aria-hidden="true">
            <span className="sheet-grip" />
          </div>
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold">{title}</h2>
              {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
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
        </div>
        <div className="neo-sheet-body">{children}</div>
      </motion.section>
    </motion.div>
  );
}
