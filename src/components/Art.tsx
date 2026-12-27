// Drawn illustrations used where a real photo is not available yet.

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt);
  const g = clamp(((n >> 8) & 255) + amt);
  const b = clamp((n & 255) + amt);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

export function ScrunchieArt({ color }: { color: string }) {
  const d = shade(color, -34);
  const l = shade(color, 26);
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return (
          <circle
            key={i}
            cx={(100 + Math.cos(a) * 56).toFixed(1)}
            cy={(100 + Math.sin(a) * 56).toFixed(1)}
            r="25"
            fill={i % 2 ? color : l}
            stroke={d}
            strokeWidth="1.5"
          />
        );
      })}
      <circle cx="100" cy="100" r="30" fill="var(--bg)" opacity=".92" />
      <circle cx="100" cy="100" r="30" fill="none" stroke={d} strokeWidth="2" opacity=".5" />
    </svg>
  );
}

export function NailsArt({ highlights = true }: { highlights?: boolean }) {
  return (
    <svg viewBox="0 0 120 140" aria-hidden="true">
      <rect x="8" y="44" width="20" height="50" rx="10" fill="#F2A7C0" />
      <rect x="33" y="24" width="20" height="62" rx="10" fill="#C9B2E6" />
      <rect x="58" y="14" width="20" height="68" rx="10" fill="#F7C9A8" />
      <rect x="83" y="30" width="20" height="58" rx="10" fill="#EFE3CF" />
      {highlights && (
        <g fill="#fff" opacity=".55">
          <rect x="13" y="50" width="4" height="20" rx="2" />
          <rect x="38" y="30" width="4" height="26" rx="2" />
          <rect x="63" y="20" width="4" height="28" rx="2" />
          <rect x="88" y="36" width="4" height="22" rx="2" />
        </g>
      )}
    </svg>
  );
}

export function MehendiArt() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="54" fill="#F3E6D0" />
      <g fill="none" stroke="#8B4A2B" strokeWidth="2.4" strokeLinecap="round">
        <circle cx="60" cy="60" r="46" strokeDasharray="1 7" strokeWidth="3.2" />
        <circle cx="60" cy="60" r="8" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse key={deg} cx="60" cy="34" rx="7" ry="15" transform={`rotate(${deg} 60 60)`} />
        ))}
      </g>
    </svg>
  );
}
