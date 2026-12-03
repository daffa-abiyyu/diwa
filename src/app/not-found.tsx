"use client";

import { useTranslation } from "@/components/providers/language-provider";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 py-10 text-foreground">
      <section className="surface-card w-full max-w-md p-6 text-center">
        <p className="text-sm font-extrabold tracking-[.18em] text-primary-ink">404</p>
        <h1 className="mt-2 text-xl font-extrabold">{t("notFound.title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("notFound.body")}</p>
        <Link className="primary-button mt-5 justify-center" href="/"><ArrowLeft size={16} />{t("notFound.back")}</Link>
      </section>
    </main>
  );
}
