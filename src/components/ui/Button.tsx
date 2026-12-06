import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-twilight text-white hover:-translate-y-0.5 hover:bg-twilight/90 hover:shadow-[0_8px_20px_rgba(3,4,94,0.18)] active:scale-[0.98]",
  secondary:
    "border border-twilight/15 bg-cyan-100 text-twilight hover:-translate-y-0.5 hover:bg-cyan-100/80 hover:shadow-[0_6px_16px_rgba(3,4,94,0.08)] active:scale-[0.98]",
};

const baseStyles =
  "group inline-flex h-[44px] items-center justify-center gap-2 rounded-lg px-5 font-body text-[15px] font-medium transition-all duration-200 focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2";

interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: ButtonVariant;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(baseStyles, variantStyles[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}

type LinkHref = ComponentPropsWithoutRef<typeof Link>["href"];

interface ButtonLinkProps {
  href: LinkHref;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
}

export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
}: ButtonLinkProps) {
  return (
    <Link href={href} className={cn(baseStyles, variantStyles[variant], className)}>
      {children}
    </Link>
  );
}
