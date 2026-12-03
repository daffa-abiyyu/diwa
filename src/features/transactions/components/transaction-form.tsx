"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { ChevronDown, ImagePlus, Plus, X } from "lucide-react";
import { useFormat, useTranslation } from "@/components/providers/language-provider";
import { QuickTransactionModal } from "@/components/layout/quick-transaction-modal";
import { CurrencyInput } from "@/components/ui/currency-input";
import { translateCategory, translatePayment } from "@/lib/i18n/categories";
import { validationText } from "@/lib/i18n/errors";
import { readReceipt } from "@/lib/ocr/receipt";
import { today } from "@/lib/utils/date";
import { transactionFormSchema, type TransactionFormValues } from "@/lib/validation/transaction";
import type { Account, Transaction, TransactionType } from "@/lib/types/wallet";

export function TransactionForm({
  accounts,
  onClose,
  onSubmit,
  initial,
  presetType,
}: {
  accounts: Account[];
  onClose: () => void;
  onSubmit: (values: TransactionFormValues, receiptFile?: File) => void;
  initial?: Transaction | null;
  /** Pre-selects the type when opened from a shortcut (new transactions only). */
  presetType?: TransactionType;
}) {
  const { rupiah } = useFormat();
  const { t } = useTranslation();
  const [detailsOpen, setDetailsOpen] = useState(
    Boolean(initial?.note || initial?.items?.length || initial?.receiptName),
  );
  const [ocrMessage, setOcrMessage] = useState("");
  const [receiptFile, setReceiptFile] = useState<File>();
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      type: initial?.type || presetType || "expense",
      amount: initial?.amount,
      title: initial?.title || "",
      account: initial?.account || accounts[0]?.name || "",
      toAccount:
        initial?.toAccount || accounts[1]?.name || accounts[0]?.name || "",
      category:
        initial?.category ||
        (presetType === "transfer"
          ? ""
          : presetType
            ? presetType === "income"
              ? "Salary"
              : "Food"
            : initial?.type === "income"
              ? "Gaji"
              : "Makanan"),
      date: initial?.date || today,
      note: initial?.note || "",
      paymentMethod: initial?.paymentMethod || "Debit",
      items: initial?.items || [],
      receiptName: initial?.receiptName || "",
    },
  });
  const type = useWatch({ control, name: "type" }) || "expense";
  const items = useWatch({ control, name: "items" }) || [];
  const receiptName = useWatch({ control, name: "receiptName" }) || "";
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const itemTotal = items.reduce(
    (sum, item) => sum + (item?.quantity || 0) * (item?.unitPrice || 0),
    0,
  );
  const categoryOptions =
    type === "income"
      ? ["Salary", "Freelance", "Gift", "Investment", "Other"]
      : [
          "Food",
          "Shopping",
          "Transport",
          "Bills",
          "Health",
          "Entertainment",
          "Other",
        ];

  function submit(values: TransactionFormValues) {
    if (type !== "transfer" && itemTotal > 0 && values.amount !== itemTotal) {
      const message = t("form.subtotalMismatch", {
        subtotal: rupiah(itemTotal),
        amount: rupiah(values.amount),
      });
      if (!window.confirm(message)) return;
    }
    onSubmit(values, receiptFile);
  }

  async function scanReceipt(file?: File) {
    if (!file) return;
    setReceiptFile(file);
    setValue("receiptName", file.name);
    setOcrMessage(t("form.ocrReading", { percent: 0 }));
    try {
      const result = await readReceipt(file, (progress) =>
        setOcrMessage(
          t("form.ocrReading", { percent: Math.round(progress * 100) }),
        ),
      );
      if (result.amount)
        setValue("amount", result.amount, {
          shouldValidate: true,
          shouldDirty: true,
        });
      if (result.date)
        setValue("date", result.date, {
          shouldValidate: true,
          shouldDirty: true,
        });
      setOcrMessage(
        result.amount || result.date ? t("form.ocrReview") : t("form.ocrNone"),
      );
    } catch {
      setOcrMessage(t("form.ocrFailed"));
    }
  }

  return (
    <QuickTransactionModal
      mode={initial ? "edit" : type === "transfer" ? "transfer" : "new"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(submit)} className="space-y-5">
        <input type="hidden" {...register("type")} />
        <input type="hidden" {...register("receiptName")} />
        {!initial && (
          <div className="grid grid-cols-3 rounded-xl bg-muted p-1">
            {(["expense", "income", "transfer"] as const).map((value) => (
              <button
                type="button"
                key={value}
                onClick={() => {
                  setValue("type", value, { shouldValidate: true });
                  if (value !== "transfer")
                    setValue(
                      "category",
                      value === "income" ? "Salary" : "Food",
                    );
                }}
                className={`rounded-lg px-2 py-2 text-xs font-semibold transition sm:text-sm ${type === value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
              >
                {value === "expense"
                  ? t("type.expense")
                  : value === "income"
                    ? t("type.income")
                    : t("type.transfer")}
              </button>
            ))}
          </div>
        )}
        <label className="form-label">
          {t("form.amount")}
          <Controller
            control={control}
            name="amount"
            render={({ field }) => (
              <CurrencyInput
                ref={field.ref}
                name={field.name}
                size="lg"
                value={field.value}
                onValueChange={(next) => field.onChange(next ?? Number.NaN)}
                onBlur={field.onBlur}
                invalid={Boolean(errors.amount)}
              />
            )}
          />
        </label>
        {errors.amount && (
          <p role="alert" className="-mt-4 text-xs text-destructive">
            {validationText(errors.amount.message, t)}
          </p>
        )}
        {type !== "transfer" && (
          <>
            <label className="form-label">
              {t("form.name")}
              <input
                {...register("title")}
                placeholder={
                  type === "income"
                    ? t("form.namePhIncome")
                    : t("form.namePhExpense")
                }
                className="form-input"
                aria-invalid={Boolean(errors.title)}
              />
            </label>
            {errors.title && (
              <p role="alert" className="-mt-4 text-xs text-destructive">
                {validationText(errors.title.message, t)}
              </p>
            )}
          </>
        )}
        <label className="form-label">
          {type === "transfer" ? t("form.fromAccount") : t("form.account")}
          <select {...register("account")} className="form-input">
            {accounts.map((account) => (
              <option key={account.id} value={account.name}>
                {account.name} · {rupiah(account.balance)}
              </option>
            ))}
          </select>
        </label>
        {errors.account && (
          <p role="alert" className="-mt-4 text-xs text-destructive">
            {validationText(errors.account.message, t)}
          </p>
        )}
        {type === "transfer" && (
          <>
            <label className="form-label">
              {t("form.toAccount")}
              <select {...register("toAccount")} className="form-input">
                {accounts.map((account) => (
                  <option key={account.id} value={account.name}>
                    {account.name}
                  </option>
                ))}
              </select>
            </label>
            {errors.toAccount && (
              <p role="alert" className="-mt-4 text-xs text-destructive">
                {validationText(errors.toAccount.message, t)}
              </p>
            )}
          </>
        )}
        {type !== "transfer" && (
          <>
            <label className="form-label">
              {t("form.category")}
              <select {...register("category")} className="form-input">
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {translateCategory(category, t)}
                  </option>
                ))}
              </select>
            </label>
            {errors.category && (
              <p role="alert" className="-mt-4 text-xs text-destructive">
                {validationText(errors.category.message, t)}
              </p>
            )}
          </>
        )}
        <label className="form-label">
          {t("form.date")}
          <input
            {...register("date")}
            type="date"
            required
            className="form-input"
          />
        </label>
        {type !== "transfer" && (
          <button
            type="button"
            onClick={() => setDetailsOpen(!detailsOpen)}
            className="flex w-full items-center justify-between rounded-xl border border-border px-4 py-3 text-sm font-semibold"
          >
            <span>{t("form.moreDetails")}</span>
            <ChevronDown
              size={16}
              className={`transition ${detailsOpen ? "rotate-180" : ""}`}
            />
          </button>
        )}
        {detailsOpen && type !== "transfer" && (
          <div className="space-y-4 rounded-xl bg-muted/60 p-4">
            <label className="form-label">
              {t("form.note")}
              <textarea
                {...register("note")}
                rows={2}
                placeholder={t("form.notePlaceholder")}
                className="form-input resize-none"
              />
            </label>
            <label className="form-label">
              {t("form.paymentMethod")}
              <select {...register("paymentMethod")} className="form-input">
                {[
                  "Debit",
                  "Credit",
                  "Bank transfer",
                  "QRIS",
                  "Cash",
                  "E-Wallet",
                  "Other",
                ].map((method) => (
                  <option key={method} value={method}>
                    {translatePayment(method, t)}
                  </option>
                ))}
              </select>
            </label>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-bold">{t("form.items")}</p>
                <button
                  type="button"
                  onClick={() =>
                    append({ name: "", quantity: 1, unitPrice: 0 })
                  }
                  className="flex items-center gap-1 text-xs font-bold text-primary-ink"
                >
                  <Plus size={14} />
                  {t("form.addItem")}
                </button>
              </div>
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="mb-2 grid grid-cols-[minmax(0,1fr)_3.5rem_minmax(0,7.5rem)_1.75rem] items-center gap-2"
                >
                  <input
                    {...register(`items.${index}.name`)}
                    aria-label={t("form.itemName")}
                    placeholder={t("form.itemName")}
                    className="form-input min-w-0 px-2 text-xs"
                  />
                  <input
                    {...register(`items.${index}.quantity`, {
                      valueAsNumber: true,
                    })}
                    aria-label={t("form.quantity")}
                    type="number"
                    min="1"
                    className="form-input px-2 text-xs"
                  />
                  <Controller
                    control={control}
                    name={`items.${index}.unitPrice`}
                    render={({ field }) => (
                      <CurrencyInput
                        ref={field.ref}
                        name={field.name}
                        aria-label={t("form.unitPrice")}
                        className="currency-compact"
                        value={field.value}
                        onValueChange={(next) => field.onChange(next ?? Number.NaN)}
                        onBlur={field.onBlur}
                      />
                    )}
                  />
                  <button
                    type="button"
                    aria-label={t("form.removeItem")}
                    onClick={() => remove(index)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
              {items.length > 0 && (
                <p className="text-right text-caption text-muted-foreground">
                  {t("form.itemSubtotal")}{" "}
                  <strong className="text-foreground">
                    {rupiah(itemTotal)}
                  </strong>
                </p>
              )}
              {errors.items?.root?.message && (
                <p role="alert" className="text-xs text-destructive">
                  {validationText(errors.items.root.message, t)}
                </p>
              )}
            </div>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-outline bg-card p-3">
              <ImagePlus size={18} className="text-primary-ink" />
              <span className="min-w-0 flex-1 truncate text-xs font-semibold">
                {receiptName || t("form.uploadReceipt")}
              </span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => void scanReceipt(event.target.files?.[0])}
              />
            </label>
            {ocrMessage && (
              <p role="status" className="text-xs text-muted-foreground">
                {ocrMessage}
              </p>
            )}
          </div>
        )}
        <div className="flex gap-3 pt-1">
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
            {type === "transfer"
              ? t("form.confirmTransfer")
              : initial
                ? t("form.saveChanges")
                : t("form.saveTransaction")}
          </button>
        </div>
      </form>
    </QuickTransactionModal>
  );
}
