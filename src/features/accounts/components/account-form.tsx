"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { ImagePlus } from "lucide-react";
import { useTranslation } from "@/components/providers/language-provider";
import { NeoSheet } from "@/components/layout/neo-sheet";
import { CurrencyInput } from "@/components/ui/currency-input";
import { translateAccountType } from "@/lib/i18n/categories";
import { validationText } from "@/lib/i18n/errors";
import { today } from "@/lib/utils/date";
import { accountFormSchema, type AccountFormValues } from "@/lib/validation/transaction";
import type { Account } from "@/lib/types/wallet";

export function AccountForm({
  onClose,
  onSubmit,
  initial,
}: {
  onClose: () => void;
  onSubmit: (values: AccountFormValues) => void;
  initial?: Account | null;
}) {
  const { t } = useTranslation();
  const [receipt, setReceipt] = useState("");
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountFormSchema),
    defaultValues: {
      accountType:
        (initial?.type as AccountFormValues["accountType"]) || "Bank",
      provider: initial?.provider || "",
      name: initial?.name || "",
      balance: initial?.balance ?? 0,
      openingDate: initial?.openingDate || today,
    },
  });
  return (
    <NeoSheet
      title={initial ? t("acct.edit") : t("wallet.addAccount")}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <label className="form-label">
          {t("acct.type")}
          <select {...register("accountType")} className="form-input">
            {["Bank", "E-Wallet", "Cash", "Other"].map((type) => (
              <option key={type} value={type}>
                {translateAccountType(type, t)}
              </option>
            ))}
          </select>
        </label>
        <label className="form-label">
          {t("acct.provider")}
          <input
            {...register("provider")}
            placeholder={t("acct.providerPh")}
            className="form-input"
          />
        </label>
        {errors.provider && (
          <p role="alert" className="-mt-3 text-xs text-destructive">
            {validationText(errors.provider.message, t)}
          </p>
        )}
        <label className="form-label">
          {t("acct.name")}
          <input
            {...register("name")}
            placeholder={t("acct.namePh")}
            className="form-input"
          />
        </label>
        {errors.name && (
          <p role="alert" className="-mt-3 text-xs text-destructive">
            {validationText(errors.name.message, t)}
          </p>
        )}
        <label className="form-label">
          {t("acct.balance")}
          <Controller
            control={control}
            name="balance"
            render={({ field }) => (
              <CurrencyInput
                ref={field.ref}
                name={field.name}
                value={field.value}
                onValueChange={(next) => field.onChange(next ?? Number.NaN)}
                onBlur={field.onBlur}
                invalid={Boolean(errors.balance)}
              />
            )}
          />
        </label>
        {errors.balance && (
          <p role="alert" className="-mt-3 text-xs text-destructive">
            {validationText(errors.balance.message, t)}
          </p>
        )}
        <label className="form-label">
          {t("acct.openingDate")}
          <input
            {...register("openingDate")}
            type="date"
            className="form-input"
          />
        </label>
        {errors.openingDate && (
          <p role="alert" className="-mt-3 text-xs text-destructive">
            {validationText(errors.openingDate.message, t)}
          </p>
        )}
        <div>
          <p className="mb-2 text-xs font-semibold">{t("acct.importShot")}</p>
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-outline p-4 transition hover:border-primary">
            <ImagePlus size={19} className="text-primary-ink" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold">
                {receipt || t("acct.chooseShot")}
              </span>
              <span className="mt-1 block text-micro text-muted-foreground">
                {t("acct.manualRef")}
              </span>
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(event) =>
                setReceipt(
                  Array.from(event.target.files || [])
                    .map((file) => file.name)
                    .join(", "),
                )
              }
            />
          </label>
          <p className="mt-2 text-micro leading-relaxed text-muted-foreground">
            {t("acct.notExtracted")}
          </p>
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="secondary-button flex-1"
          >
            {t("common.cancel")}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="primary-button flex-1 justify-center disabled:opacity-60"
          >
            {initial ? t("form.saveChanges") : t("acct.save")}
          </button>
        </div>
      </form>
    </NeoSheet>
  );
}
