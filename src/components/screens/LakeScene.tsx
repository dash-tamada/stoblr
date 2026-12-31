import type { Ref } from "react";

/**
 * The footage in HyperCut's monitor: a film crew at a lake, low sun on the left.
 * `data-depth` is how far a layer travels (in scene units) across the whole take.
 */
export function LakeScene({ ref, className }: { ref?: Ref<SVGSVGElement>; className?: string }) {
  return (
    <svg ref={ref} viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc7d6" /><stop offset="1" stopColor="#f7e8c4" /></linearGradient>
        <linearGradient id="lk-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfe6d9" /><stop offset="1" stopColor="#2f7688" /></linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#lk-sky)" />
      <g data-depth="3">
        <circle cx="74" cy="66" r="24" fill="#fbf0cf" opacity=".55" />
        <circle cx="74" cy="66" r="13.5" fill="#fffbe8" />
        <path d="M150 34h46q5 0 5 3.4t-5 3.4h-62q-4 0-4-2.6t4-2.6h12q0-1.6 4-1.6ZM236 52h30q4 0 4 2.6t-4 2.6h-44q-3 0-3-2t3-2h11q0-1.2 3-1.2Z" fill="#fdf6df" opacity=".8" />
      </g>
      <g data-depth="7">
        <path d="M-20 100 24 72l19 11 34-26 30 23 18-9 40 24 26-17 34 20 30-27 34 22 40-19 32 26v14H-20Z" fill="#93c5cc" />
        {/* the sides that face the sun */}
        <path d="M24 72 0 88l18 1 12-11Zm53-15L52 77l19-3 12-12Zm48 14-10 6 14 2 6-3Zm66 7-14 10 15 0 8-6Zm64-7-20 18 17-4 10-10Zm74 3-18 9 14 2 10-7Z" fill="#c4dfd6" />
      </g>
      <g data-depth="13">
        <path d="M-24 104c30-10 52-14 82-7 24-9 48-8 70 0 34-11 66-9 96 1 28-10 74-14 130-4v18H-24Z" fill="#4f93a1" />
        <path d="M-24 106q7-7 12 0 5-9 11-1 7-8 12 0 6-6 10 1 8-9 13 0 5-6 10 0 7-7 12 0h40q6-7 11 0 6-10 13 0 5-6 10 0 7-8 13 0 4-5 9 0h52q6-8 12 0 6-10 13 0 6-7 11 0 8-9 14 0 5-6 10 0 7-8 12 0 6-6 11 0 6-8 13 0l24 1v8H-24Z" fill="#2c6775" />
      </g>
      <rect y="111" width="320" height="69" fill="url(#lk-water)" />
      <g data-depth="9" fill="#fff7da">
        <path d="M48 114h52l-6 1.6H56ZM40 119h40l8 1.7H50ZM66 124h40l-8 2H72ZM34 131h50l9 2.2H46ZM58 139h54l-12 2.6H66ZM30 149h52l12 3H42ZM56 162h58l-12 3.4H66Z" opacity=".85" />
        <path d="M140 122h26l-4 1.3h-26ZM196 118h34l5 1.2h-34ZM150 134h20l6 1.5h-22ZM8 124h16l-3 1.2H4Z" opacity=".4" />
      </g>
      <g data-depth="20">
        {/* jetty and near bank */}
        <path d="M92 137h140v5H92Z" fill="#17404a" />
        <path d="M92 137h140v1.4H92Z" fill="#e8d9ac" />
        <path d="M98 142h4v20h-4Zm32 0h4v16h-4Zm34 0h4v14h-4Zm32 0h4v12h-4Z" fill="#0f2e36" />
        <path d="M178 148c24-9 40-12 60-12 34 0 60-4 110-8v60H150c6-18 12-32 28-40Z" fill="#0f2b32" />
        <path d="M178 148c24-9 40-12 60-12 34 0 60-4 110-8v2c-50 4-76 8.600-110 8.600-20 0-35 2.400-60 9.400Z" fill="#c9bd8f" opacity=".75" />

        {/* actor on the jetty, facing the camera */}
        <g transform="translate(118 137)" fill="#0c2329">
          <circle cx=".6" cy="-40.500" r="4.100" />
          <path d="M-4 -43.500q4-4.600 8.200-.4l-.8 1.900q-3-2-6-.4l-1.200 3Z" />
          <path d="M-5.600-33.500q5.600-3.600 11 0l2.200 17.500H5.200L4.800 0H1.300L.2-15 -1.700 0h-3.600l-.5-16h-2.200Z" />
          <path d="m4.500-32 7.500 6.500 5.500-4" fill="none" stroke="#0c2329" strokeWidth="2.700" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-3.400-42.500q-1.600 2 .2 4.400M-5.400-33l-2.300 17M-5.300-15 -5.200-1" fill="none" stroke="#ffeec0" strokeWidth=".9" strokeLinecap="round" />
        </g>

        {/* camera, tripod and operator */}
        <g transform="translate(206 142)" fill="#081a1f">
          <path d="m-1-31-9 31m10-31L9 0M0-31v29" stroke="#081a1f" strokeWidth="1.900" strokeLinecap="round" />
          <path d="M-9-41.500H8.500q1.500 0 1.500 1.500v7.500q0 1.500-1.500 1.500H-9Zm-7 1.800h7v6.800h-7Zm-5.500-2.600 5.500 1.800v8.400l-5.500 1.800ZM-4-46.500h9v5h-9ZM8-39h7v3H8Z" />
          <path d="M-21.300-42v11.700M-8.800-41.300H9" stroke="#ffeec0" strokeWidth=".9" />
          <circle cx="19.500" cy="-39.500" r="4.200" />
          <path d="M15.500-44q5.500-2.500 8.500 2l2 .4-2.200 1.600-8.800-.8Z" />
          <path d="M14.500-33.500q7-3.400 11.300 1.500l2.700 16.500-2 .8L28 0h-3.700l-3-14-3.600 14h-3.800l2.600-17Z" />
          <path d="M17-31.500 10-27l-1-6" fill="none" stroke="#081a1f" strokeWidth="2.700" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.700-41.500q-1 1.700.1 3.700M14.600-33l2 15" fill="none" stroke="#ffeec0" strokeWidth=".8" strokeLinecap="round" />
        </g>

        {/* boom operator: the pole reaches over the camera to the actor */}
        <g transform="translate(252 138)" fill="#081a1f">
          <path d="M9-52 -110-63" stroke="#081a1f" strokeWidth="1.300" strokeLinecap="round" />
          <path d="M-117-66.500q0-2.300 2.300-2.200l11.400 1.100q2.200.3 2 2.400t-2.400 2l-11.200-1q-2.100-.2-2.100-2.300Z" />
          <circle cx="0" cy="-40.500" r="4.200" />
          <path d="M-4.800-41q0-5.600 4.900-5.600t4.900 5.600" fill="none" stroke="#081a1f" strokeWidth="1.500" />
          <path d="M-5.800-34q6-3.300 11.500 0l1.700 17.500H5.400L5 0H1.500L0-15.500 -1.700 0h-3.600l-.3-16.500h-2Z" />
          <path d="m-4.500-33-3-9-3.500-11M5-33l4.500-8-2-11" fill="none" stroke="#081a1f" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-5.600-33.500l-1.700 16.500M-4-42.500q-1 2 .3 4.200" fill="none" stroke="#ffeec0" strokeWidth=".8" strokeLinecap="round" />
        </g>

        {/* softbox */}
        <g transform="translate(291 136)" fill="#081a1f">
          <path d="M3-52V0M3-18l-8 18M3-18l9 18" stroke="#081a1f" strokeWidth="1.700" strokeLinecap="round" />
          <path d="m-12-69 21 7v14l-21 9Z" />
          <path d="m-14-70.500 3.400 1.200v29.800l-3.400 1.500Z" fill="#fff7da" />
        </g>
      </g>
      <g data-depth="42" fill="#061317">
        <path d="M-30 180c10-10 40-15 78-12 24 2 40 6 52 12Z" />
        <path d="M2 178C0 150 4 128-4 104c10 20 11 44 10 74Zm12 0c0-30 5-46 16-66-6 22-9 42-9 66Zm12 0c2-22 10-34 24-44-10 14-16 28-17 44Zm-34 0c-2-18-8-30-16-40 14 8 21 22 23 40Zm62 0c2-14 8-22 18-28-7 10-10 18-11 28Z" />
        <path d="M-5.500 104q-3-9 .5-16 4 7 1.500 16ZM29 112q-.5-9 4.500-14.500 2 7-2.500 15Z" />
        <path d="M318 180c2-24 10-38 24-50-8 16-12 32-13 50Zm14 0c0-30 6-50 18-70v70Z" />
      </g>
    </svg>
  );
}

/** Two small frames of the same shot, tiled along the video track. */
const FRAME = (x: number, shift: number) =>
  `<g transform="translate(${x})"><rect width="142" height="80" fill="#a9d6d6"/><rect y="24" width="142" height="26" fill="#ecdfb9"/><circle cx="${34 - shift}" cy="29" r="7" fill="#fffbe8"/><path d="M0 46 18 33l12 6 14-10 20 13 22-9 18 10 16-9 22 12v8H0Z" fill="#7fb5bf"/><path d="M0 48h142v5H0Z" fill="#2c6775"/><path d="M0 52h142v28H0Z" fill="#5fa3ad"/><path d="M${22 - shift} 56h26l-4 2H${26 - shift}Zm-6 8h32l-6 2H${20 - shift}Z" fill="#fff7da"/><path d="M${72 - shift} 80q14-16 34-18l40-4v22Z" fill="#0f2b32"/><path d="M${42 - shift} 61h54v2H${42 - shift}Z" fill="#17404a"/><g fill="#081a1f"><circle cx="${53 - shift}" cy="43" r="2"/><path d="M${50 - shift} 46h6l1 15h-8Z"/><path d="M${88 - shift} 43h12v6H${88 - shift}Zm5 6-4 14h1.600l3.400-12 3.400 12h1.600l-4-14Z"/><circle cx="${106 - shift}" cy="44" r="2"/><path d="M${103 - shift} 47h6l1 16h-8Z"/></g><path d="M141 0h1v80h-1Z" fill="#0b0b0b"/></g>`;
export const FRAMES = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 284 80" width="284" height="80">${FRAME(0, 0)}${FRAME(142, 7)}</svg>`)}")`;
