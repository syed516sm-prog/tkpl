import React from 'react';
import { Medal, ShieldCheck, Trophy } from '@phosphor-icons/react';
import { SponsorLogo, TITLE_SPONSOR_NAME } from './BrandLogo';

/**
 * Dedicated Title Sponsor Spotlight section for Haroon Bajaj.
 * Asymmetric broadcast-style layout pairing the official Haroon Bajaj emblem
 * with clean partnership context and league hierarchy.
 */
export const SponsorSpotlight: React.FC = () => {
  return (
    <section
      aria-label="Official Title Sponsor — Haroon Bajaj"
      className="relative border-b border-white/[0.08] px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-[#071a3d]/95 via-[#06132b]/95 to-[#040c1c]/95 shadow-[0_24px_70px_rgba(0,18,52,0.75)] backdrop-blur-xl">
          {/* Top Signature Tri-Stripe Accent: Bajaj Royal Blue -> Haroon Red -> Championship Gold */}
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#0057b8] via-[#e31b23] to-[#f5b700]"
          />

          {/* Subtle Diagonal Speed-Line Texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(-28deg, rgba(255,255,255,0.6) 0px, rgba(255,255,255,0.6) 1px, transparent 1px, transparent 22px)',
            }}
          />

          {/* Ambient Bajaj Blue & Gold Spotlights */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-20 h-72 w-72 rounded-full bg-[#0057b8]/35 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -bottom-24 h-72 w-72 rounded-full bg-brand-gold/15 blur-3xl"
          />

          <div className="relative grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[1.05fr_1.15fr] lg:gap-12 lg:p-12">
            {/* Left Stage: Official Haroon Bajaj Logo Presentation */}
            <div className="relative flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_90%_80%_at_50%_45%,rgba(0,87,184,0.34),rgba(4,11,24,0.88)_75%)] px-6 py-10 text-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.18)] sm:py-12">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-[10px] font-extrabold tracking-[0.24em] text-brand-yellow uppercase">
                <Medal size={13} weight="fill" className="text-brand-gold" />
                <span>Official Title Sponsor</span>
              </span>

              <div className="mt-6 flex items-center justify-center">
                <SponsorLogo
                  className="h-16 w-auto sm:h-20 md:h-24 drop-shadow-[0_14px_30px_rgba(0,87,184,0.55)]"
                  alt="Haroon Bajaj — Official Title Sponsor of TKPL 2026"
                />
              </div>

              <div className="mt-6 flex items-center gap-3">
                <span className="h-px w-8 bg-gradient-to-r from-transparent to-sky-400/60" aria-hidden="true" />
                <span className="font-display text-xs font-bold tracking-[0.28em] text-sky-200/90 uppercase">
                  Presents TKPL · Season 1
                </span>
                <span className="h-px w-8 bg-gradient-to-l from-transparent to-amber-400/60" aria-hidden="true" />
              </div>
            </div>

            {/* Right Column: Editorial Partnership Copy & Hierarchy */}
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-[#0057b8]/20 px-3.5 py-1 text-[11px] font-bold tracking-[0.22em] text-sky-200 uppercase">
                <ShieldCheck size={14} weight="fill" className="text-sky-400" />
                <span>Title Partnership · Kadapa District</span>
              </div>

              <h2 className="mt-4 font-display text-3xl leading-[0.98] font-black tracking-tight text-white uppercase sm:text-4xl lg:text-5xl text-balance">
                Powered by{' '}
                <span className="brand-text-gradient">{TITLE_SPONSOR_NAME}</span>
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed font-medium text-slate-300 sm:text-base lg:mx-0">
                Proud Title Sponsor of the <strong className="text-white">Guru Lazer Red Hard Tennis Kadapa Premier League</strong>.
                Supporting local tennis-ball cricket talent across New and Old Kadapa — from on-ground
                selection trials and player kits to the franchise mega auction and YouTube Live broadcast.
              </p>

              {/* Structured Partnership Bar (2-col asymmetric info rows, no generic 3-tower cards) */}
              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0057b8]/25 text-sky-300">
                    <Trophy size={17} weight="fill" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.18em] text-brand-muted uppercase">
                      League Title
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      Haroon Bajaj Presents TKPL
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-left">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-400/15 text-brand-yellow">
                    <ShieldCheck size={17} weight="fill" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.18em] text-brand-muted uppercase">
                      Official Format
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      Guru Lazer Red Hard Tennis
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
