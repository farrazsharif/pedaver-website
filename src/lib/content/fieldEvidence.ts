/**
 * Field Evidence data — the underlying records behind the user-facing
 * "Knowledge Exchange" page (renamed 2026-08-25 from "Field Evidence
 * Library"; this file/variable/route name deliberately did NOT change and
 * is not expected to — /field-evidence is the permanent technical URL for
 * this indexed collection, see field-evidence/page.tsx). A lightweight,
 * permanent record of what farmers, fields and machinery demonstrations
 * show under actual production conditions.
 * Distinct in kind from Knowledge Papers (papers.ts), which explain
 * mechanism, science and policy.
 *
 * Pedaver stores the evidence RECORD, not the media. The original video
 * stays on YouTube/Facebook; this only holds the lightweight metadata
 * needed to identify, search and reference it. No individual FE page,
 * no embedded players, no re-hosted media — see /field-evidence/page.tsx.
 *
 * One deliberate exception (added 2026-09-13, FE-014): a static print
 * clipping (e.g. a newspaper feature) with no online original to link to
 * at all may carry a `clippingImage`, a small locally-hosted photo of the
 * clipping itself, since there is no external source to point to instead.
 * This is not a general photo/gallery field — it exists only for this
 * "no online original exists" case. Video/social evidence keeps pointing
 * outward via sourceUrl as before.
 * The same case covers a farmer's own photos shared privately (WhatsApp),
 * with no online original: FE-039 (2026-10-14) carries Vasudha Sardar's
 * photo as its picture and its approved Knowledge Exchange PDF, hosted
 * under /field-evidence/, as its sourceUrl.
 *
 * Author policy (2026-09-13, forward-looking only): every NEW record from
 * this point on must carry a picture — either a real photo (clippingImage,
 * for the print/no-online-original case above) or a YouTube thumbnail,
 * which just needs a genuine per-video `videoId` (FieldEvidenceBrowser.tsx
 * derives `https://img.youtube.com/vi/{videoId}/hqdefault.jpg` from it
 * automatically; no thumbnail field to fill in). A record whose only link
 * is a channel search query (no specific video) does not qualify — get the
 * actual video URL first. Do not add a new text-only record going forward.
 * This policy is NOT retroactive: FE-001 and FE-003 through FE-010 are
 * known text-only/search-link records, left as a deliberate backlog until
 * the author revisits them (deprioritised while work is focused on the
 * book, per docs/pqnk-book-workflow.md) — don't "fix" them proactively.
 *
 * A record may carry more than one evidenceTypes classification (e.g. a
 * farmer video can be both "Farmer Testimony" and "Field Evidence" at
 * once) — added 2026-08-25 alongside the Knowledge Exchange rename.
 * Existing records were reclassified accordingly; this was a taxonomy
 * correction on the 10 already-migrated records, not a bulk import of
 * new evidence.
 *
 * FE numbering rule (permanent, mirrors KP numbering):
 * Migrated 2026-08-25 from farmerStories, which previously lived in
 * farmers.ts (removed) and rendered as a card grid at the bottom of
 * /videos. Initial FE numbers were assigned in that array's existing
 * order, top to bottom, one time only: FE-001 = its 1st entry, FE-002 =
 * its 2nd, etc. An FE number, once assigned, never changes — not on
 * re-sort, not on new evidence arriving, not on re-categorisation, not
 * when older historical evidence is discovered later. New records simply
 * take the next unused number in arrival order.
 *
 * Privacy (tightened 2026-08-25): farmer name and/or location are included
 * ONLY when Claude has actually verified — by reading/watching the source
 * material itself — that the farmer publicly self-disclosed that specific
 * information. "This was already published on Pedaver.com before" is
 * explicitly NOT sufficient grounds to retain it. Never inferred from
 * scenery, dialect, metadata, or any other contextual clue. Both fields
 * are optional; omit rather than guess.
 *
 * Only FE-002 (Guava) has been verified this way, directly from the
 * farmer's own words in the video transcript, and keeps both fields.
 * Every other migrated record's only "source" is a YouTube channel
 * *search-query* link (not a specific video Claude has watched) or, for
 * FE-009/FE-010, no link at all — so name/location were removed from all
 * of them on the 2026-08-25 privacy audit, even though they appeared on
 * the site before this Field Evidence system existed. If a specific video
 * is later confirmed for one of these and it shows the farmer
 * self-disclosing name/location on camera, those fields can be restored.
 *
 * Data-quality note found during the original migration: farmers.ts had
 * listed "Kaushil Patel" and "Gaubharat" as two different people; they're
 * the same person per farmerQuestions.ts's "Mr. Kaushil Patel Gaubharat"
 * attribution. Both original entries are kept as separate records (they
 * document two distinct Q&A exchanges) — the name itself is omitted from
 * both under the privacy rule above, same as any other unverified record.
 */

export type EvidenceType = "Q&A" | "Advisory" | "Farmer Testimony" | "Field Evidence" | "Machinery Demonstration" | "Media Coverage";

export type SourcePlatform = "YouTube" | "Facebook" | "Keynote" | "Other";

export interface FieldEvidence {
  feNumber: number;
  title: string;
  /** At least one; a record may carry more than one (e.g. a farmer video is often both "Farmer Testimony" and "Field Evidence"). */
  evidenceTypes: EvidenceType[];
  /** Crop or general topic this evidence concerns, when known. Free text — not required to match a crops.ts slug. */
  cropOrTopic?: string;
  year?: number;
  /** ISO date, only when reliably known — most entries only have a year, or nothing. */
  date?: string;
  summary: string;
  /** Omit both when there's genuinely no link to point to (e.g. a text-only exchange never recorded on video) — don't invent a placeholder. */
  sourcePlatform?: SourcePlatform;
  sourceUrl?: string;
  /** YouTube video ID, when the source platform is YouTube — used only to link out, never to embed. */
  videoId?: string;
  /** Include only when Claude has verified the farmer publicly self-disclosed this in the source material itself. Omit rather than guess — see privacy note above. */
  farmer?: string;
  /** Include only when Claude has verified the farmer publicly self-disclosed this in the source material itself. Omit rather than guess — see privacy note above. */
  location?: string;
  /** Path under /public to a locally-hosted photo of a print clipping with no online original — see the exception note above. Not for general use. */
  clippingImage?: string;
  /** Path under /public to an English translation PDF of a farmer's spoken message (e.g. KE-088 voice messages). */
  translationPdf?: string;
  /** Transcript PDFs of a talk, one per language (KE-090: English, Urdu, Hindi). Paths under /public. */
  transcriptPdfs?: { label: string; href: string; lang: string }[];
  /** Voice messages behind a record whose source is a PDF, one player each (KE-103). */
  audioClips?: { label: string; src: string }[];
  /** Lead-in for the transcriptPdfs links when they are not a transcript (e.g. KE-092's explanatory note); default "Read the transcript (PDF):". */
  transcriptPdfsLabel?: string;
  /** A saved copy of the video's own thumbnail, used instead of YouTube's when its CDN keeps serving a broken image (2026-10-18, KE-043). */
  thumbnail?: string;
  /** Capability only for now — not yet rendered as a cross-link anywhere (see project note, 2026-08-25). */
  relatedKpSlug?: string;
  /** Capability only for now — not yet rendered as a cross-link anywhere. */
  relatedCropSlug?: string;
  tags?: string[];
}

export const fieldEvidence: FieldEvidence[] = [
  {
    feNumber: 1,
    title: "Wheat on PQNK",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Wheat",
    summary: "Wheat on PQNK: lowest cost of production, highest quality.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://www.youtube.com/@pedaverpqnk3167/search?query=Wheat+on+PQNK",
    relatedKpSlug: "transforming-wheat-production-through-pqnk",
    relatedCropSlug: "wheat",
    tags: ["wheat", "cost of production"],
  },
  {
    feNumber: 2,
    title: "Guava on PQNK: Mian Arfan Khalid, Rajanpur",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Guava",
    year: 2026,
    summary:
      "Guava on PQNK: high-density planting, three years without a single chemical input, and market shelf life stretched from two days to two weeks.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://www.youtube.com/watch?v=DLxK3CEoXkA",
    videoId: "DLxK3CEoXkA",
    farmer: "Mian Arfan Khalid",
    location: "Rajanpur",
    tags: ["guava", "high-density planting", "shelf life", "zero chemical input"],
  },
  {
    feNumber: 3,
    title: "Citrus on PQNK",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Citrus (Kinnow)",
    summary: "Citrus on PQNK, documented on our own orchard.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://www.youtube.com/@pedaverpqnk3167/search?query=Citrus+on+PQNK",
    relatedCropSlug: "citrus-kinnow",
    tags: ["citrus", "kinnow"],
  },
  {
    feNumber: 4,
    title: "Mango & Citrus Recovery on PQNK",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Mango & Citrus",
    summary: "Citrus recovery on PQNK, bringing a declining orchard back to health.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://www.youtube.com/@pedaverpqnk3167/search?query=Citrus+recovery+Mango+PQNK",
    relatedCropSlug: "mango",
    tags: ["mango", "citrus", "orchard recovery"],
  },
  {
    feNumber: 5,
    title: "Vegetables on PQNK",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Vegetables",
    summary: "High-nutrition, high-density vegetables produced under PQNK.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://www.youtube.com/@pedaverpqnk3167/search?query=vegetables+farmer+PQNK",
    relatedCropSlug: "vegetables-oap",
    tags: ["vegetables", "high density", "nutrition"],
  },
  {
    feNumber: 6,
    title: "PQNK Results",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    summary: "Reports on his own PQNK results and adoption.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://www.youtube.com/@pedaverpqnk3167/search?query=PQNK+farmer+results",
    tags: ["adoption"],
  },
  {
    feNumber: 7,
    title: "Wheat on PQNK",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Wheat",
    summary: "Wheat on PQNK: lowest cost of production, highest quality.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://www.youtube.com/@pedaverpqnk3167/search?query=Wheat+on+PQNK",
    relatedKpSlug: "transforming-wheat-production-through-pqnk",
    relatedCropSlug: "wheat",
    tags: ["wheat", "cost of production"],
  },
  {
    feNumber: 8,
    title: "Citrus on PQNK",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Citrus (Kinnow)",
    summary: "Citrus on PQNK, documented on his own orchard.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://www.youtube.com/@pedaverpqnk3167/search?query=Citrus+on+PQNK+Farmer",
    relatedCropSlug: "citrus-kinnow",
    tags: ["citrus"],
  },
  {
    feNumber: 9,
    title: "Crop Light Requirements Under PQNK",
    evidenceTypes: ["Q&A", "Advisory"],
    summary:
      "Raised detailed questions on crop light requirements under PQNK, answered directly by our advisory team.",
    tags: ["advisory", "light requirements"],
  },
  {
    feNumber: 10,
    title: "A Question on Natural Ecosystem Science",
    evidenceTypes: ["Q&A", "Advisory"],
    summary:
      "Brought a question on the Natural Ecosystem Science of Production Agriculture directly to our farmer WhatsApp group: answered as part of our ongoing advisory support.",
    tags: ["advisory", "natural ecosystem science"],
  },
  {
    feNumber: 11,
    title: "Citrus Under PQNK: No Agrochemicals Applied",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Citrus (Kinnow)",
    summary: "Citrus performing under PQNK with no agrochemical inputs applied.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/U4hON68JrBQ",
    videoId: "U4hON68JrBQ",
    relatedCropSlug: "citrus-kinnow",
    tags: ["citrus", "zero chemical input"],
  },
  {
    feNumber: 12,
    title: "The Role of Hardpan, Nematodes, and Aeration in Plant Health",
    evidenceTypes: ["Advisory", "Field Evidence"],
    cropOrTopic: "Hardpan & soil aeration",
    summary:
      "Asif Sharif explains how the Farmer Advisory guidance on the compaction hardpan, nematode activity, and soil aeration played out in the field: a confirmation of how the advisory worked in practice.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/LHm57VFVFLc",
    videoId: "LHm57VFVFLc",
    tags: ["hardpan", "nematodes", "soil aeration", "plant health", "farmer advisory"],
  },
  {
    feNumber: 13,
    title: "Amla on PQNK on Rolling Land",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Amla (aonla) on rolling land",
    summary:
      "A PQNK farmer's field report on an amla (aonla) plantation established on rolling land using a contour-line layout: grown rainfed with no irrigation, no agrochemicals and no tillage.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/IuOKKARiP6w",
    videoId: "IuOKKARiP6w",
    relatedCropSlug: "amla",
    tags: ["amla", "aonla", "contour planting", "rolling land", "rainfed", "no irrigation", "zero chemical input", "no-till"],
  },
  {
    feNumber: 14,
    title: "PQNK Crosses the Border: Kutchmitra Newspaper Coverage, Kutch, Gujarat, India",
    evidenceTypes: ["Media Coverage", "Farmer Testimony"],
    year: 2025,
    date: "2025-10-22",
    summary:
      "Kutchmitra, a regional Gujarati-language newspaper published in Bhuj, ran a special interview feature on PQNK's introduction into Kutch, India, under the headline “Complete Natural Regenerative Farming ‘PQNK’ Initiative in Kutch – India.” The piece profiles farmer Deepakbhai BhanuShali, who is practising PQNK in Nakhatrana under Kutch's difficult rainfall, water and soil conditions, and explains the system's no-till, minimum-disturbance approach and its use of raised beds and furrows to balance soil moisture and aeration under water scarcity. The coverage documents PQNK's first reported field adoption outside Pakistan, where the system was developed.",
    farmer: "Deepakbhai BhanuShali",
    location: "Nakhatrana, Kutch, Gujarat, India",
    clippingImage: "/field-evidence/fe-014-kutchmitra-clipping.jpg",
    tags: ["Kutch", "Gujarat", "India", "Kutchmitra", "newspaper", "media coverage", "dryland farming", "water scarcity", "no-till", "raised beds", "international adoption"],
  },
  {
    feNumber: 15,
    title: "Mango on PQNK in Saline Waterlogged Soil",
    evidenceTypes: ["Advisory", "Field Evidence"],
    cropOrTopic: "Mango",
    summary:
      "Raised beds under PQNK accelerate tree growth even in hard, saline and alkaline soils prone to waterlogging. Once the beds are formed, the irrigation water level does not reach the soil surface for weeks at a time: excess water moves off into the drains, and only the roots draw the moisture the tree needs.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/54HKEwQATAI",
    videoId: "54HKEwQATAI",
    relatedCropSlug: "mango",
    tags: ["mango", "saline soil", "waterlogged soil", "raised beds", "salinity", "orchard"],
  },
  {
    feNumber: 16,
    title: "Peanut on PQNK: Mulch Keeps Water Off the Bed in Heavy Monsoon Rain",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Peanut (Groundnut)",
    year: 2026,
    date: "2026-09-14",
    summary:
      "A farmer's own field demonstration during a heavy monsoon downpour: on PQNK beds with mulch, growing peanut, cucumber and tomato, a footstep on the bed stays firm and water does not rise onto the surface, while on unmulched beds, including an unmulched section of the same peanut plot, water climbs the bed and the soil gives way underfoot. The farmer credits the mulch layer and the retained root network of prior crops for holding the bed together, and thanks Asif Sharif directly for the technique.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/4PVrRQ05kU4",
    videoId: "4PVrRQ05kU4",
    tags: ["peanut", "groundnut", "mulching", "waterlogging resistance", "monsoon rain", "raised beds", "soil structure", "water infiltration"],
  },
  {
    feNumber: 17,
    title: "Citrus (Lemon) on PQNK: No Agrochemicals, Farmer's Best Result Yet",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Citrus (Lemon)",
    year: 2026,
    date: "2026-09-16",
    summary:
      "A farmer in a lemon-growing belt reports that most growers around him are spraying pesticide heavily against recurring pest and disease pressure, while his own PQNK crop has had no spray applied at all. He describes this season's result as the best he has ever seen: better even than last year's already strong result.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/SSE1SRp-P7M",
    videoId: "SSE1SRp-P7M",
    relatedCropSlug: "citrus-kinnow",
    tags: ["citrus", "lemon", "zero spray", "no agrochemicals", "pest pressure"],
  },
  {
    feNumber: 18,
    title: "Papaya on PQNK: Farmer from Nepal",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Papaya",
    year: 2026,
    date: "2026-09-19",
    summary:
      "A papaya farmer in Nepal explains how organic mulch on PQNK raised beds gives soil microbes both an organic-matter food source and a place to live, keeps the soil under the mulch noticeably cooler than the exposed surface, and lets roots breathe rather than sitting waterlogged. He contrasts this with chemical-input farming, where poison compounds poison and nutrition quality suffers, arguing that leaving the soil's own biological system alone lets it do its own work, protecting the soil ecosystem, he says, ultimately protects people too.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/7sybBx-qpQ0",
    videoId: "7sybBx-qpQ0",
    location: "Nepal",
    tags: ["papaya", "mulching", "soil microbes", "raised beds", "soil temperature", "root aeration"],
  },
  {
    feNumber: 19,
    title: "SIPP in Operation: Planting in a Matured Crop",
    evidenceTypes: ["Field Evidence", "Machinery Demonstration"],
    cropOrTopic: "SIPP / Precision Planting",
    year: 2026,
    date: "2026-09-20",
    summary:
      "A short field clip of the SIPP (Slit Insertion Precision Planter) operating in a bed where the standing crop has already matured, placing seed through the existing crop and residue without disturbing it: a practical demonstration of the crop-in-crop, no-till planting capability described in the PQNK machinery chapters.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/gQF3kUvAV60",
    videoId: "gQF3kUvAV60",
    tags: ["SIPP", "precision planting", "crop-in-crop", "no-till", "machinery demonstration"],
  },
  {
    feNumber: 20,
    title: "Gladiolus on PQNK: Early September Planting and Germination",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Gladiolus",
    year: 2026,
    date: "2026-09-21",
    summary:
      "A field update on gladiolus grown under PQNK, planted on 5 September, roughly a month earlier than the previous practice of planting only after October. Germination is described as excellent, with strong leaf colour and growth achieved before any irrigation was given. Planting density was also substantially increased over previous seasons, from a single row on one side of the bed to four rows spanning both sides, including the bed top. A small patch left without mulch after wind disturbed it shows patchier emergence than the surrounding mulched area, illustrating mulch’s role in even germination.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/jCIckx2tmrs",
    videoId: "jCIckx2tmrs",
    tags: ["gladiolus", "early planting", "germination", "mulching", "planting density"],
  },
  {
    feNumber: 21,
    title: "One Acre Prosperity Model on PQNK: Fruit Tree Biodiversity",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "One Acre Prosperity",
    year: 2026,
    date: "2026-09-22",
    summary:
      "A field walkthrough of the fruit-tree component of the One Acre Prosperity model under PQNK, moving between nectarine, guava, date, lemon and peach trees at different growth and fruiting stages within the same managed plot. The clip illustrates the perennial fruit layer of the OAP design described in the PQNK book's Closed-Loop Farm chapter, showing several species carrying fruit simultaneously on the same acre rather than a single-crop planting.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/E6TNbYvCkT8",
    videoId: "E6TNbYvCkT8",
    tags: ["one acre prosperity", "biodiversity", "fruit trees", "nectarine", "guava", "peach", "date", "lemon"],
  },
  {
    feNumber: 22,
    title: "Sesame Between Ber (Jujube) Rows on PQNK: Farmer from Nepal",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Sesame",
    year: 2026,
    date: "2026-09-26",
    summary:
      "The PQNK farmer in Nepal whose papaya field appears in KE-018 shows sesame (til) grown between rows of ber (jujube) trees. The land was first shaped into raised beds and mulched, then the ber was planted with 20 feet between rows, leaving three beds between each tree row, which were sown with sesame. The plants are compact rather than tall and flowering well, with three to four branches each carrying pods along their length. A small conventional plot grown alongside as a comparison shows visible crop problems, while the PQNK beds show none. He values sesame as an easily grown oilseed and a good dietary source of calcium, and says the same guided approach is being applied to papaya, ber, guava and mango on the farm.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/MoUWr1U9ZsY",
    videoId: "MoUWr1U9ZsY",
    location: "Nepal",
    tags: ["sesame", "ber", "jujube", "intercropping", "raised beds", "mulching", "conventional comparison"],
  },
  {
    feNumber: 23,
    title: "Rice on PQNK Raised Beds: First Crop With No Puddling or Fertiliser",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Rice",
    year: 2026,
    date: "2026-09-27",
    summary:
      "Field footage of a standing PQNK paddy crop on raised beds, followed by the farmer's own voice report and an English reading of it. After attending the PQNK training in Lahore, he and a fellow farmer from his village decided to introduce PQNK on their farms, and this rice is their first result. His partner has been associated with PQNK since 2018 and had already run small-scale PQNK trials with satisfactory results. The crop was grown without puddling (kaddu) and, the farmer reports, with no fertiliser at all: no DAP and no urea. The crop was still standing ahead of harvest, drawing a steady stream of neighbouring farmers asking how it was grown. No yield is reported yet.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/WFErthS3rT4",
    videoId: "WFErthS3rT4",
    relatedCropSlug: "rice",
    tags: ["rice", "paddy", "raised beds", "no puddling", "no inundation", "zero fertiliser", "farmer adoption"],
  },
  {
    feNumber: 24,
    title: "Soybean on PQNK Raised Beds: No Inputs but the Seed and Two Furrow Waterings",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Soybean",
    year: 2026,
    date: "2026-09-29",
    summary:
      "Field footage of a dense, even soybean crop growing on PQNK permanent raised beds, with the canopy closing over the beds and the furrows still visible between them. As reported by Asif Sharif, the crop received no input other than the seed and two supplementary flows of water through the furrows: no fertiliser, no pesticide and no other purchased input. It is a legume grown on the living, covered soil of the permanent beds, relying on the field's own biology for its nutrition. No yield is reported yet.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/j32tfG3icS0",
    videoId: "j32tfG3icS0",
    tags: ["soybean", "legume", "raised beds", "furrow irrigation", "zero fertiliser", "zero pesticide", "zero purchased inputs"],
  },
  {
    feNumber: 25,
    title: "Laying Out a High-Density Orchard on a Four-Year PQNK Field: Mian Arfan Khalid, Rajanpur",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "High-density orchard",
    year: 2026,
    date: "2026-10-02",
    summary:
      "Speaking on camera in front of freshly shaped raised beds, the farmer explains that his plot has been under PQNK for about four years. This season he re-laid the beds, not because they had failed to mature, but to plan a systematic high-density orchard: the earlier one-acre plots watered from a central channel have become straight two-acre plots across a six to eight acre belt, fed directly from a lined water channel. Mustard has been sown as an intercrop, and the orchard will be planted next with reduced plant-to-plant and row-to-row spacing, laid out so that picking and transport stay easy. He reports that the farm has become a model in his area that other farmers visit to learn from, and describes PQNK as farming without fertiliser or chemicals.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/5XNUenOwq4k",
    videoId: "5XNUenOwq4k",
    farmer: "Mian Arfan Khalid",
    location: "Rajanpur",
    tags: ["orchard", "high-density planting", "raised beds", "farm layout", "mustard intercrop", "farmer adoption", "zero fertiliser"],
  },
  {
    feNumber: 26,
    title: "Can High-TDS Water Rehabilitate Saline Soils? The PQNK Salt Equation",
    evidenceTypes: ["Q&A", "Advisory"],
    cropOrTopic: "Saline soils and high-TDS irrigation water",
    year: 2026,
    date: "2026-10-02",
    summary:
      "An illustrated explainer on whether groundwater with high total dissolved solids can be used for crops on saline or alkaline soil. It argues that the limiting factor is not the salt concentration alone but what happens to the salts after the water enters the soil. Under conventional flood irrigation, poor infiltration, surface evaporation, capillary rise and a hardpan leave salts concentrated in the root zone. PQNK conversion breaks the hardpan to about 22 inches, gives a deep water wash (with acid where soil pH is high), forms permanent raised beds and grows a Jantar cover crop; the mature system keeps the soil covered and the root zone moist and aerated. Because the salt load equals concentration multiplied by the volume of water applied, far less irrigation water means far less salt entering the field. The ten-step transition protocol is summarised, and the conclusion is that high-TDS water is not automatically the enemy: poor water and soil management is the greater problem.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/KBCFIp3lWj8",
    videoId: "KBCFIp3lWj8",
    tags: ["saline soil", "alkaline soil", "high TDS water", "groundwater", "salt accumulation", "hardpan", "deep water wash", "permanent raised beds", "Jantar", "soil moisture management"],
  },
  {
    feNumber: 27,
    title: "Sugarcane on PQNK: 2,800 Maunds (112 Tonnes) per Acre",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Sugarcane",
    year: 2026,
    date: "2026-10-02",
    summary:
      "Field footage of a mature PQNK sugarcane crop being harvested from a residue-covered field, with the stalks cut and the trash left on the ground. The video's summary slide states a yield of 2,800 maunds (about 112 tonnes) per acre grown without fertiliser or pesticides, against 600 to 1,000 maunds for conventional sugarcane with high input costs, together with over 80 percent water saving, no tillage and 44 percent higher sugar recovery, and credits Al-Noor Sugar Mills, Sindh. It is the documented result behind the 2,800-maund figure in Chapters Five and Thirty-Seven of the PQNK book.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/b51QG7Mc3BY",
    videoId: "b51QG7Mc3BY",
    relatedCropSlug: "sugarcane",
    tags: ["sugarcane", "yield", "2,800 maunds", "112 tonnes per acre", "zero fertiliser", "zero pesticide", "water saving", "sugar recovery", "no tillage"],
  },
  {
    feNumber: 28,
    title: "The Five Stages of Learning: From Information to Wisdom",
    evidenceTypes: ["Advisory"],
    cropOrTopic: "Learning PQNK",
    year: 2026,
    date: "2026-10-03",
    summary:
      "An illustrated advisory on learning PQNK as a journey in which each stage prepares the farmer for the next. Information comes by reading and listening: papers, books, videos, experienced farmers and group discussion. Knowledge comes by seeing the system actually work: crops, soil and roots in the field, compared results and farmers already applying it. Experience comes by doing it yourself, preferably on a small area with your own soil, water, tools and conditions, making mistakes and solving problems until knowledge becomes skill and confidence. Understanding comes when soil, plants, water, biodiversity, climate and productivity are seen as one living production ecosystem, with cause and effect clear enough to decide well when conditions change. Wisdom, the fifth stage, is knowing what to do, when to do it and when not to interfere: an insect seen is not automatically a reason to spray, a dry surface not automatically a reason to irrigate, a changing plant not automatically a reason to add fertiliser. Sometimes the ecosystem is already correcting itself, and wisdom also carries the responsibility to share experience and guide those who follow.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/4kSgUWxnnSg",
    videoId: "4kSgUWxnnSg",
    tags: ["learning PQNK", "farmer training", "information", "knowledge", "experience", "understanding", "wisdom", "observe before acting", "start small", "farmer-to-farmer learning"],
  },
  {
    feNumber: 29,
    title: "Using High-TDS Water in PQNK Agriculture (Urdu Version)",
    evidenceTypes: ["Q&A", "Advisory"],
    cropOrTopic: "Saline soils and high-TDS irrigation water",
    year: 2026,
    date: "2026-10-07",
    summary:
      "The Urdu version, with Urdu on-screen text and voiceover, of the PQNK explainer on whether groundwater with high total dissolved solids can be used to grow crops on saline or alkaline soil (the English version is KE-026). The message is the same: the limiting factor is not the salt concentration of the water alone but what happens to the salts once the water enters the soil. Conventional flood irrigation, a hardpan, surface evaporation and capillary rise leave salts concentrated in the root zone. PQNK conversion breaks the hardpan to about 22 inches, gives a deep water wash (with acid where soil pH is high), forms permanent raised beds and grows a cover crop, and the mature system keeps the soil covered and the root zone moist and aerated. Because the salt load is concentration multiplied by the volume of water applied, using far less water means far less salt entering the field. High-TDS water is not automatically the enemy; poor water and soil management is the greater problem.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/Egvsfx6GBLI",
    videoId: "Egvsfx6GBLI",
    tags: ["Urdu", "saline soil", "alkaline soil", "high TDS water", "groundwater", "salt accumulation", "hardpan", "deep water wash", "permanent raised beds", "soil moisture management"],
  },
  {
    feNumber: 30,
    title: "Green Peas on PQNK: Strong Germination in Unusually Hot Weather",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Green peas",
    year: 2026,
    date: "2026-10-07",
    summary:
      "A short field clip, in Urdu and English, of green peas sown under PQNK, emerging through a thick layer of organic mulch on the bed. Although the temperature at sowing was unusually high for peas, germination is uniform and the young plants are healthy and vigorous. The reason is the organic mulch on the soil surface: it shields the soil from direct sun, moderates soil temperature and conserves moisture around the seed and the young roots. The clip sums up the PQNK approach: instead of making the crop fight the weather, give its roots a better environment.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/kGu_HBY-Nys",
    videoId: "kGu_HBY-Nys",
    tags: ["green peas", "germination", "organic mulch", "soil temperature", "moisture conservation", "heat", "permanent raised beds", "root environment"],
  },
  {
    feNumber: 31,
    title: "Tomato on PQNK: Healthy, Vigorous Plants in Intense Heat",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Tomato",
    year: 2026,
    date: "2026-10-07",
    summary:
      "A short field clip of tomatoes growing under PQNK in the field of farmer Abdul Razak at Sherkpur. Even in intense heat the plants show strong health, good colour and exceptional vigour; the farmer himself calls it the happiness of the plants. Organic mulch on the soil surface shields the soil from direct sun, conserves moisture and helps moderate the environment around the roots. The clip sums up the PQNK approach: PQNK does not control the weather; it improves the environment of the soil and roots so that the plant can express its natural potential.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/Gdzhr-fIL8E",
    videoId: "Gdzhr-fIL8E",
    tags: ["tomato", "heat", "organic mulch", "soil temperature", "moisture conservation", "plant vigour", "root environment", "farmer field"],
  },
  {
    feNumber: 32,
    title: "When 13 Inches of Rain Falls in Eight Hours: PQNK Beds Take the Water In",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Kinnow orchard: rainfall infiltration after hardpan breaking",
    year: 2026,
    date: "2026-10-08",
    summary:
      "Jaskaran Singh, a PQNK farmer in Fazilka district, Indian Punjab, records his Kinnow orchard after extreme rain (13 inches in eight hours). On the permanent beds he made under PQNK, where the hardpan had been broken, the water has gone into the soil within a short time and he walks on the beds in slippers; water is left only in the furrows. In the neighbouring conventionally managed orchards and fields, water stands a foot deep. A strip of his own orchard where beds were shaped but the hardpan was not broken still holds water. He credits the guidance he received and notes the Jantar cover crop and mulch on his beds. The field evidence behind Knowledge Paper KP-213.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/AOgnRUUc7KI",
    videoId: "AOgnRUUc7KI",
    tags: ["extreme rainfall", "infiltration", "hardpan", "permanent raised beds", "Kinnow", "citrus orchard", "flooding", "Jantar", "Fazilka", "Indian Punjab", "KP-213"],
  },
  {
    feNumber: 33,
    title: "Harvesting Without Irrigation: Residue Holds Moisture, Even in the Desert",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Soil moisture under organic cover",
    year: 2026,
    date: "2026-10-08",
    summary:
      "Three field clips on how organic cover keeps soil moist without irrigation. Sugarcane residue lying on a roller-compacted road is pulled aside to show moist soil soft enough to open by hand, while the uncovered road beside it is as hard as rock. In the Cholistan Desert, on the road from Chishtian towards Haroonabad, a heap of residue left in an open place for five to six months is lifted to reveal moist, soft soil, while the land around it is so dry and hard that a metal key cannot open it. A third clip compares soil with and without mulch. Residue captures humidity and dew and slows the loss of moisture, so the soil beneath stays soft and alive. The field evidence behind Knowledge Paper KP-214.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/EsgsgFdRqEA",
    videoId: "EsgsgFdRqEA",
    tags: ["harvesting without irrigation", "organic mulch", "sugarcane residue", "dew", "humidity", "soil moisture", "Cholistan", "desert", "compacted soil", "KP-214"],
  },
  {
    feNumber: 34,
    title: "Q&A on PQNK Citrus: Soil in the Furrows, Water, and the Empty Centre Bed",
    evidenceTypes: ["Q&A", "Advisory"],
    cropOrTopic: "Citrus orchard on PQNK permanent beds",
    year: 2026,
    date: "2026-10-09",
    farmer: "Ikram",
    location: "Sillanwali, Sargodha",
    summary:
      "Farmer Ikram has moved his citrus orchard onto PQNK permanent beds and the trees are healthy and active. Soil and weeds are collecting in the furrows between the rows, and he asks whether to remove the soil from the centre so the water can flow. The answer: do not remove the soil; the problem is excess water, not soil. Before watering, check the soil 2 feet from the trunk and 4 inches deep, and if it forms a ball, do not water; with good mulch and correct water management the orchard hardly needs irrigation. Do not leave the centre bed empty: grow wheat or vegetables on it. About 8 feet between trees is best; where trees are farther apart, plant a peach between them, for a peach harvest in summer and citrus in winter, two harvests a year and less risk. Never disturb the beds, and give water only in the furrow and only when it is needed. Weeds in the furrow do no harm, as the water runs slowly. Running the tractor two or three times along the furrow makes its bottom firm, like a footpath, so the water moves into the beds. Next step: mulch the tree beds and the centre bed with paddy straw, then sow wheat or vegetables. Orchards under PQNK are covered in PQNK Book Chapter 40.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/wpNUKbCNXAA",
    videoId: "wpNUKbCNXAA",
    tags: ["citrus", "Kinnow", "orchard", "furrow", "soil-ball test", "irrigation", "excess water", "mulch", "paddy straw", "intercropping", "peach", "tree spacing", "controlled traffic", "Sargodha"],
  },
  {
    feNumber: 35,
    title: "Mango Orchard on Death Row, Recovered Within Nine Months on PQNK",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Mango orchard recovery on PQNK",
    year: 2026,
    date: "2026-10-11",
    farmer: "Abdul Qadir",
    location: "Sujjahabad",
    summary:
      "The slide, \"Mango orchard on death row, recovered within just nine months with PQNK: Mango Research Station Sujjahabad reports\", shows the same declining mango tree in September 2019 and, on PQNK, in full healthy leaf in July 2020. In the video, Abdul Qadir, mango grower and President of the Mango Association, says growers had believed they would never reach the planned plant population per acre: trees raised for ten to twelve years fell to dieback, disease and decline, and had to be planted again. With PQNK he is now sure that every tree in the orchards will be healthy and give a proper crop. His orchards are healthy, produce without fertiliser, and the cost of production has fallen sharply. He has about 200 acres of mango and, with the fruit harvest almost over, has started shifting the whole orchard onto beds this winter, so that not a single tree will be off the beds. Orchards under PQNK, including this recovery, are covered in PQNK Book Chapter 40.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/ppRk8ZXBdDU",
    videoId: "ppRk8ZXBdDU",
    relatedCropSlug: "mango",
    tags: ["mango", "orchard recovery", "dying trees", "dieback", "decline", "permanent beds", "no fertiliser", "cost of production", "plant population", "Sujjahabad", "Multan", "Mango Association"],
  },
  {
    feNumber: 36,
    title: "Papaya on PQNK: The Profitable Tropical Plant",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Papaya on PQNK permanent beds",
    year: 2026,
    date: "2026-10-11",
    summary:
      "A papaya grower shows his orchard, fully on PQNK: no fertiliser and no spray. Last year the beds were mulched with paddy straw; over the year the mulch blew away in places and broke down, so after the water channel was cleaned the beds were mulched again. The trees are fruiting heavily, the fruit is going to market, and his crop is better than that of the growers around him. Before PQNK, he says, there was endless labour, spraying day and night at high cost, and still the diseases were not controlled; since the beds were mulched the family has been free of that worry, and they only check the plants and give water. The slide sets out the economics, kept on the low side: conventional papaya costs more than Rs. 200,000 per acre per year, while PQNK needs no purchased inputs and about 90 percent less water. At 600 plants per acre, an average of 50 fruits per plant at 0.62 kg each and Rs. 50 per kg, well below the wholesale price of over Rs. 100, the gross income is close to Rs. 1,000,000 per acre. Papaya under PQNK is covered in PQNK Book Chapter 41.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/G-dP-x8U0j8",
    videoId: "G-dP-x8U0j8",
    tags: ["papaya", "tropical crops", "paddy straw", "mulch", "no fertiliser", "no spray", "disease control", "cost of production", "fruit yield", "income per acre", "water saving"],
  },
  {
    feNumber: 37,
    title: "Dew on PQNK Sugarcane at Dawn: Wet Mulch, Moist Living Soil Beneath",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Dew, mulch and soil moisture in PQNK sugarcane",
    year: 2026,
    date: "2026-10-13",
    farmer: "Vasudha Sardar",
    summary:
      "On a clear morning, Vasudha Sardar walks her PQNK sugarcane plot and shows dew collected on the leaves of almost every plant, with the mulch beneath wet with it. Lifting the mulch with a stick, she finds the soil underneath moist and sweet-smelling, with white fungal growth in it, which she reads as beneficial fungi. It is the water a living, covered soil gathers from the air every night: dew condenses on the leaves and runs down into the mulch, and the mulch keeps the soil beneath moist. The PQNK water cycle of receiving, retaining and using this water is explained in Knowledge Papers KP-214 and KP-217.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/Vf8L--0XZII",
    videoId: "Vf8L--0XZII",
    relatedCropSlug: "sugarcane",
    tags: ["dew", "humidity", "mulch", "soil moisture", "sugarcane", "beneficial fungi", "living soil", "harvesting without irrigation", "KP-214", "KP-217"],
  },
  {
    feNumber: 38,
    title: "No-Till Planting of Canola on PQNK Permanent Beds in a Mango Orchard",
    evidenceTypes: ["Field Evidence", "Machinery Demonstration"],
    cropOrTopic: "Canola (rapeseed) sown without tillage between mango rows",
    year: 2026,
    date: "2026-10-13",
    location: "Haroonabad (Maxim Farm)",
    summary:
      "On an organic PQNK mango orchard at Haroonabad, with the trees planted 10 by 20 feet, the three empty permanent beds between the tree rows are sown with canola without tillage. A Jantar cover crop grown on the beds is cut with a mulcher, the beds are lightly renovated and the furrows cleaned, and all the residue stays on the surface as mulch. The canola is then sown straight through the residue with a precision planter, the two outer rows about 6 inches in from the bed edges. The field had received rain, and the crop was sown on that moisture with no irrigation. The sowing window and care of PQNK rapeseed are covered in Knowledge Paper KP-215.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/QXq8cEaFrzw",
    videoId: "QXq8cEaFrzw",
    tags: ["canola", "rapeseed", "no-till", "precision planter", "permanent raised beds", "mulcher", "Jantar", "cover crop", "residue mulch", "mango orchard", "intercropping", "rain-fed sowing", "Haroonabad", "KP-215"],
  },
  {
    feNumber: 39,
    title: "Behind the Obvious: Reading a Living Agricultural Ecosystem",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Biodiversity in a PQNK field",
    year: 2026,
    date: "2026-10-14",
    farmer: "Vasudha Sardar",
    summary:
      "Vasudha Sardar photographed a small bird perched on a crop plant in her PQNK field and shared it as \u201cA bird watching.\u201d Her friend Madhuri Paranjape, of Vasudha\u2019s PQNK Training group, looked \u201cbehind the obvious\u201d: the deep green leaves are making sugars, and send 20 to 40 percent of their carbon below ground to feed the soil life that makes minerals available to the roots; the bird, which she identified as a shrike (khatik in Marathi), is a small predator that lives only where a whole food chain is at work. On PQNK beds, never tilled and never left bare, that chain is whole again, and pests are held in balance by their natural enemies and by healthy plants, without sprays. A field is more than its harvest: it is a living system, and its biological relationships produce the harvest.",
    sourcePlatform: "Other",
    sourceUrl: "/field-evidence/fe-039-behind-the-obvious.pdf",
    clippingImage: "/field-evidence/fe-039-behind-the-obvious.jpg",
    tags: ["biodiversity", "birds", "shrike", "food web", "natural pest control", "soil biology", "photosynthesis", "living soil", "Vasudha Sardar", "Madhuri Paranjape"],
  },
  {
    feNumber: 40,
    title: "Sugarcane Tillering Strongly Beside Weeds on PQNK",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Sugarcane",
    year: 2026,
    date: "2026-10-16",
    summary:
      "A PQNK sugarcane field filmed on 16 October 2026 is tillering strongly: new shoots are coming up in large numbers, and they are thick and uniform. A few plants stand out, taller and more vigorous with every shoot thicker, like a sturdy boy in a class, and can be picked out even from a distance; the rest of the field gradually comes up alongside them. The field is covered with weeds at this stage, and the narration is clear that this is no cause for worry at all.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/Ax62H0_dqVs",
    videoId: "Ax62H0_dqVs",
    tags: ["sugarcane", "tillering", "shoots", "weeds", "uniform crop", "permanent raised beds", "pristine organic"],
  },
  {
    feNumber: 41,
    title: "No-Till Canola Germinating on Rain Moisture in a PQNK Orange Orchard",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Canola (rapeseed) sown without tillage in an orange orchard",
    year: 2026,
    date: "2026-10-17",
    location: "Haroonabad (Rehmat Bibi Farm)",
    summary:
      "At Rehmat Bibi Farm in Haroonabad, the orange block is planted 10 by 10 feet. Canola was sown on the middle bed with SIPP, the Slit Insertion Precision Planter, and the germination has come up beautifully. Rain provided the moisture needed to trigger germination; no water was run through the furrows. The farm thanks PQNK for its guidance. The sowing window and care of PQNK canola are covered in Knowledge Paper KP-215.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/jPlpn3Y3NH8",
    videoId: "jPlpn3Y3NH8",
    tags: ["canola", "rapeseed", "no-till", "SIPP", "Slit Insertion Precision Planter", "orange orchard", "citrus", "intercropping", "rain-fed sowing", "germination", "Haroonabad", "KP-215"],
  },
  {
    feNumber: 42,
    title: "VIPP: Sowing Alfalfa Straight Through the Cover",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Alfalfa sown with the VIPP on permanent beds",
    year: 2026,
    date: "2026-10-17",
    location: "Haroonabad (Rehmat Bibi Farm)",
    summary:
      "At Rehmat Bibi Farm in Haroonabad, the tractor-mounted VIPP (Vertical Insertion Precision Planter) is sowing alfalfa on PQNK permanent beds. The beds carry a cover of grass, weeds and older alfalfa plants, and nothing is ploughed, burnt or cleared before sowing. The earlier alfalfa germination was not satisfactory, so new seed is being planted in between the old plants without disturbing the soil. This is the advantage of the VIPP: it can plant a crop into a standing crop (crop-in-crop). Each unit presses the seed straight down into the bed at one point and lifts out again, so the cover stays on the bed, keeping the soil cool and moist, feeding the soil life and holding back new weeds while the crop comes up. One pass, no tillage, no bare soil and no purchased input.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/lPzOH5devsQ",
    videoId: "lPzOH5devsQ",
    tags: ["alfalfa", "VIPP", "Vertical Insertion Precision Planter", "no-till", "sowing through cover", "crop-in-crop", "reseeding", "permanent raised beds", "cover", "Haroonabad"],
  },  {
    feNumber: 43,
    title: "Raya (Mustard) Sown with SIPP Straight into Mature PQNK Beds",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Raya (mustard) sown with the SIPP on mature permanent beds",
    year: 2026,
    date: "2026-10-17",
    location: "Sangla Hill, Faisalabad",
    summary:
      "At Sangla Hill, Faisalabad, Raya (mustard) is being sown on mature PQNK permanent beds. The beds carry a cover of grass, and nothing is ploughed or cleared before sowing. The tractor-mounted SIPP, the Slit Insertion Precision Planter, places the seed through the cover in one pass. No tillage, no bare soil.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/eMyo0NQZhRE",
    videoId: "eMyo0NQZhRE",
    thumbnail: "/field-evidence/ke-043-thumbnail.jpg",
    tags: ["raya", "mustard", "SIPP", "Slit Insertion Precision Planter", "no-till", "sowing through cover", "permanent raised beds", "mature beds", "Faisalabad", "Sangla Hill"],
  },  {
    feNumber: 44,
    title: "200 Acres of Mango on PQNK: Eight Years Without Chemical Fertiliser",
    evidenceTypes: ["Farmer Testimony"],
    cropOrTopic: "Mango orchard, 200 acres, on PQNK beds since 2018",
    year: 2026,
    date: "2026-10-18",
    location: "Jalalpur Pirwala, District Multan",
    summary:
      "In an interview with Mian Arfan Khalid, Ghulam Qadir Bhutta, who grows mango on 200 acres at Jalalpur Pirwala, District Multan, explains that he came across PQNK on social media in 2018, studied it for two to three months and moved his entire orchard onto beds that same year. Eight years on, he reports at least fifty percent less water, weeds now treated as friends with the cost of weedicides and weed control saved, and not a single ounce of chemical fertiliser bought or applied since 2018, with no year of problems in fruit quality, size or colour. He reads the mango leaf: when its size, colour and number are right, the yield follows. For a new orchard he advises PQNK's basic steps, levelling the land and breaking the hardpan before planting, then Jantar and beds, and he finds mango suits PQNK better than field crops, because falling leaves and flowers mulch the beds on their own once the trees are grown.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/yWPqa9US-u0",
    videoId: "yWPqa9US-u0",
    tags: ["mango", "orchard", "farmer testimony", "no chemical fertiliser", "water saving", "weeds", "permanent raised beds", "Jantar", "hardpan", "Jalalpur Pirwala", "Multan", "Ghulam Qadir Bhutta"],
  },  {
    feNumber: 45,
    title: "Mixed Orchard on PQNK",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Mixed fruit orchard on permanent beds",
    year: 2026,
    date: "2026-10-18",
    summary:
      "A walk through a mixed fruit orchard on PQNK. The trees stand in rows on permanent raised beds, healthy and in full leaf. Fallen leaves lie as a natural mulch on the beds, and a living cover of grass and weeds grows in the furrows between them. Nothing is cleared or tilled: the orchard's own leaf fall and ground cover protect the soil.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/5vJ3jEigiho",
    videoId: "5vJ3jEigiho",
    tags: ["orchard", "mixed orchard", "fruit trees", "permanent raised beds", "leaf mulch", "ground cover", "no-till"],
  },  {
    feNumber: 46,
    title: "Peanut on PQNK Beds: A Full Crop Where Nothing Would Grow",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Peanut on permanent beds, no fertiliser or pesticide",
    year: 2026,
    date: "2026-10-19",
    summary:
      "Peanut was sown on PQNK permanent beds with no fertiliser and no pesticide. The plants grew large and carried many pods, and the kernels are hard, mature and well filled. The farmer says it is the first time he has harvested a crop like this on that land, which agriculture department staff had said could grow nothing. For the next crop, Asif Sharif advises keeping the full plant population, rolling a light drum over the plants when pegging begins so they lie down a little and the pegs reach the soil easily, and pulling the plants by hand at harvest: as the beds mature the soil stays soft and the plants come out with all their pods, with no blade needed. Wheat follows on the same beds, sown through mulch.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/rT3ySxaNGoA",
    videoId: "rT3ySxaNGoA",
    thumbnail: "/field-evidence/ke-046-thumbnail.jpg",
    tags: ["peanut", "groundnut", "permanent raised beds", "no fertiliser", "no pesticide", "pegging", "harvest by hand", "degraded land", "farmer testimony"],
  },
  {
    feNumber: 47,
    title: "Garlic on PQNK, Multan",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Garlic on permanent beds",
    year: 2026,
    date: "2026-10-19",
    location: "Multan",
    summary:
      "A walk through a PQNK garlic field in Multan. The crop stands dense and green on permanent beds, with mulch and a living ground cover between the plants. Bulbs pulled by hand from the soft bed come out whole, with their full root mass, and are large, firm and clean, with no tillage, no fertiliser and no spray behind them.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/tlF3J4Gzigc",
    videoId: "tlF3J4Gzigc",
    tags: ["garlic", "Multan", "permanent raised beds", "mulch", "harvest by hand", "no fertiliser", "no pesticide"],
  },
  {
    feNumber: 48,
    title: "Citrus on PQNK, Bhakkar: Less Water, Fewer Sprays, Better Fruit",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Citrus orchard on permanent beds, with Jantar and then chickpea and canola between the rows",
    year: 2026,
    date: "2026-10-20",
    location: "Bhakkar",
    summary:
      "Sardar Iftikhar Alam grows citrus at Bhakkar. Following Asif Sharif's instructions, he broke the hardpan, made permanent beds and grew Jantar between the rows of citrus trees. In his own message he writes that the orchard has not only saved water and sprays, but the quality of the fruit is visibly better too. On 9 October he shows the next step: two beds between every two rows of trees, with water travelling in the furrows and chickpea on the beds, and a plank dragged behind the bed maker so the seed is covered with soil. Asif Sharif replies that not one inch of land should be left bare for even a minute: sow wheat, toria or mustard on the open ground, so it earns an income and the soil keeps improving. The farmer answers that the Jantar crop has just finished, the tall Jantar was cut and laid between the trees, and canola and chickpea are now sown, so no inch of the orchard is left bare.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/ylUTsMrVqUM",
    videoId: "ylUTsMrVqUM",
    thumbnail: "/field-evidence/ke-048-thumbnail-v2.jpg",
    tags: ["citrus", "orchard", "farmer testimony", "hardpan", "permanent raised beds", "Jantar", "chickpea", "canola", "no bare soil", "water saving", "fewer sprays", "fruit quality", "Bhakkar", "Sardar Iftikhar Alam"],
  },
  {
    feNumber: 49,
    title: "Wheat Sown with the SIPP Straight into a Harvested Rice Field",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Wheat sown with the SIPP through rice stubble, no tillage",
    year: 2026,
    date: "2026-10-21",
    summary:
      "Wheat is being sown on PQNK straight into a field where rice has just been harvested. The rice stubble and straw are left standing and lying on the ground as mulch, and nothing is ploughed, burnt or cleared. The tractor-mounted SIPP, the Slit Insertion Precision Planter, with its five seed boxes, places the wheat seed through the straw cover in a single pass. The rice residue stays on the field to protect the soil and feed it, and the wheat follows the rice without a gap.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/jEgCt1pjPxU",
    videoId: "jEgCt1pjPxU",
    thumbnail: "/field-evidence/ke-049-thumbnail.jpg",
    tags: ["wheat", "rice", "rice-wheat", "SIPP", "Slit Insertion Precision Planter", "no-till", "sowing through mulch", "rice straw", "no burning"],
  },
  {
    feNumber: 50,
    title: "Kinnow on PQNK, Bhakkar: No Spray All Year, 90% Less Chemical Fertiliser",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Kinnow orchard on PQNK, moving off chemical fertiliser",
    year: 2026,
    date: "2026-10-22",
    location: "Bhakkar",
    summary:
      "A Kinnow orchard on PQNK in Bhakkar, with the trees heavily loaded with fruit and the ground under them covered with dry mulch. In his own statement the farmer writes that the orchard was not given a single chemical spray all year, that 90 percent less chemical fertiliser was used than the year before, and that next year the plan, God willing, is to give no chemical fertiliser at all.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/6fX2GR_UxkU",
    videoId: "6fX2GR_UxkU",
    thumbnail: "/field-evidence/ke-050-thumbnail.jpg",
    tags: ["kinnow", "citrus", "orchard", "farmer testimony", "no spray", "chemical fertiliser reduced", "transition", "mulch", "Bhakkar"],
  },
  {
    feNumber: 51,
    title: "Citrus on PQNK Beds, Layyah: Never Leave an Inch of Soil Bare",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Citrus (mosambi) orchard on raised beds, ground cover cut and kept as mulch",
    year: 2026,
    date: "2026-10-24",
    location: "Chaubara, Layyah",
    farmer: "Mohammad Ismail",
    summary:
      "Mohammad Ismail shows his citrus orchard at tehsil Chaubara, district Layyah, grown on raised beds under PQNK. The trees are healthy and well loaded, and he points to the size and health of the fruit. Following Asif Sharif’s advice that not one inch of soil should be left bare, because direct sunlight burns the soil’s organic matter, he keeps the ground under the trees covered. After the monsoon the grass and weeds grow quickly, so he shows how they are cut low with a grass trimmer: the roots stay in the ground and the cut growth stays on the soil as cover. In his next video he plans to show the regrowth of the lucerne (alfalfa) sown in the orchard.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/IVN2MW_8buo",
    videoId: "IVN2MW_8buo",
    thumbnail: "/field-evidence/ke-051-thumbnail.jpg",
    tags: ["citrus", "mosambi", "orchard", "farmer testimony", "raised beds", "ground cover", "no bare soil", "mulch", "grass trimming", "roots retained", "lucerne", "alfalfa", "Layyah", "Chaubara", "Mohammad Ismail"],
  },
  {
    feNumber: 52,
    title: "Horse-Drawn Furrow Cleaning on a PQNK Mango Farm",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Mango orchard with 5,000 new plants; furrows cleaned with a horse-drawn plough",
    year: 2026,
    date: "2026-10-25",
    summary:
      "A farmer shows how he keeps the furrows of his PQNK farm open with a horse that had no other work. Following the small plough he had seen used under PQNK, he built one of his own and hitched it behind the horse: two passes along the same furrow leave it almost clean, and he expects the little grass that remains to die back once water runs in the furrow. The farm covers about 10 acres of mango orchard and has had no poison or chemical fertiliser for the past two years; an earlier video of his showed the mango bug that had infested it disappearing. Under PQNK guidance he has since planted 5,000 new plants on four to five acres, and the grass grew thick, so the furrows between so many plants needed a practical way to be cleaned. The horse now does the work, the horse is content and nothing is spent. Since almost every farming household keeps an animal, he shares the idea so that others can use it too.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/_Tx5Favy340",
    videoId: "_Tx5Favy340",
    thumbnail: "/field-evidence/ke-052-thumbnail.jpg",
    tags: ["mango", "orchard", "farmer testimony", "furrow cleaning", "horse-drawn plough", "animal draught", "raised beds", "grass", "no chemical inputs", "mango bug", "new plantation", "low cost"],
  },
  {
    feNumber: 53,
    title: "Ginger Production on PQNK",
    evidenceTypes: ["Advisory", "Field Evidence"],
    cropOrTopic: "Ginger on permanent beds, from planting to harvest",
    year: 2026,
    date: "2026-10-28",
    location: "Lahore",
    summary:
      "Ginger is a spice and medicinal crop that countries like Pakistan have long imported, and PQNK has grown it successfully for about a decade. The first part of the video sets out the method. The field is levelled, the hardpan is broken, permanent raised beds are made and Jantar is grown on them; at 4 to 5 feet the Jantar is cut with a mulcher and spread over the beds. Ginger does best when the soil stays at about 25 degrees Celsius, so mulch is added regularly, and where summers are harsh it is grown with maize, Jantar or vegetable vines trained upward, or under an established orchard, for midday shade. Healthy, disease-free seed rhizomes are planted 3 to 4 inches deep with the bud facing up, in four rows on the 42-inch bed (9, 12, 12 and 9 inches apart) and 12 inches between plants. Where Jantar has not been grown first, a thick mulch goes on soon after planting. The crop is ready in 8 to 10 months, when the lower leaves turn yellow; the rhizomes are lifted with care, washed, dried in the shade and packed in ventilated bags or crates. The second part, filmed at harvest in February, shows the ginger Asif Sharif grows every year at his home in Lahore, in ordinary soil, with no fertiliser and no other inputs and very little water, through Lahore's heat and humidity. The rhizomes come out whole, large and healthy, of full commercial size, and part of the harvest is kept as seed for the next crop.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/BeZrd4rzzlk",
    videoId: "BeZrd4rzzlk",
    tags: ["ginger", "spice crop", "rhizome", "seed rhizome", "Lahore", "hardpan", "permanent raised beds", "Jantar", "mulch", "soil temperature", "intercropping", "shade", "no fertiliser", "harvest", "import substitution"],
  },
  {
    feNumber: 54,
    title: "Sugarcane on PQNK: Gurr at 12% Recovery",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Sugarcane grown with no inputs, made into gurr (jaggery) at the farmer's own crusher",
    year: 2026,
    date: "2026-11-06",
    summary:
      "In a voice exchange on the PQNK group, a farmer who grows sugarcane under PQNK answers three questions from another member: the variety, how the gurr is made, and its recovery. The variety is US-133, also known as CPF-253, and the cane was grown on PQNK with nothing purchased and no inputs of any kind. He measures recovery with the ordinary canister used for juice: each holds 16 to 17 litres of juice and is filled from 33 to 35 kg of cane, and a batch of six canisters gives 24 to 25 kg of gurr, about 4 kg from each canister, a recovery of about 12%. The member says he had never heard of more than 10% from conventionally grown cane. The gurr is cleaned in the traditional way with sukhlai, a slimy plant like okra, so only about a quarter teaspoon of baking soda goes into a whole 24 to 25 kg batch, sometimes none, with about as little of the clearing agent. A cane crusher has been set up in his village for the first time in about 30 years; cane brought from nearby villages, often lodged and damaged by rats, needs a great deal of soda and colour agent and still gives gurr of poor colour, taste and shine. His gurr sells at Rs. 250 per kg straight from the crusher, in any quantity from half a kilo to a maund, and customers come back for more; he thinks it would still sell easily at Rs. 220 to 230 in bulk. The member notes that conventional gurr sells for about Rs. 7,000 per maund wholesale and about Rs. 220 per kg retail, so the farmer gets more at the crusher than gurr fetches in the shops. In a written message the farmer explains that he does not send his cane to the mill because it does not pay farmers a fair rate or recognise the quality of his cane, and that his ratoon crop will be ready at about the end of August, for sale to juice stalls, which he expects to pay as well as gurr or better. The video shows his tall canes, tied in bundles and standing upright.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/ZArdaJ7kXbs",
    videoId: "ZArdaJ7kXbs",
    tags: ["sugarcane", "gurr", "jaggery", "recovery", "US-133", "CPF-253", "farmer testimony", "no inputs", "sukhlai", "ratoon", "cane crusher", "juice", "Sahiwal"],
  },
  {
    feNumber: 55,
    title: "Citrus Orchard on PQNK, Kabirwala: Four Years Without Inputs",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Citrus orchard (Feutrell's Early, Kinnow, lemon) revived on PQNK after the trees had declined",
    year: 2026,
    date: "2026-11-09",
    location: "Kabirwala, Khanewal",
    farmer: "Irshad Ali Bhatti",
    summary:
      "Irshad Ali Bhatti walks through his citrus orchard at tehsil Kabirwala, district Khanewal, at sunset, four years after it moved to PQNK. In that time it has had no fertiliser, no spray and no hoeing, and the ground under the trees is covered with mulch. Before PQNK his Feutrell's Early trees had declined so badly that the family had come close to cutting the orchard down. Instead the worn-out trees were cut back near the trunk and the orchard was shifted to PQNK; they have grown new branches and recovered, and now stand heavily loaded with fruit that is colouring well, with only some fruit drop. He shows Feutrell's Early, Kinnow and lemon trees in full fruit, along with young Kinnow plants and new grafted plants he ordered, and he does the light pruning of small branches himself when he visits every Sunday. He credits the recovery to Asif Sharif's guidance, saying the orchard had reached a stress the family could no longer bear.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/TupAPEEk06E",
    videoId: "TupAPEEk06E",
    tags: ["citrus", "Feutrell's Early", "Kinnow", "lemon", "orchard", "farmer testimony", "orchard revival", "cut back", "no inputs", "no fertiliser", "no spray", "no hoeing", "mulch", "Kabirwala", "Khanewal", "Irshad Ali Bhatti"],
  },
  {
    feNumber: 56,
    title: "Orchard on PQNK: A Farmer Reports from India",
    evidenceTypes: ["Farmer Testimony", "Field Evidence", "Advisory"],
    cropOrTopic: "Mango and citrus orchard after tillage stopped; water kept away from the trunk, trees on raised beds",
    year: 2026,
    date: "2026-11-09",
    summary:
      "A farmer from India, speaking in Punjabi to Asif Sharif and the PQNK group, shows his orchard after he stopped tilling it. He had brought at least 60 mango plants from nurseries, and none of them would grow; they only began to grow once the ploughing stopped. Now, about two years on, every plant is putting out healthy new leaves, including one that had dried to a stump a hand-span high and has grown back strongly. In the citrus he is running the mulcher through for the fourth time instead of ploughing; when the ground was ploughed there was always some problem, and this year the trees carry very good fruit. Asif Sharif's reply in the video praises the work but points to one serious mistake: the new plants sit in dug-out basins, so the ground around them is low and water reaches the trunk, when water should never touch the plant. He tells the farmer to fill every pit and raise the ground along the plant rows into beds, then leave them; whoever controls water succeeds with the orchard and the crop. For the mango, he advises pruning the top at the end of December, cutting back the upward-growing branches to leave two to three inches, so that new branches come and fruit in the coming season. The farmer explains that he made his beds in 2018 and 2019 on Asif Sharif's advice, including their direction, but the pits of the newer plants ended up low, and he will now add soil to raise them.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/84cfH_kuKko",
    videoId: "84cfH_kuKko",
    tags: ["mango", "citrus", "malta", "orchard", "India", "Punjab", "farmer testimony", "advisory", "no tillage", "mulcher", "raised beds", "planting basins", "water away from trunk", "water management", "pruning", "orchard revival", "nursery plants"],
  },
  {
    feNumber: 57,
    title: "Onion on PQNK: Growing Through the Mulch",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Young onion crop in several lines along the bed, under a full cover of straw mulch",
    year: 2026,
    date: "2026-11-09",
    summary:
      "A short walk through a young onion crop grown under PQNK. The onions stand in several straight lines along the bed, upright and green, and grow up through a thick layer of straw mulch that covers the soil completely, with no bare ground between the lines. A close look at the surface shows the depth of the mulch the plants have come through. The video carries no commentary; the field speaks for itself: a crop established into permanent cover rather than into bare, tilled soil.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/VfjToocFZ2I",
    videoId: "VfjToocFZ2I",
    tags: ["onion", "vegetables", "field evidence", "mulch", "straw mulch", "permanent cover", "no bare soil", "raised beds", "crop establishment"],
  },
  {
    feNumber: 58,
    title: "Dew Is the Second Best Source of Water: Dew on PQNK Sugarcane Leaves",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Dew beading on sugarcane leaves at dawn; a single clump with many tillers",
    year: 2026,
    date: "2026-11-15",
    farmer: "Vasudha Sardar",
    summary:
      "A short narrated look at Vasudha Sardar's PQNK sugarcane early in the morning. The first picture shows a single clump with many tillers growing from its base; each clump is expected to produce more than 20 millable canes. The second picture comes in close on the leaves, covered from end to end in tiny beads of dew. As the leaves cool overnight, water vapour in the air condenses on them. Some droplets run down the leaf towards the base of the plant, and others return to the air as the morning warms: a small part of nature's water cycle, seen on a single sugarcane leaf. In PQNK the soil is kept covered and undisturbed and the crop is given room to grow, and this is the water a living field receives freely every night. Dew, after rain, is the second best source of water. The PQNK water cycle of receiving, retaining and using this water is explained in Knowledge Papers KP-214 and KP-217, and dew on mulched PQNK sugarcane is also shown in KE-037.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/CBHVMPS2MEs",
    videoId: "CBHVMPS2MEs",
    tags: ["dew", "sugarcane", "water cycle", "humidity", "condensation", "tillering", "millable canes", "permanent cover", "no tillage", "harvesting without irrigation", "KP-214", "KP-217", "KE-037", "Vasudha Sardar"],
  },
  {
    feNumber: 59,
    title: "Fodder and Ratoon Cotton on PQNK: Two Years Without Fertiliser, and No Tractor in the Field",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "A fodder crop on PQNK for more than two years, and about 10 to 12 acres of ratoon cotton kept by tenant farmers",
    year: 2026,
    date: "2026-11-20",
    summary:
      "A farmer reports to Asif Sharif in Urdu from his fields. First he shows a tall, dense fodder crop that has been on PQNK for more than two years without any fertiliser or foliar spray. It is still growing strongly in November, he says, and will keep giving cuttings through November and December on very little water. Then he walks through about 10 to 12 acres where his tenant farmers, after seeing the PQNK method, have kept last season's cotton standing as a ratoon crop instead of ploughing it out. Bermuda grass (khabal) is plentiful in the field, but they have decided that no tractor will come in. Without PQNK machines they could not break the hardpan, so they are doing everything else by hand: where the grass gets in the way they cut it from the top with hand tools and lay it on the beds as mulch. In many places they have also sown wheat or mustard between the cotton rows. He says it took much effort to explain the PQNK message to them, but they have understood it to a good extent, and the result is better.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/_xDEQOb_xro",
    videoId: "_xDEQOb_xro",
    tags: ["fodder", "cotton", "ratoon cotton", "mundhi kapas", "tenant farmers", "farmer testimony", "no fertiliser", "no foliar spray", "less water", "no tractor", "no tillage", "Bermuda grass", "khabal", "weeds as mulch", "hand tools", "wheat", "mustard", "intercropping", "hardpan"],
  },
  {
    feNumber: 60,
    title: "Lemon on PQNK, Sialkot: Loaded with Fruit, Zero Inputs",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Three home lemon plants on PQNK, fruiting and flowering at the same time",
    year: 2026,
    date: "2026-11-20",
    location: "Sialkot",
    farmer: "Mian Ahmad Raza",
    summary:
      "Mian Ahmad Raza of Sialkot shows Asif Sharif his three lemon plants, grown beside a brick wall at home. Each is loaded with fruit from top to bottom, with green lemons hanging right down to the ground, and new flowering is still coming on alongside the fruit. The plants get zero inputs: no fertiliser and no spray of any kind, and, he says, they are not even watered; the plants were simply planted and left. They give fruit three to four times a year. This year the family did not buy a single lemon from the market; even when lemons were in the shops, they made their sikanjvi (lemonade) from their own plants. A small spot shows on a leaf only here and there, far below the PQNK threshold of under 2%; he puts it down to moisture and says it is nothing. He says he has never seen fruiting like this before, and thanks Asif Sharif for the guidance that showed farmers like him the way.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/Tqj6hZQKppk",
    videoId: "Tqj6hZQKppk",
    tags: ["lemon", "citrus", "home garden", "farmer testimony", "zero input", "no fertiliser", "no spray", "no irrigation", "fruiting and flowering together", "three to four crops a year", "sikanjvi", "Sialkot", "Mian Ahmad Raza"],
  },
  {
    feNumber: 61,
    title: "Kinnow on PQNK Since Eight Years, Chak No. 343: Six Acres Sold for Rs 28 Lakh, Without Inputs",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Six-acre Kinnow orchard under rice straw mulch, without inputs",
    year: 2026,
    date: "2026-11-22",
    location: "Chak No. 343",
    farmer: "Imran Malhi (orchard owner)",
    summary:
      "A neighbouring farmer, Pola, walks through the Kinnow orchard of Imran Malhi at Chak No. 343 and shows what years of PQNK care have done. The owner has worked on this orchard for years without inputs: every year he spreads rice straw (parali) under the trees, so the soil beneath them stays covered, and the trees are watered through furrows (khaal) cut beside them. The trees are healthy and loaded with fruit from top to bottom, every tree bearing, with Kinnow hanging in bunches \"like grapes\". The fruit of the six-acre orchard has been sold for Rs 28 lakh this season. People used to say the orchard was finished; now, he says, it is one of the most beautiful orchards in the area. He invites anyone who wants to see an old orchard brought back to life to visit Chak No. 343 and ask for Imran Malhi's orchard, and closes with a prayer for the health and prosperity of its owners.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/Z7u0OyKl3cU",
    videoId: "Z7u0OyKl3cU",
    relatedCropSlug: "citrus-kinnow",
    tags: ["citrus", "kinnow", "orchard", "orchard recovery", "farmer testimony", "zero input", "no fertiliser", "no spray", "rice straw mulch", "parali", "Rs 28 lakh", "six acres", "Chak No. 343", "Imran Malhi"],
  },
  {
    feNumber: 62,
    title: "Kinnow on PQNK on Sand Dunes, Muzaffargarh: First Fruit at 2 Years 8 Months, No Inputs",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Young Kinnow orchard on sand dunes, 2 years 8 months old, no inputs",
    year: 2026,
    date: "2026-11-23",
    location: "Muzaffargarh",
    farmer: "Razia Saeed PQNK Farm",
    summary:
      "Recorded on 23 November 2026 at the Razia Saeed PQNK Farm in Muzaffargarh, this video walks through a young Kinnow orchard planted on sand dunes. The trees are about 2 years and 8 months old and will complete three years in March. No input of any kind has been applied, and the plants show no shortage of anything: they stand full, green and healthy. This season about 10 percent of the trees have already set their first fruit, ahead of the third year. The orchard was not mulched at first; the farm has now begun mulching the beds with its own rice straw, laying it along the rows of trees, on ground that was open sand dune. The alleys between the rows are sown with a crop of their own so that the land gives an income while the trees grow.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/fUfksKSdFi4",
    videoId: "fUfksKSdFi4",
    relatedCropSlug: "citrus-kinnow",
    tags: ["citrus", "kinnow", "young orchard", "sand dunes", "first fruit", "farmer testimony", "zero input", "no fertiliser", "no spray", "rice straw mulch", "alley crop", "Muzaffargarh", "Razia Saeed PQNK Farm"],
  },
  {
    feNumber: 63,
    title: "Wheat on PQNK: Planting on New Beds",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Wheat sown on newly made PQNK raised beds",
    year: 2026,
    date: "2026-11-23",
    summary:
      "A short field video from the wheat sowing season of November 2026. A tractor forms new raised beds with furrows between them, and a multi-row planter then sows wheat in lines along the top of each bed in a single pass. The camera walks along the freshly sown beds to show the straight seed lines on the bed tops and the open furrows between the beds. The wheat goes straight onto the new beds, the starting point of a field that will not be ploughed again.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/7Daxo4ezOzg",
    videoId: "7Daxo4ezOzg",
    tags: ["wheat", "raised beds", "new beds", "bed making", "planter", "sowing", "line sowing", "furrows", "no tillage", "conversion", "November sowing"],
  },
  {
    feNumber: 64,
    title: "Kinnow on PQNK: 700 Young Trees Pruned Round, About Two Crates a Tree, Water Every 15 Days in Winter",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Young Kinnow orchard of six to seven acres under straw mulch, pruned to a normal size",
    year: 2026,
    date: "2026-11-23",
    farmer: "Imran (orchard owner)",
    summary:
      "A walk through a young Kinnow orchard of six to seven acres on PQNK, with straw mulch along the tree rows and water running in furrows beside them. The owner, Imran, shows new plants set in the gaps between the older trees, which he expects to reach the size of their neighbours quickly. The older trees are cut round and kept at a normal size, opened up a little in the middle, rather than being allowed to grow into large trees. They are bearing well, with good, heavy fruit on every tree, and no weeds are standing in the rows. With about 700 trees, the owner expects about two crates (peti) of Kinnow from each tree, about 1,400 crates in all. A visitor mentions that a larger orchard they were shown earlier was taken by a contractor, Haji Shabbir, for Rs 45 lakh. Asked about water, the owner says that in winter he waters only once every 15 days and gives the rest of his water to his relatives.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/oVFS-b3S6n0",
    videoId: "oVFS-b3S6n0",
    relatedCropSlug: "citrus-kinnow",
    tags: ["citrus", "kinnow", "orchard", "young orchard", "farmer testimony", "pruning", "round pruning", "gap filling", "straw mulch", "furrows", "winter irrigation", "1,400 crates", "Rs 45 lakh", "Imran"],
  },
  {
    feNumber: 65,
    title: "A Young Orchard on PQNK in Sindh: Saplings on Mulched Raised Beds",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Newly planted orchard on PQNK raised beds under straw mulch",
    year: 2026,
    date: "2026-11-24",
    location: "Sindh",
    summary:
      "A short field video, without narration, of a newly planted orchard on PQNK in Sindh. Young fruit tree saplings stand in lines along the tops of raised beds, and each bed is covered with a thick layer of straw mulch, with open furrows between the beds. The camera walks along the rows to show the saplings growing in leaf through the mulch, the covered beds stretching across the field, and a standing sugarcane crop next to the orchard.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/F30Bd38fYeg",
    videoId: "F30Bd38fYeg",
    tags: ["orchard", "young orchard", "fruit trees", "saplings", "raised beds", "straw mulch", "furrows", "Sindh", "new planting"],
  },
  {
    feNumber: 66,
    title: "Citrus on PQNK: Where Trees Failed for Three Years, Planted Last December and Now Bearing",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Young citrus plants on PQNK, under straw mulch, bearing within a year",
    year: 2026,
    date: "2026-11-24",
    summary:
      "A farmer shares two photographs of young citrus plants with a voice message. For three years he had tried to grow citrus on this same spot, planting again and again, but the plants never took hold. Last winter, in December, he planted them on PQNK. The photographs show them now: bushy young trees standing in a thick straw mulch, carrying fruit, among them lemons. He has also grown vegetables for the household in the same place, and they are doing well too. \"This is the benefit of PQNK,\" he says.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/gD7Xe87E1Ls",
    videoId: "gD7Xe87E1Ls",
    relatedCropSlug: "citrus-kinnow",
    tags: ["citrus", "lemon", "young orchard", "farmer testimony", "straw mulch", "first fruit", "orchard establishment", "vegetables", "December planting"],
  },
  {
    feNumber: 67,
    title: "Pruning Wheat Before Straw Formation: A PQNK Step for More Tillering",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Young wheat on PQNK raised beds pruned by a tractor-mounted mulcher before the straw forms",
    year: 2026,
    date: "2026-11-25",
    summary:
      "A short field video, without narration, of a PQNK step in wheat: pruning the crop before the straw (stem) forms. On a misty winter morning, a tractor drives along the furrows of a field of young wheat growing in lines on permanent raised beds, with a green, tractor-mounted mulcher running over the bed tops. The mulcher trims the tops of the young wheat plants, and the cut leaves fall back onto the bed as mulch. A man walks beside the machine, and the camera shows the trimmed beds behind it stretching across the field. In PQNK, wheat is pruned at this stage so that each plant puts out more tillers instead of a single leading stem (see KP-073).",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/UwmfKs4XnPM",
    videoId: "UwmfKs4XnPM",
    relatedCropSlug: "wheat",
    tags: ["wheat", "pruning", "tillering", "leader tiller", "before straw formation", "mulcher", "tractor", "raised beds", "furrows", "crop management", "winter"],
  },
  {
    feNumber: 68,
    title: "PQNK Garlic Thriving on Two-Year-Old Raised Beds, with No Inputs",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Young garlic on two-year-old PQNK raised beds, sown 20 September 2026, with no inputs applied",
    year: 2026,
    date: "2026-11-25",
    summary:
      "A short field video, without narration, of garlic sown on 20 September 2026 on PQNK raised beds that are two years old. About two months after sowing, the crop stands green and even in lines along the beds, with a thick layer of straw mulch covering the soil between the plants and the furrows on either side. Close-ups show the young garlic plants coming up strongly through the mulch. No input of any kind has been applied to this crop: no fertiliser, no spray and no tillage.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/JRL85k0H4NY",
    videoId: "JRL85k0H4NY",
    relatedCropSlug: "onion-garlic",
    tags: ["garlic", "permanent raised beds", "two-year-old beds", "mulch", "rice straw", "no inputs", "no fertiliser", "no pesticide", "no tillage", "winter"],
  },
  {
    feNumber: 69,
    title: "Tractor Narrow Spoke Wheels for PQNK: Running in the Furrows Without Pressing the Beds",
    evidenceTypes: ["Machinery Demonstration"],
    cropOrTopic: "Narrow steel spoke wheels on a tractor, the most suitable wheels for working on PQNK permanent raised beds",
    year: 2026,
    date: "2026-11-28",
    summary:
      "A short video, without narration, of a tractor fitted with narrow steel spoke wheels, front and rear. Close-ups show the slim lugged rims, the spokes and the hubs, and the tractor driving off on them. These are the most suitable tractor wheels for the PQNK system. On PQNK permanent raised beds the tractor runs in the furrows at planting and at harvest. Ordinary tyres wider than 9 inches press against the sides of the beds and compact the soil. These narrow wheels run inside the furrow and leave the bed sides untouched, so the soil of the permanent beds stays loose and alive.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/kpIoeSim_8E",
    videoId: "kpIoeSim_8E",
    tags: ["tractor", "narrow wheels", "spoke wheels", "steel wheels", "machinery", "permanent raised beds", "furrows", "soil compaction", "bed sides", "planting", "harvesting"],
  },
  {
    feNumber: 70,
    title: "Onions Thriving on PQNK Raised Beds Under Straw Mulch",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Young onion crop in lines along PQNK raised beds, growing up through a thick cover of straw mulch",
    year: 2026,
    date: "2026-12-01",
    summary:
      "A short field video, without narration, of a farmer's onion crop on PQNK raised beds. The onions stand green and upright in several lines along each bed, with a thick layer of straw mulch covering the soil completely, on the beds and down into the furrows between them. The camera walks along the beds and then comes in close, showing healthy young plants rising cleanly through the mulch, with no bare ground anywhere. The crop is even from one bed to the next: onions thriving in a living, covered soil.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/-z6vpIXPI9w",
    videoId: "-z6vpIXPI9w",
    relatedCropSlug: "onion-garlic",
    tags: ["onion", "vegetables", "field evidence", "permanent raised beds", "mulch", "straw mulch", "permanent cover", "no bare soil", "furrows", "winter"],
  },
  {
    feNumber: 71,
    title: "Gurr (Jaggery) from PQNK Sugarcane, Sialkot: So Light It Melts in the Mouth",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Gurr (jaggery) made from sugarcane grown on PQNK, from the boiling pan to the finished blocks",
    year: 2026,
    date: "2026-12-03",
    location: "Sialkot",
    farmer: "Ejaz Rizvi",
    summary:
      "Ejaz Rizvi of Sialkot shows the gurr (jaggery) his family has been making since 1 December from sugarcane grown on PQNK. The video moves between the cane juice boiling in the pan and the finished gurr, golden-brown blocks broken open on a sheet. He says that when Asif Sharif saw it, he said he had never seen gurr of this standard before: it is so light that it starts to melt as soon as you put it in your mouth, and he puts this down to PQNK alone. Recorded on the third day of gurr making, the video is his update: he is very happy to have produced a farm product of a level that, he says, no one can beat, and he gives all the credit to Asif Sharif.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/gvs7buO3j2w",
    videoId: "gvs7buO3j2w",
    relatedCropSlug: "sugarcane",
    tags: ["sugarcane", "gurr", "jaggery", "farmer testimony", "quality", "value addition", "farm product", "Sialkot", "Ejaz Rizvi", "winter"],
  },
  {
    feNumber: 72,
    title: "Rapeseed on PQNK Beds, India: An Even Crop Six Weeks After Sowing, One Watering, Dry Bed Tops",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Rapeseed (sarson) on 54-inch PQNK raised beds, sown 21 October, coming into first flower",
    year: 2026,
    date: "2026-12-03",
    location: "India",
    farmer: "Grewal",
    summary:
      "Grewal, a farmer in India, walks through his rapeseed (sarson) on PQNK raised beds on 1 December and speaks to fellow farmers in Punjabi. This variety, which he calls 452, was sown on 21 October on 54-inch (137 cm) beds, and the crop has had one watering, on 21 November. Along the beds the plants stand thick, even and deep green in their lines, with the first yellow flowers opening. He invites farmers to look at the middle rows and say if any look poor in colour or height, and he shows bed after bed so that no one can think the good ones were picked. He then shows that the bed tops are completely dry: the water ran along the furrows and did not climb over the beds, as people sometimes assume. The next block, another variety, was watered a day earlier, and he ends by asking farmers what they think of the crop.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/KeNaRaMbiGw",
    videoId: "KeNaRaMbiGw",
    tags: ["rapeseed", "sarson", "mustard", "canola", "oilseed", "farmer testimony", "field evidence", "permanent raised beds", "54-inch beds", "furrows", "one watering", "even crop", "flowering", "India", "Grewal", "winter"],
  },
  {
    feNumber: 73,
    title: "A Ten-Row VIPP for Large Conventional No-Till Farms",
    evidenceTypes: ["Machinery Demonstration", "Field Evidence"],
    cropOrTopic: "Ten-row VIPP (Vertical Insertion Precision Planter) with optional fertiliser side banding, sowing a flat no-till field through crop residue",
    year: 2026,
    date: "2026-12-05",
    summary:
      "A short video, without narration, of a ten-row VIPP (Vertical Insertion Precision Planter) built for large farmers who practise conventional no-till farming on flat land. Mounted behind a tractor, the machine sows straight into an unploughed field still covered with the residue of the last crop, without clearing, burning or tilling it first. A close view shows the row units at work: each presses the seed vertically down into the soil at one point and lifts out again, leaving the residue in place on the surface. The machine can also place fertiliser in a band beside the seed row, an option for conventional farmers who still apply it; on PQNK farms no fertiliser is used, so that box stays empty. The video ends in the same field after sowing, with an even no-till germination coming up in lines through the residue. It shows that the VIPP principle, sowing through cover without disturbing the soil, scales up from PQNK beds to wide conventional fields, giving large farmers a first step away from tillage.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/epzLm30jJhY",
    videoId: "epzLm30jJhY",
    tags: ["VIPP", "Vertical Insertion Precision Planter", "ten-row planter", "machinery", "no-till", "conventional farmers", "large farms", "sowing through residue", "residue cover", "fertiliser side banding", "germination", "planting"],
  },
  {
    feNumber: 74,
    title: "VIPP for Crop-in-Crop Planting: Refilling Alfalfa Through Weeds at 4-Inch Spacing",
    evidenceTypes: ["Machinery Demonstration", "Field Evidence"],
    cropOrTopic: "Tractor-mounted VIPP refilling a thin alfalfa stand with local seed, sowing through live and chopped weeds without tillage",
    year: 2026,
    date: "2026-12-05",
    location: "Haroonabad (Maxim Farm)",
    summary:
      "Recorded at Maxim Farm, Haroonabad, on 17 October 2026, the same day as KE-042. Alfalfa had been planted here earlier, and the VIPP (Vertical Insertion Precision Planter) is now refilling the stand with local seed, sowing the new crop into the standing one. The operator, speaking in Punjabi, shows how smoothly the machine runs and how gently it places the seed, 4 inches (10 cm) apart in the row. Close views show the row units working through a cover of weeds, both live and dead; a mulcher was run over the field lightly beforehand, and nothing was ploughed. Even so, the units do not block. With this machine, he explains, seed can be placed with precision at whatever plant-to-plant spacing the farmer chooses. His main message is about the operator: the machine must be run with understanding and never forced. Learn the right way to operate it, he says, and you can run any machine in the world successfully.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/ue0kW9Rfk9k",
    videoId: "ue0kW9Rfk9k",
    tags: ["alfalfa", "VIPP", "Vertical Insertion Precision Planter", "crop-in-crop", "reseeding", "gap filling", "no-till", "sowing through weeds", "mulcher", "precision planting", "plant spacing", "machine operation", "Haroonabad", "Maxim Farm"],
  },
  {
    feNumber: 75,
    title: "The Hand-Pushed VIPP: No-Till Planting for Small Plots and Gardens",
    evidenceTypes: ["Machinery Demonstration"],
    cropOrTopic: "Single-row, hand-pushed VIPP (Vertical Insertion Precision Planter) for no-till planting through mulch and crop-in-crop",
    year: 2026,
    date: "2026-12-05",
    summary:
      "A short clip, without narration, of the smallest member of the VIPP (Vertical Insertion Precision Planter) family: a single-row planter on one wheel, pushed by hand. A man walks it along a plot, pressing down on the handle at each step so that the planting unit enters the ground vertically, places the seed and lifts out again, without turning the soil. It does by hand what the tractor-mounted VIPPs do in the field (KE-073, KE-074): planting no-till through mulch, and planting a new crop into a standing one (crop-in-crop). Needing no tractor and no fuel, it suits small farmers, kitchen gardens and gap filling in beds, bringing PQNK no-till planting within reach of anyone who can walk a row.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/hQCB-t48UNg",
    videoId: "hQCB-t48UNg",
    tags: ["VIPP", "Vertical Insertion Precision Planter", "hand-pushed planter", "manual planter", "machinery", "no-till", "planting through mulch", "crop-in-crop", "gap filling", "small farmers", "kitchen garden", "no fuel"],
  },
  {
    feNumber: 76,
    title: "Termites as Friends: Trees Planted in Termite Mounds Bear Fruit for Twenty Years",
    evidenceTypes: ["Media Coverage", "Farmer Testimony"],
    cropOrTopic: "Termites in natural farming: decomposers of dead wood, not enemies of living trees",
    year: 2026,
    date: "2026-12-05",
    farmer: "Dr. Raja Ram Tripathi",
    summary:
      "An interview in Hindi, posted by the farm news page Khabarkisanki, with the organic farmer Dr. Raja Ram Tripathi on why he treats termites as friends rather than enemies. When he began farming without chemical fertiliser or pesticide, he was told that termites were the farmer's worst enemy and could only be stopped with the strongest poison. Instead he studied them. Termites, he explains, eat only dead cellulose: they are nature's engineers that turn dead wood, which would otherwise take ages to rot, into soil within three or four months of rain. On a living tree they eat only the dead outer bark, the way we wash off dead skin, and never enter the living wood. They are blamed only because they arrive to clear away a plant that has already died of some other cause, and are caught at the scene. To prove it he planted about 32 trees directly into termite mounds; all grew well, and twenty years later they still flower and fruit like any other tree, with countless termites living at their roots. He notes that about 6,000 crore rupees of the strongest poisons are applied against termites in India every year, and that this poison returns through water, soil and air to the farmer's plate. His conclusion: in natural farming there is no need to kill termites. The account matches the PQNK approach of farming without pesticide and letting the life in a covered soil turn dead plant matter back into soil.",
    sourcePlatform: "Facebook",
    sourceUrl: "https://www.facebook.com/reel/1390886732992822",
    thumbnail: "/field-evidence/ke-076-thumbnail.jpg",
    tags: ["termites", "dimak", "termite mound", "decomposition", "dead wood", "cellulose", "soil life", "natural farming", "organic farming", "no pesticide", "pesticide cost", "food safety", "fruit trees", "India", "media coverage"],
  },
  {
    feNumber: 77,
    title: "The Five-Row Hand-Pushed VIPP: No-Till Planting on PQNK Beds Without a Tractor",
    evidenceTypes: ["Machinery Demonstration"],
    cropOrTopic: "Five-row, hand-pushed VIPP (Vertical Insertion Precision Planter) on four wheels, sowing on PQNK permanent beds",
    year: 2026,
    date: "2026-12-06",
    summary:
      "A short video of a five-row VIPP (Vertical Insertion Precision Planter) on four wheels, pushed by hand along a PQNK bed. Asif Sharif, speaking in Urdu, explains that the aim was a machine that can place seed in any condition: through mulch or on bare ground, in hard soil or soft. It also had to work without a tractor, because about 90 percent of farmers are small farmers who can no longer afford one. Pushed by hand, the machine plants five rows on top of the bed at no running cost. In three to four hours it can sow at least half an acre and up to one acre (0.2 to 0.4 ha). For a small farmer converting to PQNK, the hired work is done only once: a subsoiler breaks the hardpan, and the permanent beds are made. After that, the farmer does all the sowing by hand with this machine, and a reaper or harvester can be hired at harvest. With this one machine, he says, the farmer is self-sufficient. It can sow every crop that grows from seed; only crops planted from tubers or cuttings, such as potato, ginger, garlic and turmeric, need another method. The machine is the five-row sibling of the single-row hand-pushed VIPP (KE-075). Vendor contact, as shown in the video: +92 301 0046333.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/SoyPaiNWoZs",
    videoId: "SoyPaiNWoZs",
    tags: ["VIPP", "Vertical Insertion Precision Planter", "hand-pushed planter", "five-row planter", "manual planter", "machinery", "no-till", "planting through mulch", "permanent raised beds", "small farmers", "no tractor", "no fuel", "subsoiler", "self-sufficiency"],
  },
  {
    feNumber: 78,
    title: "Rats, Crabs and Rain: No Irrigation Since the Monsoon on a PQNK Banana and Papaya Farm",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Banana and papaya on mulched PQNK beds: burrowing rats and crabs, rainwater soaking in, and no irrigation into December",
    year: 2026,
    date: "2026-12-09",
    farmer: "Harjinder Singh",
    location: "India",
    summary:
      "Harjinder Singh, an Indian farmer who began PQNK in June 2024, growing banana and papaya with a little sugarcane for the home, describes his field in a WhatsApp voice note in Hindi. After mulching, rats multiplied in the beds and caused perhaps 10 to 15 percent damage. He treated them as part of the system, not an enemy. He collected the fine soil the rats threw up beside their burrows, by hand and without a spade, and used it to fill his nursery bags, which needed no further preparation. As he kept handling the soil beside the burrows, the rats moved away. Today there are none in the field and the damage has ended, with snakes and a cat keeping the balance. Their deep burrows had already helped water into the soil. In the past year crabs have also multiplied. He measured their hollow, pipe-like burrows at 3.5 feet (about 1 m) deep with a stick. With these channels, all of this season's rain soaked into the field. On 9 December he had still not needed to irrigate, not even the banana and papaya. He credits PQNK and the guidance he receives on WhatsApp.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/p2KK5a1_7j8",
    videoId: "p2KK5a1_7j8",
    tags: ["banana", "papaya", "sugarcane", "rats", "crabs", "burrows", "mulch", "co-existence", "nursery soil", "rainwater infiltration", "no irrigation", "soil life", "natural balance", "India", "farmer testimony"],
  },
  {
    feNumber: 79,
    title: "Kitchen Garden on PQNK: Cabbage, Broccoli and Lettuce on Mulched Beds in the Third Year",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "A home kitchen garden on PQNK mulched beds: cabbage, broccoli, lettuce and onions",
    year: 2026,
    date: "2026-12-09",
    summary:
      "A short clip from a farmer's PQNK kitchen garden, now in its third year. The mulched beds carry heads of cabbage, a large broccoli head, young lettuce and a thick bed of onions, with straw covering the paths between the beds. In the subtitled voice-over the farmer thanks Asif Sharif: \"With your blessings and your guidance, this is my third year in my PQNK kitchen garden.\" The farmer adds thanks for his service to humanity.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/e2sWvwKC9Xo",
    videoId: "e2sWvwKC9Xo",
    tags: ["kitchen garden", "home garden", "cabbage", "broccoli", "lettuce", "onion", "mulch", "permanent beds", "third year", "winter vegetables", "farmer testimony"],
  },
  {
    feNumber: 80,
    title: "Redblood Orange on PQNK: Fruit in Clusters After a Year Without Irrigation or Inputs",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "A Redblood orange orchard shifted to PQNK, with wheat between the tree rows: no irrigation and no sprays for about a year, trees carrying heavy clusters of fruit",
    year: 2026,
    date: "2026-12-10",
    summary:
      "A walk through a Redblood orange orchard that its farmer shifted to PQNK (Pedaver Qudrati Nizam Kashatkari). Speaking in Urdu, the farmer says that in about a year on PQNK the orchard has had no irrigation, and no sprays or other inputs have been used on it. He points to the fruiting: the trees are loaded, with the fruit set in clusters (gucchay) along the branches. The video shows rows of trees heavy with ripening orange fruit, dry leaf litter and plant cover under the canopy, and young wheat growing between the tree rows.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/xW7FMow7Z2E",
    videoId: "xW7FMow7Z2E",
    tags: ["citrus", "orange", "Redblood orange", "blood orange", "orchard", "wheat", "wheat between tree rows", "fruit trees", "no irrigation", "no inputs", "no sprays", "fruit clusters", "heavy fruiting", "transition to PQNK", "farmer testimony"],
  },
  {
    feNumber: 81,
    title: "Bed Reaper Cutting the Jantar Cover Crop on PQNK Beds",
    evidenceTypes: ["Machinery Demonstration", "Field Evidence"],
    cropOrTopic: "A front-mounted reaper cuts a tall Jantar cover crop on PQNK permanent beds and lays it on the beds as mulch",
    year: 2026,
    date: "2026-12-10",
    summary:
      "A tractor with a reaper mounted on its front works through a tall stand of Jantar (Sesbania), the first cover crop of the PQNK transition, grown on permanent raised beds. The cutter works ahead of the tractor, so the tractor never runs over standing Jantar, and its tyres travel in the furrows. The cut Jantar falls and lies on the bed as a thick green mulch, while its roots stay in the soil as food for the microbes. Harvesting is one of only two field operations on a PQNK farm, the other being sowing.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/KQjMnkCs-QE",
    videoId: "KQjMnkCs-QE",
    tags: ["Jantar", "Sesbania", "cover crop", "mulch", "cover crop termination", "bed reaper", "front-mounted reaper", "reaper", "harvesting", "machinery", "tractor", "controlled traffic", "tyres in furrows", "permanent raised beds", "no-till"],
  },
  {
    feNumber: 82,
    title: "Bed Reaper Cutting Moong Planted on PQNK Beds",
    evidenceTypes: ["Machinery Demonstration", "Field Evidence"],
    cropOrTopic: "A front-mounted reaper harvests moong (mung bean) on PQNK permanent raised beds, with the tractor tyres in the furrows",
    year: 2026,
    date: "2026-12-10",
    summary:
      "A tractor with a reaper mounted on its front harvests a crop of moong (mung bean) grown on PQNK permanent raised beds. The cutter covers the bed ahead of the tractor, cuts the plants just above the soil and lays them aside for collection. The tractor straddles the bed with its tyres in the furrows, so the bed is not pressed at harvest and the roots stay in the soil. Harvesting is one of only two field operations on a PQNK farm, the other being sowing.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/2wPHO8LneZ8",
    videoId: "2wPHO8LneZ8",
    tags: ["moong", "mung bean", "pulses", "bed reaper", "front-mounted reaper", "reaper", "harvesting", "machinery", "tractor", "controlled traffic", "tyres in furrows", "permanent raised beds", "no-till"],
  },
  {
    feNumber: 83,
    title: "Bed Reaper Cutting Rice Planted on PQNK Beds",
    evidenceTypes: ["Machinery Demonstration", "Field Evidence"],
    cropOrTopic: "A front-mounted reaper harvests rice on PQNK permanent raised beds and lays the cut crop in a row beside the cut",
    year: 2026,
    date: "2026-12-10",
    summary:
      "A close view of a front-mounted reaper harvesting ripe rice grown on PQNK permanent raised beds. The cutter works ahead of the tractor's wheels, cuts the rice just above the soil and lays it in a neat row beside the cut, ready for collection and threshing. The tyres follow the furrows, and the stubble and roots stay in the bed. Harvesting is one of only two field operations on a PQNK farm, the other being sowing.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/BxzBGtpSoeQ",
    videoId: "BxzBGtpSoeQ",
    tags: ["rice", "paddy", "windrow", "bed reaper", "front-mounted reaper", "reaper", "harvesting", "machinery", "tractor", "controlled traffic", "tyres in furrows", "permanent raised beds", "no-till"],
  },
  {
    feNumber: 84,
    title: "Bed Reaper Cutting Wheat Planted on PQNK Beds: Tyres in the Furrows",
    evidenceTypes: ["Machinery Demonstration", "Field Evidence"],
    cropOrTopic: "A front-mounted reaper harvests wheat bed by bed; the tractor tyres stay in the furrows and the stubble rows stand untouched on the bed",
    year: 2026,
    date: "2026-12-10",
    summary:
      "A front-mounted reaper harvests wheat grown on PQNK permanent raised beds, one bed at a time. The video shows the reaper cutting the standing wheat ahead of the tractor and the cut crop laid beside it. Filmed from behind, it then shows the key point of PQNK harvesting: both rear tyres run in the furrows, and the rows of wheat stubble stand untouched on the bed between them. The bed is never pressed at harvest, and the roots stay in the soil. Harvesting is one of only two field operations on a PQNK farm, the other being sowing.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/HB2okrhnMJk",
    videoId: "HB2okrhnMJk",
    tags: ["wheat", "stubble", "narrow tyres", "bed reaper", "front-mounted reaper", "reaper", "harvesting", "machinery", "tractor", "controlled traffic", "tyres in furrows", "permanent raised beds", "no-till"],
  },
  {
    feNumber: 85,
    title: "Pruning of Wheat on PQNK: A Mulcher Trims the Young Crop for More Tillers",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Young wheat on PQNK permanent beds pruned with a tractor-mounted flail mulcher before the straw forms",
    year: 2026,
    date: "2026-12-10",
    summary:
      "A short field video, without narration, of wheat being pruned on a PQNK farm. A tractor carrying a red flail mulcher on its rear linkage drives along the field of young wheat growing in lines. The mulcher trims the tops of the young plants, and the cut leaves fall back onto the bed as mulch. A dog trots along beside the tractor, and the closing shots show the trimmed wheat standing in even lines across the field. In PQNK, wheat is pruned during early tillering, before the stem begins to lengthen: cutting back the leading shoot releases the buds at the crown, and the plant answers with more tillers (see KP-073 and KE-067).",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/KRp8mMpSRhg",
    videoId: "KRp8mMpSRhg",
    relatedCropSlug: "wheat",
    tags: ["wheat", "pruning", "tillering", "leader tiller", "before straw formation", "flail mulcher", "mulcher", "tractor", "permanent raised beds", "crop management", "winter"],
  },  {
    feNumber: 86,
    title: "High Density Alley Cropping on PQNK: Fruit Tree Alleys with Field Crops on One Acre",
    evidenceTypes: ["Advisory"],
    cropOrTopic: "Alley cropping: fruit tree rows with field crops on PQNK permanent beds, a one-acre, year-round income model",
    year: 2026,
    date: "2026-12-11",
    summary:
      "A lecture in Urdu by Asif Sharif, Researcher and Developer of PQNK, on a high density alley cropping model under PQNK, posted on the Indus PQNK Farm channel. The lecture shows how rows of fruit trees are set in 10-foot alleys beside the standard 42-inch PQNK raised beds, and how the canopy is arranged in layers, with dates, citrus, mango and guava above and ginger and creepers lower down, so that every plant gets its share of sunlight. Vegetables and wheat grow on the beds between the tree rows. The aim is income from the same acre all through the year, instead of from one or two crops, on permanent beds that are never ploughed and stay under mulch. The lecture ends with the farm's own estimate of yield and income per acre (see KP-017 and the One Acre Prosperity videos in the Video Library). This record is written from the channel's description of the video.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://www.youtube.com/watch?v=JSvVmEFFh1k",
    videoId: "JSvVmEFFh1k",
    relatedKpSlug: "fruit-tree-alleys-and-filler-crops-on-pqnk",
    tags: ["alley cropping", "high density", "fruit trees", "dates", "citrus", "mango", "guava", "ginger", "vegetables", "wheat", "multi-layer canopy", "companion planting", "One Acre Prosperity", "OAP", "permanent raised beds", "year-round income", "Urdu lecture", "Asif Sharif"],
  },
  {
    feNumber: 87,
    title: "Citrus on PQNK: Farmer Mirshad Ali's Orange Trees Loaded with Fruit",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Citrus (oranges) on PQNK: trees hanging with clusters of fruit, sold as organic oranges from the farm",
    year: 2026,
    date: "2026-12-12",
    summary:
      "A short video made from a farmer's message to a PQNK WhatsApp group. Beside the message, the farmer's own phone video walks through his citrus orchard under PQNK: the trees hang with heavy clusters of ripe and ripening oranges, close-ups show the fruit on the branch, and the farm's own packaging presents them as organic oranges fresh from its own farm. In his message, Mirshad Ali thanks Asif Sharif for his kindness and supervision, and wishes him a long life of peace and prosperity.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/ASSHH-5vbNw",
    videoId: "ASSHH-5vbNw",
    farmer: "Mirshad Ali",
    relatedCropSlug: "citrus-kinnow",
    tags: ["citrus", "oranges", "orchard", "fruit load", "farmer testimony", "WhatsApp", "organic oranges", "farm brand", "winter"],
  },
  {
    feNumber: 88,
    title: "Half an Acre on PQNK: Farmer Harjinder Singh on Weeds, Mature Soil and a Beautiful Farm",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "A half-acre PQNK farm since June 2024: papaya, banana, sugarcane and leafy vegetables; parthenium and deep-rooted grasses fading away",
    year: 2026,
    date: "2026-12-12",
    farmer: "Harjinder Singh",
    summary:
      "In three voice messages, Harjinder Singh, who has farmed half an acre on PQNK since June 2024, describes what has changed. Since starting PQNK, he says, there is no hassle of irrigation and no hassle of cultivation: once the land has matured, the work is to harvest and to market well. Parthenium has almost disappeared from his field, and kans and other deep-rooted grasses have become light; roots that other farmers cannot dig out now come out by hand. He has come to see every wild plant as having a role, covering the earth, opening its pores and loosening compacted soil, and standing as a living mulch. This season his half acre carries sugarcane, papaya, banana and leafy vegetables of fine quality, all from desi seed, and in his words the whole farm “has become very beautiful”. His photographs show a papaya in flower and setting fruit, and the dense green growth of his farm.",
    sourcePlatform: "Other",
    sourceUrl: "https://files.pedaver.com/field-evidence/fe-088-harjinder-singh-voice-messages.m4a",
    clippingImage: "/field-evidence/fe-088-harjinder-singh.jpg",
    translationPdf: "/field-evidence/fe-088-harjinder-singh-english-translation.pdf",
    tags: ["farmer testimony", "half acre", "small farm", "papaya", "banana", "sugarcane", "leafy vegetables", "desi seed", "weeds", "parthenium", "kans grass", "living mulch", "mature soil", "no irrigation", "OAP", "One Acre Prosperity", "voice messages", "Harjinder Singh"],
  },
  {
    feNumber: 89,
    title: "PQNK Biodiversity Farm: Harjinder Singh Walks Through His Half Acre in December",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "A half-acre PQNK biodiversity farm in Durg, Chhattisgarh, India: papaya as the main crop with turmeric, banana, sugarcane, fruit trees, herbs and leafy vegetables on the same beds; no irrigation since the rains",
    year: 2026,
    date: "2026-12-13",
    summary:
      "In this video, Harjinder Singh of District Durg, Chhattisgarh, India, walks through his half-acre PQNK farm in mid-December and explains how he has planned it. Papaya is his main crop, and around it on the same beds grow turmeric, lemongrass, sugarcane, banana, moringa, custard apple, jamun, phalsa, tulsi, aloe vera and many leafy vegetables, each in its own place, so that the soil is held by a dense root net. There is no root competition among them, he says, only for sunlight, so any crop that rises above the papaya is cut back. Turmeric reached 4.5 feet this year, one plant 7 feet, and he says he has never seen turmeric, tulsi or aloe vera this good. Most of his bananas are grown for chop-and-drop mulch rather than fruit, and their stems now measure 36 to 40 inches around. There has been no irrigation since the rains; morning dew stands on the leaves, and when he lifts the mulch the black cotton soil is moist from 2 inches down. He planted flowers first, so that birds and butterflies had their food, and says that after that, “our food comes by itself”. The walk ends with the first harvest from a desi guava tree, a fruit of about 250 g (about 9 oz).",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/tFwPyDiT974",
    videoId: "tFwPyDiT974",
    farmer: "Harjinder Singh",
    tags: ["farmer testimony", "biodiversity", "half acre", "small farm", "papaya", "turmeric", "banana", "sugarcane", "moringa", "guava", "aloe vera", "tulsi", "lemongrass", "chop and drop", "mulch", "dew", "black cotton soil", "no irrigation", "flowers", "OAP", "One Acre Prosperity", "India", "Chhattisgarh", "Harjinder Singh"],
  },
  {
    feNumber: 90,
    title: "Training Session for Scientific Clarity and Identifying Field Application Problems and Their Solution",
    evidenceTypes: ["Advisory"],
    cropOrTopic: "A full training session on PQNK science and the practical problems of conversion and production: the four governing rules, the eight conversion steps, planting accuracy, machine settings, seed grading, orchards and insects",
    year: 2026,
    date: "2026-12-13",
    summary:
      "In this training session for the management team of Maxim Organics, filmed on 13 December 2026, Asif Sharif sets out PQNK in two parts. The first part is scientific clarity. He begins with the coming global food crisis and the system that keeps failing farmers, then returns to the anchors of PQNK: the soil is alive and soil life feeds the plant, so beds are permanent, never tilled and always under mulch; the plant builds itself from air, water and sunlight (the 0.083% paradox of Chapter 3); nitrogen comes from free-living fixers in living soil, with no legumes needed; 20 to 40 percent of a plant's carbon goes below ground; healthy plants defend themselves, so pests stay below 2 percent and are gone within days; and water is held in the soil rather than added. He explains the four governing rules, no inundation, no tillage, soil never bare of organic mulch and no input from outside, and how farming began and broke nature's loop. The second part is practical challenges in the field. For every problem he asks three questions: which of the eight conversion steps (Chapter 23) it belongs to, whether that step was done fully and on time, and what the correct method is and who will own it. He works through soil types, field design and breaking the hardpan with a subsoiler, crop spacing, planting accuracy and germination, what went wrong on particular fields, fruiting and pruning in citrus and mango, why high-density planting works, deficiency, health and taste, wheat, weeds and mulch, and how water soaks into a soil with a broken hardpan. He spends a long section on rotavator and machine settings, machine care and seed grading, then on fruit fly and other insects, and on transplanting orchard plants. His closing rule for managers is to find the fault before it happens: a written method for each operation and each main crop, owned by a named manager, machines set and checked before every operation, and, when in doubt, follow the book and ask before changing a step. The talk is in Urdu, with the slides in English.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/E70YpI3OWbw",
    videoId: "E70YpI3OWbw",
    transcriptPdfs: [
      { label: "English", href: "/field-evidence/ke-090-transcript-english.pdf", lang: "en" },
      { label: "اردو", href: "/field-evidence/ke-090-transcript-urdu.pdf", lang: "ur" },
      { label: "हिन्दी", href: "/field-evidence/ke-090-transcript-hindi.pdf", lang: "hi" },
    ],
    tags: ["training", "lecture", "Maxim Organics", "management team", "four governing rules", "eight conversion steps", "Chapter 23", "0.083% paradox", "living soil", "hardpan", "subsoiler", "permanent raised beds", "mulch", "planting accuracy", "germination", "rotavator", "machine settings", "seed grading", "citrus", "mango", "pruning", "high density", "wheat", "weeds", "fruit fly", "pests below 2 percent", "transplanting", "SOP", "Urdu", "Asif Sharif"],
  },
  {
    feNumber: 91,
    title: "Training Session for Scientific Clarity on PQNK: Scenes from the Day",
    evidenceTypes: ["Advisory"],
    cropOrTopic: "A short film from the training session for the Maxim Organics management team on PQNK science and field problems",
    year: 2026,
    date: "2026-12-13",
    summary:
      "A short film of the training session for scientific clarity on PQNK held for the management team of Maxim Organics on 13 December 2026. It shows Asif Sharif seated with the team in a drawing room, taking them through the science of PQNK and the problems met in the field, and ends with the whole team gathered for a group photograph in the garden. The full session, with its chapters, is in KE-090.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/ZwhF0daGFU4",
    videoId: "ZwhF0daGFU4",
    tags: ["training", "Maxim Organics", "management team", "scientific clarity", "short film", "Asif Sharif"],
  },
  {
    feNumber: 92,
    title: "Pruning Young Mango Plants on PQNK",
    evidenceTypes: ["Field Evidence"],
    cropOrTopic: "Formative pruning of young high-density mango plants on mulched PQNK beds in the December winter rest",
    year: 2026,
    date: "2026-12-16",
    summary:
      "In this video, a field team prunes young mango plants on mulched PQNK beds in mid-December, when the trees are in their winter rest. The lower part of the main stem is cleared of side shoots so that each tree has one clean trunk, and any shoot growing into the centre of the tree is cut out to keep the canopy open to light and air. The young trees have branched well, with 8 to 9 branches on a single main branch, and each branch is cut back just above a leaf whorl, where buds sit on all sides, so that several new branches grow from that point. Every cut is made at a slant, so that water does not stand on the wound. Branches that have not grown long enough are tipped, to break the hold of the growing tip and start side branches from below the cut. Healthy cut shoots are used as scion wood for mango grafting in the nursery, where each new graft is covered with polythene. The aim is a clean trunk, an open centre and many evenly spread branches. The PQNK timing and rules for mango pruning, with no irrigation, fertiliser or digging after the cut, are set out in KP-009. The talk is in Urdu.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/tv6AR054kdU",
    videoId: "tv6AR054kdU",
    transcriptPdfsLabel: "Read the explanatory note (PDF):",
    transcriptPdfs: [
      { label: "English", href: "/field-evidence/ke-092-pruning-note-english.pdf?v=2", lang: "en" },
      { label: "اردو", href: "/field-evidence/ke-092-pruning-note-urdu.pdf?v=2", lang: "ur" },
      { label: "हिन्दी", href: "/field-evidence/ke-092-pruning-note-hindi.pdf?v=2", lang: "hi" },
    ],
    relatedKpSlug: "optimizing-mango-pruning-within-a-pqnk-ecosystem",
    relatedCropSlug: "mango",
    tags: ["mango", "pruning", "young plants", "high density", "formative pruning", "leaf whorl", "slanting cut", "tipping", "apical dominance", "open canopy", "December", "winter rest", "grafting", "scion wood", "nursery", "mulch", "permanent raised beds", "Urdu"],
  },
  {
    feNumber: 93,
    title: "First PQNK Wheat on 10 Acres: Farmer Yasir of District Sheikhupura Shifts from Conventional Farming",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Wheat sown on 21 November on newly made PQNK raised beds, the farm's first crop after conventional farming; all 10 acres under straw mulch",
    year: 2026,
    date: "2026-12-16",
    farmer: "Yasir",
    location: "District Sheikhupura",
    summary:
      "Yasir, a farmer in District Sheikhupura, sent a voice message and a photograph of his first wheat crop on PQNK. His 10 acres were under conventional farming until this season; he shifted them to PQNK and sowed wheat on the new raised beds on 21 November. The photograph, taken 25 days later, shows the young wheat standing in straight, even lines on the beds, with the bed surface and the furrows covered in straw mulch. He explains that at the start of sowing the planter was not adjusted properly and was dropping more seed than intended; he then changed the spools (the seed singulation wheels) and the seeding came right. The results, in his words, are excellent, and the whole 10 acres are mulched. Setting and checking the planter before sowing is part of planting accuracy under PQNK.",
    sourcePlatform: "Other",
    sourceUrl: "https://files.pedaver.com/field-evidence/fe-093-sheikhupura-wheat-voice-message.m4a",
    clippingImage: "/field-evidence/fe-093-sheikhupura-wheat.jpg",
    translationPdf: "/field-evidence/fe-093-sheikhupura-wheat-english-translation.pdf?v=2",
    relatedKpSlug: "transforming-wheat-production-through-pqnk",
    relatedCropSlug: "wheat",
    tags: ["wheat", "first crop", "conversion", "from conventional farming", "10 acres", "raised beds", "straw mulch", "rice straw", "seed rate", "planter", "seed singulation wheel", "spools", "planting accuracy", "sowing date", "November sowing", "farmer testimony", "voice message", "WhatsApp", "Sheikhupura", "Yasir", "Urdu"],
  },
  {
    feNumber: 94,
    title: "Raised Beds Are Not PQNK: A New Farmer's Wheat on Cracked, Unmulched Soil",
    evidenceTypes: ["Q&A", "Advisory", "Field Evidence"],
    cropOrTopic: "Wheat sown on 15 November on raised beds made without the PQNK conversion steps: no mulch, no Jantar cover crop, the soil crusted and cracked",
    year: 2026,
    date: "2026-12-18",
    summary:
      "A new farmer in the PQNK WhatsApp group posted a video of his wheat, sown on 15 November, and asked whether he could still prune it at this stage or whether it was too late. The video shows young wheat on raised beds, but the beds are bare, with no mulch, and the soil surface is crusted and split by deep cracks. Asif Sharif answered in a voice message: the beds were made and planted without following the PQNK steps. Soil in which such cracks appear is collapsed soil; it has lost its capacity to absorb water and to hold air, and it has no organic matter. Making beds alone is not PQNK, and doing so gives PQNK a bad name. At this stage nothing can be done for this crop. The farmer replied with an apology: he could not find mulch in his area and was short of time, otherwise he would have done the Jantar cover crop and the other steps, and he promised to be careful from now on. The record shows that raised beds are only one part of PQNK: the result depends on following every conversion step before sowing.",
    sourcePlatform: "Other",
    sourceUrl: "https://files.pedaver.com/field-evidence/fe-094-beds-without-pqnk-steps-voice-messages.m4a",
    clippingImage: "/field-evidence/fe-094-beds-without-pqnk-steps.jpg",
    translationPdf: "/field-evidence/fe-094-beds-without-pqnk-steps-english-translation.pdf",
    relatedKpSlug: "transforming-wheat-production-through-pqnk",
    relatedCropSlug: "wheat",
    tags: ["wheat", "raised beds", "beds without PQNK steps", "conversion steps", "collapsed soil", "soil cracks", "crusting", "no mulch", "Jantar", "cover crop", "organic matter", "infiltration", "soil air", "pruning", "topping", "November sowing", "advisory", "Q&A", "voice message", "WhatsApp", "Urdu"],
  },
  {
    feNumber: 95,
    title: "Multi-Orchard on PQNK: Kinnow with Wheat and Papaya at Sadiqabad, and Five Fruits on One Acre at Rahim Yar Khan",
    evidenceTypes: ["Farmer Testimony", "Field Evidence", "Advisory"],
    cropOrTopic: "Two multi-orchard fields on PQNK raised beds: a young kinnow orchard with wheat, papaya and a coming cotton crop between the rows, and an acre of grapes, figs, blackberry, papaya, dragon fruit and custard apple with the living mulch kept",
    year: 2026,
    date: "2026-12-18",
    location: "Sadiqabad and Rahim Yar Khan",
    summary:
      "A farmer walks through two PQNK multi-orchard fields and explains how the space in each has been put to use. The first is a kinnow orchard at Sadiqabad, planted 15 by 15 feet and now in its third year. In the space between the tree rows he has made two raised beds and sown wheat in lines 9 inches apart; cotton will be sown into the standing wheat later. Down the middle runs a tunnel over 650 papaya plants of two varieties, one with yellow and one with red flesh, covered because the cold has begun. Asif Sharif responds that he is very happy to see the mixed cropping and the multi-orchard concept being realised, asks the farmer to keep sending updates, and advises him not to give much water: the pond was, in his view, not needed, but since it was made to be on the safe side, the water should be applied with control. The second field, at Rahim Yar Khan, had grapes in their fourth year on a flat surface. The farmer has now made raised beds and, unlike before, left the living mulch in place instead of clearing it. Following the multi-crop model, one acre now carries four to five different fruit plants: lines of blackberry, figs of several varieties, grapes and papaya (about 1,000 papaya plants on the acre), with pillars for dragon fruit and custard apple along the side. A small pond filled from the canal will store water to be lifted for light irrigation only when needed, and fish will be released into it.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/ZCXxHh2jqvQ",
    videoId: "ZCXxHh2jqvQ",
    relatedKpSlug: "achieving-high-density-kinnow-plantation-through-pqnk",
    relatedCropSlug: "citrus-kinnow",
    tags: ["multi-orchard", "multi-crop model", "mixed cropping", "kinnow", "citrus", "wheat", "cotton", "relay sowing", "papaya", "tunnel", "grapes", "fig", "blackberry", "dragon fruit", "custard apple", "living mulch", "raised beds", "pond", "water control", "fish", "farmer testimony", "Sadiqabad", "Rahim Yar Khan", "Urdu"],
  },
  {
    feNumber: 96,
    title: "Protecting Papaya from Frost under PQNK",
    evidenceTypes: ["Q&A", "Advisory"],
    cropOrTopic: "Papaya in winter: frost protection through mulch, no extra irrigation, a 1 to 2 percent ethanol spray before a forecast frost, covers for young plants, and a living soil",
    year: 2026,
    date: "2026-12-18",
    summary:
      "A farmer in a PQNK WhatsApp group asked how to protect a papaya crop from frost (kora). Papaya is a plant of warm regions, and in PQNK its protection is prepared before the frost comes, not after. The answer: keep a thick, complete mulch on the beds and in the furrows, which may touch the stem and keeps the soil's warmth in at night; never give extra water in frost, because a plant that is hardly transpiring cannot draw it up and the water only drives the air out of the soil (even warm tube-well water cools within minutes); when frost is forecast, spray beforehand with 1 to 2 percent food-grade ethanol, 10 to 20 ml per litre of clean water (for ethanol of about 50% strength; use half if it is about 95%), in the cooler part of the day; cover newly planted young papaya with a tunnel or sheet on the coldest nights, opening it to the air by day; and above all rely on a living soil, because a plant with strong roots has denser sap and stronger cells, bears cold better and recovers faster. The photograph shows papaya under tunnels on mulched PQNK beds between kinnow rows at Sadiqabad (KE-095). The full answer is given in English, Urdu and Hindi, with links to KP-155 and KP-156.",
    clippingImage: "/field-evidence/fe-096-papaya-frost.jpg",
    transcriptPdfsLabel: "Read the answer (PDF):",
    transcriptPdfs: [
      { label: "English", href: "/field-evidence/ke-096-papaya-frost-answer-english.pdf?v=es0102", lang: "en" },
      { label: "اردو", href: "/field-evidence/ke-096-papaya-frost-answer-urdu.pdf?v=es0102", lang: "ur" },
      { label: "हिन्दी", href: "/field-evidence/ke-096-papaya-frost-answer-hindi.pdf?v=es0102", lang: "hi" },
    ],
    relatedKpSlug: "pqnk-advisory-frost-cold-weather-irrigation",
    tags: ["papaya", "frost", "kora", "cold", "winter", "mulch", "no extra irrigation", "tube-well water", "ethanol spray", "tunnel", "young plants", "living soil", "plant immunity", "advisory", "Q&A", "WhatsApp", "Urdu", "Hindi"],
  },
  {
    feNumber: 97,
    title: "“If This One Lecture Were Understood”: A Farmer’s Response to the Lecture “Soil That Never Dies”",
    evidenceTypes: ["Farmer Testimony"],
    cropOrTopic: "A farmer's written response to the PQNK training lecture Concept of PQNK 3.6, Soil That Never Dies! The Science of Paradoxical Agriculture",
    year: 2026,
    date: "2026-12-19",
    summary:
      "After watching the training lecture “Concept of PQNK 3.6 | Soil That Never Dies! The Science of Paradoxical Agriculture” by Asif Sharif, a farmer wrote a response in Urdu. He opens with a couplet about a cloud that keeps raining on wastelands, and then lists what could happen if this one lecture were understood and acted upon: the farmer could prosper; the land could become the best it can be; vast quantities of water could be saved; the fertiliser and chemical industry that drains the farmer could be shut down; the middleman who exploits the farmer could fade away of his own accord; ordinary people could eat pure, nourishing food with its natural taste and free of poisons; land now lying barren could be brought into use and change the economy; and crops, fruit and vegetables of the highest quality, grown at the lowest cost, could be exported. He closes with regret that this has not yet been taken up, in the words of Allama Iqbal: the caravan has lost its treasure, and even the sense of loss. The farmer’s comment is given in the original Urdu with an English translation (PDF).",
    sourcePlatform: "YouTube",
    sourceUrl: "https://www.youtube.com/watch?v=ypJHD410eqo",
    videoId: "ypJHD410eqo",
    translationPdf: "/field-evidence/ke-097-farmer-response-urdu-and-english.pdf",
    tags: ["farmer testimony", "farmer response", "training lecture", "Concept of PQNK", "soil that never dies", "living soil", "farmer prosperity", "water saving", "no fertiliser", "no chemicals", "middleman", "food quality", "barren land", "exports", "Iqbal", "poetry", "Urdu"],
  },
  {
    feNumber: 98,
    title: "Why the Area under Wheat Is Falling: A Crop Grown on Too Much Water and Too Many Inputs",
    evidenceTypes: ["Q&A", "Advisory"],
    cropOrTopic: "The fall in India's wheat area in December 2026, and how PQNK lowers what the wheat crop demands",
    year: 2026,
    date: "2026-12-22",
    summary:
      "A writer preparing an article remarked that every day brings news of a drop in the area under one crop or another. The latest is wheat in India. Reuters reported on 22 December 2026 that wheat had been sown on 69.7 million acres (28.2 million hectares) by 18 December, 6.7 percent less than a year earlier, and that the season is heading for the steepest fall in 26 years. The report gives the reasons as poor soil moisture after a weak monsoon, low reservoirs and fear of a warm winter, with farmers moving to rapeseed and potatoes; rapeseed has reached a record area. Asif Sharif's answer: the area is falling under crops that demand the most inputs, because the cost of those inputs keeps rising. As conventionally grown, wheat needs water, fertiliser, pesticide, diesel and repeated ploughing every season. Water is the first of these inputs, and when it is short or costly the farmer moves to a crop that needs less. The farmer is leaving the way wheat is grown, not wheat itself. In PQNK the demand itself is lowered. The hardpan is broken once with a subsoiler, so rain goes deep into the soil; the raised beds are permanent and never ploughed again; and crop residue stays on top as mulch, so moisture stays in. In PQNK field comparisons wheat used 81 percent less irrigation water than under flood irrigation, and as the soil comes back to life the farmer stops buying fertiliser and pesticide. The farmer can then choose a crop by its market price, and a dry year no longer decides it. The photograph shows wheat on PQNK raised beds.",
    clippingImage: "/images/wheat-field.jpg",
    transcriptPdfsLabel: "Read more:",
    transcriptPdfs: [
      { label: "KP-192, The Purchased-Input Treadmill", href: "/papers/the-purchased-input-treadmill/", lang: "en" },
      { label: "KP-193, The Global Wheat Crisis Is a Warning", href: "/papers/the-global-wheat-crisis-is-a-warning/", lang: "en" },
    ],
    relatedKpSlug: "the-purchased-input-treadmill",
    relatedCropSlug: "wheat",
    tags: ["wheat", "wheat area", "India", "input cost", "cost of production", "water shortage", "soil moisture", "El Niño", "rapeseed", "oilseeds", "irrigation water", "hardpan", "raised beds", "mulch", "food security", "advisory", "Q&A"],
  },
  {
    feNumber: 99,
    title: "Garlic on PQNK: Five Lines on a 42-Inch Bed, Mulched with Leftover Fodder, and a Bird That Eats the Insects",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Young garlic planted on 4 December 2026, five lines on 42-inch raised beds, being mulched with chopped fodder left over by the farm's animals",
    year: 2026,
    date: "2026-12-23",
    farmer: "Yogesh Rajput",
    location: "Mumbai, India",
    summary:
      "Farmer Yogesh Rajput of Mumbai, India, speaking in Hindi, shows his young garlic on PQNK raised beds. He planted it on 4 December, five lines on each 42-inch (107 cm) bed. It has come up well, he says, and is growing well. The video shows the mulch being spread by hand from a basin, between and around the young plants. The mulch costs him nothing extra: it is the chopped fodder that his animals leave uneaten. The close-ups show the green shoots standing up through the covered soil, and the closing photograph shows bed after bed under mulch, with the furrows between them. He then turns the camera to a black bird with a long forked tail, a drongo, sitting on a bare pole beside the field. He sees it every morning, he says: it flies down to the bed, picks out an insect, returns to its perch and eats it, and the video follows it as it does so. The record shows two things a PQNK farm already has: a mulch made from what would otherwise be waste, and birds that keep insects in check without any spray.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/T3QLDXgoY3I",
    videoId: "T3QLDXgoY3I",
    relatedKpSlug: "transforming-garlic-and-onion-cultivation-through-pqnk",
    relatedCropSlug: "onion-garlic",
    tags: ["garlic", "five lines", "42-inch bed", "raised beds", "mulch", "mulching by hand", "leftover fodder", "animal fodder", "farm waste", "December planting", "birds", "drongo", "natural pest control", "insects", "biodiversity", "no spray", "farmer testimony", "Yogesh Rajput", "Mumbai", "India", "Hindi"],
  },
  {
    feNumber: 100,
    title: "“How Well You Understand and Operate It”: A Farmer Takes the Tractor Seat for the First Season",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Wheat on raised beds in India, sown by the farmer without a hired driver, and what the tractor tire does to the bed",
    year: 2026,
    date: "2026-12-26",
    summary:
      "A farmer in India sowed this year's wheat without a hired driver at the wheel, in a first season on the tractor. The biggest lesson, the farmer writes, is that “while money can buy equipment, the operator's understanding of and connection with the machine are equally important.” Work that was not satisfactory until last year shows “remarkable improvement and efficiency this season”. This is what PQNK training teaches: farmers are the production managers of their own fields, and machinery operators. The photograph shows the result, young wheat in clear, even lines on raised beds. The hardpan has been broken and this is a strong start. The next step is to cover the bare soil with chopped, evenly spread crop residue as mulch. The tire has also pressed the sides of the beds. It is most likely 16 inches (41 cm) wide or more, while the workable range is 9 to 13 inches (23 to 33 cm), so that it runs in the bottom of the furrow. Asif Sharif urges stakeholders to learn tractor and machine operation, to adjust the planters themselves and, better still, to plant the crops themselves. “Consider the tractor as a gun and the operator as the gunman,” he says. The gun may be precise, but a gunman who does not know how to hold it and aim it cannot protect. “Mastering machines is 80 percent of the success.”",
    sourcePlatform: "Other",
    sourceUrl: "/field-evidence/ke-100-farmer-takes-the-tractor-seat.pdf",
    clippingImage: "/field-evidence/ke-100-wheat-on-raised-beds.jpg",
    transcriptPdfsLabel: "Read it in Urdu or Hindi (PDF):",
    transcriptPdfs: [
      { label: "اردو", href: "/field-evidence/ke-100-farmer-takes-the-tractor-seat-urdu.pdf?v=ur0102", lang: "ur" },
      { label: "हिन्दी", href: "/field-evidence/ke-100-farmer-takes-the-tractor-seat-hindi.pdf", lang: "hi" },
    ],
    relatedKpSlug: "tractor-traction-from-engine-to-soil",
    relatedCropSlug: "wheat",
    tags: ["wheat", "tractor", "tractor operation", "machine calibration", "planter adjustment", "hired driver", "farmer as operator", "production manager", "raised beds", "bed planter", "tractor tire", "tire width", "furrow", "mulch", "hardpan", "farmer testimony", "India", "Urdu", "Hindi"],
  },
  {
    feNumber: 101,
    title: "Soil Clinging to the Roots: What a Pulled Wheat Plant Tells the Farmer",
    evidenceTypes: ["Field Evidence", "Farmer Testimony"],
    cropOrTopic: "Wheat roots coated in living soil in India, and hard clay beginning to crumble on rice plots in Louisiana, USA",
    year: 2026,
    date: "2026-12-26",
    farmer: "Vasudha Sardar",
    location: "Maharashtra, India, and Louisiana, USA",
    summary:
      "Pull one plant and look at its roots. If the soil holds on to them, the soil is alive. Farmers in Maharashtra, India, pulled wheat plants from their PQNK beds and photographed the roots; farmer Vasudha Sardar, in the centre picture, holds one of them. One plant has come up with a whole ball of dark, crumbly soil. On another the loose soil has fallen away, but every root still wears a thick sleeve of soil. On the last the roots have been washed, and they are pale, long and many. The record explains why the soil holds on, and gives a five-step test that any farmer can do in a minute: choose a day when the soil is moist, not wet, pull one plant, shake it gently, then look at the soil and the shape of the roots, and smell the soil. It then turns to the rice plots of Jubilee Justice at Inglewood Farms, Alexandria, Louisiana, managed by Matthew Blackburn. Mark Fulford, who shared the pictures, writes that the soil in some of the plots has begun “developing a nice crumbly texture with good worm activity”, “a big shift from the iron hard clay conditions previously dominant across most of the farm”. The two fields are far apart, but the sign to look for is the same: crumbs instead of clods, and soil that holds on to the roots.",
    sourcePlatform: "Other",
    sourceUrl: "/field-evidence/ke-101-soil-clinging-to-the-roots.pdf",
    clippingImage: "/field-evidence/ke-101-wheat-roots-with-soil.jpg",
    transcriptPdfsLabel: "Read it in Urdu or Hindi (PDF):",
    transcriptPdfs: [
      { label: "اردو", href: "/field-evidence/ke-101-soil-clinging-to-the-roots-urdu.pdf?v=ur0102", lang: "ur" },
      { label: "हिन्दी", href: "/field-evidence/ke-101-soil-clinging-to-the-roots-hindi.pdf", lang: "hi" },
    ],
    relatedKpSlug: "what-this-uprooted-wheat-plant-is-telling-us",
    relatedCropSlug: "wheat",
    tags: ["wheat", "roots", "soil clinging to roots", "rhizosphere", "root test", "one-plant test", "living soil", "soil structure", "crumb structure", "hardpan", "tillers", "raised beds", "cover crop", "mulch", "rice", "clay soil", "earthworms", "nut sedge", "SRI", "Claywick", "Jubilee Justice", "Mark Fulford", "Matthew Blackburn", "Vasudha Sardar", "Maharashtra", "India", "Louisiana", "USA", "Urdu", "Hindi"],
  },
  {
    feNumber: 102,
    title: "Frost Damage on Papaya: The Time to Act Is Before the Frost",
    evidenceTypes: ["Field Evidence", "Q&A", "Advisory"],
    cropOrTopic: "Papaya leaves burnt by a night of frost: why water does not help, and an ethanol spray before the frost",
    year: 2026,
    date: "2026-12-27",
    summary:
      "Frost (kora) fell on a papaya field during the night, and in the morning the farmer found the leaves burning. The new growth in the middle was saved. “Should we give the field water now?” the farmer asked. “Water has no connection with this,” Asif Sharif, Researcher and Developer of PQNK, replies. “When you apply it, it will be cold in ten minutes.” When the water inside a leaf freezes, it expands and tears the fine channels that carry it, so the leaf hangs down and dries as if burnt. The time to act is before the frost: watch the forecast and spray 1 to 2 percent food-grade ethanol, 10 to 20 ml in one litre of clean water (for ethanol of about 50% strength; use half if it is about 95%), in the cooler part of the day, and repeat every third, fourth or fifth day while the frost period lasts. The lower the temperature, the higher the dose within that range and the more often it is sprayed; in summer heat, a 1 percent solution every 8 to 10 days. After the damage, do not flood the field; look after the new growth, the green leaves below and the fruit. In the follow-up the same day, the farmer explained that seven and a half of the 10 acres had been sprayed with ethanol, but the last two and a half could not be done in time. The damage was about 15 percent of those two and a half acres, which had no mulch and no spray. “Mulch it well,” Asif Sharif answered. “When the soil temperature is maintained, the plant’s immunity rises greatly.” The lasting protection is a thick mulch and a living soil.",
    sourcePlatform: "Other",
    sourceUrl: "/field-evidence/ke-102-frost-damage-on-papaya.pdf?v=es0102",
    clippingImage: "/field-evidence/ke-102-papaya-after-frost.jpg",
    transcriptPdfsLabel: "Read it in Urdu or Hindi (PDF):",
    transcriptPdfs: [
      { label: "اردو", href: "/field-evidence/ke-102-frost-damage-on-papaya-urdu.pdf?v=ur0102", lang: "ur" },
      { label: "हिन्दी", href: "/field-evidence/ke-102-frost-damage-on-papaya-hindi.pdf?v=es0102", lang: "hi" },
    ],
    relatedKpSlug: "pqnk-advisory-frost-cold-weather-irrigation",
    tags: ["papaya", "frost", "frost damage", "kora", "cold", "winter", "burnt leaves", "ethanol spray", "antifreeze", "follow-up", "sprayed and unsprayed", "weather forecast", "no extra irrigation", "mulch", "living soil", "heat", "advisory", "Q&A", "Urdu", "Hindi"],
  },
  {
    feNumber: 103,
    title: "Why Is Some Papaya Less Sweet in Winter?",
    evidenceTypes: ["Q&A", "Farmer Testimony"],
    cropOrTopic: "Papaya in winter: short days, less sunlight and less sugar in the fruit, and fruit quality that improves with the soil",
    year: 2026,
    date: "2026-12-27",
    farmer: "Harjinder Singh",
    location: "District Durg, Chhattisgarh, India",
    summary:
      "Harjinder Singh grows a desi (local) papaya on PQNK beds and asks why some of the fruit is now less sweet. Is it the season, and does the taste improve as the soil improves? Asif Sharif, Researcher and Developer of PQNK, answers with a factory: the one that makes 50 tons needs far more raw material, of better quality, than the one that makes 10. A plant with a high output needs more sunlight in the same way. Sunlight is the fuel that starts photosynthesis; in winter the days are short, the plant cannot make as much sugar as it needs, and papaya is a tropical plant from places where the weather hardly changes. The season cannot be changed, but the soil can: “As the soil improves, the quality of the fruit improves with it.” The farmer adds that visitors from another town ate the papaya, were very happy, and could not believe that the crop needs no water at the end of December. “The first income is the ecological income. When that comes, the financial income will follow.”",
    sourcePlatform: "Other",
    sourceUrl: "/field-evidence/ke-103-papaya-less-sweet-in-winter.pdf",
    transcriptPdfsLabel: "Read it in Urdu or Hindi (PDF):",
    transcriptPdfs: [
      { label: "اردو", href: "/field-evidence/ke-103-papaya-less-sweet-in-winter-urdu.pdf?v=ur0102", lang: "ur" },
      { label: "हिन्दी", href: "/field-evidence/ke-103-papaya-less-sweet-in-winter-hindi.pdf", lang: "hi" },
    ],
    audioClips: [
      { label: "1. The farmer: learn first, then begin (1 min)", src: "https://files.pedaver.com/field-evidence/ke-103-voice-1-farmer-learn-first.m4a" },
      { label: "2. The farmer’s question (1 min)", src: "https://files.pedaver.com/field-evidence/ke-103-voice-2-farmer-question.m4a" },
      { label: "3. Asif Sharif’s answer (2 min)", src: "https://files.pedaver.com/field-evidence/ke-103-voice-3-asif-sharif-answer.m4a" },
      { label: "4. The farmer’s reply (2 min 18 s)", src: "https://files.pedaver.com/field-evidence/ke-103-voice-4-farmer-reply.m4a" },
      { label: "5. The farmer: what the visitors said (2 min 19 s)", src: "https://files.pedaver.com/field-evidence/ke-103-voice-5-farmer-visitors.m4a" },
    ],
    clippingImage: "/field-evidence/ke-103-papaya-and-guava-farm.jpg",
    relatedKpSlug: "comparing-food-quality-pqnk-vs-aci",
    tags: ["papaya", "taste", "sweetness", "sugar", "winter", "sunlight", "photosynthesis", "fruit quality", "nutrition density", "desi variety", "guava", "banana", "no irrigation", "ecological income", "farmer testimony", "voice messages", "Q&A", "Harjinder Singh", "Chhattisgarh", "India"],
  },
  {
    feNumber: 104,
    title: "Mango with No Fertilizer and No Spray: Two-Year-Old Trees at Maxim Farm, Haroonabad",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Young Azeem Chaunsa mango on mulched permanent beds: no fertilizer, no spray, no plough, and fruit within two years",
    year: 2026,
    date: "2026-12-27",
    farmer: "Abdul Basit (farm manager)",
    location: "Maxim Organic Farm, Chak No. 92, Haroonabad, District Bahawalnagar, Pakistan",
    summary:
      "In this video (Punjabi, 5 minutes) Abdul Basit, manager of the 230-acre Maxim Organic Farm at Haroonabad, stands in the mango orchard and answers a visitor’s questions. What does the farm spend on spray and fertilizer? Zero. Most of the expense is the running of the tractor; weeds are removed by labour, not sprayed. The PQNK beds, 42 inches wide, were made two years ago and have not been ploughed since. A mulcher cuts the grass, weeds and tall Jantar above the ground and leaves everything on the bed, and the beds are now as soft as foam. The Azeem Chaunsa trees came from the nursery two years ago. Some gave fruit last year, and he expects fruit on many more this season. “We are not using any kind of poison. We are not polluting the soil, and we are not playing with human health.”",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/VG7WLbj29wY",
    videoId: "VG7WLbj29wY",
    transcriptPdfsLabel: "Read the record (PDF):",
    transcriptPdfs: [
      { label: "English", href: "/field-evidence/ke-104-mango-no-fertilizer-no-spray.pdf", lang: "en" },
    ],
    relatedKpSlug: "optimizing-mango-pruning-within-a-pqnk-ecosystem",
    relatedCropSlug: "mango",
    tags: ["mango", "Azeem Chaunsa", "young trees", "no fertilizer", "no spray", "no-till", "permanent raised beds", "mulch", "mulcher", "Jantar", "cover crop", "labour", "farm expenses", "organic farm", "citrus", "Dhakki dates", "sugarcane", "farmer testimony", "Abdul Basit", "Maxim Farm", "Haroonabad", "Bahawalnagar", "Punjabi", "KP-009", "KE-038"],
  },
  {
    feNumber: 105,
    title: "Growing Waghya, a Spreading Native Peanut, on PQNK Beds",
    evidenceTypes: ["Q&A", "Field Evidence"],
    cropOrTopic: "Spreading native peanut (groundnut): rows and spacing, rolling at pegging, mulch, maturity and harvest",
    year: 2026,
    date: "2026-12-28",
    farmer: "Kaushil Patel",
    summary:
      "Waghya is a native peanut (groundnut) with red and white seed whose branches creep about 2 feet on each side. Kaushil Patel grew it for the first time on 42-inch PQNK beds, in three lines; the plants were crowded and many pegs stayed empty. Asif Sharif, Researcher and Developer of PQNK, answers his six questions. Plant 2 staggered rows, 20 inches apart, with 16 inches from seed to seed. Do not prune; when the plants start pegging, pull an empty 220-litre drum of about 20 kg over them by hand, so the pegs come down to the soil. Keep the bed under loose mulch from sowing to harvest. The leaves stay green and are no guide, so from about 125 days open the pods of one plant: when about three out of four have full kernels, the crop is ready. Pull it by hand, with no blade, and do not add nitrogen.",
    sourcePlatform: "Other",
    sourceUrl: "/field-evidence/ke-105-waghya-spreading-peanut.pdf",
    clippingImage: "/field-evidence/ke-105-waghya-peanut.jpg",
    tags: ["peanut", "groundnut", "Waghya", "native variety", "spreading peanut", "runner peanut", "spacing", "two rows", "42-inch bed", "pegging", "rolling", "drum", "mulch", "maturity", "harvest by hand", "no nitrogen", "Q&A", "Kaushil Patel", "KE-046", "KE-016"],
  },
  {
    feNumber: 106,
    title: "The Sickness Begins in the Field, Not in the Factory",
    evidenceTypes: ["Advisory"],
    cropOrTopic: "Food and health: a response to Robert F. Kennedy Jr. on the health of American children, through the PQNK lens",
    year: 2026,
    date: "2026-12-29",
    summary:
      "In a speech in Phoenix, Arizona, on 23 August 2024, Robert F. Kennedy Jr., who became the United States Secretary of Health and Human Services in February 2025, asked why the children of America are falling ill. He named ultra-processed food and toxic chemicals. Asif Sharif, Researcher and Developer of PQNK, answers that the concern is well founded: 16 to 21 percent of American teenagers show signs of fatty liver disease, and children there take about 62 percent of their calories from ultra-processed food. But the factory does not grow food. It receives grain, oilseed and sugar from fields where ploughing, soluble fertilisers and pesticides have already weakened the crop. The chain runs from living soil to a well-fed plant, to whole food, to a healthy body and mind, and the repair has to begin at the first link. PQNK does not claim that its food cures disease, and no one should stop a prescribed medicine because of a video or a paper.",
    sourcePlatform: "Other",
    sourceUrl: "/field-evidence/ke-106-sickness-begins-in-the-field.pdf",
    clippingImage: "/field-evidence/ke-106-potato-corn-three-crops.jpg",
    transcriptPdfsLabel: "Sources and further reading:",
    transcriptPdfs: [
      { label: "[1] Kennedy's speech, 23 August 2024 (transcript by Rev)", href: "https://www.rev.com/transcripts/rfk-jr-suspends-2024-presidential-campaign", lang: "en" },
      { label: "[2] Fatty liver disease in U.S. adolescents, 2017 to 2023", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12751582/", lang: "en" },
      { label: "[3] CDC: ultra-processed food in the United States", href: "https://www.cdc.gov/nchs/products/databriefs/db536.htm", lang: "en" },
      { label: "KP-179, The Nutritional Roots of Healthcare Expansion", href: "/papers/the-nutritional-roots-of-healthcare-expansion/", lang: "en" },
      { label: "KP-222, Whole Food from a Living Soil", href: "/papers/whole-food-from-a-living-soil/", lang: "en" },
    ],
    relatedKpSlug: "the-nutritional-roots-of-healthcare-expansion",
    tags: ["food and health", "ultra-processed food", "fatty liver disease", "children", "United States", "Robert F. Kennedy Jr.", "RFK Jr.", "pesticides", "chemical residue", "whole food", "nutrition", "living soil", "soil microbes", "ACI", "potato", "corn", "three crops a year", "mulch", "raised beds", "advisory", "KP-179", "KP-222"],
  },
  {
    feNumber: 107,
    title: "Who Keeps the Money from 100 Maunds of Maize?",
    evidenceTypes: ["Farmer Testimony", "Advisory"],
    cropOrTopic: "Maize: a farmer's cost of production for one acre, conventional and PQNK",
    year: 2027,
    date: "2027-01-02",
    location: "Pakistan",
    summary:
      "A farmer in Pakistan added up the whole bill for one acre of maize. Conventional maize costs Rs 219,000 with rent, so a harvest of 100 maunds (4 tonnes) at Rs 2,200 a maund leaves Rs 1,000. On PQNK beds the bill is Rs 70,000, and 60 maunds leave Rs 62,000. The conventional crop needs about 100 maunds to pay its costs; the PQNK crop needs about 32. With the same rent on both sides, PQNK still leaves Rs 22,000. The record checks the addition and the price of the fertiliser, answers three fair questions (cheaper land, the first year, and zero fertiliser), carries the figures through a full year as a calculation and not a promise, and ends with a sum that any farmer can do for their own field.",
    sourcePlatform: "Other",
    sourceUrl: "/field-evidence/ke-107-who-keeps-the-money-maize.pdf",
    clippingImage: "/field-evidence/ke-107-maize-on-mulched-beds.jpg",
    transcriptPdfsLabel: "Read it in Urdu or Hindi (PDF), sources and further reading:",
    transcriptPdfs: [
      { label: "اردو", href: "/field-evidence/ke-107-who-keeps-the-money-maize-urdu.pdf?v=ur0102", lang: "ur" },
      { label: "हिन्दी", href: "/field-evidence/ke-107-who-keeps-the-money-maize-hindi.pdf", lang: "hi" },
      { label: "PQNK Book, Chapter 36: Maize, Up to Four Crops a Year", href: "/books/natural-ecosystem-science/maize/", lang: "en" },
      { label: "KP-226, Ask PQNK Field Answers 1: the cost of converting a field", href: "/papers/ask-pqnk-field-answers-1/", lang: "en" },
      { label: "Fertiliser prices, December 2026 (Zarat Ghar)", href: "https://zaratghar.com/fertilizer-price/", lang: "en" },
      { label: "Crop Yield Calculator", href: "/yield-calculator/", lang: "en" },
    ],
    relatedKpSlug: "the-purchased-input-treadmill",
    tags: ["maize", "corn", "cost of production", "economics", "profit", "break-even", "land rent", "fertiliser price", "urea", "DAP", "hybrid seed", "100 maunds", "three crops a year", "silage", "mulch", "raised beds", "heat", "Pakistan", "KP-192", "KP-226"],
  },
  {
    feNumber: 108,
    title: "Same Field, Same Day: Wheat With and Without Mulch",
    evidenceTypes: ["Farmer Testimony", "Field Evidence"],
    cropOrTopic: "Two-month-old wheat on PQNK beds with rice-straw mulch and without it, beside a conventional field",
    year: 2027,
    date: "2027-01-02",
    farmer: "Atiq",
    summary:
      "In this video (Urdu, 6 minutes) farmer Atiq shows two-month-old wheat on a 9-kanal field, a little over one acre, with five rows on each 42-inch PQNK bed. All of it was sown on 28 October 2026. Rice straw was spread over the first five or six beds after sowing; there was not enough for the rest. The beds under straw were given no fertiliser and show many tillers and the best growth. The bare beds were given 9 kg of urea phosphate, 12 kg of SOP and one bag of urea, and are still behind. A conventional field next to them is a darker green, which the farmer puts down to the fertiliser. The field has had two waterings in two months: the first took six to seven hours, the second, with the furrows only half full, took four. To the question of whether the furrows waste land, the farmer answers: complete the number of plants, and the yield will be complete. The grain is still to come; the film records what can be seen at two months.",
    sourcePlatform: "YouTube",
    sourceUrl: "https://youtu.be/LhKfuZTAg0c",
    videoId: "LhKfuZTAg0c",
    transcriptPdfsLabel: "Read the record (PDF):",
    transcriptPdfs: [
      { label: "English", href: "/field-evidence/ke-108-wheat-with-and-without-mulch.pdf", lang: "en" },
      { label: "اردو", href: "/field-evidence/ke-108-wheat-with-and-without-mulch-urdu.pdf", lang: "ur" },
      { label: "हिन्दी", href: "/field-evidence/ke-108-wheat-with-and-without-mulch-hindi.pdf", lang: "hi" },
    ],
    relatedKpSlug: "understanding-mulch-types-functions-and-selection",
    relatedCropSlug: "wheat",
    tags: ["wheat", "mulch", "rice straw", "parali", "no fertiliser", "tillers", "tillering", "five rows", "42-inch bed", "raised beds", "furrow", "irrigation water", "water saving", "ball test", "conventional wheat", "comparison", "urea", "SOP", "plant population", "farmer testimony", "Atiq", "Urdu", "KE-093", "KE-094"],
  },
];

export function getFieldEvidenceByFeNumber(feNumber: number) {
  return fieldEvidence.find((f) => f.feNumber === feNumber);
}

/** Formats a permanent Field Evidence catalogue ID for display, e.g. 2 -> "KE-002" (displayed as "KE" to match the Knowledge Exchange section name; the internal field/id remain "fe" for stability). */
export function formatFeNumber(feNumber: number) {
  return `KE-${String(feNumber).padStart(3, "0")}`;
}

/** Parses a user-entered KE/FE reference ("KE-002", "FE-002", "KE002", "ke-2") into its numeric feNumber, or null. */
export function parseFeQuery(query: string): number | null {
  const m = query.trim().match(/^(?:ke|fe)-?0*(\d+)$/i);
  return m ? Number(m[1]) : null;
}

/** The picture shown for a record: its saved thumbnail, else YouTube's own thumbnail for its video (used on the cards and for shared-link previews). */
export function youTubeThumbnail(fe: FieldEvidence): string | null {
  if (fe.thumbnail) return fe.thumbnail; // a saved copy, when YouTube's own thumbnail CDN serves a broken image (KE-043)
  if (fe.sourcePlatform === "YouTube" && fe.videoId) {
    return `https://img.youtube.com/vi/${fe.videoId}/hqdefault.jpg`;
  }
  return null;
}
