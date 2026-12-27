"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary } from "@/lib/dictionaries";
import TranslateWidget from "./TranslateWidget";

interface NavChild {
  label: string;
  href: string;
}
interface NavGroup {
  label: string;
  href: string;
  children?: NavChild[];
}

export default function Header({ dict }: { dict: Dictionary }) {
  const pathname = usePathname();
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileOpenGroup, setMobileOpenGroup] = useState<string | null>(null);

  // Final nav architecture (2026-08-25): no top-level Farmer Advisory,
  // Farmer Voices, Video Library or Q&A tab — Knowledge Exchange
  // (still served at /field-evidence, see that page's own note on why the
  // URL didn't change) is the umbrella for all of those; /advisory,
  // /farmer-voices and /video-library remain live and linked from within
  // that page and the footer, just not from main nav.
  const groups: NavGroup[] = [
    { label: dict.nav.home, href: "/" },
    { label: dict.nav.science, href: "/science" },
    { label: dict.nav.papers, href: "/papers" },
    { label: dict.nav.fieldEvidence, href: "/field-evidence" },
    {
      label: dict.nav.crops,
      href: "/crops",
      children: [
        { label: dict.nav.allCrops, href: "/crops" },
        { label: dict.nav.machines, href: "/machines" },
        { label: dict.nav.resources, href: "/resources" },
      ],
    },
    // Author's handoff 2026-12-21 (crop-calculator-handoff.zip): the calculator is a main menu item.
    { label: dict.nav.cropCalculator, href: "/yield-calculator" },
    { label: dict.nav.books, href: "/books" },
    {
      label: dict.nav.aboutGroup,
      href: "/about",
      children: [
        { label: dict.nav.about, href: "/about" },
        { label: dict.nav.founder, href: "/founder" },
        { label: dict.nav.services, href: "/services" },
        { label: dict.nav.validation, href: "/validation" },
      ],
    },
  ];

  // A group counts as active if its own href matches, or if any of its
  // dropdown children do — so "Crops & Machinery" highlights on /machines
  // and /resources too, not only on /crops itself.
  const hrefMatches = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
  const isActive = (group: NavGroup) =>
    hrefMatches(group.href) || (group.children?.some((c) => hrefMatches(c.href)) ?? false);

  return (
    <header className="sticky top-0 z-50 bg-cream/95 shadow-sm backdrop-blur">
      {/* Tier 1 — utility bar: Translate | Ask | Contact. No generic
          site-wide search here by design (2026-08-25), each knowledge
          library (Knowledge Papers, Knowledge Exchange) provides its own
          contextual search on its own page instead. */}
      <div className="border-b-4 border-[#7cbf3f] bg-[#1c1c1e]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-1 px-3 py-3 min-[400px]:gap-2 min-[400px]:px-4 sm:gap-4 sm:px-6 min-[1000px]:py-1.5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <Link href="/" className="flex flex-none items-center" aria-label={`${dict.meta.siteName} home`}>
              <img
                src="/images/web/pedaver-logo-white.webp"
                width={373}
                height={128}
                alt={`${dict.meta.siteName}: The Transformative Producer`}
                className="h-8 w-auto sm:h-14 min-[1000px]:h-16"
              />
            </Link>
            <span className="h-6 w-px flex-none bg-white/15 sm:h-12" aria-hidden="true" />
            <Link href="/" className="flex flex-none items-center" aria-label="PQNK: The Science of Natural Farming">
              <img
                src="/images/web/pqnk-logo.webp"
                width={367}
                height={128}
                alt="PQNK: The Science of Natural Farming"
                className="h-8 w-auto sm:h-14 min-[1000px]:h-16"
              />
            </Link>
          </div>

          <div className="flex flex-none items-center gap-2 sm:gap-3">
            <TranslateWidget />

            {/* Ask PQNK: the PQNK Bot logo with a label, in the Translate style (author 2026-11-12, option B) */}
            <Link
              href="/ask"
              aria-label={dict.nav.ask}
              title={dict.nav.ask}
              className="group flex w-10 flex-none flex-col items-center justify-center"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full transition group-hover:bg-white/10">
                <img
                  src="/images/web/pqnk-bot-logo-128.webp"
                  alt=""
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-full transition group-hover:brightness-110"
                />
              </span>
              <span aria-hidden="true" className="-mt-1 whitespace-nowrap text-[10px] font-medium text-cream/70 group-hover:text-cream">
                {dict.nav.ask}
              </span>
            </Link>

            {/* Contact: envelope icon with a label, in the Translate style (author 2026-11-12) */}
            <Link
              href="/contact"
              aria-label={dict.nav.contact}
              title={dict.nav.contact}
              className="group hidden flex-none flex-col items-center justify-center sm:flex"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full text-cream/80 transition group-hover:bg-white/10 group-hover:text-cream">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
                </svg>
              </span>
              <span aria-hidden="true" className="-mt-1 whitespace-nowrap text-[10px] font-medium text-cream/70 group-hover:text-cream">
                {dict.nav.contact}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={dict.nav.menuLabel}
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-cream min-[1000px]:hidden"
            >
              {mobileOpen ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Tier 2 — main menu (desktop). Shows from 1000px wide (900px until
          2026-12-21, when "Crop Calculator" made it 8 items): labels stay on
          one line, spacing tightens below 1150px, and below 1000px the bar
          can't fit on one line, so the mobile drawer takes over there. */}
      <nav className="hidden min-[1000px]:block">
        <div className="mx-auto flex max-w-6xl items-stretch gap-0.5 px-4 sm:px-6 min-[1150px]:gap-1">
          {groups.map((group) => (
            <div
              key={group.label}
              className="relative"
              onMouseEnter={() => group.children && setOpenGroup(group.label)}
              onMouseLeave={() => setOpenGroup(null)}
              onFocus={() => group.children && setOpenGroup(group.label)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpenGroup(null);
              }}
            >
              <Link
                href={group.href}
                aria-current={isActive(group) ? "page" : undefined}
                aria-haspopup={group.children ? true : undefined}
                aria-expanded={group.children ? openGroup === group.label : undefined}
                className={`flex items-center gap-1 whitespace-nowrap border-b-2 px-2 py-3.5 text-sm font-semibold min-[1150px]:px-3.5 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary ${
                  isActive(group)
                    ? "border-accent text-primary-dark"
                    : "border-transparent text-ink-soft hover:border-accent/40 hover:text-primary-dark"
                }`}
              >
                {group.label}
                {group.children && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </Link>

              {group.children && openGroup === group.label && (
                <div className="absolute start-0 top-full z-50 min-w-52 overflow-hidden rounded-b-xl border border-border bg-card shadow-lg">
                  {group.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      aria-current={hrefMatches(child.href) ? "page" : undefined}
                      className={`block px-4 py-2.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary ${
                        hrefMatches(child.href)
                          ? "bg-primary/10 text-primary"
                          : "text-ink-soft hover:bg-primary/10 hover:text-primary"
                      }`}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </nav>

      {/* Mobile drawer — groups with children collapse to a tap-to-expand
          accordion (closed by default) so the menu isn't one long flat
          scroll; groups without children navigate straight away. */}
      {mobileOpen && (
        <div className="border-t border-border bg-card min-[1000px]:hidden">
          <nav className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
            {groups.map((group) => {
              const active = isActive(group);
              const expanded = mobileOpenGroup === group.label;
              return (
                <div key={group.label} className="border-b border-border py-1 last:border-b-0">
                  {group.children ? (
                    <button
                      type="button"
                      onClick={() => setMobileOpenGroup(expanded ? null : group.label)}
                      aria-expanded={expanded}
                      className={`flex w-full items-center justify-between gap-2 py-3 text-base font-semibold ${
                        active ? "text-primary" : "text-primary-dark"
                      }`}
                    >
                      {group.label}
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className={`flex-none transition-transform ${expanded ? "rotate-180" : ""}`}
                      >
                        <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  ) : (
                    <Link
                      href={group.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block py-3 text-base font-semibold ${active ? "text-primary" : "text-primary-dark"}`}
                    >
                      {group.label}
                    </Link>
                  )}
                  {group.children && expanded && (
                    <div className="mb-2 ms-1 flex flex-col gap-1 border-s-2 border-border ps-4">
                      {group.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setMobileOpen(false)}
                          className={`py-2.5 text-base ${
                            hrefMatches(child.href) ? "font-semibold text-primary" : "text-ink-soft hover:text-primary"
                          }`}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <div className="flex flex-col pt-2">
              <Link
                href="/ask"
                onClick={() => setMobileOpen(false)}
                className={`block py-3 text-base font-semibold ${
                  hrefMatches("/ask") ? "text-primary" : "text-primary-dark"
                }`}
              >
                {dict.nav.ask}
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className={`block py-3 text-base font-semibold ${
                  hrefMatches("/contact") ? "text-primary" : "text-primary-dark"
                }`}
              >
                {dict.nav.contact}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
