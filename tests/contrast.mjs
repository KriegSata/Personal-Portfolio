// Feature: personal-portfolio-site, Property 1: Every declared color pairing meets its contrast threshold
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const token = (name) => {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token --${name} not found`);
  return m[1];
};

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const pairs = [
  ['ink on white', 'color-ink', 'color-white', 4.5],
  ['white on red', 'color-white', 'color-red', 4.5],
  ['red on white (buttons, links)', 'color-red', 'color-white', 4.5],
  ['gold on red', 'color-gold', 'color-red', 3],
  ['ink on gold (button hover)', 'color-ink', 'color-gold', 4.5],
  ['dark gold on white (focus, headings)', 'color-gold-dark', 'color-white', 3],
  ['dark gold on alt background', 'color-gold-dark', 'color-alt', 3],
  ['white on deep red (nav pill)', 'color-white', 'color-red-deep', 4.5],
  ['gold on deep red (nav logo, focus)', 'color-gold', 'color-red-deep', 3],
  ['white on night red (statement)', 'color-white', 'color-red-night', 4.5],
  ['gold on night red (statement)', 'color-gold', 'color-red-night', 3],
  ['white on ink (CTA pill, footer)', 'color-white', 'color-ink', 4.5],
];

let failed = false;
for (const [label, fg, bg, min] of pairs) {
  const r = ratio(token(fg), token(bg));
  const ok = r >= min;
  failed ||= !ok;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}: ${r.toFixed(2)}:1 (needs ${min}:1)`);
}
process.exit(failed ? 1 : 0);
