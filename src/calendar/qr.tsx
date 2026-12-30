import React from 'react';

/**
 * Deterministic, completely offline SVG QR-style matrix generator for
 * simulated invitation codes. Requires zero external libraries or network calls.
 * Clearly labelled as a simulated local code in the UI.
 */
const SIZE = 21;

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isFinderCell(r: number, c: number, top: number, left: number): boolean | null {
  const dr = r - top;
  const dc = c - left;
  if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
  const onOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
  const onInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
  return onOuter || onInner;
}

function isQuietZoneAroundFinder(r: number, c: number): boolean {
  if (r <= 7 && c <= 7) return true;
  if (r <= 7 && c >= SIZE - 8) return true;
  if (r >= SIZE - 8 && c <= 7) return true;
  return false;
}

export function buildSimulatedQrMatrix(payload: string): boolean[][] {
  const grid: boolean[][] = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => false)
  );

  // Place 3 finder patterns
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const f1 = isFinderCell(r, c, 0, 0);
      const f2 = isFinderCell(r, c, 0, SIZE - 7);
      const f3 = isFinderCell(r, c, SIZE - 7, 0);
      if (f1 !== null) grid[r][c] = f1;
      else if (f2 !== null) grid[r][c] = f2;
      else if (f3 !== null) grid[r][c] = f3;
      else if (r === 6 || c === 6) {
        // Timing pattern
        grid[r][c] = (r + c) % 2 === 0;
      } else if (!isQuietZoneAroundFinder(r, c)) {
        const seed = hashString(`${payload}:${r}:${c}`);
        grid[r][c] = (seed & 1) === 1;
      }
    }
  }

  return grid;
}

export const SimulatedQrCode: React.FC<{
  payload: string;
  size?: number;
  label: string;
}> = ({ payload, size = 96, label }) => {
  const matrix = buildSimulatedQrMatrix(payload);
  const cell = 1;
  const pad = 2;
  const vb = SIZE + pad * 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${vb} ${vb}`}
      role="img"
      aria-label={label}
      className="rounded-md border mc-hairline shrink-0"
      style={{ backgroundColor: '#FFFFFF' }}
    >
      <rect width={vb} height={vb} fill="#FFFFFF" />
      {matrix.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c + pad}
              y={r + pad}
              width={cell}
              height={cell}
              fill="#153F3D"
            />
          ) : null
        )
      )}
    </svg>
  );
};
