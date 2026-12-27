import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fieldEvidence, formatFeNumber, parseFeQuery, getFieldEvidenceByFeNumber, youTubeThumbnail } from "@/lib/content/fieldEvidence";
import Section from "@/components/Section";
import ShareButton from "@/components/ShareButton";
import { buildMetadata, SITE_URL } from "@/lib/seo";
import { EvidenceCard } from "../FieldEvidenceBrowser";
import PageReadAloud from "@/components/PageReadAloud";
import ChapterBody from "@/app/books/[bookId]/[chapterId]/ChapterBody";
import ReadAloud from "@/app/books/[bookId]/[chapterId]/ReadAloud";
import { buildChapterSpeech } from "@/lib/content/chapterSpeech";
import { KE_BODIES } from "@/lib/content/keBodies";

// One page per Knowledge Exchange record (2026-11-25), e.g. /field-evidence/ke-067/.
// Its reason to exist is the shared link: WhatsApp and other apps show the record's own
// title, summary and video picture, instead of the general Knowledge Exchange heading.

export const dynamicParams = false;

export async function generateStaticParams() {
  return fieldEvidence.map((fe) => ({ ke: formatFeNumber(fe.feNumber).toLowerCase() }));
}

function find(ke: string) {
  const n = parseFeQuery(ke);
  return n === null ? undefined : getFieldEvidenceByFeNumber(n);
}

function shortSummary(text: string) {
  return text.length <= 200 ? text : `${text.slice(0, 197).replace(/\s+\S*$/, "")}…`;
}

export async function generateMetadata({ params }: { params: Promise<{ ke: string }> }): Promise<Metadata> {
  const { ke } = await params;
  const fe = find(ke);
  if (!fe) return {};
  const pic = fe.clippingImage ?? youTubeThumbnail(fe) ?? undefined;
  return buildMetadata({
    title: `${formatFeNumber(fe.feNumber)}: ${fe.title}`,
    description: shortSummary(fe.summary),
    path: `/field-evidence/${ke}`,
    image: pic && pic.startsWith("/") ? `${SITE_URL}${pic}` : pic,
  });
}

export default async function KnowledgeExchangeRecordPage({ params }: { params: Promise<{ ke: string }> }) {
  const { ke } = await params;
  const fe = find(ke);
  if (!fe) notFound();
  const title = `${formatFeNumber(fe.feNumber)}: ${fe.title}`;
  // Records published as a PDF also carry their full text here, with Listen (keBodies.ts); the rest read the summary.
  const body = KE_BODIES[fe.feNumber];
  const pic = fe.clippingImage ?? youTubeThumbnail(fe) ?? undefined;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: fe.title,
    description: fe.summary,
    identifier: formatFeNumber(fe.feNumber),
    about: { "@id": `${SITE_URL}/#pqnk` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    url: `${SITE_URL}/field-evidence/${ke}/`,
    ...(pic ? { image: pic.startsWith("/") ? `${SITE_URL}${pic}` : pic } : {}),
    ...(fe.date ? { datePublished: fe.date } : {}),
  };
  return (
    <Section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <div className="mx-auto max-w-2xl">
        <p className="text-sm">
          <Link href="/field-evidence" className="font-semibold text-primary underline underline-offset-4">
            ← Knowledge Exchange
          </Link>
        </p>
        {!body && <PageReadAloud align="start" />}
        <div className="mt-6">
          <EvidenceCard fe={fe} recordLink={false} />
        </div>
        {body && (
          <div id="full-text" className="mt-10 scroll-mt-24 border-t border-border pt-8 [overflow-wrap:anywhere]">
            <h2 className="text-xl font-bold text-primary-dark">Full Text</h2>
            <div className="no-print mt-4 mb-6">
              <ReadAloud segments={buildChapterSpeech({ title: fe.title, body })} noun="page" />
            </div>
            <ChapterBody blocks={body} imageBase="/field-evidence" />
          </div>
        )}
        <div className="no-print mt-6 flex flex-wrap gap-3">
          <ShareButton
            title={title}
            path={`/field-evidence/${ke}/`}
            className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-primary-dark shadow-sm transition hover:bg-primary-light/10"
          />
        </div>
      </div>
    </Section>
  );
}
