import Link from "next/link";
import { WifiOff } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export default function OfflinePage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-4 py-6 text-text">
      <section className="w-full max-w-md rounded-card border border-line bg-panel p-4 text-center">
        <div className="flex justify-center"><BrandLogo /></div>
        <WifiOff className="mx-auto mt-6 h-8 w-8 text-muted" />
        <h1 className="mt-4 text-lg font-semibold">You are offline</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Qsouce only caches the app shell and this offline screen. Posts, PDFs,
          resources, and Supabase responses are not available offline.
        </p>
        <Link href="/feed" className="mt-4 inline-flex h-9 items-center rounded-md border border-line px-3 text-sm hover:bg-panel-strong">
          Try feed again
        </Link>
      </section>
    </main>
  );
}

