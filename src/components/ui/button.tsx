import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "border-accent bg-accent text-white hover:border-accent-strong hover:bg-accent-strong",
  secondary:
    "border-line bg-surface-2 text-text hover:border-muted hover:bg-surface-hover",
  ghost: "border-transparent bg-transparent text-muted hover:bg-surface-hover hover:text-text",
  danger: "border-danger bg-danger text-white hover:brightness-110",
};

const sizes = {
  sm: "h-8 px-3 text-xs",
  md: "h-9 px-3.5 text-sm",
  lg: "h-10 px-4 text-sm",
  icon: "h-9 w-9 p-0",
};

type Variant = keyof typeof variants;
type Size = keyof typeof sizes;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  className,
  variant = "secondary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-w-0 shrink-0 items-center justify-center gap-2 rounded-md border font-medium outline-none transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}

export interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
}

export function LinkButton({
  className,
  variant = "secondary",
  size = "md",
  href,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-w-0 shrink-0 items-center justify-center gap-2 rounded-md border font-medium outline-none transition-colors duration-150",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
