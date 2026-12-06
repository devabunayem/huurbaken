"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { m, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Magnetic } from "@/components/motion/Magnetic";
import { TextRoll } from "@/components/motion/TextRoll";
import { Link } from "@/i18n/navigation";
import { SHOW_FAQ } from "@/lib/config";
import { MOTION, useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { LanguageSwitch } from "./LanguageSwitch";

interface HeaderProps {
  hasLogoFull?: boolean;
  hasLogoWhite?: boolean;
}

export function Header({ hasLogoFull = false, hasLogoWhite = false }: HeaderProps) {
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const { shouldReduceMotion, scaleDuration } = useMotionProfile();

  const [onDark, setOnDark] = useState(false);
  const [heroPinned, setHeroPinned] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastY = useRef(0);

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 24);

    if (shouldReduceMotion || heroPinned || menuOpen) {
      setHidden(false);
      lastY.current = latest;
      return;
    }

    const diff = latest - lastY.current;
    if (latest > 120 && diff > 6) {
      setHidden(true);
    } else if (diff < -6 || latest <= 120) {
      setHidden(false);
    }
    lastY.current = latest;
  });

  useEffect(() => {
    function handleThemeChange(event: Event) {
      const customEvent = event as CustomEvent<{
        onDark?: boolean;
        pinned?: boolean;
      }>;
      setOnDark(Boolean(customEvent.detail?.onDark));
      if (customEvent.detail?.pinned !== undefined) {
        setHeroPinned(Boolean(customEvent.detail.pinned));
      }
    }

    window.addEventListener("huurbaken:header-theme", handleThemeChange);
    return () => {
      window.removeEventListener("huurbaken:header-theme", handleThemeChange);
    };
  }, []);

  const navItems = [
    { href: { pathname: "/" as const, hash: "how-it-works" }, label: tNav("howItWorks") },
    { href: { pathname: "/" as const, hash: "references" }, label: tNav("references") },
    ...(SHOW_FAQ
      ? [{ href: { pathname: "/" as const, hash: "faq" }, label: tNav("faq") }]
      : []),
    { href: "/contact" as const, label: tNav("contact") },
  ];

  const showWhiteSvg = onDark && hasLogoWhite;
  const showFullSvg = !onDark && hasLogoFull;

  return (
    <m.header
      data-surface={onDark ? "dark" : "light"}
      initial={shouldReduceMotion ? false : { opacity: 0, y: -12 }}
      animate={{
        opacity: 1,
        y: hidden ? "-100%" : 0,
      }}
      transition={{
        opacity: { duration: scaleDuration(MOTION.duration.base), ease: MOTION.ease },
        y: { duration: hidden ? 0.35 : scaleDuration(MOTION.duration.base), ease: MOTION.ease },
      }}
      className={cn(
        "sticky top-0 z-40 h-16 transition-colors duration-300",
        onDark
          ? "border-b border-white/15 bg-twilight/20 text-white backdrop-blur-md"
          : scrolled
            ? "border-b border-twilight/[0.08] bg-bg/85 text-twilight backdrop-blur-md"
            : "border-b border-transparent bg-transparent text-twilight"
      )}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {showWhiteSvg ? (
            <Image
              src="/brand/logo-white.svg"
              alt={tCommon("brand")}
              width={140}
              height={28}
              className="h-6 w-auto sm:h-7"
              priority
            />
          ) : showFullSvg ? (
            <Image
              src="/brand/logo-full.svg"
              alt={tCommon("brand")}
              width={140}
              height={28}
              className="h-6 w-auto sm:h-7"
              priority
            />
          ) : (
            <>
              <Image
                src="/brand/logo.png"
                alt={tCommon("brand")}
                width={28}
                height={28}
                className={cn(
                  "h-6 w-6 object-contain transition-all duration-300 sm:h-7 sm:w-7",
                  onDark && "brightness-0 invert"
                )}
                priority
              />
              <span
                className={cn(
                  "font-heading text-[17px] tracking-tight transition-colors duration-300 sm:text-xl",
                  onDark ? "text-white" : "text-twilight"
                )}
              >
                {tCommon("brand")}
              </span>
            </>
          )}
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-5">
          <nav
            aria-label="Main"
            className="hidden items-center gap-6 text-[14px] font-medium md:flex"
          >
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "group py-1 transition-colors duration-300",
                  onDark
                    ? "text-white/90 hover:text-surf"
                    : "text-twilight hover:text-teal"
                )}
              >
                <TextRoll label={item.label} />
              </Link>
            ))}
          </nav>

          <LanguageSwitch onDark={onDark} />

          <Magnetic>
            <Link
              href="/sell"
              className={cn(
                "group inline-flex h-9 shrink-0 items-center justify-center rounded-lg px-2.5 text-[12px] font-medium whitespace-nowrap transition-all duration-300 active:scale-[0.98] sm:h-10 sm:px-4 sm:text-[14px]",
                onDark
                  ? "border border-white/75 bg-transparent text-white hover:bg-white/10"
                  : "bg-twilight text-white hover:-translate-y-0.5 hover:bg-twilight/90 hover:shadow-[0_8px_20px_rgba(3,4,94,0.18)]"
              )}
            >
              <TextRoll label={tNav("cta")} />
            </Link>
          </Magnetic>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? tNav("closeMenu") : tNav("openMenu")}
            className={cn(
              "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-300 sm:h-10 sm:w-10 md:hidden",
              onDark
                ? "border-white/25 text-white hover:bg-white/10"
                : "border-twilight/15 text-twilight hover:bg-cyan-100"
            )}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile"
          className={cn(
            "border-b px-4 py-4 backdrop-blur-md md:hidden",
            onDark
              ? "border-white/15 bg-twilight/95 text-white"
              : "border-twilight/10 bg-bg/95 text-twilight"
          )}
        >
          <ul className="flex flex-col gap-3 text-[14px] font-medium">
            {navItems.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "block rounded-md px-2 py-1.5 transition-colors",
                    onDark ? "hover:bg-white/10" : "hover:bg-cyan-100"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </m.header>
  );
}
