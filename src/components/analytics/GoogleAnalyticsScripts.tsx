import Script from "next/script";

/**
 * Page views (2026-12-28): Google counts the page a reader lands on through `config` below, and later pages through GA4's
 * own "page changes based on browser history events" (Enhanced measurement, on for this property). The site itself must
 * not also send page_view, or later pages would count twice. The setup is a plain inline script so that it is in the
 * queue before any component sends its first event; events queued ahead of `config` are lost.
 */
export default function GoogleAnalyticsScripts({ gaId }: { gaId?: string }) {
  if (!gaId) return null;

  return (
    <>
      <Script strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
      <script
        id="ga-init"
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`,
        }}
      />
    </>
  );
}
