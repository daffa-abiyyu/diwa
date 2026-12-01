import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-5 py-10 text-foreground">
      <section className="surface-card w-full max-w-md p-6 text-center">
        <p className="text-sm font-extrabold tracking-[.18em] text-primary">404</p>
        <h1 className="mt-2 text-xl font-extrabold">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">The page may have moved or the address may be incorrect.</p>
        <Link className="primary-button mt-5 justify-center" href="/"><ArrowLeft size={16} />Back to Diwa</Link>
      </section>
    </main>
  );
}
