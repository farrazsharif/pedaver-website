import Link from "next/link";
import YieldCalculator from "@/components/YieldCalculator";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Crop Yield and Plants per Acre Calculator",
  description:
    "Estimate the yield of wheat, rice, maize, cotton, potato, sugarcane and any other crop from a simple count across the bed: per acre, for the whole field, in kg, maunds and tonnes per hectare. Or find how many plants fit in one acre from the rows on the bed and the plant to plant distance.",
  path: "/yield-calculator",
});

// A tool linked from the homepage button, footer, Resources and Ask PQNK, and (author's handoff, 2026-12-21) the
// main menu as "Crop Calculator".
// Built 2026-12-21 from the author's wheat sheet (PQNK_Wheat_Yield_Calculator.xlsx), widened to all crops.
export default function YieldCalculatorPage() {
  return (
    <div>
      <YieldCalculator />
      <p className="py-8 text-center text-sm text-ink-soft">
        Have a question about your crop?{" "}
        <Link href="/ask" className="font-semibold text-primary underline underline-offset-4">
          Ask PQNK →
        </Link>
      </p>
    </div>
  );
}
