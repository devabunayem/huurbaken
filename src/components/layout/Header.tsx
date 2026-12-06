"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { m, useMotionValueEvent, useScroll } from "framer-motion";
import { useTranslations } from "next-intl";
import CardNav, { type CardNavItem } from "@/components/layout/CardNav";
import { Link } from "@/i18n/navigation";
import { SHOW_FAQ } from "@/lib/config";
import { MOTION, useMotionProfile } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { LanguageSwitch } from "./LanguageSwitch";

interface HeaderProps {
  hasLogoFull?: boolean;
  hasLogoWhite?: boolean;
}

function CardNavLink({
  href,
  className,
  children,
  ...rest
}: {
  href: string;
  className?: string;
  children: ReactNode;
  [key: string]: unknown;
}) {
  if (
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("http")
  ) {
    return (
      <a href={href} className={className} {...rest}>
        {children}
      </a>
    );
  }

  if (href.startsWith("/#")) {
    return (
      <Link
        href={{ pathname: "/", hash: href.slice(2) }}
        className={className}
        {...rest}
      >
        {children}
      </Link>
    );
  }

  const staticHref =
    href === "/sell" ||
    href === "/about" ||
    href === "/contact" ||
    href === "/privacy"
      ? href
      : "/";

  return (
    <Link href={staticHref} className={className} {...rest}>
      {children}
    </Link>
  );
}

export function Header({ hasLogoFull = false, hasLogoWhite = false }: HeaderProps) {
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const tFooter = useTranslations("footer");
  const { shouldReduceMotion, scaleDuration } = useMotionProfile();

  const [onDark, setOnDark] = useState(false);
  const [heroPinned, setHeroPinned] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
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

  const items: CardNavItem[] = [
    {
      label: tNav("cardNav.sellTitle"),
      description: tNav("cardNav.sellDesc"),
      bgColor: "#CAF0F8",
      textColor: "#03045E",
      links: [
        { label: tNav("howItWorks"), href: "/#how-it-works" },
        { label: tNav("cta"), href: "/sell" },
      ],
    },
    {
      label: tNav("cardNav.aboutTitle"),
      description: tNav("cardNav.aboutDesc"),
      bgColor: "#0077B6",
      textColor: "#FFFFFF",
      links: [
        { label: tNav("references"), href: "/#references" },
        ...(SHOW_FAQ ? [{ label: tNav("faq"), href: "/#faq" }] : []),
        { label: tNav("about"), href: "/about" },
      ],
    },
    {
      label: tNav("cardNav.contactTitle"),
      description: tNav("cardNav.contactDesc"),
      bgColor: "#03045E",
      textColor: "#FFFFFF",
      links: [
        { label: tNav("cardNav.contactPage"), href: "/contact" },
        { label: tFooter("email"), href: `mailto:${tFooter("email")}` },
        {
          label: tFooter("phone"),
          href: `tel:${tFooter("phone").replace(/\s+/g, "")}`,
        },
      ],
    },
  ];

  const showWhiteSvg = onDark && hasLogoWhite;
  const showFullSvg = !onDark && hasLogoFull;

  const logoElement = showWhiteSvg ? (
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
    <span className="inline-flex items-center gap-1.5 sm:gap-2">
      <Image
        src="/brand/logo.png"
        alt=""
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
          "font-heading text-[18px] tracking-tight transition-colors duration-300 sm:text-[21px]",
          onDark ? "text-white" : "text-twilight"
        )}
      >
        {tCommon("brand")}
      </span>
    </span>
  );

  return (
    <m.header
      data-surface={onDark ? "dark" : "light"}
      initial={false}
      animate={{
        y: hidden ? "-120%" : 0,
      }}
      transition={{
        y: {
          duration: hidden ? 0.35 : scaleDuration(MOTION.duration.base),
          ease: MOTION.ease,
        },
      }}
      className="pointer-events-none sticky top-0 z-40 h-16 px-3 pt-2.5 sm:px-6 sm:pt-3"
    >
      <div className="pointer-events-auto mx-auto w-full max-w-[960px]">
        <CardNav
          logo={logoElement}
          logoAlt={tCommon("brand")}
          logoHref="/"
          items={items}
          cta={{ label: tNav("cta"), href: "/sell" }}
          rightExtra={<LanguageSwitch onDark={onDark} />}
          theme={onDark ? "dark" : "light"}
          surface="glass"
          openOn="click"
          cardEffect="rise"
          maxWidth={960}
          menuText={tNav("menuWord")}
          closeText={tNav("closeWord")}
          open={menuOpen}
          onOpenChange={setMenuOpen}
          linkComponent={CardNavLink}
        />
      </div>
    </m.header>
  );
}
