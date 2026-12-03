"use client";

import { useTranslation } from "@/components/providers/language-provider";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function VerifyPhonePage() {
  const { t } = useTranslation();
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 py-10 text-foreground">
      <section className="surface-card w-full max-w-md p-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary-ink">•••</span>
        <h1 className="mt-4 text-xl font-extrabold">{t("verifyPhone.title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("verifyPhone.body")}</p>
        <Link className="primary-button mt-5 justify-center" href="/login/phone"><ArrowLeft size={16} />{t("verifyPhone.cta")}</Link>
      </section>
    </main>
  );
}
