import Link from "next/link";
import { CompactLogo } from "@/components/wordmark";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-8 px-6 py-12 text-center">
      <Link href="/" className="w-60">
        <CompactLogo homeLink />
      </Link>
      <div>
        <p className="eyebrow text-brass">404 &nbsp; / &nbsp; Las Vegas</p>
        <h1 className="headline mt-4">We can’t find that page.</h1>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <Link className="btn light" href="/">
          Back home
        </Link>
        <Link className="text-link" href="/our-work">
          See our work <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </main>
  );
}
