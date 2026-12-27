"use client";

import { useEffect, useRef, useState } from "react";
import { trackVideoEngage } from "@/lib/analytics";
import type { VideoContextType } from "@/lib/analytics/types";

/**
 * A YouTube video that costs the visitor almost nothing until it is wanted (2026-12-28, performance review: farmers on mobile
 * data were downloading a full YouTube player for every video on a page). The page shows the video's own picture with a play
 * button; the player loads on the tap. The picture is a plain link to YouTube underneath, so it still works where the page's
 * scripts do not run (translated copies, see scripts/inject-translate-guard.mjs).
 *
 * video_engage fires once, on that tap.
 */
export default function VideoEmbed({
  videoId,
  title,
  context,
  contextId,
  autoplay = false,
  className = "aspect-video w-full overflow-hidden rounded-xl border border-border bg-black shadow-sm",
}: {
  videoId: string;
  title: string;
  context?: VideoContextType;
  contextId?: string;
  /** Muted, looping autoplay, for video used as a silent, always-playing visual. Loads by itself, but only when scrolled to. */
  autoplay?: boolean;
  className?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!autoplay || !box || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        setOpen(true);
      },
      { rootMargin: "100px" },
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, [autoplay]);

  return (
    <div ref={boxRef} className={className}>
      {open ? (
        <iframe
          className="h-full w-full"
          src={
            autoplay
              ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=1`
              : `https://www.youtube.com/embed/${videoId}?autoplay=1`
          }
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <a
          href={`https://www.youtube.com/watch?v=${videoId}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Play video: ${title}`}
          className="group relative block h-full w-full bg-black"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return; // opened in a new tab on purpose
            e.preventDefault();
            setOpen(true);
            if (context && contextId) trackVideoEngage(videoId, context, contextId);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <span className="flex h-14 w-20 items-center justify-center rounded-2xl bg-black/75 text-white transition group-hover:bg-[#c00]">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </span>
        </a>
      )}
    </div>
  );
}
