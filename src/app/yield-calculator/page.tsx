import Link from "next/link";
import YieldCalculator from "@/components/YieldCalculator";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Crop Yield Calculator: Estimate Your Yield Before Harvest",
  description:
    "Estimate the yield of wheat, rice, maize, cotton, potato, sugarcane and any other crop from a simple count across the bed: per acre, for the whole field, in kg, maunds and tonnes per hectare.",
  path: "/yield-calculator",
});

// A tool, like Crop Prices (author 2026-11-25 rule): homepage button, footer, Resources and Ask PQNK, never the header menu.
// Built 2026-12-21 from the author's wheat sheet (PQNK_Wheat_Yield_Calculator.xlsx), widened to all crops.
export default function YieldCalculatorPage() {
  return (
    <div>
      <section className="border-b border-border bg-primary-light/10">
        <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6">
          <h1 className="text-4xl font-extrabold text-primary-dark">Crop Yield Calculator</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-ink-soft">
            Estimate your yield before harvest. Count the tillers, heads, pods, bolls or plants across the full width of one
            bed over a measured length, and the calculator works out the yield per acre and for the whole field.
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <YieldCalculator />
          <p className="mt-8 text-center text-sm text-ink-soft">
            Have a question about your crop?{" "}
            <Link href="/ask" className="font-semibold text-primary underline underline-offset-4">
              Ask PQNK →
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
