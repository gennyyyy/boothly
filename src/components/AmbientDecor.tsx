/**
 * Ambient background layer, rendered once in AppShell behind every page. Two
 * ingredients:
 * - TILE: a static 88×88 wallpaper repeat of the smallest motifs (data URI with
 *   literal hex — a data URI can't read CSS vars — same as hero-bg.svg), painted
 *   under the floaters so every gap between cards shows pattern even where the
 *   big motifs hide behind them. The root `dark:opacity-40` trims it in dark mode.
 * - Seven floating shapes (the exact hero-bg.svg / favicon.svg vocabulary),
 *   anchored to the bands every page exposes: below the ≈68px sticky header,
 *   above the ≈57px footer, and the thin side gutters.
 * Fills come from theme tokens (they flip with dark mode). Motion is the
 * transform-only `.ambient-drift(-tilt)` classes from index.css, with per-shape
 * phase via inline animation-duration/delay (negative delays start mid-float).
 * Pure decoration: aria-hidden, never interactive, never selectable, and its
 * negative z-index keeps it under all content (html/body carry the page color).
 */

/**
 * One 88×88 tile, motifs centred on their named coordinates: hero heart ~14px
 * @(18,18) .7, diamond sparkle ~11px @(62,58) .5, 5.2px dot @(70,16) .55, 3.8px
 * dot @(30,70) .4. URL-encoded: %3C %3E %23 %20 stand for < > # and space.
 */
const TILE = `url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='88'%20height='88'%20viewBox='0%200%2088%2088'%3E%3Cpath%20d='M0%2016.5c-3.3-3.8-11-8.4-11-14.3%200-5.6%205.9-7.1%2011-1.4%205.1-5.7%2011-4.2%2011%201.4%200%205.9-7.7%2010.5-11%2014.3Z'%20transform='translate(18%2015)%20scale(.65)'%20fill='%23f7bfd2'%20fill-opacity='.7'/%3E%3Cpath%20d='M0%200c.7%202.9%202.2%204.5%205.1%205.2-2.9.7-4.4%202.3-5.1%205.2-.7-2.9-2.2-4.5-5.1-5.2%202.9-.7%204.4-2.3%205.1-5.2Z'%20transform='translate(62%2054)%20scale(1.05)'%20fill='%23c81e4a'%20fill-opacity='.5'/%3E%3Ccircle%20cx='70'%20cy='16'%20r='2.6'%20fill='%23f7bfd2'%20fill-opacity='.55'/%3E%3Ccircle%20cx='30'%20cy='70'%20r='1.9'%20fill='%23c81e4a'%20fill-opacity='.4'/%3E%3C/svg%3E")`

export function AmbientDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none dark:opacity-40"
    >
      {/* Static wallpaper tile: first child = paints under the floaters; never animates. */}
      <div
        className="absolute inset-0"
        style={{ backgroundImage: TILE, backgroundSize: '88px 88px' }}
      />

      {/* Big heart — header band, top-right. hero-bg "hearts-and-sparkles" geometry. */}
      <svg
        viewBox="-11 -3 22 20"
        className="ambient-drift-tilt absolute top-[76px] right-[7%] w-16 fill-primary/70"
        style={{ animationDuration: '13s', animationDelay: '-2s' }}
      >
        <path d="M0 16.5c-3.3-3.8-11-8.4-11-14.3 0-5.6 5.9-7.1 11-1.4 5.1-5.7 11-4.2 11 1.4 0 5.9-7.7 10.5-11 14.3Z" />
      </svg>

      {/* Mini camera — header band, top-left. Favicon geometry: body, lens, heart aperture. */}
      <svg
        viewBox="0 0 48 48"
        className="ambient-drift absolute top-[76px] left-[9%] w-12 opacity-70"
        style={{ animationDuration: '11s', animationDelay: '-8s' }}
      >
        <rect x="3" y="10" width="42" height="32" rx="9" className="fill-primary" />
        <circle cx="24" cy="26" r="11" className="fill-surface" />
        <path
          d="M28.9 27.4c1.043-1.022 2.1-2.247 2.1-3.85A3.85 3.85 0 0 0 27.15 19.7c-1.232 0-2.1.35-3.15 1.4-1.05-1.05-1.918-1.4-3.15-1.4A3.85 3.85 0 0 0 17 23.55c0 1.61 1.05 2.835 2.1 3.85l4.9 4.9Z"
          className="fill-accent"
        />
      </svg>

      {/* Diamond sparkle — left gutter (favicon flash-dot red). */}
      <svg
        viewBox="-5.5 0 11 11"
        className="ambient-drift absolute top-[38%] left-[3%] w-5 fill-accent/50"
        style={{ animationDuration: '9s', animationDelay: '-5s' }}
      >
        <path d="M0 0c.7 2.9 2.2 4.5 5.1 5.2-2.9.7-4.4 2.3-5.1 5.2-.7-2.9-2.2-4.5-5.1-5.2 2.9-.7 4.4-2.3 5.1-5.2Z" />
      </svg>

      {/* Soft sparkle — right gutter. hero-bg "center-trail" geometry. */}
      <svg
        viewBox="-6.5 -2.5 13 12"
        className="ambient-drift absolute top-[52%] right-[3%] w-[18px] fill-primary/70"
        style={{ animationDuration: '10s', animationDelay: '-7s' }}
      >
        <path d="M0 9c-1.8-2.1-6-4.6-6-7.8 0-3.1 3.2-3.9 6-.8 2.8-3.1 6-2.3 6 .8 0 3.2-4.2 5.7-6 7.8Z" />
      </svg>

      {/* Tilted mini polaroid — footer band, bottom-left. hero-bg polaroid geometry. */}
      <svg
        viewBox="0 0 54 62"
        className="ambient-drift-tilt absolute bottom-[76px] left-[7%] w-11 opacity-80"
        style={{ animationDuration: '14s', animationDelay: '-6s' }}
      >
        <rect x="0" y="0" width="54" height="62" rx="3.5" className="fill-surface" />
        <rect x="6" y="6" width="42" height="35" rx="2" className="fill-primary" />
        <path
          d="M27 30.5c-1.8-2.1-5.2-2.7-7-.5-1.8-2.2-5.2-1.6-7 .5-2 2.7-.3 5.7 7 9.7 7.3-4 9-7 7-9.7Z"
          className="fill-accent"
        />
      </svg>

      {/* Film strip — footer band, bottom-right. Band + two surface sprockets. */}
      <svg
        viewBox="0 0 64 14"
        className="ambient-drift absolute bottom-[76px] right-[6%] w-16 opacity-60"
        style={{ animationDuration: '12s', animationDelay: '-3s' }}
      >
        <rect x="0" y="0" width="64" height="14" rx="3" className="fill-primary" />
        <rect x="12" y="2.6" width="6.4" height="3.6" rx="1.2" className="fill-surface" />
        <rect x="38" y="7.8" width="6.4" height="3.6" rx="1.2" className="fill-surface" />
      </svg>

      {/* Confetti trio — centred above the footer band; differing opacities like hero "calm-confetti". */}
      <svg
        viewBox="0 0 24 20"
        className="ambient-drift absolute bottom-[120px] left-1/2 -translate-x-1/2 w-6"
        style={{ animationDuration: '8s', animationDelay: '-1s' }}
      >
        <circle cx="5" cy="6" r="3.5" className="fill-primary/55" />
        <circle cx="16" cy="4" r="2.5" className="fill-primary/60" />
        <circle cx="12" cy="15" r="2" className="fill-primary/50" />
      </svg>
    </div>
  )
}
