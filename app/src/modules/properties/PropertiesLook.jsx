// The Poe Properties look, worn inside the PoeTech app (DR-2322).
//
// Darrell, 2026-12-24, with both on screen: "I like the red look on the Poe
// Properties App... how do I get that inside the PoeTech App tab? Also default this
// look!" The tab reads the look Poe Properties was last left in on this device, and
// opens black and red when none was chosen. PoeTech around it keeps its own.
//
// A look inside a look: both write `[data-theme="x"] .bg-white`, with the same
// weight, so whichever is written LAST in the sheet won, and the page around it
// painted this one. The same rules are given one class more here, so the inner look
// always wins and nothing outside is touched.
import React, { useMemo, useState } from 'react';
import { WELCOME_CSS } from '../../components/PoePropertiesWelcome.jsx';
import { PROPERTIES_DEFAULT_THEME, THEMES, THEME_CSS, saveThemeOfScope, themeOfScope } from '../../lib/theme-css.js';

/** Every rule of one look, and the door's own colors after it, each one class heavier. Pure. */
export function innerLookCss(theme) {
  const mine = `[data-theme="${theme}"]`;
  const look = THEME_CSS.split('\n').filter((l) => l.includes(mine) && /^[^@].*\{.*\}\s*$/.test(l));
  const door = WELCOME_CSS.split('\n').filter((l) => /^\.pp-door [.[].*\{.*\}\s*$/.test(l));
  return [...look.map((l) => l.replaceAll(mine, `.pp-inner${mine}`)), ...door.map((l) => l.replaceAll('.pp-door ', '.pp-door.pp-inner '))].join('\n');
}

const NAMES = [{ key: PROPERTIES_DEFAULT_THEME, label: 'Black and red' }, ...THEMES.filter((t) => t.key !== PROPERTIES_DEFAULT_THEME)];

/** Each person picks their own, on their own device. Poe Properties and this tab share the choice. */
export default function PropertiesLook({ children, ...rest }) {
  const [theme, setTheme] = useState(() => themeOfScope('properties', PROPERTIES_DEFAULT_THEME));
  const css = useMemo(() => `${WELCOME_CSS}\n${innerLookCss(theme)}`, [theme]);
  return (
    <div data-theme={theme} className="pp-door pp-inner rounded overflow-x-clip px-2 sm:px-4 py-3" {...rest}>
      <style>{css}</style>
      <label className="flex flex-wrap items-center justify-end gap-2 mb-2 text-sm text-[#5A5751]">
        Colors
        <select
          value={theme}
          data-testid="properties-colors"
          onChange={(e) => {
            saveThemeOfScope('properties', e.target.value);
            setTheme(e.target.value);
          }}
          className="border border-[#E8E4DC] bg-white text-[#1A1815] px-2 min-h-[44px] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
        >
          {NAMES.map((t) => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </select>
      </label>
      {children}
    </div>
  );
}
