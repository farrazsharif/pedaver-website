import { KE_WITH_FULL_TEXT } from "@/lib/content/keFullText";
import fs from "fs";
import path from "path";
import Link from "next/link";
import dict from "@/lib/dictionaries";
import { flagshipCrops } from "@/lib/content/crops";
import { cropImages } from "@/lib/content/cropImages";
import { cropWebImage } from "@/lib/cropWebImage";
import { videos } from "@/lib/content/videos";
import { papers, formatKpNumber } from "@/lib/content/papers";
import { fieldEvidence, formatFeNumber } from "@/lib/content/fieldEvidence";
import { books, getPublishedChapters, getChapterDisplayLabel } from "@/lib/content/books";
import Section from "@/components/Section";
import VideoEmbed from "@/components/VideoEmbed";
import TrackedExternalChannelLink from "@/components/analytics/TrackedExternalChannelLink";
import { buildMetadata, SITE_URL, SITE_NAME } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "PQNK Natural Ecosystem Science of Production Agriculture | Pedaver",
  description:
    "PQNK is the natural ecosystem science of production agriculture: four governing principles, a documented transition from degraded soil to a sustained closed loop, and field evidence across 20+ crops in Pakistan.",
  path: "",
});

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"]);

function loadFarmerVoicePreview(count: number): string[] {
  const dir = path.join(process.cwd(), "public", "farmer-voices");
  const files = fs.readdirSync(dir).filter((f) => IMAGE_EXTENSIONS.has(path.extname(f).toLowerCase()));
  return files.sort().reverse().slice(0, count).map((f) => `/farmer-voices/${f}`);
}

const evidenceVideoIds = ["r1iN4iRsTmE", "xzORUOK79v4"];
const featuredVideoId = "X2HHUcARW_g";
const storyVideoId = "bpmGRdrccH4";

type NewArrival = {
  key: string;
  badge: string;
  title: string;
  href: string;
  external?: boolean;
};

type NewArrivalGroup = {
  key: string;
  label: string;
  href: string;
  items: NewArrival[];
};

/**
 * Newest item of each content type, using each type's own reliable
 * recency signal (permanent, arrival-ordered KP/FE numbers; explicit
 * publishedDate for chapters) rather than a single merged date sort —
 * Field Evidence records don't reliably carry a `date`, so cross-type
 * date comparison isn't trustworthy. Grouped by category, each under its
 * own banner, rather than flattened into one undifferentiated list.
 */
function getNewArrivalGroups(): NewArrivalGroup[] {
  const groups: NewArrivalGroup[] = [];

  // Highest KP numbers, not the last two entries: a paper can be added out of number order (KP-217 after KP-218).
  const latestPapers = [...papers].sort((a, b) => b.kpNumber - a.kpNumber).slice(0, 2).map((p) => ({
    key: `kp-${p.kpNumber}`,
    badge: formatKpNumber(p.kpNumber),
    title: p.title,
    href: `/papers/${p.slug}`,
  }));
  if (latestPapers.length > 0) {
    groups.push({ key: "papers", label: "Knowledge Papers", href: "/papers", items: latestPapers });
  }

  const latestFieldEvidence = fieldEvidence
    .filter((f) => f.sourceUrl)
    .slice(-2)
    .reverse()
    .map((f) => ({
      key: `fe-${f.feNumber}`,
      badge: formatFeNumber(f.feNumber),
      title: f.title,
      // Records with their full text open on their own page (Listen works there); the rest open the video or PDF.
      ...(KE_WITH_FULL_TEXT.includes(f.feNumber)
        ? { href: `/field-evidence/${formatFeNumber(f.feNumber).toLowerCase()}/` }
        : { href: f.sourceUrl!, external: true }),
    }));
  if (latestFieldEvidence.length > 0) {
    groups.push({ key: "field-evidence", label: "Knowledge Exchange", href: "/field-evidence", items: latestFieldEvidence });
  }

  const chapterEntries = books
    .flatMap((book) => getPublishedChapters(book).map((chapter) => ({ book, chapter })))
    .filter(({ chapter }) => chapter.publishedDate)
    .sort((a, b) => (b.chapter.publishedDate! > a.chapter.publishedDate! ? 1 : -1))
    .slice(0, 2);
  if (chapterEntries.length > 0) {
    const book = chapterEntries[0].book;
    const latestChapters = chapterEntries.map(({ chapter }) => {
      return {
        key: `chapter-${chapter.chapterId}`,
        badge: getChapterDisplayLabel(book, chapter.chapterId) ?? "Book Chapter",
        title: chapter.title,
        href: `/books/${book.bookId}/${chapter.chapterId}`,
      };
    });
    groups.push({ key: "book-chapters", label: book.title, href: `/books/${book.bookId}`, items: latestChapters });
  }

  return groups;
}

export default function HomePage() {
  const h = dict.home;
  const evidenceVideos = videos.filter((v) => evidenceVideoIds.includes(v.videoId));
  const featuredVideo = videos.find((v) => v.videoId === featuredVideoId);
  const storyVideo = videos.find((v) => v.videoId === storyVideoId);
  const voicePreview = loadFarmerVoicePreview(3);
  const newArrivalGroups = getNewArrivalGroups();

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: `${SITE_NAME} | PQNK`,
    url: SITE_URL,
    description:
      "PQNK is the natural ecosystem science of production agriculture: four governing principles, a documented transition from degraded soil to a sustained closed loop, and field evidence across 20+ crops in Pakistan.",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      {/* 1. HERO — establishes what PQNK is, not a crop-promotion carousel */}
      <section className="relative flex min-h-[520px] items-center overflow-hidden text-cream sm:min-h-[600px]">
        <img
          src="/images/web/wheat-field-sunrise.webp"
          srcSet="/images/web/wheat-field-sunrise-1100.webp 1100w, /images/web/wheat-field-sunrise.webp 1564w"
          sizes="100vw"
          fetchPriority="high"
          alt="A lush green PQNK wheat field at sunrise"
          className="absolute inset-0 h-full w-full object-cover brightness-110 saturate-125"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/45 to-black/20" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-20 text-center sm:px-6">
          <h1 className="mx-auto max-w-4xl leading-none">
            <span
              className="block text-7xl font-extrabold tracking-tight text-accent-light sm:text-9xl lg:text-[6.9rem]"
              style={{ textShadow: "0 4px 24px rgba(0,0,0,0.6), 0 2px 6px rgba(0,0,0,0.5)" }}
            >
              {h.hero.eyebrow}
            </span>
            <span className="mt-5 block text-2xl font-bold leading-snug sm:text-3xl">{h.hero.title}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg font-medium text-cream/95">{h.hero.institutional}</p>
          <p className="mt-3 text-lg italic text-cream/90">{h.hero.supporting}</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/science"
              className="inline-block rounded-full bg-accent px-8 py-3.5 text-base font-semibold text-cream shadow-sm transition hover:bg-accent-light hover:text-ink"
            >
              {h.hero.ctaPrimary}
            </Link>
            <a
              href="#field-evidence"
              className="inline-block rounded-full border border-cream/40 px-8 py-3.5 text-base font-semibold text-cream transition hover:border-cream/70 hover:bg-cream/10"
            >
              {h.hero.ctaSecondary}
            </a>
          </div>
        </div>
      </section>

      {/* ASK PQNK — the PQNK Bot, right after the hero (author 2026-11-12). Links to /ask; no chat widget on the home page itself. */}
      <section id="ask-pqnk" className="border-b-4 border-[#7cbf3f] bg-[#1c1c1e] text-cream">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 py-10 text-center sm:flex-row sm:gap-8 sm:px-6 sm:text-left">
          <Link href="/ask" className="flex-none" aria-label={dict.nav.ask}>
            <img src="/images/web/pqnk-bot-logo-320.webp" alt="PQNK Bot" width={160} height={160} loading="lazy" className="h-32 w-32 sm:h-40 sm:w-40" />
          </Link>
          <div>
            <h2 className="text-2xl font-bold text-[#a8e06a] sm:text-3xl">{dict.ask.homeTitle}</h2>
            <p className="mt-3 text-base text-cream/90">{dict.ask.homeText}</p>
            <Link
              href="/ask"
              className="mt-5 inline-block rounded-full bg-[#7cbf3f] px-7 py-3 text-base font-semibold text-[#1c1c1e] shadow-sm transition hover:brightness-110"
            >
              {dict.ask.homeButton} →
            </Link>
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS — small, glanceable panel for a returning visitor to spot
          recently published content without digging through each listing.
          Grouped under a banner per category (Knowledge Papers, Knowledge
          Exchange, book chapters) rather than one flat, undifferentiated list. */}
      {newArrivalGroups.length > 0 && (
        <Section id="new-arrivals" className="!py-8">
          <div className="mx-auto max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-dark">New on Pedaver</p>
            <div className="mt-4 space-y-6">
              {newArrivalGroups.map((group) => (
                <div key={group.key}>
                  <Link
                    href={group.href}
                    className="group flex items-center justify-between rounded-lg bg-primary-dark px-4 py-2.5 text-cream transition hover:bg-primary"
                  >
                    <span className="text-sm font-bold leading-snug sm:text-base">{group.label}</span>
                    <span className="flex-none text-xs font-semibold uppercase tracking-wide text-cream/80 group-hover:text-cream">
                      See all →
                    </span>
                  </Link>
                  <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                    {group.items.map((item) => (
                      <li key={item.key}>
                        <Link
                          href={item.href}
                          target={item.external ? "_blank" : undefined}
                          rel={item.external ? "noopener noreferrer" : undefined}
                          className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                          <span className="mt-0.5 flex-none rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-primary">
                            {item.badge}
                          </span>
                          <span className="text-sm font-medium leading-snug text-ink group-hover:text-primary">
                            {item.title}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {/* Videos (2026-10-14, author: the videos page should be reached from a button "prominently placed just below
                New on Pedaver"; it is not in the main menu). */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link
                href="/videos"
                className="group flex items-center justify-between gap-3 rounded-xl bg-accent px-5 py-4 text-cream shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-md"
              >
                <span className="flex items-center gap-3">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="flex-none">
                    <path d="M23 12s0-3.2-.4-4.7a2.5 2.5 0 0 0-1.7-1.7C19.4 5.2 12 5.2 12 5.2s-7.4 0-8.9.4A2.5 2.5 0 0 0 1.4 7.3C1 8.8 1 12 1 12s0 3.2.4 4.7a2.5 2.5 0 0 0 1.7 1.7c1.5.4 8.9.4 8.9.4s7.4 0 8.9-.4a2.5 2.5 0 0 0 1.7-1.7C23 15.2 23 12 23 12zM9.8 15.3V8.7l5.7 3.3-5.7 3.3z" />
                  </svg>
                  <span>
                    <span className="block text-base font-bold leading-snug">Videos: Lectures & Testimonials</span>
                    <span className="block text-sm text-cream">Knowledge videos, machines and farmer stories</span>
                  </span>
                </span>
                <span className="flex-none text-lg font-bold" aria-hidden="true">→</span>
              </Link>
              <Link
                href="/video-library"
                className="group flex items-center justify-between gap-3 rounded-xl bg-accent px-5 py-4 text-cream shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-md"
              >
                <span className="flex items-center gap-3">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="flex-none">
                    <path d="M23 12s0-3.2-.4-4.7a2.5 2.5 0 0 0-1.7-1.7C19.4 5.2 12 5.2 12 5.2s-7.4 0-8.9.4A2.5 2.5 0 0 0 1.4 7.3C1 8.8 1 12 1 12s0 3.2.4 4.7a2.5 2.5 0 0 0 1.7 1.7c1.5.4 8.9.4 8.9.4s7.4 0 8.9-.4a2.5 2.5 0 0 0 1.7-1.7C23 15.2 23 12 23 12zM9.8 15.3V8.7l5.7 3.3-5.7 3.3z" />
                  </svg>
                  <span>
                    <span className="block text-base font-bold leading-snug">Video Library (Urdu)</span>
                    <span className="block text-sm text-cream">Lectures and field guidance by topic</span>
                  </span>
                </span>
                <span className="flex-none text-lg font-bold" aria-hidden="true">→</span>
              </Link>
              {/* Farmers Training (2026-11-27, author: "Yes, add it"; its own section, not in the header menu). */}
              <Link
                href="/farmers-training"
                className="group flex items-center justify-between gap-3 rounded-xl bg-primary-dark px-5 py-4 text-cream shadow-sm transition hover:-translate-y-0.5 hover:bg-primary hover:shadow-md sm:col-span-2"
              >
                <span className="flex items-center gap-3">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none">
                    <path d="M2 9l10-5 10 5-10 5-10-5z" />
                    <path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
                    <path d="M22 9v6" />
                  </svg>
                  <span>
                    <span className="block text-base font-bold leading-snug">PQNK Farmers Training</span>
                    <span className="block text-sm text-cream">
                      Asif Sharif&apos;s training sessions in the language of the field, with English transcripts
                    </span>
                  </span>
                </span>
                <span className="flex-none text-lg font-bold" aria-hidden="true">→</span>
              </Link>
              {/* Crop Prices (2026-11-26, author: a tool, never in the header menu; given a prominent button here
                  instead, below New on Pedaver, as the videos are). */}
              <Link
                href="/crop-prices"
                className="group flex items-center justify-between gap-3 rounded-xl bg-primary px-5 py-4 text-cream shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-md sm:col-span-2"
              >
                <span className="flex items-center gap-3">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none">
                    <path d="M3 3v18h18" />
                    <path d="M7 15l4-4 3 3 6-6" />
                    <path d="M15 8h5v5" />
                  </svg>
                  <span>
                    <span className="block text-base font-bold leading-snug">Crop Prices: Today&apos;s Mandi Rates</span>
                    <span className="block text-sm text-cream">
                      Wholesale and retail rates in Punjab markets, price trends and the year&apos;s top 10, in English and Urdu
                    </span>
                  </span>
                </span>
                <span className="flex-none text-lg font-bold" aria-hidden="true">→</span>
              </Link>
              {/* Crop Yield Calculator (2026-12-21): a tool, like Crop Prices, never in the header menu. */}
              <Link
                href="/yield-calculator"
                className="group flex items-center justify-between gap-3 rounded-xl bg-primary px-5 py-4 text-cream shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-md sm:col-span-2"
              >
                <span className="flex items-center gap-3">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none">
                    <rect x="4" y="2" width="16" height="20" rx="2" />
                    <path d="M8 6h8" />
                    <path d="M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h4" />
                  </svg>
                  <span>
                    <span className="block text-base font-bold leading-snug">Crop Yield Calculator</span>
                    <span className="block text-sm text-cream">
                      Count across the bed and estimate your yield per acre and for the whole field, for any crop
                    </span>
                  </span>
                </span>
                <span className="flex-none text-lg font-bold" aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </Section>
      )}

      {/* WATCH THE STORY — the full PQNK narrative, prominently placed right after the hero */}
      {storyVideo && (
        <Section id="watch-the-story">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-dark">{h.story.eyebrow}</p>
            <h2 className="mt-3 text-3xl font-bold text-primary-dark">{h.story.title}</h2>
            <p className="mt-4 text-lg text-ink-soft">{h.story.body}</p>
          </div>
          <div className="mx-auto mt-10 max-w-3xl">
            <VideoEmbed
              videoId={storyVideo.videoId}
              title={storyVideo.title}
              context="video-library"
              contextId={storyVideo.videoId}
            />
          </div>
        </Section>
      )}

      {/* 2. WHERE SHOULD YOU GO NEXT — moved up from the foot of the page so a
          visitor can self-route by audience before reading the full
          narrative below, rather than only discovering it after scrolling
          past eight other sections. */}
      <Section id="knowledge-pathways" muted>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-dark">{h.pathways.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold text-primary-dark">{h.pathways.title}</h2>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {h.pathways.cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-sm font-semibold uppercase tracking-wide text-accent-dark">{card.audience}</span>
              <h3 className="mt-2 text-lg font-bold text-primary-dark group-hover:text-primary">{card.label}</h3>
              <p className="mt-2 flex-1 text-base leading-relaxed text-ink-soft">
                {card.body.replace("{count}", String(papers.length))}
              </p>
              <span className="mt-4 inline-block text-base font-semibold text-accent">{card.cta} →</span>
            </Link>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center">
          <span className="text-base font-semibold text-ink-soft">{h.pathways.secondaryTitle}</span>
          {h.pathways.secondaryLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-base font-semibold text-primary underline underline-offset-4">
              {link.label}
            </Link>
          ))}
        </div>
      </Section>

      {/* 3. WHY PQNK WAS NECESSARY */}
      <Section id="why-necessary">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-dark">{h.whyNecessary.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold text-primary-dark sm:text-4xl">{h.whyNecessary.title}</h2>
          <p className="mt-4 text-lg text-ink-soft">{h.whyNecessary.intro}</p>
        </div>
        <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-2 gap-y-3">
          {h.whyNecessary.chain.map((step, i) => (
            <span key={step} className="flex items-center gap-2">
              <span className="rounded-full border border-border bg-card px-4 py-2 text-base font-medium text-ink">
                {step}
              </span>
              {i < h.whyNecessary.chain.length - 1 && (
                <span aria-hidden="true" className="text-accent">
                  →
                </span>
              )}
            </span>
          ))}
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-center text-base font-medium text-ink-soft">
          {h.whyNecessary.closing}
        </p>
      </Section>

      {/* 4. THE FOUR PRINCIPLES OF PQNK */}
      <section id="four-principles" className="bg-primary-dark text-cream">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-accent-light">
              {h.principles.eyebrow}
            </p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{h.principles.title}</h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {h.principles.items.map((principle, i) => (
              <div key={principle.name} className="rounded-2xl border border-cream/15 bg-cream/[0.06] p-6">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/25 text-sm font-bold text-accent-light">
                  {i + 1}
                </div>
                <h3 className="mt-4 text-lg font-bold text-cream">{principle.name}</h3>
                <p className="mt-2 text-base leading-relaxed text-cream/90">{principle.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/science" className="text-sm font-semibold text-accent-light underline underline-offset-4">
              Explore the Science Behind PQNK →
            </Link>
          </div>
        </div>
      </section>

      {/* 5. THE PQNK JOURNEY */}
      <Section id="pqnk-journey" muted>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-dark">{h.journey.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold text-primary-dark">{h.journey.title}</h2>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-4">
          {h.journey.stages.map((stage, i) => (
            <div key={stage.title} className="relative rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-primary text-sm font-bold text-cream">
                  {i + 1}
                </div>
                <p className="text-sm font-semibold uppercase tracking-wide text-accent-dark">{stage.label}</p>
              </div>
              <h3 className="mt-4 text-lg font-bold text-primary-dark">{stage.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-ink-soft">{stage.body}</p>
              {"steps" in stage && stage.steps && (
                <ul className="mt-3 space-y-1.5">
                  {stage.steps.map((step) => (
                    <li key={step} className="flex gap-2 text-sm leading-relaxed text-ink-soft">
                      <span aria-hidden="true" className="mt-0.5 text-accent">•</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/science/transition" className="text-sm font-semibold text-primary underline underline-offset-4">
            Understand the PQNK Transition →
          </Link>
        </div>
      </Section>

      {/* 6. WHAT PQNK CHANGES */}
      <Section id="what-changes">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-dark">{h.changes.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold text-primary-dark">{h.changes.title}</h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {h.changes.areas.map((area) => (
            <div key={area.name} className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold text-primary-dark">{area.name}</h3>
              <p className="mt-2 text-base leading-relaxed text-ink-soft">{area.body}</p>
              {"stat" in area && area.stat && (
                <p className="mt-4 border-t border-border pt-4">
                  <span className="block text-2xl font-extrabold text-primary">{area.stat}</span>
                  <span className="text-sm text-ink-soft">{area.statLabel}</span>
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center">
          <Link href="/science" className="text-base font-semibold text-primary underline underline-offset-4">
            Explore PQNK Science →
          </Link>
          <Link href="/machines" className="text-base font-semibold text-primary underline underline-offset-4">
            {h.changes.machinesNote} →
          </Link>
        </div>
      </Section>

      {/* 7. FIELD EVIDENCE */}
      <Section id="field-evidence" muted>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-dark">{h.evidence.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold text-primary-dark">{h.evidence.title}</h2>
          <p className="mt-4 text-lg text-ink-soft">{h.evidence.subtitle}</p>
        </div>

        {/* Quantified example + testimony */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-8">
            <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold uppercase tracking-wide text-primary">
              {h.evidence.quantifiedType}
            </span>
            <div className="mt-4 text-4xl font-extrabold text-primary">{h.evidence.quantifiedValue}</div>
            <p className="mt-2 text-base leading-relaxed text-ink-soft">{h.evidence.quantifiedLabel}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-8">
            <span className="inline-block rounded-full bg-accent/15 px-3 py-1 text-sm font-semibold uppercase tracking-wide text-accent-dark">
              {h.evidence.testimonyType}
            </span>
            <blockquote className="mt-4 text-lg font-medium leading-snug text-primary-dark">
              {h.evidence.testimonyQuote}
            </blockquote>
            <p className="mt-3 text-base text-ink-soft">{h.evidence.testimonyAttribution}</p>
          </div>
        </div>

        {/* Featured engineering video — silent, looping */}
        {featuredVideo && (
          <div className="mt-10">
            <h3 className="mb-4 flex items-center gap-3 text-base font-semibold uppercase tracking-wide text-ink-soft">
              {h.evidence.featuredVideoTitle}
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-semibold text-primary">
                {h.evidence.videosType}
              </span>
            </h3>
            <VideoEmbed videoId={featuredVideo.videoId} title={featuredVideo.title} autoplay />
            <p className="mt-3 text-base font-medium text-ink">{featuredVideo.title}</p>
          </div>
        )}

        {/* Field documentation videos */}
        {evidenceVideos.length > 0 && (
          <div className="mt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <h3 className="flex items-center gap-3 text-base font-semibold uppercase tracking-wide text-ink-soft">
                {h.evidence.videosTitle}
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-semibold text-primary">
                  {h.evidence.videosType}
                </span>
              </h3>
              <Link href="/video-library" className="text-base font-semibold text-primary underline underline-offset-4">
                {h.evidence.videosCta} →
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {evidenceVideos.map((video) => (
                <div key={video.videoId}>
                  <VideoEmbed videoId={video.videoId} title={video.title} />
                  <p className="mt-3 text-base font-medium text-ink">{video.title}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Farmer Voices preview */}
        {voicePreview.length > 0 && (
          <div className="mt-10">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-3 text-base font-semibold uppercase tracking-wide text-ink-soft">
                {h.evidence.farmerVoicesTitle}
                <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-sm font-semibold text-accent-dark">
                  {h.evidence.farmerVoicesType}
                </span>
              </h3>
              <Link href="/farmer-voices" className="text-base font-semibold text-primary underline underline-offset-4">
                {h.evidence.farmerVoicesCta} →
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {voicePreview.map((src) => (
                <Link
                  key={src}
                  href="/farmer-voices"
                  className="block overflow-hidden rounded-xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <img src={src} alt="A farmer's message from a PQNK WhatsApp learning group" className="h-40 w-full object-cover sm:h-48" loading="lazy" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/field-evidence"
            className="inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-cream shadow-sm transition hover:bg-primary-dark"
          >
            Browse the full Field Evidence Library →
          </Link>
        </div>
      </Section>

      {/* 8. ONE PQNK SYSTEM, EVERY CROP */}
      <Section id="every-crop">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-dark">{h.everyCrop.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold text-primary-dark">{h.everyCrop.title}</h2>
          <p className="mt-4 text-lg text-ink-soft">{h.everyCrop.body}</p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {flagshipCrops.map((crop) => (
            <Link
              key={crop.slug}
              href={`/crops/${crop.slug}`}
              className="group overflow-hidden rounded-2xl border border-border bg-cream shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="h-44 w-full overflow-hidden">
                <img
                  src={cropWebImage(cropImages[crop.slug], "card")}
                  alt={crop.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-primary-dark group-hover:text-primary">{crop.name}</h3>
                <p className="mt-2 text-base text-ink-soft">{crop.blurb}</p>
                <span className="mt-4 inline-block text-base font-semibold text-accent">{dict.crops.viewGuide} →</span>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link href="/crops" className="text-base font-semibold text-primary underline underline-offset-4">
            {h.everyCrop.viewAll} →
          </Link>
        </div>
      </Section>

      {/* 9. STAY CONNECTED */}
      <Section id="stay-connected" className="!py-0">
        <div className="relative overflow-hidden rounded-3xl px-6 py-14 text-cream sm:px-12">
          <img src="/images/web/cereal-green.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-primary-dark/90" />
          <div className="relative flex flex-col items-center text-center">
            <div className="grid grid-cols-2 gap-6 border-b border-cream/15 pb-10 md:grid-cols-4">
              {h.stayConnected.communityStats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl font-extrabold text-accent-light sm:text-3xl">{stat.value}</div>
                  <div className="mt-1 text-sm text-cream/90">{stat.label}</div>
                </div>
              ))}
            </div>

            <h2 className="mt-10 text-3xl font-bold">{h.stayConnected.title}</h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-cream/95">{h.stayConnected.body}</p>
            <TrackedExternalChannelLink
              href="https://wa.me/923250064442"
              label="WhatsApp: PQNK Learning Groups"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-8 py-3 text-sm font-semibold text-cream transition hover:bg-accent-light hover:text-ink"
            >
              {h.stayConnected.whatsappButton}
            </TrackedExternalChannelLink>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-cream/15 pt-8">
              <span className="text-base font-semibold text-cream/90">{h.stayConnected.linksTitle}</span>
              {h.stayConnected.links.map((link) => (
                <Link key={link.href} href={link.href} className="text-base font-semibold text-accent-light underline underline-offset-4">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
