import type { ChapterBlock } from "@/lib/content/books";
import { CHAPTER_TABLES } from "@/lib/content/chapterTables";
import { IMAGE_DESCRIPTIONS } from "@/lib/content/imageDescriptions";
import { webPicture } from "@/lib/webPicture";

/**
 * Renders a published chapter's body blocks using the exact font/colour
 * choices locked in PQNK_Book_Editorial_and_Typography_Style_Standard.docx —
 * Georgia for everything the reader follows as part of the chapter's
 * argument, Arial reserved for the Q&A panel's own apparatus. Sizes and
 * line-height are adapted for comfortable screen reading (the Style
 * Standard's point sizes/line-spacing govern the print PDF, a different
 * medium); the font family, colour palette, and heading hierarchy are
 * reproduced exactly, unchanged from the docx.
 *
 * Do not hand-format an individual chapter here — every visual decision
 * comes from this one block-type switch, so Chapters 2 onward inherit it
 * automatically the moment their own body arrays exist. Each chapter's
 * images live in that chapter's own folder (passed in as `imageBase`) —
 * never assume another chapter's path.
 */

const COLOR = {
  deepGreen: "#1A4731",
  accentGreen: "#2D6A4F",
  ink: "#1C1C1C",
  quoteGray: "#3D3D3D",
  terracotta: "#6B4226",
  transitionGray: "#666666",
  qaHeaderGreen: "#1B4A2B",
  qaTint: "#E8F5E9",
} as const;

export default function ChapterBody({
  blocks,
  imageBase,
}: {
  blocks: ChapterBlock[];
  /** Public path to this chapter's own image folder, e.g. "/books/{bookId}/{chapterId}" — every chapter's images live in its own folder, never shared with another chapter's. */
  imageBase: string;
}) {
  // The first picture loads with the page; the rest as the reader reaches them.
  const firstLazy = blocks.findIndex((b) => b.type === "imageGroup") + 1;
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "openingQuote":
            return (
              <p
                key={i}
                className="border-l-2 pl-4 text-lg italic leading-relaxed sm:text-xl"
                style={{ fontFamily: "Georgia, serif", color: COLOR.quoteGray, borderColor: COLOR.accentGreen }}
              >
                {block.text}
              </p>
            );
          case "attribution":
            return (
              <p key={i} className="pl-4 text-sm" style={{ fontFamily: "Georgia, serif", color: COLOR.terracotta }}>
                {block.text}
              </p>
            );
          case "heading":
            return (
              <h2
                key={i}
                className="mt-4 text-xl font-bold leading-snug sm:text-2xl"
                style={{ fontFamily: "Georgia, serif", color: COLOR.accentGreen }}
              >
                {block.text}
              </h2>
            );
          case "paragraph":
            return (
              <p key={i} className="text-base leading-[1.75]" style={{ fontFamily: "Georgia, serif", color: COLOR.ink }}>
                {block.runs.map((r, j) =>
                  r.bold ? (
                    <strong key={j} className="font-bold">
                      {r.text}
                    </strong>
                  ) : (
                    <span key={j}>{r.text}</span>
                  )
                )}
              </p>
            );
          case "pullParagraph":
            return (
              <p
                key={i}
                className="my-2 border-y py-4 text-lg italic leading-relaxed sm:text-xl"
                style={{ fontFamily: "Georgia, serif", color: COLOR.accentGreen, borderColor: "rgba(45,106,79,0.25)" }}
              >
                {block.text}
              </p>
            );
          case "imageGroup":
            return (
              <div key={i} className={`flex w-full gap-3 ${block.files.length > 1 ? "flex-col sm:flex-row" : "flex-col"}`}>
                {block.files.map((file) => {
                  const table = CHAPTER_TABLES[file];
                  return (
                    <div key={file} className="flex w-full min-w-0 flex-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        {...webPicture(`${imageBase}/${file}`)}
                        loading={i < firstLazy ? undefined : "lazy"}
                        alt={IMAGE_DESCRIPTIONS[file] ?? ""}
                        aria-hidden={table ? true : undefined}
                        className="w-full min-w-0 flex-1 rounded-lg border border-border object-cover"
                      />
                      {/* A table shown as a picture is also given as a real table that only screen readers see. */}
                      {table && (
                        <div className="sr-only">
                          <table>
                            <caption>{table.title ?? "Table"}</caption>
                            {table.headers && (
                              <thead>
                                <tr>
                                  {table.headers.map((h, j) => (
                                    <th key={j} scope="col">
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                            )}
                            <tbody>
                              {table.rows.map((row, r) => (
                                <tr key={r}>
                                  {row.map((cell, j) =>
                                    j === 0 && table.headers ? (
                                      <th key={j} scope="row">
                                        {cell}
                                      </th>
                                    ) : (
                                      <td key={j}>{cell}</td>
                                    )
                                  )}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          case "caption":
            return (
              <p
                key={i}
                className="-mt-2 text-center text-sm italic leading-snug"
                style={{ fontFamily: "Georgia, serif", color: COLOR.ink }}
              >
                {block.text}
              </p>
            );
          case "qaPanel":
            return (
              <div key={i} className="overflow-hidden rounded-lg border border-border">
                <div
                  className="px-4 py-2.5 text-sm font-bold text-white"
                  style={{ fontFamily: "Arial, sans-serif", backgroundColor: COLOR.qaHeaderGreen }}
                >
                  {block.heading}
                </div>
                {block.items.map((item, j) => (
                  <div key={j} style={{ backgroundColor: j % 2 === 0 ? COLOR.qaTint : "#fff" }}>
                    <p
                      className="px-4 pt-3 text-sm font-bold"
                      style={{ fontFamily: "Arial, sans-serif", color: COLOR.qaHeaderGreen }}
                    >
                      Q&nbsp;&nbsp;{item.q}
                    </p>
                    <p className="px-4 pb-3 text-sm" style={{ fontFamily: "Arial, sans-serif", color: COLOR.ink }}>
                      A&nbsp;&nbsp;{item.a}
                    </p>
                  </div>
                ))}
              </div>
            );
          case "closingHeading":
            return (
              <h2
                key={i}
                className="mt-6 border-t-2 pt-4 text-2xl font-bold"
                style={{ fontFamily: "Georgia, serif", color: COLOR.deepGreen, borderColor: COLOR.accentGreen }}
              >
                {block.text}
              </h2>
            );
          case "signature":
            // The author's closing signature, styled as in the author's draft: left-aligned, letter-spaced mark.
            return (
              <div key={i} className="mt-8" style={{ fontFamily: "Georgia, serif" }}>
                <p className="text-lg leading-none" style={{ color: "#237048" }} aria-hidden="true">
                  ⁂
                </p>
                <p className="mt-2 text-3xl font-bold tracking-[0.35em]" style={{ color: COLOR.deepGreen }}>
                  {block.mark}
                </p>
                <p className="text-lg italic" style={{ color: COLOR.accentGreen }}>
                  {block.expansion}
                </p>
                <p className="text-lg" style={{ color: COLOR.transitionGray }}>
                  {block.tagline}
                </p>
                <p className="mt-5 text-xl font-bold" style={{ color: COLOR.deepGreen }}>
                  {block.name}
                </p>
                <p className="text-base" style={{ fontFamily: "Arial, sans-serif", color: COLOR.transitionGray }}>
                  {block.role}
                </p>
                <p className="mt-5 text-xl italic" style={{ color: COLOR.accentGreen }}>
                  {block.closing}
                </p>
              </div>
            );
          case "transition":
            return (
              <p
                key={i}
                className="mt-6 text-center text-sm italic"
                style={{ fontFamily: "Georgia, serif", color: COLOR.transitionGray }}
              >
                <span style={{ color: COLOR.accentGreen }} aria-hidden="true">
                  ✱✱
                </span>
                <br />
                {block.text}
              </p>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
