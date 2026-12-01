import { Wallet } from "lucide-react";

export function WalletLoader({ message = "Preparing your wallet" }: { message?: string }) {
  return (
    <main className="wallet-loading" role="status" aria-live="polite" aria-label={message}>
      <div className="wallet-loader-card">
        <div className="wallet-loader-art" aria-hidden="true">
          <span className="wallet-loader-orbit wallet-loader-orbit-one" />
          <span className="wallet-loader-orbit wallet-loader-orbit-two" />
          <span className="wallet-loader-coin">✦</span>
          <span className="wallet-loader-icon"><Wallet size={30} strokeWidth={1.8} /></span>
        </div>
        <p className="wallet-loader-brand">diwa</p>
        <p className="wallet-loader-message">{message}</p>
        <div className="wallet-loader-track"><span /></div>
      </div>
    </main>
  );
}
