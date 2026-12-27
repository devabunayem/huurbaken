"use client";

import Image from "next/image";
import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import { LinkUnderline } from "@/components/motion/LinkUnderline";
import { Reveal } from "@/components/motion/Reveal";
import { Link } from "@/i18n/navigation";
import { SHOW_FAQ } from "@/lib/config";
import { MOTION, useMotionProfile } from "@/lib/motion";

interface FooterProps {
  hasLogoWhite?: boolean;
}

export function Footer({ hasLogoWhite = false }: FooterProps) {
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const tFooter = useTranslations("footer");
  const { shouldReduceMotion, scaleDuration } = useMotionProfile();

  const links = [
    { href: { pathname: "/" as const, hash: "how-it-works" }, label: tNav("howItWorks") },
    { href: { pathname: "/" as const, hash: "references" }, label: tNav("references") },
    { href: "/map" as const, label: tNav("map") },
    ...(SHOW_FAQ
      ? [{ href: { pathname: "/" as const, hash: "faq" }, label: tNav("faq") }]
      : []),
    { href: "/contact" as const, label: tNav("contact") },
    { href: "/privacy" as const, label: tNav("privacy") },
  ];

  return (
    <footer data-surface="dark" className="dark-surface bg-twilight text-white">
      <div className="mx-auto max-w-[1200px] px-6 py-[72px] md:px-10">
        <div className="flex flex-col items-center gap-[28px] text-center">
          <Reveal>
            <Link href="/" className="inline-flex items-center gap-2.5">
              {hasLogoWhite ? (
                <>
                  <Image
                    src="/brand/logo-white.svg"
                    alt={tCommon("brand")}
                    width={32}
                    height={32}
                    className="h-8 w-8"
                  />
                  <span className="font-heading text-2xl text-white">
                    {tCommon("brand")}
                  </span>
                </>
              ) : (
                <>
                  <Image
                    src="/brand/logo.png"
                    alt={tCommon("brand")}
                    width={32}
                    height={32}
                    className="h-8 w-8 object-contain brightness-0 invert"
                  />
                  <span className="font-heading text-2xl text-white">
                    {tCommon("brand")}
                  </span>
                </>
              )}
            </Link>
          </Reveal>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center justify-center gap-[28px] text-[14px] text-white/90"
          >
            {links.map((item, idx) => (
              <Reveal key={item.label} delay={idx * 0.06}>
                <Link
                  href={item.href}
                  className="py-1 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-surf focus-visible:ring-offset-2 focus-visible:ring-offset-twilight"
                >
                  <LinkUnderline>{item.label}</LinkUnderline>
                </Link>
              </Reveal>
            ))}
          </nav>

          <Reveal delay={0.12}>
            <p className="font-body text-[13px] font-bold text-white">
              {tFooter("addressLabel")}
            </p>
            <p className="mt-1 font-body text-[14px] text-white/80">
              {tFooter("addressValue")}
            </p>
          </Reveal>

          <Reveal delay={0.18}>
            <p className="font-body text-[13px] font-bold text-white">
              {tFooter("contactLabel")}
            </p>
            <div className="mt-1 flex flex-col items-center gap-1 font-body text-[14px] text-white/80">
              <a
                href={`mailto:${tFooter("email")}`}
                className="transition-colors hover:text-white"
              >
                <LinkUnderline>{tFooter("email")}</LinkUnderline>
              </a>
              <a
                href={`tel:${tFooter("phone").replace(/\s+/g, "")}`}
                className="transition-colors hover:text-white"
              >
                <LinkUnderline>{tFooter("phone")}</LinkUnderline>
              </a>
            </div>
          </Reveal>
        </div>

        <div className="mt-[48px]">
          <m.div
            aria-hidden="true"
            initial={shouldReduceMotion ? { opacity: 0 } : { scaleX: 0 }}
            whileInView={shouldReduceMotion ? { opacity: 1 } : { scaleX: 1 }}
            viewport={{ once: true, margin: MOTION.viewport.margin }}
            transition={{ duration: scaleDuration(0.8), ease: MOTION.ease }}
            className="h-px w-full origin-left bg-white/15"
          />
          <div className="flex flex-col items-center justify-between gap-2 pt-6 font-body text-[12px] text-white/80 sm:flex-row">
            <p>{tFooter("copyright")}</p>
            <p>
              Design &amp; developed by{" "}
              <a
                href="https://abunayem.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-white transition-colors hover:text-cyan-100"
              >
                <LinkUnderline>Abu Nayem</LinkUnderline>
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
