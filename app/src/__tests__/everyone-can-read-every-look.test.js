// DR-2297 — Darrell, 2026-12-24: "We can't see some of the words on some of these backgrounds. Paying attention to the
// accessibility standards is a big deal" and "A lot of people are colorblind... make sure that everybody's able to gain."
// Every word color the Poe Properties screens use, on every look, against the page, the card and the tray, as seen by
// ordinary sight and by each kind of color blindness (Machado, Oliveira and Fernandes 2009, full severity).
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { THEMES, THEME_CSS } from '../lib/theme-css.js';
import { WELCOME_CSS } from '../components/PoePropertiesWelcome.jsx';

const EYES = {
  ordinary: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  'red-blind': [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  'green-blind': [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  'blue-blind': [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
const line = (hex) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
const light = (hex, eye) => {
  const p = line(hex);
  const q = EYES[eye].map((r) => Math.min(1, Math.max(0, r[0] * p[0] + r[1] * p[1] + r[2] * p[2])));
  return 0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2];
};
export const ratio = (a, b, eye = 'ordinary') => {
  const [x, y] = [light(a, eye), light(b, eye)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const CSS = THEME_CSS.replace(/\\/g, '');
const PP = WELCOME_CSS.replace(/\\/g, '');
const remap = (theme, kind, hex) => {
  const prop = kind === 'text' ? 'color' : 'background-color';
  const hit = [...CSS.matchAll(new RegExp(`\\[data-theme="${theme}"\\] \\.${kind}-\\[${hex}\\]\\{${prop}:(#[0-9A-Fa-f]{6})`, 'g'))].pop();
  return hit ? hit[1] : hex;
};
const DARK = ['midnight', 'night'];
const block = (dark) => PP.match(dark ? /:is\(\[data-theme="midnight"\],\[data-theme="night"\]\)\.pp-door\{([^}]*)\}/ : /\.pp-door\{([^}]*)\}/)[1];
const pp = (theme, name) => block(DARK.includes(theme)).match(new RegExp(`${name}:(#[0-9A-Fa-f]{6})`))[1];
const RED_HERE = ['#2F5D50', '#B85838', '#5A6E3D'];
const ink = (theme, hex) => (RED_HERE.includes(hex) ? pp(theme, '--pp-red-ink') : remap(theme, 'text', hex));
const card = (theme) => {
  const hit = [...CSS.matchAll(new RegExp(`\\[data-theme="${theme}"\\] \\.bg-white\\{background-color:(#[0-9A-Fa-f]{6})`, 'g'))].pop();
  return hit ? hit[1] : '#FFFFFF';
};

const dir = 'src/modules/properties/';
const sources = [
  ...readdirSync(dir)
    .filter((f) => f.endsWith('.jsx'))
    .map((f) => dir + f),
  'src/components/PropertiesDoor.jsx',
  'src/components/RentalsWaiting.jsx',
];
const code = sources.map((f) => readFileSync(f, 'utf8')).join('\n');
const INKS = [...new Set([...code.matchAll(/(?<!:)\btext-\[(#[0-9A-Fa-f]{6})\]/g)].map((m) => m[1]))].filter((h) => h !== '#FAF8F4');

describe('everyone can read every look (DR-2297)', () => {
  it('the measure itself catches what he could not read', () => {
    expect(ratio('#1A1815', '#141414')).toBeLessThan(1.1);
    expect(ratio('#8A867E', '#FFFFFF')).toBeLessThan(4.5);
    expect(ratio('#FF3B3B', '#141414', 'red-blind')).toBeLessThan(4.5);
  });

  it.each(THEMES.map((t) => t.key))('every word on %s reads at 4.5 to 1 for every kind of sight', (theme) => {
    const low = [];
    for (const hex of INKS) {
      for (const [where, bg] of [
        ['page', pp(theme, '--pp-paper')],
        ['card', card(theme)],
        ['tray', remap(theme, 'bg', '#FAF8F4')],
      ]) {
        for (const eye of Object.keys(EYES)) {
          const k = ratio(ink(theme, hex), bg, eye);
          if (k < 4.5) low.push(`${hex} as ${ink(theme, hex)} on ${where} ${bg}, ${eye}: ${k.toFixed(2)}`);
        }
      }
    }
    for (const eye of Object.keys(EYES)) {
      const k = ratio('#FFFFFF', pp(theme, '--pp-fill'), eye);
      if (k < 4.5) low.push(`white on the red button, ${eye}: ${k.toFixed(2)}`);
      const m = ratio(pp(theme, '--pp-muted'), pp(theme, '--pp-card'), eye);
      if (m < 4.5) low.push(`quiet words on the header, ${eye}: ${m.toFixed(2)}`);
    }
    expect(low).toEqual([]);
  });

  it('no property screen paints a word or a box in a fixed color that ignores the look', () => {
    const bad = sources.flatMap((f) =>
      readFileSync(f, 'utf8')
        .split('\n')
        .flatMap((l, i) => (/style=\{\{[^}]*(?<![a-zA-Z])(color|background):\s*(color|t\.color|[^}]*'#(FFF|FBF|F1F))/i.test(l) ? [`${f}:${i + 1}`] : []))
    );
    expect(bad).toEqual([]);
  });
});
