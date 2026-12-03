"use client";

import { useTranslation } from "@/components/providers/language-provider";
import { RefreshCw } from "lucide-react";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useTranslation();
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 py-10 text-foreground">
      <section className="surface-card w-full max-w-md p-6 text-center">
        <h1 className="text-xl font-extrabold">{t("error.title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("error.body")}</p>
        <button type="button" className="primary-button mx-auto mt-5 justify-center" onClick={reset}><RefreshCw size={16} />{t("error.retry")}</button>
      </section>
    </main>
  );
}
