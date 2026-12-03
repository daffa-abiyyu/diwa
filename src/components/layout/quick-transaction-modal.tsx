"use client";

import type { ReactNode } from "react";
import { useTranslation } from "@/components/providers/language-provider";
import { NeoSheet } from "./neo-sheet";

type QuickTransactionModalProps = {
  mode: "new" | "edit" | "transfer";
  onClose: () => void;
  children: ReactNode;
};

// Bottom sheet for quick income / expense / transfer entry.
// The form itself (validation, OCR, save logic) is passed in as children, so
// all existing business logic stays untouched.
export function QuickTransactionModal({
  mode,
  onClose,
  children,
}: QuickTransactionModalProps) {
  const { t } = useTranslation();
  const title =
    mode === "edit"
      ? t("quick.titleEdit")
      : mode === "transfer"
        ? t("quick.titleTransfer")
        : t("quick.titleNew");

  return (
    <NeoSheet
      title={title}
      subtitle={mode === "new" ? t("quick.subtitle") : undefined}
      onClose={onClose}
    >
      {children}
    </NeoSheet>
  );
}
