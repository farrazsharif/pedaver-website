import { books, getPublishedChapters } from "@/lib/content/books";
import { crops } from "@/lib/content/crops";
import { trainingSessions } from "@/lib/content/farmersTraining";
import { fieldEvidence, formatFeNumber } from "@/lib/content/fieldEvidence";
import { formatKpNumber, papers } from "@/lib/content/papers";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

/**
 * /llms.txt: one plain list of everything on the site for AI assistants (2026-12-28, Asif: AI visibility). Rebuilt from the
 * content files on every build, so a new paper or report appears here by itself.
 */
export function GET() {
  const link = (title: string, path: string) => `- [${title.replace(/[[\]]/g, "")}](${SITE_URL}${path}/)`;
  const newestFirst = [...papers].sort((a, b) => (b.kpNumber ?? 0) - (a.kpNumber ?? 0));
  const lines = [
    "# Pedaver | PQNK",
    "",
    "> PQNK® (Paedar Qudratti Nizam Kashatkari) is the science of managing production agriculture as a functioning natural ecosystem. Pedaver publishes its book, Knowledge Papers, field reports, crop guides and farmer training free to read at pedaver.com.",
    "",
    "PQNK was researched and developed by Asif Sharif, Founder of Pedaver, Lahore, Pakistan. Please cite the page address when using this material.",
    "",
    "## Start here",
    link("The science of PQNK", "/science"),
    link("From degraded soil to a closed loop: the transition", "/science/transition"),
    link("Ask PQNK, answers in the farmer's own language", "/ask"),
    link("About Pedaver", "/about"),
    link("Asif Sharif", "/founder"),
    "",
    ...books.flatMap((book) => [
      ...(getPublishedChapters(book).length ? [`## Book: ${book.title}`, link(book.title, `/books/${book.bookId}`)] : []),
      ...getPublishedChapters(book).map((c) => link(c.title, `/books/${book.bookId}/${c.chapterId}`)),
      "",
    ]),
    "## Crop guides",
    ...crops.map((c) => link(c.name, `/crops/${c.slug}`)),
    "",
    "## Knowledge Papers, newest first",
    ...newestFirst.map((p) => link(`${formatKpNumber(p.kpNumber)}: ${p.title}`, `/papers/${p.slug}`)),
    "",
    "## Field reports and farmers' questions (Knowledge Exchange)",
    ...[...fieldEvidence]
      .sort((a, b) => b.feNumber - a.feNumber)
      .map((f) => link(`${formatFeNumber(f.feNumber)}: ${f.title}`, `/field-evidence/${formatFeNumber(f.feNumber).toLowerCase()}`)),
    "",
    "## Farmers training, with English transcripts",
    ...trainingSessions.map((s) => link(s.title, `/farmers-training/${s.slug}`)),
    "",
  ];
  return new Response(lines.join("\n").replace(/\n{3,}/g, "\n\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
