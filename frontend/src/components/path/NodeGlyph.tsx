export type Glyph = "star" | "book" | "dumbbell" | "trophy";

// position within the unit -> glyph (5 skills per unit)
const BY_POSITION: Glyph[] = ["star", "star", "book", "dumbbell", "trophy"];
export const glyphFor = (position: number): Glyph => BY_POSITION[position - 1] ?? "star";

export function NodeGlyph({ name, size = 40 }: { name: Glyph; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      {name === "star" && (
        <polygon
          points="12,3 14.8,9 21.3,9.7 16.4,14.1 17.8,20.5 12,17.2 6.2,20.5 7.6,14.1 2.7,9.7 9.2,9"
          stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"
        />
      )}
      {name === "book" && (
        <g stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
          <path d="M11 7C9.2 5.6 6.8 5 3.5 5.3v12.9c3.3-.3 5.7.3 7.5 1.7z" />
          <path d="M13 7c1.8-1.4 4.2-2 7.5-1.7v12.9c-3.3-.3-5.7.3-7.5 1.7z" />
        </g>
      )}
      {name === "dumbbell" && (
        <g transform="rotate(-45 12 12)">
          <rect x="2.5" y="8.5" width="3.5" height="7" rx="1.2" />
          <rect x="6.5" y="5.5" width="3.5" height="13" rx="1.5" />
          <rect x="10" y="10.8" width="4" height="2.4" />
          <rect x="14" y="5.5" width="3.5" height="13" rx="1.5" />
          <rect x="18" y="8.5" width="3.5" height="7" rx="1.2" />
        </g>
      )}
      {name === "trophy" && (
        <>
          <path d="M7 4h10v5a5 5 0 0 1-10 0z" />
          <path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <rect x="11" y="14" width="2" height="3.5" />
          <rect x="8" y="17" width="8" height="3" rx="1.2" />
        </>
      )}
    </svg>
  );
}
