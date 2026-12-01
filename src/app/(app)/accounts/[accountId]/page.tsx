import { WalletApp } from "@/components/layout/app-shell";

export default async function AccountDetailPage({ params }: PageProps<"/accounts/[accountId]">) {
  const { accountId } = await params;
  return <WalletApp initialView="accounts" initialAccountId={accountId} />;
}
