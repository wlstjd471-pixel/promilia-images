import React, { useEffect, useState } from 'react';
import { ELEMENTS } from '../data/elements';
import type { Character, ElementAttr, Kibo } from '../types/promilia';
import { getGoogleDriveFallbackUrl, normalizeImageUrl } from '../utils/partyEngine';

interface FireflyParticle {
  id: number;
  left: string;
  bottom: string;
  size: number;
  dur: string;
  delay: string;
  variant: 'firefly-a' | 'firefly-b' | 'firefly-c';
  color: string;
  halo: string;
  haloSoft: string;
  glow: string;
  opacity: number;
}

const HERO_FIREFLIES: FireflyParticle[] = [
  { id: 1, left: '8%', bottom: '18%', size: 4, dur: '11.5s', delay: '0s', variant: 'firefly-a', color: '#FFE7A3', halo: 'rgba(244,196,116,0.65)', haloSoft: 'rgba(242,145,125,0.24)', glow: '12px', opacity: 0.92 },
  { id: 2, left: '16%', bottom: '36%', size: 3, dur: '13.2s', delay: '2.1s', variant: 'firefly-b', color: '#FFD2B5', halo: 'rgba(242,145,125,0.58)', haloSoft: 'rgba(244,196,116,0.20)', glow: '10px', opacity: 0.82 },
  { id: 3, left: '24%', bottom: '12%', size: 5, dur: '10.8s', delay: '4.4s', variant: 'firefly-c', color: '#F4C474', halo: 'rgba(244,196,116,0.70)', haloSoft: 'rgba(255,214,146,0.26)', glow: '14px', opacity: 0.95 },
  { id: 4, left: '34%', bottom: '28%', size: 3, dur: '14.0s', delay: '1.3s', variant: 'firefly-a', color: '#FFF0C2', halo: 'rgba(255,232,163,0.62)', haloSoft: 'rgba(244,196,116,0.22)', glow: '10px', opacity: 0.80 },
  { id: 5, left: '43%', bottom: '16%', size: 4, dur: '12.4s', delay: '5.8s', variant: 'firefly-b', color: '#F4C474', halo: 'rgba(244,196,116,0.66)', haloSoft: 'rgba(242,145,125,0.22)', glow: '12px', opacity: 0.88 },
  { id: 6, left: '51%', bottom: '42%', size: 3, dur: '11.0s', delay: '0.7s', variant: 'firefly-c', color: '#FFC8B4', halo: 'rgba(242,145,125,0.60)', haloSoft: 'rgba(244,196,116,0.20)', glow: '11px', opacity: 0.86 },
  { id: 7, left: '58%', bottom: '20%', size: 5, dur: '12.8s', delay: '3.2s', variant: 'firefly-a', color: '#FFE7A3', halo: 'rgba(244,196,116,0.72)', haloSoft: 'rgba(255,214,146,0.28)', glow: '15px', opacity: 0.96 },
  { id: 8, left: '65%', bottom: '32%', size: 4, dur: '9.8s', delay: '1.8s', variant: 'firefly-b', color: '#FFF0C2', halo: 'rgba(255,232,163,0.64)', haloSoft: 'rgba(244,196,116,0.22)', glow: '12px', opacity: 0.90 },
  { id: 9, left: '72%', bottom: '14%', size: 6, dur: '13.6s', delay: '4.9s', variant: 'firefly-c', color: '#F4C474', halo: 'rgba(244,196,116,0.74)', haloSoft: 'rgba(242,145,125,0.28)', glow: '16px', opacity: 0.95 },
  { id: 10, left: '78%', bottom: '44%', size: 3, dur: '11.4s', delay: '2.7s', variant: 'firefly-a', color: '#FFD2B5', halo: 'rgba(242,145,125,0.58)', haloSoft: 'rgba(244,196,116,0.22)', glow: '10px', opacity: 0.84 },
  { id: 11, left: '84%', bottom: '24%', size: 4, dur: '12.2s', delay: '0.4s', variant: 'firefly-b', color: '#FFE7A3', halo: 'rgba(244,196,116,0.68)', haloSoft: 'rgba(255,214,146,0.26)', glow: '13px', opacity: 0.92 },
  { id: 12, left: '91%', bottom: '38%', size: 3, dur: '14.5s', delay: '6.2s', variant: 'firefly-c', color: '#FFF0C2', halo: 'rgba(255,232,163,0.60)', haloSoft: 'rgba(244,196,116,0.20)', glow: '11px', opacity: 0.82 },
  { id: 13, left: '62%', bottom: '56%', size: 3, dur: '10.6s', delay: '7.1s', variant: 'firefly-a', color: '#F4C474', halo: 'rgba(244,196,116,0.60)', haloSoft: 'rgba(242,145,125,0.18)', glow: '10px', opacity: 0.78 },
  { id: 14, left: '75%', bottom: '62%', size: 4, dur: '13.0s', delay: '3.9s', variant: 'firefly-b', color: '#FFE7A3', halo: 'rgba(244,196,116,0.64)', haloSoft: 'rgba(255,214,146,0.22)', glow: '12px', opacity: 0.84 },
  { id: 15, left: '88%', bottom: '12%', size: 5, dur: '11.8s', delay: '5.3s', variant: 'firefly-a', color: '#FFC8B4', halo: 'rgba(242,145,125,0.64)', haloSoft: 'rgba(244,196,116,0.24)', glow: '14px', opacity: 0.90 },
  { id: 16, left: '47%', bottom: '64%', size: 3, dur: '12.6s', delay: '8.0s', variant: 'firefly-c', color: '#FFF0C2', halo: 'rgba(255,232,163,0.56)', haloSoft: 'rgba(244,196,116,0.18)', glow: '9px', opacity: 0.75 },
];

const AMBIENT_FIREFLIES: FireflyParticle[] = [
  { id: 101, left: '6%', bottom: '14%', size: 4, dur: '15s', delay: '0s', variant: 'firefly-a', color: '#FFE7A3', halo: 'rgba(244,196,116,0.45)', haloSoft: 'rgba(242,145,125,0.14)', glow: '11px', opacity: 0.55 },
  { id: 102, left: '19%', bottom: '48%', size: 3, dur: '17s', delay: '3.2s', variant: 'firefly-b', color: '#FFD2B5', halo: 'rgba(242,145,125,0.42)', haloSoft: 'rgba(244,196,116,0.12)', glow: '9px', opacity: 0.45 },
  { id: 103, left: '33%', bottom: '22%', size: 3, dur: '16s', delay: '6.5s', variant: 'firefly-c', color: '#F4C474', halo: 'rgba(244,196,116,0.44)', haloSoft: 'rgba(255,214,146,0.14)', glow: '10px', opacity: 0.48 },
  { id: 104, left: '54%', bottom: '10%', size: 4, dur: '18s', delay: '1.8s', variant: 'firefly-a', color: '#FFF0C2', halo: 'rgba(255,232,163,0.42)', haloSoft: 'rgba(244,196,116,0.14)', glow: '10px', opacity: 0.46 },
  { id: 105, left: '71%', bottom: '36%', size: 3, dur: '14.5s', delay: '4.7s', variant: 'firefly-b', color: '#F4C474', halo: 'rgba(244,196,116,0.46)', haloSoft: 'rgba(242,145,125,0.14)', glow: '11px', opacity: 0.52 },
  { id: 106, left: '84%', bottom: '18%', size: 4, dur: '16.5s', delay: '2.4s', variant: 'firefly-c', color: '#FFE7A3', halo: 'rgba(244,196,116,0.48)', haloSoft: 'rgba(255,214,146,0.16)', glow: '12px', opacity: 0.56 },
  { id: 107, left: '93%', bottom: '52%', size: 3, dur: '15.5s', delay: '7.8s', variant: 'firefly-a', color: '#FFC8B4', halo: 'rgba(242,145,125,0.42)', haloSoft: 'rgba(244,196,116,0.12)', glow: '9px', opacity: 0.46 },
  { id: 108, left: '42%', bottom: '68%', size: 3, dur: '19s', delay: '5.1s', variant: 'firefly-b', color: '#FFF0C2', halo: 'rgba(255,232,163,0.38)', haloSoft: 'rgba(244,196,116,0.10)', glow: '9px', opacity: 0.42 },
  { id: 109, left: '12%', bottom: '72%', size: 3, dur: '17.5s', delay: '8.9s', variant: 'firefly-c', color: '#F4C474', halo: 'rgba(244,196,116,0.40)', haloSoft: 'rgba(242,145,125,0.12)', glow: '10px', opacity: 0.44 },
  { id: 110, left: '66%', bottom: '76%', size: 4, dur: '16s', delay: '3.6s', variant: 'firefly-a', color: '#FFE7A3', halo: 'rgba(244,196,116,0.44)', haloSoft: 'rgba(255,214,146,0.14)', glow: '11px', opacity: 0.48 },
];

/** Silky GPU-Composited Warm Starlight Firefly Field */
export function FireflyField({ variant = 'hero' }: { variant?: 'hero' | 'ambient' }) {
  const particles = variant === 'hero' ? HERO_FIREFLIES : AMBIENT_FIREFLIES;
  const containerClass =
    variant === 'ambient'
      ? 'fixed inset-0 z-0 overflow-hidden pointer-events-none select-none'
      : 'absolute inset-0 z-[2] overflow-hidden pointer-events-none select-none';

  return (
    <div className={containerClass} aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className={`firefly-orb ${p.variant}`}
          style={{
            left: p.left,
            bottom: p.bottom,
            width: `${p.size}px`,
            height: `${p.size}px`,
            ['--ff-dur' as string]: p.dur,
            ['--ff-delay' as string]: p.delay,
            ['--ff-color' as string]: p.color,
            ['--ff-halo' as string]: p.halo,
            ['--ff-halo-soft' as string]: p.haloSoft,
            ['--ff-glow' as string]: p.glow,
            ['--ff-opacity' as string]: p.opacity,
          }}
        />
      ))}
    </div>
  );
}

/** 2026 Cursor-Tracking Warm Peach-Gold Spotlight Wrapper (Zero React Re-renders) */
export function SpotlightCard({
  as = 'div',
  className = '',
  children,
  onClick,
  type,
  ...rest
}: {
  as?: 'div' | 'button' | 'article';
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  [key: string]: unknown;
}) {
  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  if (as === 'button') {
    return (
      <button
        type={type || 'button'}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        className={`bento-spotlight ${className}`}
        {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {children}
      </button>
    );
  }

  if (as === 'article') {
    return (
      <article
        onClick={onClick}
        onMouseMove={handleMouseMove}
        className={`bento-spotlight ${className}`}
        {...(rest as React.HTMLAttributes<HTMLElement>)}
      >
        {children}
      </article>
    );
  }

  return (
    <div
      onClick={onClick}
      onMouseMove={handleMouseMove}
      className={`bento-spotlight ${className}`}
      {...(rest as React.HTMLAttributes<HTMLDivElement>)}
    >
      {children}
    </div>
  );
}

/** Modern Subculture 4-Point Starlight Emblem (Clean Anime-Game Brand Mark) */
export function StarCompassMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="promiliaStarGrad" x1="6" y1="4" x2="30" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0C4" />
          <stop offset="52%" stopColor="#F4C474" />
          <stop offset="100%" stopColor="#F2917D" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="18" r="14.5" stroke="#F4C474" strokeOpacity="0.28" strokeWidth="1.2" />
      <path
        d="M18 4.5C19.2 12.6 23.4 16.8 31.5 18C23.4 19.2 19.2 23.4 18 31.5C16.8 23.4 12.6 19.2 4.5 18C12.6 16.8 16.8 12.6 18 4.5Z"
        fill="url(#promiliaStarGrad)"
      />
      <circle cx="27.2" cy="9.2" r="1.8" fill="#FFD9B8" />
    </svg>
  );
}

/** Modern Warm Starlight Hairline Section Divider */
export function RpgSectionDivider({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-4 my-1" aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#F4D6B2]/22 to-[#F4C474]/42" />
      {label ? (
        <span className="font-celestial text-[10.5px] font-bold tracking-[0.18em] text-[#E8C58E] uppercase whitespace-nowrap">
          {label}
        </span>
      ) : (
        <span className="w-1.5 h-1.5 rounded-full bg-[#F4C474]" />
      )}
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#F4D6B2]/22 to-[#F4C474]/42" />
    </div>
  );
}

/** High-Contrast Warm-Dark Element Indicator */
export function ElementLabel({
  attr,
  showHanja = false,
}: {
  attr: ElementAttr;
  showHanja?: boolean;
}) {
  const meta = ELEMENTS[attr] || ELEMENTS['무'];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold whitespace-nowrap">
      {showHanja ? (
        <span
          className="inline-flex items-center justify-center w-4.5 h-4.5 rounded-full text-[10px] font-extrabold text-[#161213] shrink-0"
          style={{ backgroundColor: meta.deep }}
        >
          {meta.hanja}
        </span>
      ) : (
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: meta.deep }}
          aria-hidden="true"
        />
      )}
      <span style={{ color: meta.deep }}>{attr}</span>
    </span>
  );
}

/**
 * Clean Empty-Ready Hero Backdrop:
 * - Renders user's uploaded Azur Promilia official illustration full-bleed when `customUrl` is set.
 * - When empty (default), renders a sleek warm velvet-starlight dusk canvas with soft peach-gold bokeh
 *   (NO medieval castle/fantasy artwork) so the drifting fireflies shine and user illustrations drop in cleanly.
 */
export function HeroObservatoryArtwork({ customUrl }: { customUrl?: string }) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'failed'>('primary');
  const resolved = normalizeImageUrl(customUrl || '');
  const fallback = getGoogleDriveFallbackUrl(customUrl || '');

  useEffect(() => {
    setStage('primary');
  }, [resolved]);

  const src =
    stage === 'primary'
      ? resolved
      : stage === 'fallback' && fallback && fallback !== resolved
        ? fallback
        : '';

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
      {src ? (
        <img
          src={src}
          alt="아주르 프로밀리아 메인 배너 일러스트"
          referrerPolicy="no-referrer"
          onError={() => {
            if (stage === 'primary' && fallback && fallback !== resolved) {
              setStage('fallback');
            } else {
              setStage('failed');
            }
          }}
          className="w-full h-full object-cover object-center scale-[1.01]"
        />
      ) : (
        <div
          className="relative w-full h-full"
          style={{
            background: [
              'radial-gradient(ellipse 68% 64% at 78% 26%, rgba(244, 196, 116, 0.20) 0%, rgba(242, 145, 125, 0.09) 38%, transparent 70%)',
              'radial-gradient(ellipse 50% 52% at 22% 84%, rgba(232, 158, 90, 0.13) 0%, transparent 65%)',
              'radial-gradient(ellipse 42% 40% at 62% 72%, rgba(242, 145, 125, 0.10) 0%, transparent 64%)',
              'linear-gradient(135deg, #1B1517 0%, #241B1E 48%, #161214 100%)',
            ].join(', '),
          }}
        >
          {/* Minimal Modern Anime-RPG Starlight Orbit Lines (Subtle & Clean) */}
          <svg
            viewBox="0 0 1440 540"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full opacity-55"
            aria-hidden="true"
          >
            <circle cx="1090" cy="210" r="240" stroke="#F4C474" strokeOpacity="0.11" strokeWidth="1" />
            <circle
              cx="1090"
              cy="210"
              r="165"
              stroke="#F2917D"
              strokeOpacity="0.12"
              strokeWidth="1"
              strokeDasharray="4 8"
            />
            <circle cx="1090" cy="210" r="95" stroke="#FFF0C4" strokeOpacity="0.09" strokeWidth="1" />
            <path
              d="M1090 194C1091.6 203.4 1096.6 208.4 1106 210C1096.6 211.6 1091.6 216.6 1090 226C1088.4 216.6 1083.4 211.6 1074 210C1083.4 208.4 1088.4 203.4 1090 194Z"
              fill="#F4C474"
              fillOpacity="0.30"
            />
            <path
              d="M840 112C840.8 116.5 843.5 119.2 848 120C843.5 120.8 840.8 123.5 840 128C839.2 123.5 836.5 120.8 832 120C836.5 119.2 839.2 116.5 840 112Z"
              fill="#FFD2B5"
              fillOpacity="0.34"
            />
            <path
              d="M1260 326C1260.7 329.8 1263.2 332.3 1267 333C1263.2 333.7 1260.7 336.2 1260 340C1259.3 336.2 1256.8 333.7 1253 333C1256.8 332.3 1259.3 329.8 1260 326Z"
              fill="#FFE7A3"
              fillOpacity="0.30"
            />
          </svg>
        </div>
      )}
    </div>
  );
}

/**
 * Clean Empty-Ready Bento Card Backdrop:
 * - Renders user's uploaded Azur Promilia banner (Banner 2~5) full-bleed with smooth hover zoom.
 * - When empty (default), renders a sleek warm subculture ambient aura canvas ready for user art.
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
  const [stage, setStage] = useState<'primary' | 'fallback' | 'failed'>('primary');
  const resolved = normalizeImageUrl(customUrl || '');
  const fallback = getGoogleDriveFallbackUrl(customUrl || '');

  useEffect(() => {
    setStage('primary');
  }, [resolved]);

  const src =
    stage === 'primary'
      ? resolved
      : stage === 'fallback' && fallback && fallback !== resolved
        ? fallback
        : '';

  const emptyCanvases = [
    // 0: Party Builder — Warm Peach-Gold Starlight
    'radial-gradient(ellipse 75% 70% at 86% 18%, rgba(244, 196, 116, 0.22) 0%, rgba(232, 158, 90, 0.08) 44%, transparent 74%), linear-gradient(145deg, #211A1D 0%, #191416 62%, #151113 100%)',
    // 1: Character Tier List & Dex — Warm Coral-Rose & Champagne
    'radial-gradient(ellipse 75% 70% at 84% 20%, rgba(242, 145, 125, 0.22) 0%, rgba(244, 196, 116, 0.09) 46%, transparent 74%), linear-gradient(145deg, #231A1D 0%, #1A1417 62%, #151113 100%)',
    // 2: Kibo Dex & Genes — Warm Meadow Sage-Gold
    'radial-gradient(ellipse 75% 70% at 84% 20%, rgba(138, 209, 168, 0.18) 0%, rgba(244, 196, 116, 0.10) 46%, transparent 74%), linear-gradient(145deg, #1B1D1B 0%, #181617 62%, #141113 100%)',
    // 3: Auto Formation — Warm Lavender-Peach Starlight
    'radial-gradient(ellipse 75% 70% at 86% 18%, rgba(210, 176, 245, 0.19) 0%, rgba(244, 196, 116, 0.09) 46%, transparent 74%), linear-gradient(145deg, #201A21 0%, #191418 62%, #141113 100%)',
  ];

  const accentColors = ['#F4C474', '#F2917D', '#8AD1A8', '#D9B8F8'];

  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => {
          if (stage === 'primary' && fallback && fallback !== resolved) {
            setStage('fallback');
          } else {
            setStage('failed');
          }
        }}
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
      />
    );
  }

  const accent = accentColors[variant];

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{ background: emptyCanvases[variant] }}
      aria-hidden="true"
    >
      {/* Subtle Modern Subculture Starlight Accent (Zero Medieval Motifs) */}
      <svg
        viewBox="0 0 420 260"
        fill="none"
        preserveAspectRatio="xMaxYMin slice"
        className="w-full h-full opacity-65 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      >
        <circle cx="348" cy="58" r="96" stroke={accent} strokeOpacity="0.16" strokeWidth="1" />
        <circle
          cx="348"
          cy="58"
          r="62"
          stroke={accent}
          strokeOpacity="0.18"
          strokeWidth="1"
          strokeDasharray="3 6"
        />
        <path
          d="M348 44C349.3 51.4 353.6 55.7 361 57C353.6 58.3 349.3 62.6 348 70C346.7 62.6 342.4 58.3 335 57C342.4 55.7 346.7 51.4 348 44Z"
          fill={accent}
          fillOpacity="0.34"
        />
        <circle cx="282" cy="96" r="2" fill={accent} fillOpacity="0.35" />
        <circle cx="388" cy="116" r="1.5" fill="#FFF0C4" fillOpacity="0.35" />
      </svg>
    </div>
  );
}

/**
 * Modern Subculture Portrait Tile:
 * - Preserves full-bleed `object-cover object-top` for all user-uploaded Character & Kibo illustrations!
 * - When empty (default), renders a clean, cute anime-game glass aura tile with soft element glow &
 *   4-point starlight sparkles (zero medieval brackets, zero serif Hanja).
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
  variant?: 'card' | 'thumb' | 'hero';
  hideSubtitle?: boolean;
}) {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'failed'>('primary');
  const resolved = normalizeImageUrl(imageUrl || '');
  const fallback = getGoogleDriveFallbackUrl(imageUrl || '');

  useEffect(() => {
    setStage('primary');
  }, [resolved]);

  const src =
    stage === 'primary'
      ? resolved
      : stage === 'fallback' && fallback && fallback !== resolved
        ? fallback
        : '';

  if (src) {
    return (
      <img
        src={src}
        alt={item.name}
        referrerPolicy="no-referrer"
        onError={() => {
          if (stage === 'primary' && fallback && fallback !== resolved) {
            setStage('fallback');
          } else {
            setStage('failed');
          }
        }}
        className="w-full h-full object-cover object-top block"
      />
    );
  }

  const attrs: ElementAttr[] =
    type === 'char'
      ? [
          (item as Character).mainAttr,
          ...((item as Character).subAttr ? [(item as Character).subAttr as ElementAttr] : []),
        ]
      : ((item as Kibo).attrs || ['무']);
  const m1 = ELEMENTS[attrs[0] || '무'] || ELEMENTS['무'];
  const m2 = attrs[1] ? ELEMENTS[attrs[1]] : null;
  const shortName = item.name.replace(/\s+/g, '').slice(0, 2);

  const isThumb = variant === 'thumb';
  const showFullSubtitle = variant === 'card' && !hideSubtitle;

  return (
    <div
      className="relative w-full h-full overflow-hidden flex items-center justify-center select-none"
      style={{
        background: m2
          ? `radial-gradient(circle at 28% 24%, ${m1.accentBg} 0%, #1C171A 54%, ${m2.accentBg} 100%)`
          : `radial-gradient(circle at 50% 30%, ${m1.accentBg} 0%, #1E181B 60%, #151113 100%)`,
      }}
    >
      <svg
        viewBox="0 0 200 180"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`subGlow-${type}-${item.name}`} cx="50%" cy="44%" r="54%">
            <stop offset="0%" stopColor={m1.deep} stopOpacity="0.28" />
            <stop offset="64%" stopColor="#F4C474" stopOpacity="0.08" />
            <stop offset="100%" stopColor={m1.color} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="200" height="180" fill={`url(#subGlow-${type}-${item.name})`} />

        {/* Soft Modern Halo Ring */}
        <circle
          cx="100"
          cy="86"
          r="52"
          fill="none"
          stroke={m1.deep}
          strokeOpacity="0.28"
          strokeWidth="1.1"
        />
        <circle
          cx="100"
          cy="86"
          r="42"
          fill="#191417"
          fillOpacity="0.82"
          stroke={m1.deep}
          strokeOpacity="0.58"
          strokeWidth="1.4"
        />

        {/* Cute 4-Point Subculture Star Sparkles */}
        {!isThumb && (
          <>
            <path
              d="M148 36C148.9 41.2 151.8 44.1 157 45C151.8 45.9 148.9 48.8 148 54C147.1 48.8 144.2 45.9 139 45C144.2 44.1 147.1 41.2 148 36Z"
              fill="#F4C474"
              fillOpacity="0.62"
            />
            <circle cx="54" cy="48" r="2.2" fill={m1.deep} fillOpacity="0.52" />
            <circle cx="152" cy="130" r="2" fill={m2 ? m2.deep : '#F2917D'} fillOpacity="0.46" />
          </>
        )}

        {/* Crisp Modern Sans Initials */}
        <text
          x="100"
          y={showFullSubtitle ? '87' : '94'}
          textAnchor="middle"
          fill="#FAF4EE"
          fontSize={isThumb ? '29' : '26'}
          fontWeight="800"
          fontFamily="var(--font-sans), sans-serif"
        >
          {shortName}
        </text>

        {showFullSubtitle && (
          <text
            x="100"
            y="108"
            textAnchor="middle"
            fill={m1.deep}
            fontSize="10.5"
            fontWeight="700"
            fontFamily="var(--font-sans), sans-serif"
          >
            {item.name}
          </text>
        )}
      </svg>
    </div>
  );
}
