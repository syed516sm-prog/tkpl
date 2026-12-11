import React from 'react';

export const BRAND_LOGO_SRC = '/assets/haroon-bajaj-tkpl-logo.webp';
export const BRAND_LOGO_PNG = '/assets/haroon-bajaj-tkpl-logo.png';
export const BRAND_MARK_SRC = '/assets/haroon-bajaj-tkpl-mark.png';
export const SPONSOR_LOGO_SRC = '/assets/haroon-bajaj-sponsor.webp';
export const SPONSOR_LOGO_PNG = '/assets/haroon-bajaj-sponsor.png';
export const TKPL_EMBLEM_SRC = '/assets/tkpl-emblem.webp';
export const TKPL_EMBLEM_PNG = '/assets/tkpl-emblem.png';
export const ROUND_LOGO_SRC = '/assets/round-logo.webp';
export const ROUND_LOGO_PNG = '/assets/round-logo.png';
export const NR_LOGO_SRC = '/assets/nr-sports-logo.webp';

export const TITLE_SPONSOR_NAME = 'Haroon Bajaj';
export const TITLE_SPONSOR_LABEL = 'Title Sponsor';
export const PRESENTED_BY_LINE = 'Haroon Bajaj Presents TKPL';

interface BrandMarkProps {
  className?: string;
  size?: number;
}

/**
 * Square nav/footer emblem featuring the official Haroon Bajaj × TKPL crest.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ className = '', size = 40 }) => (
  <span
    aria-hidden="true"
    className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
    style={{ width: size, height: size }}
  >
    <img
      src={BRAND_MARK_SRC}
      alt=""
      draggable={false}
      className="h-full w-full rounded-xl object-contain drop-shadow-[0_2px_10px_rgba(0,87,184,0.45)]"
    />
  </span>
);

interface SponsorLogoProps {
  className?: string;
  alt?: string;
}

/**
 * Standalone transparent Haroon Bajaj Title Sponsor lockup.
 */
export const SponsorLogo: React.FC<SponsorLogoProps> = ({
  className = 'h-7 w-auto',
  alt = 'Haroon Bajaj — Official Title Sponsor',
}) => (
  <picture className="inline-flex shrink-0 items-center">
    <source srcSet={SPONSOR_LOGO_SRC} type="image/webp" />
    <img
      src={SPONSOR_LOGO_PNG}
      alt={alt}
      draggable={false}
      className={`object-contain drop-shadow-[0_2px_10px_rgba(0,87,184,0.35)] ${className}`}
    />
  </picture>
);

interface FullBrandLogoProps {
  className?: string;
  alt?: string;
}

/**
 * Official Haroon Bajaj × TKPL full championship crest (transparent WebP + PNG fallback).
 */
export const FullBrandLogo: React.FC<FullBrandLogoProps> = ({
  className = 'w-full',
  alt = 'Haroon Bajaj Presents TKPL — Guru Lazer Red Hard Tennis Kadapa Premier League official logo',
}) => (
  <picture className="block w-full">
    <source srcSet={BRAND_LOGO_SRC} type="image/webp" />
    <img
      src={BRAND_LOGO_PNG}
      alt={alt}
      draggable={false}
      className={className}
    />
  </picture>
);

interface RoundLogoProps {
  className?: string;
  size?: number;
}

/**
 * Official circular emblem for Sultan Sports.
 */
export const RoundLogo: React.FC<RoundLogoProps> = ({ className = '', size = 38 }) => (
  <picture className={`relative inline-flex shrink-0 items-center justify-center ${className}`}>
    <source srcSet={ROUND_LOGO_SRC} type="image/webp" />
    <img
      src={ROUND_LOGO_PNG}
      alt="Sultan Sports"
      draggable={false}
      style={{ width: size, height: size }}
      className="rounded-full object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
    />
  </picture>
);

interface NrLogoProps {
  className?: string;
  size?: number;
}

/**
 * Official circular emblem for NR Sports (Vempalli).
 */
export const NrLogo: React.FC<NrLogoProps> = ({ className = '', size = 38 }) => (
  <span
    aria-hidden="true"
    className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
    style={{ width: size, height: size }}
  >
    <img
      src={NR_LOGO_SRC}
      alt="NR Sports"
      draggable={false}
      style={{ width: size, height: size }}
      className="rounded-full object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
    />
  </span>
);

interface BrandWordmarkProps {
  className?: string;
}

export const BrandWordmark: React.FC<BrandWordmarkProps> = ({ className = '' }) => (
  <span className={`font-display leading-none min-w-0 ${className}`}>
    <span className="brand-text-gradient block text-[14px] font-black tracking-[0.14em] uppercase sm:text-[17px] sm:tracking-[0.16em]">
      TKPL
    </span>
    <span className="mt-0.5 block text-[7.5px] font-bold tracking-[0.1em] text-slate-200/90 uppercase whitespace-nowrap sm:mt-1 sm:text-[9px] sm:tracking-[0.2em]">
      Kadapa Premier League
    </span>
  </span>
);
