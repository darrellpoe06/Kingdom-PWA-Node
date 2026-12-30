// =============================================================================
// ChurchVideoWall — live render proof for the VX1000 SOFTWARE card (Verification
// Doctrine: observe the REAL DOM, not a claim). Mounts the actual component in
// jsdom and asserts the NovaStar software stack Darrell needs on-site actually
// renders: the download link, NovaLCT / V-Can / VICP, the USB-Type-B first-setup
// steps, and the which-machine plan. This is the durable "it shows in the app"
// proof, run every CI cycle. The software card renders UNCONDITIONALLY (it is
// non-financial engineering content — only budget/donations are access-gated),
// so no signed-in session is needed to prove it shows.
//
// The surface now flows as SectionTabs ("sliding tabs instead of a long
// scroll", Darrell 2026-07-04): only the ACTIVE panel is mounted, so each
// assertion first clicks the section tab its card lives behind (the same
// proven clickTab pattern as church-home-render.test.jsx).
// =============================================================================
import { describe, it, expect, afterEach } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

import ChurchVideoWall from '../components/ChurchVideoWall.jsx';

let container, root;
async function mount() {
  container = document.createElement('div');
  document.body.appendChild(container);
  await act(async () => {
    root = createRoot(container);
    root.render(createElement(ChurchVideoWall));
  });
  // allow the access effect to settle (it resolves to not-signed-in in jsdom)
  await act(async () => { await Promise.resolve(); });
}
afterEach(() => {
  if (root) act(() => root.unmount());
  if (container) container.remove();
  root = container = null;
});

// Click a section tab in the SectionTabs strip by its visible label — only the
// active panel is mounted, so a card on another section is reached this way.
const clickTab = (label) => {
  const tab = [...container.querySelectorAll('[role="tab"]')].find((b) => (b.textContent || '').includes(label));
  if (!tab) throw new Error(`tab not found: ${label}`);
  act(() => tab.dispatchEvent(new MouseEvent('click', { bubbles: true })));
};

describe('the VX1000 software card shows in the app', () => {
  it('renders the pinned project header + the section strip on plain mount', async () => {
    await mount();
    const text = document.body.textContent;
    expect(text).toMatch(/Sanctuary LED Video Wall/);
    expect(container.querySelector('[role="tablist"]')).toBeTruthy();
    // it opens on the controls (DR-2529), and the on-site working state is one tap away
    expect(container.querySelector('[role="tab"][aria-selected="true"]').textContent).toMatch(/Run the wall/);
    clickTab('On-site now');
    expect(document.body.textContent).toMatch(/On-site session/i);
  });
  it('renders the NovaStar download link + all three programs', async () => {
    await mount();
    clickTab('Software & control');
    const text = document.body.textContent;
    expect(text).toMatch(/VX1000 software/);
    expect(text).toMatch(/NovaLCT/);
    expect(text).toMatch(/V-Can/);
    expect(text).toMatch(/VICP/);
    // the CORRECTED working downloads page renders as a real anchor
    const link = [...document.body.querySelectorAll('a')].find((a) => /novastar\.tech\/download\/download\.html\?catid=7/.test(a.getAttribute('href') || ''));
    expect(link, 'corrected download link renders as a real anchor').toBeTruthy();
  });
  it('renders the on-site first-setup steps (USB Type-B, admin, 8x6, RCFG, V-Can)', async () => {
    await mount();
    clickTab('Software & control');
    const text = document.body.textContent;
    expect(text).toMatch(/USB Type-B/);
    expect(text).toMatch(/password "admin"/);
    expect(text).toMatch(/8 x 6 = 48/);
    expect(text).toMatch(/RCFG/);
  });
  it('renders which software goes on which control-room machine', async () => {
    await mount();
    clickTab('Software & control');
    const text = document.body.textContent;
    expect(text).toMatch(/config laptop/i);
    expect(text).toMatch(/operator machine/i);
  });
  it('renders the sovereign tool cache + control-from-anywhere + guardrails', async () => {
    await mount();
    clickTab('Software & control');
    const text = document.body.textContent;
    expect(text).toMatch(/tool cache/i);
    expect(text).toMatch(/\/volume1\/PoeTech\/tool-cache\/novastar/);
    expect(text).toMatch(/Control from anywhere/i);
    expect(text).toMatch(/Tailscale/);
    expect(text).toMatch(/never exposed to the public internet/i);
    expect(text).toMatch(/ONE operator/);
  });
  it('renders the illustrated NovaLCT setup runbook (9 steps) with photo slots', async () => {
    await mount();
    clickTab('Software & control');
    const text = document.body.textContent;
    expect(text).toMatch(/LED Wall Setup/i);
    expect(text).toMatch(/SOFTWARE category/);
    expect(text).toMatch(/CP210x/);
    expect(text).toMatch(/READBACK/i);
    // labeled slots render (serving pending) — the "attach on-site image" fallback
    expect(text).toMatch(/attach on-site image/i);
  });
  it('renders the canonical panel spec + verified 8-port connection map', async () => {
    await mount();
    clickTab('Spec & power');
    let text = document.body.textContent;
    expect(text).toMatch(/MRV412-N/);
    expect(text).toMatch(/320 x 240/);
    expect(text).toMatch(/2560 x 1440/);
    clickTab('Signal chain');
    text = document.body.textContent;
    expect(text).toMatch(/Port 1/);
    expect(text).toMatch(/Port 8/);
    expect(text).toMatch(/SELECT the Ethernet port FIRST/i);
  });
  it('renders the final config (per-column apply) + tomorrow activation + gallery', async () => {
    await mount();
    clickTab('Software & control');
    let text = document.body.textContent;
    expect(text).toMatch(/COMPLETE/);
    expect(text).toMatch(/NO "Apply to Entire Screen"/i);
    expect(text).toMatch(/SEPARATE CABINETS/i);
    expect(text).toMatch(/Quantity of Screens = 1/);
    clickTab('Story');
    text = document.body.textContent;
    expect(text).toMatch(/Install gallery/i);
  });
});
