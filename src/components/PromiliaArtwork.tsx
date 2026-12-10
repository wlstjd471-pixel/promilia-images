import React from 'react';
import { ELEMENTS } from '../data/elements';
import type { Character, ElementAttr, Kibo } from '../types/promilia';

export function StarCompassMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="15.5" stroke="#EED083" strokeOpacity="0.45" strokeWidth="1.2" />
      <circle cx="18" cy="18" r="10.5" stroke="#7CC4FF" strokeOpacity="0.65" strokeWidth="1" strokeDasharray="2.2 2.5" />
      <path
        d="M18 2.5 L20.8 15.2 L33.5 18 L20.8 20.8 L18 33.5 L15.2 20.8 L2.5 18 L15.2 15.2 Z"
        fill="#EED083"
      />
      <path
        d="M18 8 L19.6 16.4 L28 18 L19.6 19.6 L18 28 L16.4 19.6 L8 18 L16.4 16.4 Z"
        fill="#FFFFFF"
        fillOpacity="0.85"
      />
      <circle cx="18" cy="18" r="2.6" fill="#1D63E8" />
    </svg>
  );
}

export function RpgSectionDivider({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-1" aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#8EBCEB]/70 to-[#C9A14A]" />
      <div className="flex items-center gap-2 text-[#8A6114]">
        <span className="w-1.5 h-1.5 rotate-45 bg-[#C9A14A]" />
        {label && (
          <span className="font-celestial text-[10.5px] font-bold tracking-[0.18em] text-[#8A6114] uppercase">
            {label}
          </span>
        )}
        <span className="w-1.5 h-1.5 rotate-45 bg-[#C9A14A]" />
      </div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#8EBCEB]/70 to-[#C9A14A]" />
    </div>
  );
}

export function ElementLabel({
  attr,
  showHanja = false,
  className = '',
}: {
  attr: ElementAttr;
  showHanja?: boolean;
  className?: string;
}) {
  const e = ELEMENTS[attr] || ELEMENTS['무'];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${className}`}>
      <span
        className="inline-flex items-center justify-center rounded-full shrink-0 text-[10px] font-bold text-white leading-none shadow-xs"
        style={{
          backgroundColor: e.color,
          width: showHanja ? '18px' : '8px',
          height: showHanja ? '18px' : '8px',
        }}
        aria-hidden="true"
      >
        {showHanja ? e.hanja : ''}
      </span>
      <span className="font-bold" style={{ color: e.deep }}>
        {attr}
      </span>
    </span>
  );
}

/**
 * Radiant Azur Promilia Sky-Sea Floating Citadel & Celestial Astrolabe Hero Vista
 */
export function HeroObservatoryArtwork({ customUrl }: { customUrl?: string }) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [customUrl]);

  if (customUrl && !failed) {
    return (
      <img
        src={customUrl}
        alt="아주르 프로밀리아 아카이브 히어로 배경"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
    );
  }

  return (
    <svg
      viewBox="0 0 1440 540"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ap-sky-sea" x1="0" y1="0" x2="1" y2="0.9">
          <stop offset="0%" stopColor="#082052" />
          <stop offset="34%" stopColor="#1245A8" />
          <stop offset="68%" stopColor="#2A84E3" />
          <stop offset="100%" stopColor="#6EC7F8" />
        </linearGradient>
        <radialGradient id="ap-star-aurora" cx="72%" cy="28%" r="55%">
          <stop offset="0%" stopColor="#D6F2FF" stopOpacity="0.62" />
          <stop offset="44%" stopColor="#5BB3FF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#082052" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ap-gold-sun" cx="78%" cy="46%" r="36%">
          <stop offset="0%" stopColor="#FFF0B8" stopOpacity="0.54" />
          <stop offset="52%" stopColor="#F0C662" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#F0C662" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ap-island-meadow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#6EE7B7" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id="ap-island-rock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5D9BE0" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#14357A" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id="ap-ribbon" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FCE49C" stopOpacity="0" />
          <stop offset="32%" stopColor="#FCE49C" stopOpacity="0.72" />
          <stop offset="68%" stopColor="#BAE6FD" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ap-cloud-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.06" />
        </linearGradient>
      </defs>

      <rect width="1440" height="540" fill="url(#ap-sky-sea)" />
      <rect width="1440" height="540" fill="url(#ap-star-aurora)" />
      <rect width="1440" height="540" fill="url(#ap-gold-sun)" />

      {/* Sweeping Starlight Aurora Ribbons */}
      <path
        d="M-40 342 C 250 218, 520 388, 825 238 C 1065 118, 1265 205, 1490 88"
        fill="none"
        stroke="url(#ap-ribbon)"
        strokeWidth="3.6"
      />
      <path
        d="M-20 370 C 280 256, 540 420, 855 272 C 1095 154, 1280 238, 1490 126"
        fill="none"
        stroke="url(#ap-ribbon)"
        strokeWidth="1.3"
        strokeOpacity="0.78"
      />

      {/* Grand Gilded Celestial Astrolabe (Azur Promilia Starborn Crest) */}
      <g transform="translate(960, 218)">
        <circle r="256" fill="none" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1" />
        <circle r="212" fill="none" stroke="#F9E19A" strokeOpacity="0.46" strokeWidth="1.3" strokeDasharray="8 6" />
        <circle r="166" fill="none" stroke="#BAE6FD" strokeOpacity="0.42" strokeWidth="1" />
        <circle r="118" fill="none" stroke="#F9E19A" strokeOpacity="0.62" strokeWidth="1.4" />
        <circle r="68" fill="none" stroke="#FFFFFF" strokeOpacity="0.36" strokeWidth="1" strokeDasharray="3 4" />
        <ellipse rx="244" ry="74" transform="rotate(-17)" fill="none" stroke="#F9E19A" strokeOpacity="0.38" strokeWidth="1.2" />
        <ellipse rx="222" ry="56" transform="rotate(22)" fill="none" stroke="#BAE6FD" strokeOpacity="0.34" strokeWidth="1" />

        {/* Astrolabe Degree Ticks */}
        <line x1="-275" y1="0" x2="275" y2="0" stroke="#E0F2FE" strokeOpacity="0.18" strokeWidth="1" />
        <line x1="0" y1="-275" x2="0" y2="275" stroke="#E0F2FE" strokeOpacity="0.18" strokeWidth="1" />

        {/* 8-Point Starborn Prism */}
        <path
          d="M0 -96 L14 -14 L96 0 L14 14 L0 96 L-14 14 L-96 0 L-14 -14 Z"
          fill="#FFF2BE"
          fillOpacity="0.34"
          stroke="#FFF2BE"
          strokeOpacity="0.88"
          strokeWidth="1.2"
        />
        <path
          d="M0 -54 L9 -9 L54 0 L9 9 L0 54 L-9 9 L-54 0 L-9 -9 Z"
          fill="#FFFFFF"
          fillOpacity="0.48"
        />
        <circle r="11" fill="#FFFDF5" fillOpacity="0.98" />

        {/* Orbiting Star Satellites */}
        <circle cx="-152" cy="-152" r="4.5" fill="#FDE68A" />
        <circle cx="186" cy="-104" r="5" fill="#E0F2FE" />
        <circle cx="162" cy="138" r="4" fill="#FDE68A" />
        <circle cx="-204" cy="68" r="3.5" fill="#FFFFFF" />
      </g>

      {/* Sunlit Floating Sky Sanctuary Islands */}
      <g opacity="0.92">
        {/* Main Floating Citadel Rock */}
        <path
          d="M782 362 Q 860 338 955 344 Q 1028 338 1082 358 L 1018 424 L 960 404 L 908 450 L 854 406 Z"
          fill="url(#ap-island-rock)"
          stroke="#BAE6FD"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        {/* Emerald Sky-Meadow Crown */}
        <path
          d="M784 362 Q 860 334 955 340 Q 1028 334 1080 356 Q 1010 368 932 364 Q 852 366 784 362 Z"
          fill="url(#ap-island-meadow)"
        />
        {/* Ivory & Gold Sanctuary Spires */}
        <path
          d="M892 342 L900 284 L908 342 Z M916 341 L928 258 L940 341 Z M950 342 L957 296 L964 342 Z"
          fill="#FFFDF5"
          fillOpacity="0.72"
        />
        <path
          d="M926 258 L928 244 L930 258 Z"
          fill="#F9E19A"
        />
        {/* Crystal Sky Waterfall */}
        <path
          d="M908 364 L906 478 M915 366 L914 464"
          stroke="#E0F2FE"
          strokeOpacity="0.68"
          strokeWidth="2.4"
          strokeDasharray="7 4"
        />
        {/* Secondary Floating Islet */}
        <path
          d="M1140 310 Q 1185 296 1228 310 L 1196 354 L 1166 338 Z"
          fill="url(#ap-island-rock)"
          stroke="#FFF2BE"
          strokeOpacity="0.34"
          strokeWidth="1"
        />
        <path
          d="M1142 310 Q 1185 294 1226 309 Q 1186 318 1142 310 Z"
          fill="url(#ap-island-meadow)"
          fillOpacity="0.85"
        />
      </g>

      {/* Layered Sunlit Cloud Sea */}
      <path
        d="M0 442 Q 220 368 470 418 T 960 392 T 1440 348 L 1440 540 L 0 540 Z"
        fill="url(#ap-cloud-sea)"
      />
      <path
        d="M0 484 Q 310 426 670 464 T 1440 416 L 1440 540 L 0 540 Z"
        fill="#FFFFFF"
        fillOpacity="0.18"
      />

      {/* Star Constellations & 4-Point Sparkles */}
      <g fill="#FFFFFF">
        <circle cx="150" cy="88" r="1.7" fillOpacity="0.82" />
        <circle cx="290" cy="54" r="1.4" fillOpacity="0.68" />
        <circle cx="480" cy="116" r="2" fillOpacity="0.78" />
        <circle cx="640" cy="68" r="1.5" fillOpacity="0.68" />
        <circle cx="760" cy="138" r="2.2" fillOpacity="0.88" />
        <circle cx="900" cy="58" r="1.7" fillOpacity="0.78" />
        <circle cx="1295" cy="78" r="2" fillOpacity="0.86" />
        <circle cx="1370" cy="168" r="1.6" fillOpacity="0.75" />
        <path
          d="M480 116 L640 68 L760 138 L900 58"
          stroke="#E0F2FE"
          strokeOpacity="0.32"
          strokeWidth="1"
          fill="none"
        />
        <path d="M760 128 L762 136 L770 138 L762 140 L760 148 L758 140 L750 138 L758 136 Z" fill="#FFF0B8" />
        <path d="M1295 69 L1296.8 76.2 L1304 78 L1296.8 79.8 L1295 87 L1293.2 79.8 L1286 78 L1293.2 76.2 Z" fill="#FFFFFF" />
      </g>

      {/* Delicate Gilded Filigree Frame Corners */}
      <g stroke="#F4DA8E" strokeOpacity="0.52" strokeWidth="1.2" fill="none">
        <path d="M22 44 L22 22 L44 22" />
        <path d="M1418 44 L1418 22 L1396 22" />
        <path d="M22 496 L22 518 L44 518" />
        <path d="M1418 496 L1418 518 L1396 518" />
      </g>
    </svg>
  );
}

/**
 * 4 Azur Promilia Sky-Fantasy Sanctuary Portal Scenic Banners
 */
export function PortalArtwork({
  variant,
  customUrl,
  alt,
}: {
  variant: 0 | 1 | 2 | 3;
  customUrl?: string;
  alt: string;
}) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [customUrl]);

  if (customUrl && !failed) {
    return (
      <img
        src={customUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.04]"
      />
    );
  }

  const palettes: [string, string, string, string][] = [
    ['#0C2B68', '#2574DA', '#F7DF94', '#93DBFF'], // Sky Arena Evaluator
    ['#231A62', '#6848C4', '#F7DA8C', '#DDD6FE'], // Celestial Hero Hall
    ['#0B4047', '#1B9685', '#F6DC8C', '#A7F3D0'], // Kibo Meadow Sanctuary
    ['#103066', '#2D76CC', '#F7DF94', '#BAE6FD'], // Star Observatory Solver
  ];
  const [c1, c2, gold, glow] = palettes[variant];

  return (
    <svg viewBox="0 0 600 220" preserveAspectRatio="xMidYMid slice" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id={`ap-p-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
        <radialGradient id={`ap-pg-${variant}`} cx="76%" cy="38%" r="54%">
          <stop offset="0%" stopColor={gold} stopOpacity="0.4" />
          <stop offset="55%" stopColor={glow} stopOpacity="0.18" />
          <stop offset="100%" stopColor={c1} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="220" fill={`url(#ap-p-${variant})`} />
      <rect width="600" height="220" fill={`url(#ap-pg-${variant})`} />

      {/* Subtle Filigree Frame Corner */}
      <path d="M16 32 L16 16 L32 16 M584 32 L584 16 L568 16" stroke={gold} strokeOpacity="0.52" strokeWidth="1.2" fill="none" />

      {variant === 0 && (
        <g transform="translate(462, 98)">
          <circle r="80" fill="none" stroke={gold} strokeOpacity="0.44" strokeWidth="1.2" strokeDasharray="6 5" />
          <circle r="52" fill="none" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="1" />
          <polygon points="0,-58 50,30 -50,30" fill={gold} fillOpacity="0.18" stroke={gold} strokeOpacity="0.88" strokeWidth="1.4" />
          <polygon points="0,58 50,-30 -50,-30" fill="none" stroke={glow} strokeOpacity="0.52" strokeWidth="1" />
          <circle cx="0" cy="-58" r="6.5" fill="#FFF9E0" />
          <circle cx="50" cy="30" r="5" fill={glow} />
          <circle cx="-50" cy="30" r="5" fill={glow} />
          <path d="M0 -22 L4 -4 L22 0 L4 4 L0 22 L-4 4 L-22 0 L-4 -4 Z" fill={gold} fillOpacity="0.88" />
        </g>
      )}

      {variant === 1 && (
        <g transform="translate(465, 98)">
          <circle r="76" fill="none" stroke="#FFFFFF" strokeOpacity="0.26" strokeWidth="1" />
          <polygon points="0,-64 52,0 0,64 -52,0" fill="none" stroke={gold} strokeOpacity="0.72" strokeWidth="1.4" />
          <polygon points="0,-42 34,0 0,42 -34,0" fill={gold} fillOpacity="0.22" stroke="#FFFFFF" strokeOpacity="0.56" strokeWidth="1" />
          <path d="M-38 -18 L-15 8 L0 -30 L15 8 L38 -18 L26 24 L-26 24 Z" fill={gold} fillOpacity="0.48" stroke={gold} strokeOpacity="0.92" strokeWidth="1.3" />
          <circle cx="0" cy="-30" r="4.5" fill="#FFFDF5" />
          <circle cx="-38" cy="-18" r="3" fill={glow} />
          <circle cx="38" cy="-18" r="3" fill={glow} />
        </g>
      )}

      {variant === 2 && (
        <g transform="translate(465, 98)">
          <ellipse rx="82" ry="26" transform="rotate(-18)" fill="none" stroke={gold} strokeOpacity="0.54" strokeWidth="1.3" />
          <ellipse rx="72" ry="22" transform="rotate(24)" fill="none" stroke={glow} strokeOpacity="0.48" strokeWidth="1" strokeDasharray="4 4" />
          <path
            d="M0 -58 C30 -38 40 -6 36 28 C32 48 17 56 0 56 C-17 56 -32 48 -36 28 C-40 -6 -30 -38 0 -58 Z"
            fill="#FFFFFF"
            fillOpacity="0.18"
            stroke={gold}
            strokeOpacity="0.84"
            strokeWidth="1.4"
          />
          <path d="M0 -30 L18 0 L0 30 L-18 0 Z" fill={gold} fillOpacity="0.52" />
          <circle cx="56" cy="-34" r="4.5" fill={glow} />
          <circle cx="-58" cy="24" r="4" fill={gold} />
        </g>
      )}

      {variant === 3 && (
        <g transform="translate(458, 98)">
          <circle r="80" fill="none" stroke="#FFFFFF" strokeOpacity="0.26" strokeWidth="1" />
          <circle r="54" fill="none" stroke={gold} strokeOpacity="0.54" strokeWidth="1.2" strokeDasharray="4 4" />
          <circle r="28" fill="none" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1" />
          <path d="M-64 -26 L-18 -48 L38 -28 L58 20 L8 52 L-48 28 Z" fill={gold} fillOpacity="0.18" stroke={gold} strokeOpacity="0.78" strokeWidth="1.3" />
          <circle cx="-64" cy="-26" r="4.5" fill="#E0F2FE" />
          <circle cx="-18" cy="-48" r="5" fill={gold} />
          <circle cx="38" cy="-28" r="4.5" fill={glow} />
          <circle cx="58" cy="20" r="5" fill={gold} />
          <circle cx="8" cy="52" r="4.5" fill="#E0F2FE" />
          <circle cx="-48" cy="28" r="4.5" fill={glow} />
        </g>
      )}

      {/* Sweeping Sunlit Cloud Horizon */}
      <path d="M0 180 Q 190 132 375 166 T 600 136 L 600 220 L 0 220 Z" fill="#FFFFFF" fillOpacity="0.14" />
    </svg>
  );
}

/**
 * Luminous Subculture RPG Tarot & Elemental Crest Portrait Frame
 * Renders user-uploaded artwork when present, or a vivid astral-elemental RPG emblem card.
 */
export function ArchivalPortrait({
  type,
  item,
  imageUrl,
  variant = 'card',
  hideSubtitle = false,
}: {
  type: 'char' | 'kibo';
  item: Character | Kibo;
  imageUrl?: string;
  variant?: 'stage' | 'card' | 'thumb';
  hideSubtitle?: boolean;
}) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  if (imageUrl && !failed) {
    if (type === 'kibo') {
      return (
        <img
          src={imageUrl}
          alt={item.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full block object-cover object-center ${
            variant === 'stage' ? '' : 'transition-transform duration-300 group-hover:scale-[1.03]'
          }`}
        />
      );
    }

    return (
      <img
        src={imageUrl}
        alt={item.name}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full block object-cover object-[center_16%]"
      />
    );
  }

  const e1 = ELEMENTS[item.mainAttr] || ELEMENTS['무'];
  const subAttr =
    type === 'char'
      ? (item as Character).subAttr
      : (item as Kibo).attrs.length > 1
        ? (item as Kibo).attrs[1]
        : null;
  const e2 = subAttr ? ELEMENTS[subAttr] : null;
  const mono = item.name.replace(/\s+/g, '').slice(0, 2);
  const isThumb = variant === 'thumb';
  const isStage = variant === 'stage';
  const showSubtitle = !isThumb && !isStage && !hideSubtitle;

  if (isThumb) {
    const vbHeight = type === 'kibo' ? 140 : 120;
    const cy = vbHeight / 2;
    return (
      <div
        className="relative w-full h-full flex items-center justify-center overflow-hidden"
        style={{
          background: `radial-gradient(circle at 30% 24%, ${e1.color}56 0%, transparent 66%), linear-gradient(145deg, #102B61 0%, ${e1.deep} 62%, ${e2 ? e2.deep : '#2252A3'} 100%)`,
        }}
        aria-hidden="true"
      >
        <svg viewBox={`0 0 120 ${vbHeight}`} preserveAspectRatio="xMidYMid meet" className="w-full h-full block">
          <rect x="6" y="6" width="108" height={vbHeight - 12} rx="10" fill="none" stroke="#F4DA8E" strokeOpacity="0.52" strokeWidth="1.2" />
          <circle cx="60" cy={cy} r="42" fill="none" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="1" />
          <polygon
            points={`60,${cy - 40} 100,${cy} 60,${cy + 40} 20,${cy}`}
            fill="#FFFFFF"
            fillOpacity="0.96"
            stroke="#D6A94B"
            strokeWidth="1.6"
          />
          <text
            x="60"
            y={cy + 9}
            textAnchor="middle"
            fill="#0F1F3D"
            fontSize="26"
            fontWeight="700"
            fontFamily="Gowun Batang, SUIT Variable, serif"
          >
            {mono}
          </text>
        </svg>
      </div>
    );
  }

  // Dedicated slightly-portrait (11:12) tarot emblem card for Kibo frames
  if (type === 'kibo') {
    return (
      <div
        className="relative w-full h-full flex items-center justify-center overflow-hidden"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${e1.color}68 0%, transparent 64%), linear-gradient(155deg, #0E2759 0%, ${e1.deep} 56%, ${e2 ? e2.deep : '#1D4F9E'} 100%)`,
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 240 262" preserveAspectRatio="xMidYMid slice" className="w-full h-full block">
          <rect
            x="10"
            y="10"
            width="220"
            height="242"
            rx="12"
            fill="none"
            stroke="#F4DA8E"
            strokeOpacity="0.44"
            strokeWidth="1.1"
          />
          <path
            d="M18 32 L18 18 L32 18 M222 32 L222 18 L208 18 M18 230 L18 244 L32 244 M222 230 L222 244 L208 244"
            stroke="#F8E4A6"
            strokeOpacity="0.82"
            strokeWidth="1.4"
            fill="none"
          />
          <path d="M40 50 L42 56 L48 58 L42 60 L40 66 L38 60 L32 58 L38 56 Z" fill="#FFF3C4" fillOpacity="0.68" />
          <path d="M200 46 L201.6 51.4 L207 53 L201.6 54.6 L200 60 L198.4 54.6 L193 53 L198.4 51.4 Z" fill="#FFFFFF" fillOpacity="0.58" />

          <text
            x="24"
            y="230"
            fill="#FFFFFF"
            fillOpacity="0.18"
            fontSize="38"
            fontWeight="700"
            fontFamily="Gowun Batang, serif"
          >
            {e1.hanja}
          </text>
          {e2 && (
            <text
              x="216"
              y="230"
              textAnchor="end"
              fill="#F8E4A6"
              fillOpacity="0.22"
              fontSize="30"
              fontWeight="700"
              fontFamily="Gowun Batang, serif"
            >
              {e2.hanja}
            </text>
          )}

          <g transform="translate(120, 130)">
            <circle r="76" fill="none" stroke="#FFFFFF" strokeOpacity="0.26" strokeWidth="1.1" />
            <circle
              r="62"
              fill="none"
              stroke="#F6DC8C"
              strokeOpacity="0.64"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <line x1="-86" y1="0" x2="86" y2="0" stroke="#F6DC8C" strokeOpacity="0.28" strokeWidth="1" />
            <line x1="0" y1="-86" x2="0" y2="86" stroke="#F6DC8C" strokeOpacity="0.28" strokeWidth="1" />
            <path
              d="M0 -72 L5 -54 L-5 -54 Z M0 72 L5 54 L-5 54 Z M-72 0 L-54 -5 L-54 5 Z M72 0 L54 -5 L54 5 Z"
              fill="#F6DC8C"
              fillOpacity="0.86"
            />
            <polygon
              points="0,-54 54,0 0,54 -54,0"
              fill="#FFFFFF"
              fillOpacity="0.97"
              stroke="#D6A94B"
              strokeWidth="2"
            />
            <polygon
              points="0,-46 46,0 0,46 -46,0"
              fill="none"
              stroke={e1.color}
              strokeOpacity="0.4"
              strokeWidth="1"
            />
            <text
              x="0"
              y={showSubtitle ? 4 : 11}
              textAnchor="middle"
              fill="#0F1F3D"
              fontSize="30"
              fontWeight="700"
              fontFamily="Gowun Batang, SUIT Variable, serif"
            >
              {mono}
            </text>
            {showSubtitle && (
              <text
                x="0"
                y="24"
                textAnchor="middle"
                fill={e1.deep}
                fontSize="10.5"
                fontWeight="700"
                fontFamily="Pretendard Variable, sans-serif"
              >
                {item.name.slice(0, 9)}
              </text>
            )}
          </g>
        </svg>
      </div>
    );
  }

  const centerY = isStage ? 74 : 100;

  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% ${isStage ? '32%' : '42%'}, ${e1.color}68 0%, transparent 62%), linear-gradient(150deg, #0E2759 0%, ${e1.deep} 54%, ${e2 ? e2.deep : '#1D4F9E'} 100%)`,
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full block"
      >
        {/* Gilded RPG Tarot Inner Frame */}
        <rect
          x="10"
          y="10"
          width="300"
          height="180"
          rx="10"
          fill="none"
          stroke="#F4DA8E"
          strokeOpacity="0.44"
          strokeWidth="1.1"
        />
        <path
          d="M18 30 L18 18 L30 18 M302 30 L302 18 L290 18 M18 170 L18 182 L30 182 M302 170 L302 182 L290 182"
          stroke="#F8E4A6"
          strokeOpacity="0.8"
          strokeWidth="1.4"
          fill="none"
        />

        {/* Twinkle Starlight Accents */}
        <path d="M44 46 L46 52 L52 54 L46 56 L44 62 L42 56 L36 54 L42 52 Z" fill="#FFF3C4" fillOpacity="0.68" />
        <path d="M276 42 L277.6 47.4 L283 49 L277.6 50.6 L276 56 L274.4 50.6 L269 49 L274.4 47.4 Z" fill="#FFFFFF" fillOpacity="0.58" />

        {/* Elemental Hanja Crest Watermarks */}
        <text
          x="26"
          y={isStage ? 124 : 174}
          fill="#FFFFFF"
          fillOpacity="0.18"
          fontSize="38"
          fontWeight="700"
          fontFamily="Gowun Batang, serif"
        >
          {e1.hanja}
        </text>
        {e2 && (
          <text
            x="294"
            y={isStage ? 124 : 174}
            textAnchor="end"
            fill="#F8E4A6"
            fillOpacity="0.22"
            fontSize="30"
            fontWeight="700"
            fontFamily="Gowun Batang, serif"
          >
            {e2.hanja}
          </text>
        )}

        {/* Luminous Astral Magic Circle + Heraldic Diamond Shield */}
        <g transform={`translate(160, ${centerY})`}>
          <circle r="76" fill="none" stroke="#FFFFFF" strokeOpacity="0.26" strokeWidth="1.1" />
          <circle
            r="62"
            fill="none"
            stroke="#F6DC8C"
            strokeOpacity="0.64"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <line x1="-88" y1="0" x2="88" y2="0" stroke="#F6DC8C" strokeOpacity="0.28" strokeWidth="1" />
          <line x1="0" y1="-82" x2="0" y2="82" stroke="#F6DC8C" strokeOpacity="0.28" strokeWidth="1" />

          {/* Outer Gold Star Points */}
          <path
            d="M0 -72 L5 -54 L-5 -54 Z M0 72 L5 54 L-5 54 Z M-72 0 L-54 -5 L-54 5 Z M72 0 L54 -5 L54 5 Z"
            fill="#F6DC8C"
            fillOpacity="0.86"
          />

          {/* Pearl-Ivory Emblem Diamond */}
          <polygon
            points="0,-54 54,0 0,54 -54,0"
            fill="#FFFFFF"
            fillOpacity="0.97"
            stroke="#D6A94B"
            strokeWidth="2"
          />
          <polygon
            points="0,-46 46,0 0,46 -46,0"
            fill="none"
            stroke={e1.color}
            strokeOpacity="0.4"
            strokeWidth="1"
          />

          <text
            x="0"
            y={showSubtitle ? 5 : 12}
            textAnchor="middle"
            fill="#0F1F3D"
            fontSize={isStage ? 33 : 31}
            fontWeight="700"
            fontFamily="Gowun Batang, SUIT Variable, serif"
          >
            {mono}
          </text>

          {showSubtitle && (
            <text
              x="0"
              y="26"
              textAnchor="middle"
              fill={e1.deep}
              fontSize="11"
              fontWeight="700"
              fontFamily="Pretendard Variable, sans-serif"
            >
              {item.name.slice(0, 10)}
            </text>
          )}
        </g>
      </svg>
    </div>
  );
}
