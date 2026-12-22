"use client";

import { useState, useSyncExternalStore } from "react";
import { getSeason, type Season } from "@/lib/season";

// The date only matters when the page loads; there is nothing to subscribe to.
const subscribe = () => () => {};
const seasonNow = () => getSeason(new Date());
// Prerendered HTML cannot know today's date; the client fills it in on hydration.
const seasonOnServer = () => null;

const twinkle = "animate-[twinkle_2.4s_ease-in-out_infinite]";

function Tree() {
  return (
    <svg viewBox="0 0 24 32" className="h-8 w-6" aria-hidden="true">
      <path d="M10.5 27h3v5h-3z" fill="#8a5a3c" />
      <path d="M12 4l5.5 8h-2.5l4.5 7h-3l5 8.5h-19l5-8.5h-3l4.5-7h-2.5z" fill="#2f8f63" />
      <path
        d="M12 .5l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"
        fill="#f5b83d"
      />
      <circle cx="10.5" cy="12" r="1.1" fill="#f5b83d" className={twinkle} />
      <circle cx="14" cy="16.5" r="1.1" fill="#f2647a" className={`${twinkle} [animation-delay:-0.8s]`} />
      <circle cx="8.5" cy="20.5" r="1.1" fill="#4ea7fc" className={`${twinkle} [animation-delay:-1.6s]`} />
      <circle cx="15.5" cy="24" r="1.1" fill="#f5b83d" className={`${twinkle} [animation-delay:-1.2s]`} />
    </svg>
  );
}

function Rocket() {
  return (
    <svg viewBox="0 0 24 32" className="h-8 w-6" aria-hidden="true">
      <path d="M14.5 13v19" stroke="#8a5a3c" strokeWidth="1.5" />
      <path d="M7.5 9h7v13h-7z" fill="#1f6fe5" />
      <path d="M7.5 12l7-3v3.5l-7 3zM7.5 18.5l7-3v3.5l-7 3z" fill="#f5b83d" />
      <path d="M11 1.5l5 7.5h-10z" fill="#f2647a" />
      <path d="M10 22q0 3-2.5 4" stroke="currentColor" fill="none" />
      <circle cx="7" cy="26.5" r="1.5" fill="#f5b83d" className={twinkle} />
    </svg>
  );
}

/** Easter egg on the footer line: a Christmas tree, then a rocket for New Year.
 *  Clicking it shows the greeting and sets off snow or fireworks. */
export function SeasonalOrnament({ greetings }: { greetings: Record<Season, string> }) {
  const season = useSyncExternalStore(subscribe, seasonNow, seasonOnServer);
  const [greeted, setGreeted] = useState(false);

  if (!season) return null;

  const handleClick = () => {
    setGreeted(true);
    // Loaded on demand so it stays out of the initial bundle.
    void import("@/lib/season-effects").then(({ playSeasonEffect }) => playSeasonEffect(season));
  };

  return (
    <>
      {/* Absolutely placed: it appears after hydration and must not move anything. */}
      <button
        type="button"
        onClick={handleClick}
        aria-label={greetings[season]}
        className="absolute right-0 bottom-full flex h-11 w-11 items-end justify-end rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {season === "christmas" ? <Tree /> : <Rocket />}
      </button>
      <p role="status" className="absolute top-6 right-0">
        {greeted && greetings[season]}
      </p>
    </>
  );
}
