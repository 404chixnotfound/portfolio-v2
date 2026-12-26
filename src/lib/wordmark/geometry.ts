/**
 * The Chix slab alphabet.
 *
 * Every letter is a solid wall with thin cuts, drawn from its box rather than
 * from a font, so the wordmark can be rebuilt to fit any viewport without
 * distorting the cuts. The hero, the footer, the logo and the favicon all use it.
 */
export type Glyph = { ch: string; x: number; y: number; w: number; h: number; row: number };

const WIDTHS: Record<string, number> = {
  C: 1,
  H: 1.04,
  I: 0.48,
  X: 1.12,
  ".": 0.44,
  D: 1.02,
  E: 0.9,
  V: 1.12,
};
const GAP = 0.065;

const n = (value: number) => Number(value.toFixed(2));

export function layoutWordmark(rows: string[], width: number, height: number): Glyph[] {
  const units = rows.map(
    (row) => [...row].reduce((sum, ch) => sum + WIDTHS[ch], 0) + GAP * (row.length - 1),
  );
  const gapY = rows.length > 1 ? (width / units[0]) * GAP * 1.3 : 0;
  const h = (height - gapY * (rows.length - 1)) / rows.length;
  return rows.flatMap((row, r) => {
    const unit = width / units[r];
    let x = 0;
    return [...row].map((ch) => {
      const glyph = { ch, x, y: r * (h + gapY), w: WIDTHS[ch] * unit, h, row: r };
      x += glyph.w + GAP * unit;
      return glyph;
    });
  });
}

/** SVG path data for one letter; fill it with the even-odd rule. */
export function glyphPath({ ch, x, y, w, h }: Glyph): string {
  const unit = w / WIDTHS[ch];
  const cut = unit * 0.17;
  const r = Math.min(unit * 0.4, h * 0.3);
  const poly = (points: number[][]) =>
    `M${points.map(([px, py]) => `${n(x + px)} ${n(y + py)}`).join("L")}Z`;

  switch (ch) {
    case "C": {
      const inner = (w - cut) / 2;
      const top = h * 0.2;
      const lip = h * 0.385;
      return (
        `M${n(x + r)} ${n(y)}H${n(x + w - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + w)} ${n(y + r)}V${n(y + lip)}` +
        `H${n(x + inner + cut)}V${n(y + top)}H${n(x + inner)}V${n(y + h - top)}H${n(x + inner + cut)}V${n(y + h - lip)}` +
        `H${n(x + w)}V${n(y + h - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + w - r)} ${n(y + h)}H${n(x + r)}` +
        `A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(y + h - r)}V${n(y + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + r)} ${n(y)}Z`
      );
    }
    case "H": {
      const a = (w - cut) / 2;
      const bar = Math.min(h * 0.09, unit * 0.24);
      return poly([
        [0, 0], [a, 0], [a, h / 2 - bar], [a + cut, h / 2 - bar], [a + cut, 0], [w, 0],
        [w, h], [a + cut, h], [a + cut, h / 2 + bar], [a, h / 2 + bar], [a, h], [0, h],
      ]);
    }
    case "X": {
      const lean = w * 0.4;
      const notch = h * 0.33;
      const side = h * 0.2;
      return poly([
        [0, 0], [lean, 0], [w / 2, notch], [w - lean, 0], [w, 0], [w, side], [w * 0.8, h / 2],
        [w, h - side], [w, h], [w - lean, h], [w / 2, h - notch], [lean, h], [0, h],
        [0, h - side], [w * 0.2, h / 2], [0, side],
      ]);
    }
    case ".": {
      return poly([[0, h - w], [w, h - w], [w, h], [0, h]]);
    }
    case "D": {
      const inner = (w - cut) / 2;
      const top = h * 0.2;
      return (
        `M${n(x)} ${n(y)}H${n(x + w - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + w)} ${n(y + r)}V${n(y + h - r)}` +
        `A${n(r)} ${n(r)} 0 0 1 ${n(x + w - r)} ${n(y + h)}H${n(x)}Z` +
        `M${n(x + inner)} ${n(y + top)}V${n(y + h - top)}H${n(x + inner + cut)}V${n(y + top)}Z`
      );
    }
    case "E": {
      const stem = w * 0.47;
      const c = Math.min(cut, h * 0.09);
      const a = h * 0.31 - c / 2;
      const b = h * 0.69 - c / 2;
      return poly([
        [0, 0], [w, 0], [w, a], [stem, a], [stem, a + c], [w, a + c],
        [w, b], [stem, b], [stem, b + c], [w, b + c], [w, h], [0, h],
      ]);
    }
    case "V": {
      const arm = w * 0.42;
      return poly([
        [0, 0], [arm, 0], [w / 2, h * 0.6], [w - arm, 0], [w, 0], [w, h * 0.16],
        [w * 0.76, h], [w * 0.24, h], [0, h * 0.16],
      ]);
    }
    default:
      return poly([[0, 0], [w, 0], [w, h], [0, h]]);
  }
}

/** The framing behind the paint: studs, noggins and one brace per letter. */
export function framePath({ x, y, w, h, ch }: Glyph): string {
  if (ch === ".") return `M${n(x)} ${n(y + h - w)}L${n(x + w)} ${n(y + h)}M${n(x + w)} ${n(y + h - w)}L${n(x)} ${n(y + h)}`;
  const studs = Math.max(2, Math.round(w / Math.max(20, h * 0.085)));
  let d = "";
  for (let i = 1; i < studs; i++) d += `M${n(x + (w * i) / studs)} ${n(y)}V${n(y + h)}`;
  const rails = Math.max(3, Math.round(h / 90));
  for (let i = 1; i < rails; i++) d += `M${n(x)} ${n(y + (h * i) / rails)}H${n(x + w)}`;
  return `${d}M${n(x)} ${n(y + h)}L${n(x + w)} ${n(y)}`;
}
