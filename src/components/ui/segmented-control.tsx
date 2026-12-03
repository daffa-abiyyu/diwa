
"use client";

import type { ComponentType, CSSProperties } from "react";
import { motion } from "motion/react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

type SegmentedControlOption<T extends string> = {
  value: T;
  label: string;
  icon?: ComponentType<{ size?: number; className?: string }>;
  /** Accessible name for icon-only options. */
  ariaLabel?: string;
};

type SegmentedControlProps<T extends string> = {
  options: SegmentedControlOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  className?: string;
  ariaLabel?: string;
  layoutId?: string;
  size?: "sm" | "default" | "lg";
};

const sizeVariants = {
  sm: "segmented-control-sm",
  default: "segmented-control-default",
  lg: "segmented-control-lg",
};

function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  className,
  ariaLabel,
  layoutId = "segmented-control-active",
  size = "default",
}: SegmentedControlProps<T>) {
  return (
    <div
      className={cn("segmented-control", sizeVariants[size], className)}
      role="group"
      aria-label={ariaLabel}
      style={{ "--segments": options.length } as CSSProperties}
    >
      {options.map((option) => {
        const isActive = value === option.value;
        const Icon = option.icon;

        return (
          <Button
            key={option.value}
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onValueChange(option.value)}
            aria-pressed={isActive}
            aria-label={option.ariaLabel}
            title={option.ariaLabel}
            className={cn(
              "segmented-control-item",
              isActive && "active",
            )}
          >
            {isActive && (
              <motion.div
                layoutId={layoutId}
                className="segmented-control-indicator"
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 30,
                }}
              />
            )}

            {Icon && (
              <Icon
                size={13}
                className="segmented-control-icon"
                aria-hidden="true"
              />
            )}

            <span className="segmented-control-label">
              {option.label}
            </span>
          </Button>
        );
      })}
    </div>
  );
}

export { SegmentedControl };
export type { SegmentedControlProps, SegmentedControlOption };
