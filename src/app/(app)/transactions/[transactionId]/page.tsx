import { WalletApp } from "@/components/layout/app-shell";

export default async function TransactionDetailPage({ params }: PageProps<"/transactions/[transactionId]">) {
  const { transactionId } = await params;
  return <WalletApp initialView="transactions" initialTransactionId={transactionId} />;
}
