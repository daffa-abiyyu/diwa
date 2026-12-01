"use client";

import { RefreshCw } from "lucide-react";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 py-10 text-foreground">
      <section className="surface-card w-full max-w-md p-6 text-center">
        <h1 className="text-xl font-extrabold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your local wallet data is unchanged. Try loading this page again.</p>
        <button type="button" className="primary-button mx-auto mt-5 justify-center" onClick={reset}><RefreshCw size={16} />Try again</button>
      </section>
    </main>
  );
}
