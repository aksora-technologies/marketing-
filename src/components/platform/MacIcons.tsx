import React from "react";

/* Hand-drawn macOS-style glyphs for the showcase desktop. Generic shapes only (no Apple artwork). */

export const AppleGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 170 200" className={className} fill="currentColor" aria-hidden="true">
    <path d="M140.6 106.3c-.2-23.6 19.3-35 20.2-35.5-11-16.1-28.1-18.3-34.2-18.5-14.5-1.5-28.4 8.6-35.8 8.6-7.4 0-18.8-8.4-30.9-8.2-15.9.2-30.6 9.3-38.8 23.5-16.6 28.7-4.2 71.2 11.9 94.5 7.9 11.4 17.3 24.2 29.6 23.7 11.9-.5 16.4-7.7 30.8-7.7 14.4 0 18.4 7.7 30.9 7.4 12.8-.2 20.9-11.6 28.7-23.1 9.1-13.2 12.8-26 13-26.7-.3-.1-24.9-9.6-25.4-38zM117.1 36.8c6.5-7.9 10.9-18.9 9.7-29.8-9.4.4-20.8 6.3-27.5 14.1-6 7-11.3 18.2-9.9 28.9 10.5.8 21.2-5.3 27.7-13.2z" />
  </svg>
);

export const ControlCenterGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <rect x="1.5" y="2.5" width="13" height="4.5" rx="2.25" />
    <circle cx="4" cy="4.75" r="1.4" fill="currentColor" stroke="none" />
    <rect x="1.5" y="9" width="13" height="4.5" rx="2.25" />
    <circle cx="12" cy="11.25" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);

export const BatteryGlyph: React.FC<{ level?: number; className?: string }> = ({ level = 0.86, className }) => (
  <svg viewBox="0 0 26 12" className={className} aria-hidden="true">
    <rect x="0.6" y="0.6" width="22" height="10.8" rx="3" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1" />
    <rect x="2.2" y="2.2" width={18.8 * level} height="7.6" rx="1.6" fill="currentColor" />
    <path d="M24 4.2c.9.3 1.4 1 1.4 1.8s-.5 1.5-1.4 1.8z" fill="currentColor" fillOpacity="0.55" />
  </svg>
);

export const WifiGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 16 12" className={className} fill="currentColor" aria-hidden="true">
    <path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.1-1.2C13.4 1.6 10.8.5 8 .5S2.6 1.6.6 3.5l1.1 1.2C3.4 3.1 5.6 2.2 8 2.2z" />
    <path d="M8 5.4c1.5 0 2.9.6 4 1.6l1.1-1.2C11.7 4.5 9.9 3.8 8 3.8s-3.7.7-5.1 2l1.1 1.2c1.1-1 2.5-1.6 4-1.6z" />
    <path d="M8 8.5c.7 0 1.3.3 1.8.7L8 11.2 6.2 9.2c.5-.4 1.1-.7 1.8-.7z" />
  </svg>
);

export const SpotlightGlyph: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <circle cx="6.8" cy="6.8" r="4.8" />
    <path d="M10.4 10.4 14.5 14.5" />
  </svg>
);

/* ---------- Dock icons (rounded-square "squircle" artwork) ---------- */

const Tile: React.FC<{ children: React.ReactNode; bg: string; id: string }> = ({ children, bg, id }) => (
  <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]" aria-hidden="true">
    <defs>
      <clipPath id={`clip-${id}`}>
        <rect x="2" y="2" width="60" height="60" rx="14" />
      </clipPath>
    </defs>
    <g clipPath={`url(#clip-${id})`}>
      <rect x="2" y="2" width="60" height="60" fill={bg} />
      {children}
      <rect x="2" y="2" width="60" height="30" fill="#fff" opacity="0.08" />
    </g>
    <rect x="2.5" y="2.5" width="59" height="59" rx="13.5" fill="none" stroke="#000" strokeOpacity="0.18" />
  </svg>
);

export const FinderIcon = () => (
  <Tile id="finder" bg="#fff">
    <rect x="2" y="2" width="31" height="60" fill="#3AA2F5" />
    <rect x="33" y="2" width="29" height="60" fill="#E9F2FB" />
    <path d="M33 2 C27 20 27 32 31 40 H26 C24 48 26 56 30 62 H33 Z" fill="#1D7FD6" />
    <path d="M18 22v6M44 22v6" stroke="#0B2B4A" strokeWidth="3" strokeLinecap="round" />
    <path d="M14 44c10 7 26 7 36 0" stroke="#0B2B4A" strokeWidth="3" fill="none" strokeLinecap="round" />
  </Tile>
);

export const SafariIcon = () => (
  <Tile id="safari" bg="#F4F6FA">
    <circle cx="32" cy="32" r="24" fill="url(#safG)" />
    <defs>
      <radialGradient id="safG" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#4FC3FF" />
        <stop offset="100%" stopColor="#1468E0" />
      </radialGradient>
    </defs>
    {Array.from({ length: 24 }).map((_, i) => (
      <line key={i} x1="32" y1="10" x2="32" y2={i % 6 ? 12.5 : 14} stroke="#fff" strokeOpacity="0.85" strokeWidth="0.9" transform={`rotate(${i * 15} 32 32)`} />
    ))}
    <g transform="rotate(45 32 32)">
      <path d="M32 15 L36 32 H28 Z" fill="#FF3B30" />
      <path d="M32 49 L28 32 H36 Z" fill="#fff" />
    </g>
  </Tile>
);

export const MailIcon = () => (
  <Tile id="mail" bg="#2F8BFF">
    <defs>
      <linearGradient id="mailG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6BC1FF" />
        <stop offset="100%" stopColor="#1E6FF0" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" fill="url(#mailG)" />
    <rect x="12" y="19" width="40" height="27" rx="3" fill="#fff" />
    <path d="M12.8 20.5 32 35l19.2-14.5" stroke="#9BC6F5" strokeWidth="2.2" fill="none" strokeLinejoin="round" />
  </Tile>
);

export const CalendarIcon: React.FC<{ day: number; dow: string }> = ({ day, dow }) => (
  <Tile id="cal" bg="#fff">
    <text x="32" y="20" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FF3B30" fontFamily="-apple-system, Inter, sans-serif">
      {dow.toUpperCase()}
    </text>
    <text x="32" y="50" textAnchor="middle" fontSize="30" fontWeight="300" fill="#1C1C1E" fontFamily="-apple-system, Inter, sans-serif">
      {day}
    </text>
  </Tile>
);

export const NotesIcon = () => (
  <Tile id="notes" bg="#FFFDF5">
    <rect x="2" y="2" width="60" height="16" fill="#FFD43B" />
    <rect x="2" y="17" width="60" height="1.5" fill="#E0B400" />
    {[28, 36, 44, 52].map((y) => (
      <line key={y} x1="10" x2="54" y1={y} y2={y} stroke="#D6D3C8" strokeWidth="1" />
    ))}
    <path d="M11 30h26M11 38h32M11 46h20" stroke="#8E8E93" strokeWidth="1.6" strokeLinecap="round" />
  </Tile>
);

export const MessagesIcon = () => (
  <Tile id="msg" bg="#34C759">
    <defs>
      <linearGradient id="msgG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6CE086" />
        <stop offset="100%" stopColor="#1FB443" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" fill="url(#msgG)" />
    <path d="M32 14c-12 0-21 7.6-21 17 0 5.3 2.9 10 7.4 13.1-.4 3-2 5.6-4.4 7.4 4.5 0 8.4-1.7 11-4.2 2.2.5 4.5.7 7 .7 12 0 21-7.6 21-17S44 14 32 14z" fill="#fff" />
  </Tile>
);

export const MusicIcon = () => (
  <Tile id="music" bg="#FA2D48">
    <defs>
      <linearGradient id="musG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FF6A7F" />
        <stop offset="100%" stopColor="#F2143A" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" fill="url(#musG)" />
    <path d="M26 18l16-4v24" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinejoin="round" />
    <path d="M26 18v26" stroke="#fff" strokeWidth="3.2" />
    <ellipse cx="22" cy="45" rx="5.5" ry="4.5" fill="#fff" />
    <ellipse cx="38" cy="39" rx="5.5" ry="4.5" fill="#fff" />
  </Tile>
);

export const SettingsIcon = () => (
  <Tile id="set" bg="#8E8E93">
    <defs>
      <linearGradient id="setG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#B5B5BA" />
        <stop offset="100%" stopColor="#6D6D72" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" fill="url(#setG)" />
    <g transform="translate(32 32)">
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x="-3" y="-21" width="6" height="8" rx="1.5" fill="#3A3A3C" transform={`rotate(${i * 30})`} />
      ))}
      <circle r="15" fill="#3A3A3C" />
      <circle r="11" fill="#C7C7CC" />
      <circle r="5" fill="#3A3A3C" />
    </g>
  </Tile>
);

const sector = (r: number, a0: number, a1: number) => {
  const p = (a: number) => `${(r * Math.cos((a * Math.PI) / 180)).toFixed(2)} ${(r * Math.sin((a * Math.PI) / 180)).toFixed(2)}`;
  return `M0 0 L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)} Z`;
};

export const ChromeIcon = () => (
  <Tile id="chrome" bg="#F4F6FA">
    <g transform="translate(32 32)">
      <path d={sector(22, -150, -30)} fill="#EA4335" />
      <path d={sector(22, -30, 90)} fill="#FBBC04" />
      <path d={sector(22, 90, 210)} fill="#34A853" />
      <circle r="11" fill="#fff" />
      <circle r="8.4" fill="#1A73E8" />
    </g>
  </Tile>
);

export const TrashIcon = () => (
  <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]" aria-hidden="true">
    <defs>
      <linearGradient id="trG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#C9CCD3" />
        <stop offset="50%" stopColor="#F2F3F6" />
        <stop offset="100%" stopColor="#B7BAC2" />
      </linearGradient>
    </defs>
    <path d="M14 14h36l-4 44H18z" fill="url(#trG)" stroke="#8D9099" strokeWidth="1" />
    <ellipse cx="32" cy="14" rx="18" ry="3.5" fill="#E7E9EE" stroke="#8D9099" strokeWidth="1" />
    {[22, 27, 32, 37, 42].map((x) => (
      <line key={x} x1={x} y1="20" x2={x + (x - 32) * 0.12} y2="54" stroke="#9EA2AB" strokeWidth="1.2" />
    ))}
  </svg>
);
