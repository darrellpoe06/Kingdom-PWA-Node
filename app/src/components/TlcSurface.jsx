// A TLC screen wears TLC wherever it is mounted (DR-2475). The theme sits on the outer box and the
// repainted classes on the inner one, because a theme rule reaches only what is INSIDE its box.
export default function TlcSurface({ children }) {
  return (
    <div data-theme="tlcblue">
      <div className="rounded-3xl p-2 bg-[#FAF8F4] text-[#1A1815]">{children}</div>
    </div>
  );
}
