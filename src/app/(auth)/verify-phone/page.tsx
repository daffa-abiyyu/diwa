import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function VerifyPhonePage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 py-10 text-foreground">
      <section className="surface-card w-full max-w-md p-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">•••</span>
        <h1 className="mt-4 text-xl font-extrabold">Verify your phone</h1>
        <p className="mt-2 text-sm text-muted-foreground">Start phone sign-in to request and enter your SMS code.</p>
        <Link className="primary-button mt-5 justify-center" href="/login/phone"><ArrowLeft size={16} />Continue to phone sign-in</Link>
      </section>
    </main>
  );
}
