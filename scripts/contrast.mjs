// WCAG 2.x contrast for every text and control pair Tally draws. Values are read
// from src/sky.css and src/index.css, so this checks what ships.
// Run: node scripts/contrast.mjs
import fs from 'node:fs';

const css = ['../src/sky.css', '../src/index.css']
  .map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''))
  .join('\n');

/** Custom properties from every `:root { }` under exactly this @media query ('' = no query). */
function vars(query) {
  const out = {};
  let depth = 0, media = '', head = '', last = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{') {
      head = css.slice(last, i).split(/[;{}]/).pop().trim();
      if (head.startsWith('@media') && depth === 0) media = head.replace('@media', '').replace(/\s+/g, '');
      else if (head === ':root' && media === query && (depth === 0 || (depth === 1 && media))) {
        for (const m of css.slice(i + 1, css.indexOf('}', i)).matchAll(/(--[\w-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
      }
      depth++; last = i + 1;
    } else if (css[i] === '}') {
      depth--; last = i + 1;
      if (depth === 0) media = '';
    }
  }
  return out;
}

const light = vars('');
const dark = { ...light, ...vars('(prefers-color-scheme:dark)') };
const themes = {
  light,
  dark,
  'light+contrast': { ...light, ...vars('(prefers-contrast:more)') },
  'dark+contrast': { ...dark, ...vars('(prefers-contrast:more)'), ...vars('(prefers-contrast:more)and(prefers-color-scheme:dark)') },
};

/** "#rrggbb" or "rgb(r g b / a)" to [r, g, b, a]. */
function parse(v) {
  if (v?.startsWith('#') && v.length === 7) return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)).concat(1);
  const m = v?.match(/^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*(?:\/\s*([\d.]+))?\s*\)$/);
  if (m) return [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]];
  throw new Error(`Cannot read colour: ${v}`);
}
const over = (fg, bg) => fg.slice(0, 3).map((c, i) => c * fg[3] + bg[i] * (1 - fg[3])).concat(1);
const mix = (a, pct, b) => a.map((c, i) => c * pct + b[i] * (1 - pct));
const lum = (rgb) => { const [r, g, b] = rgb.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const rows = [];
for (const [name, t] of Object.entries(themes)) {
  const c = (k) => parse(t[`--${k}`]);
  const add = (kind, label, fg, bg, min) => { const r = cr(fg, bg); rows.push({ theme: name, kind, label, ratio: r.toFixed(2), min, pass: r >= min ? 'pass' : 'FAIL' }); };

  // The sky's four stops are the grounds; glass and cards are laid over them.
  const sky = ['sky1', 'sky2', 'sky3', 'sky4', 'bg'];
  const grounds = {};
  for (const s of sky) {
    grounds[`sky (${s})`] = c(s);
    grounds[`glass on ${s}`] = over(c('glass'), c(s));
    grounds[`card on ${s}`] = over(c('card'), c(s));
    grounds[`card on glass on ${s}`] = over(c('card'), over(c('glass'), c(s)));
  }
  grounds['card-solid'] = c('card-solid');

  // Each pair is reported once, against its worst ground.
  const worst = (kind, label, fg, list, min) => {
    const bg = list.reduce((a, b) => (cr(fg, a) <= cr(fg, b) ? a : b));
    add(kind, label, fg, bg, min);
  };
  const all = Object.values(grounds);
  // Controls never sit on the bare sky: they are on glass, a card or a solid panel.
  // (line-strong is under 3:1 on bare sky1, so don't put a control there.)
  const panels = Object.entries(grounds).filter(([k]) => !k.startsWith('sky ')).map(([, v]) => v);
  const washed = all.map((g) => over(c('wash'), g));
  worst('text', 'ink on any ground', c('ink'), all, 4.5);
  worst('text', 'ink2 on any ground', c('ink2'), all, 4.5);
  worst('text', 'ink on hover wash', c('ink'), washed, 4.5);
  worst('text', 'ink2 on hover wash', c('ink2'), washed, 4.5);
  worst('text', 'accent link on any ground', c('accent'), all, 4.5);
  worst('text', 'danger on any ground', c('danger'), all, 4.5);
  worst('text', 'danger on hover wash (menu)', c('danger'), [over(c('wash'), c('card-solid'))], 4.5);
  add('ui', 'warning icon (warn) on toast', c('warn'), c('card-solid'), 3);
  add('text', 'bg text on ink (primary button)', c('bg'), c('ink'), 4.5);
  add('text', 'on-danger on danger button', c('on-danger'), c('danger'), 4.5);
  add('text', 'on-fill on fill (current note, tab, picked item)', c('on-fill'), c('fill'), 4.5);
  add('text', 'ink2 placeholder on field', c('ink2'), c('field'), 4.5);
  add('text', 'ink on field', c('ink'), c('field'), 4.5);

  const block = mix(c('fill'), 0.1, c('card-solid'));
  add('text', 'ink on Day block', c('ink'), block, 4.5);
  add('text', 'ink2 on Day block', c('ink2'), block, 4.5);
  add('ui', 'Day block edge (fill) on block', c('fill'), block, 3);
  add('ui', 'other-note Day block edge (line-strong)', c('line-strong'), c('card-solid'), 3);

  worst('ui', 'control edge (line-strong) on glass, cards, panels', c('line-strong'), panels, 3);
  add('ui', 'switch knob, off (line-strong) on field', c('line-strong'), c('field'), 3);
  add('ui', 'tick and knob (on-fill) on fill', c('on-fill'), c('fill'), 3);
  worst('ui', 'fill (checked box, focus ring, now) on any ground', c('fill'), all, 3);
  worst('ui', 'meter fill on track', c('fill'), washed, 3);
  worst('ui', 'over-capacity meter (danger) on track', c('danger'), washed, 3);
  // category bar: fill stepping toward line-strong (Ledger.tsx shade)
  for (const pct of [1, 0.8, 0.6, 0.4, 0.2, 0]) worst('ui', `category bar, ${pct * 100}% fill`, mix(c('fill'), pct, c('line-strong')), panels, 3);

  // Builds brand: wordmark, endorsement, and the Electric seal mark (public/favicon.svg)
  worst('text', 'wordmark "Tally" (ink) on sidebar', c('ink'), sky.map((s) => grounds[`glass on ${s}`]), 4.5);
  worst('text', 'endorsement "a Chae Kim build" (ink2) on sidebar', c('ink2'), sky.map((s) => grounds[`glass on ${s}`]), 4.5);
  worst('ui', 'endorsement seal square (decorative) on sidebar', c('seal'), sky.map((s) => grounds[`glass on ${s}`]), 3);
  // the mark is a logo, so its tile need not reach 3:1 on the page; its drawing must on the tile
  for (const [stop, hex] of [['top', '#FF857F'], ['mid', '#FF3B30'], ['bottom', '#E6352B']]) {
    add('ui', `mark: ink tally strokes on tile (${stop} stop)`, parse('#111110'), parse(hex), 3);
    add('ui', `mark: white slash on tile (${stop} stop, brand floor 1.8)`, parse('#FFFFFF'), parse(hex), 1.8);
  }
}

const w = (s, n) => String(s).padEnd(n);
console.log(w('theme', 15), w('kind', 5), w('pair', 56), w('ratio', 6), w('min', 4), 'result');
for (const r of rows) console.log(w(r.theme, 15), w(r.kind, 5), w(r.label, 56), w(r.ratio, 6), w(r.min, 4), r.pass);
const fails = rows.filter((r) => r.pass === 'FAIL');
console.log(fails.length ? `\n${fails.length} of ${rows.length} FAIL` : `\nAll ${rows.length} pairs pass.`);
process.exitCode = fails.length ? 1 : 0;
