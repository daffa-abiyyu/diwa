import { WalletApp } from "@/components/layout/app-shell";

export default function AddTransactionPage() {
  return <WalletApp initialView="transactions" initialAction="transaction" />;
}
