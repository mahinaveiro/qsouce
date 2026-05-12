import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link href="/feed" className={cn("flex items-center gap-2", className)}>
      <span className="grid h-8 w-8 place-items-center rounded-md border border-accent/60 bg-accent/15 text-sm font-bold text-accent-strong">
        Q
      </span>
      <span className="text-base font-semibold tracking-normal text-text">Qsouce</span>
    </Link>
  );
}

