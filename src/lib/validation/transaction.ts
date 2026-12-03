import { z } from "zod";

// Error messages below are translation keys (see lib/i18n); UIs translate them with validationText().

export const transactionItemSchema = z.object({
  name: z.string().trim().min(1, "validation.itemName"),
  quantity: z.number().int().min(1, "validation.quantityMin"),
  unitPrice: z.number().int().min(0, "validation.priceNegative"),
});

export const transactionFormSchema = z.object({
  type: z.enum(["expense", "income", "transfer"]),
  amount: z.number().int().positive("validation.amountPositive"),
  title: z.string().trim().optional(),
  account: z.string().min(1, "validation.chooseAccount"),
  toAccount: z.string().optional(),
  category: z.string().optional(),
  date: z.iso.date("validation.validDate"),
  note: z.string().optional(),
  paymentMethod: z.string().optional(),
  items: z.array(transactionItemSchema),
  receiptName: z.string().optional(),
}).superRefine((values, context) => {
  if (values.type !== "transfer" && !values.title?.trim()) {
    context.addIssue({ code: "custom", path: ["title"], message: "validation.txName" });
  }
  if (values.type !== "transfer" && !values.category) {
    context.addIssue({ code: "custom", path: ["category"], message: "validation.chooseCategory" });
  }
  if (values.type === "transfer" && (!values.toAccount || values.toAccount === values.account)) {
    context.addIssue({ code: "custom", path: ["toAccount"], message: "validation.differentDestination" });
  }
});

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;

export const accountFormSchema = z.object({
  accountType: z.enum(["Bank", "E-Wallet", "Cash", "Other"]),
  provider: z.string().trim().min(1, "validation.provider"),
  name: z.string().trim().min(1, "validation.accountName"),
  balance: z.number().finite().min(0, "validation.balanceNegative"),
  openingDate: z.iso.date("validation.validDate"),
});

export type AccountFormValues = z.infer<typeof accountFormSchema>;
