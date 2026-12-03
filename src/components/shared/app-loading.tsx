
export function WalletLoader({ message = "Preparing your wallet" }: { message?: string }) {
  return (
    <main className="wallet-loading" role="status" aria-live="polite" aria-label={message}>
      <div className="flex flex-col items-center justify-center gap-3">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-outline border-t-primary dark:border-t-primary" />
        <span className="text-xs font-medium text-muted-foreground">{message}</span>
      </div>
    </main>
  );
}
