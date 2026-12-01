import { WalletApp } from "@/components/layout/app-shell";

export default async function EditAccountPage({ params }: PageProps<"/accounts/[accountId]/edit">) {
  const { accountId } = await params;
  return <WalletApp initialView="accounts" initialAction="edit-account" initialAccountId={accountId} />;
}
