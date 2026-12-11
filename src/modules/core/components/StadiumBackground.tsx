import React from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * StadiumBackground
 *
 * Haroon Bajaj Presents TKPL — Night Floodlit Stadium Atmosphere:
 * - Deep Stadium Navy radial depth matching the official Haroon Bajaj × TKPL palette
 * - Twin floodlight towers (Bajaj Royal Blue on left, Championship Gold on right)
 * - Subtle sweeping cricket-ball seam arcs & stadium light shafts
 * - Drifting golden & sky-blue stadium sparks
 */
export const StadiumBackground: React.FC = () => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#040b18]"
    >
      {/* 1. Base Deep Stadium Night Navy Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(130%_100%_at_50%_0%,#0d2b63_0%,#07193b_34%,#051026_68%,#030814_100%)]" />

      {/* 2. Subtle Atmospheric Micro-Texture (breaks digital flatness cleanly) */}
      <div
        className="absolute inset-0 opacity-[0.07] mix-blend-screen"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.45) 0.75px, transparent 0.75px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* 3. Subtle Cricket Stadium Seam & Boundary Arcs */}
      <svg
        className="absolute inset-0 h-full w-full opacity-25"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        viewBox="0 0 1440 1800"
      >
        <defs>
          <filter id="seam-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <linearGradient id="seam-glow-1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b95ff" stopOpacity="0.32" />
            <stop offset="50%" stopColor="#f5b700" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.03" />
          </linearGradient>
          <linearGradient id="seam-glow-2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f5b700" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#3b95ff" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        <path
          d="M 1480,120 Q 980,380 720,720 T 60,1400"
          fill="none"
          stroke="rgba(59,149,255,0.10)"
          strokeWidth="30"
          strokeLinecap="round"
          filter="url(#seam-blur)"
        />
        <path
          d="M 1480,120 Q 980,380 720,720 T 60,1400"
          fill="none"
          stroke="url(#seam-glow-1)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 1480,120 Q 980,380 720,720 T 60,1400"
          fill="none"
          stroke="rgba(4, 11, 24, 0.55)"
          strokeWidth="2"
          strokeDasharray="8 6"
        />

        <path
          d="M 800,1850 Q 1100,1500 1380,1100"
          fill="none"
          stroke="url(#seam-glow-2)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 800,1850 Q 1100,1500 1380,1100"
          fill="none"
          stroke="rgba(4, 11, 24, 0.55)"
          strokeWidth="2"
          strokeDasharray="8 6"
        />
      </svg>

      {/* 4. Top-Left Floodlight Tower — Bajaj Royal Blue Spotlight */}
      <div className="absolute -top-16 -left-16 z-0">
        <div className="absolute top-8 left-8 h-32 w-32 rounded-full bg-[#2b86f6] blur-2xl opacity-55" />
        <div
          className={`h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(0,87,184,0.42)_0%,rgba(59,149,255,0.18)_42%,transparent_70%)] blur-[90px] ${
            reduceMotion ? '' : 'animate-stadium-pulse'
          }`}
        />
        <div className="absolute top-10 left-10 flex gap-2 rounded-2xl border border-sky-400/35 bg-[#040b18]/85 p-2 shadow-[0_0_35px_rgba(59,149,255,0.5)] backdrop-blur-md">
          <span className="h-3.5 w-3.5 rounded-full bg-white shadow-[0_0_12px_#3b95ff,0_0_24px_#0057b8]" />
          <span className="h-3.5 w-3.5 rounded-full bg-sky-400 shadow-[0_0_12px_#3b95ff,0_0_24px_#0057b8]" />
          <span className="h-3.5 w-3.5 rounded-full bg-white shadow-[0_0_12px_#3b95ff,0_0_24px_#0057b8]" />
          <span className="h-3.5 w-3.5 rounded-full bg-sky-400 shadow-[0_0_12px_#3b95ff,0_0_24px_#0057b8]" />
        </div>
      </div>

      {/* 5. Top-Right Floodlight Tower — Championship Gold Spotlight */}
      <div className="absolute -top-16 -right-16 z-0">
        <div className="absolute top-8 right-8 h-32 w-32 rounded-full bg-brand-gold blur-2xl opacity-55" />
        <div
          className={`h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(245,183,0,0.28)_0%,rgba(255,212,71,0.14)_42%,transparent_70%)] blur-[90px] ${
            reduceMotion ? '' : 'animate-stadium-pulse-delayed'
          }`}
        />
        <div className="absolute top-10 right-10 flex gap-2 rounded-2xl border border-amber-400/35 bg-[#040b18]/85 p-2 shadow-[0_0_35px_rgba(245,183,0,0.45)] backdrop-blur-md">
          <span className="h-3.5 w-3.5 rounded-full bg-white shadow-[0_0_12px_#ffd447,0_0_24px_#f5b700]" />
          <span className="h-3.5 w-3.5 rounded-full bg-brand-yellow shadow-[0_0_12px_#ffd447,0_0_24px_#f5b700]" />
          <span className="h-3.5 w-3.5 rounded-full bg-white shadow-[0_0_12px_#ffd447,0_0_24px_#f5b700]" />
          <span className="h-3.5 w-3.5 rounded-full bg-brand-yellow shadow-[0_0_12px_#ffd447,0_0_24px_#f5b700]" />
        </div>
      </div>

      {/* 6. Center Overhead Stadium Canopy Glow */}
      <div className="absolute -top-24 left-1/2 h-[660px] w-full max-w-4xl -translate-x-1/2 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(59,149,255,0.22)_0%,rgba(245,183,0,0.10)_50%,transparent_78%)] blur-3xl" />

      {/* 7. Light Shafts */}
      {!reduceMotion && (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="animate-beam-sway absolute -top-12 left-[4%] h-[85vh] w-56 origin-top rotate-[24deg] bg-gradient-to-b from-sky-400/20 via-[#0057b8]/10 to-transparent blur-xl"
            style={{ animationDuration: '14s' }}
          />
          <div
            className="animate-beam-sway absolute -top-12 right-[4%] h-[85vh] w-56 origin-top -rotate-[24deg] bg-gradient-to-b from-amber-400/18 via-brand-gold/8 to-transparent blur-xl"
            style={{ animationDuration: '16s', animationDelay: '-6s' }}
          />
        </div>
      )}

      {/* 8. Mid-Page Ambient Depth Glows */}
      <div className="absolute top-[35%] -left-24 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(0,87,184,0.22)_0%,transparent_70%)] blur-[110px]" />
      <div className="absolute top-[48%] -right-24 h-[540px] w-[540px] rounded-full bg-[radial-gradient(circle,rgba(227,27,35,0.10)_0%,rgba(245,183,0,0.08)_45%,transparent_70%)] blur-[110px]" />

      {/* 9. Bottom Pitch & Trophy Glow */}
      <div className="absolute bottom-0 left-0 right-0 h-[520px] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_110%_70%_at_50%_100%,rgba(0,87,184,0.20)_0%,rgba(245,183,0,0.08)_45%,transparent_80%)] blur-2xl" />
        <div className="absolute bottom-12 left-1/2 h-64 w-[520px] -translate-x-1/2 rounded-full bg-brand-gold/10 blur-3xl" />
      </div>

      {/* 10. Floating Stadium Light Motes */}
      {!reduceMotion && (
        <div className="absolute inset-0 overflow-hidden">
          <span className="stadium-mote absolute top-[18%] left-[20%] h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_12px_#3b95ff]" style={{ animationDuration: '12s' }} />
          <span className="stadium-mote absolute top-[26%] left-[82%] h-2 w-2 rounded-full bg-brand-yellow shadow-[0_0_12px_#ffd447]" style={{ animationDuration: '15s', animationDelay: '-4s' }} />
          <span className="stadium-mote absolute top-[50%] left-[30%] h-2 w-2 rounded-full bg-red-400/80 shadow-[0_0_10px_#e31b23]" style={{ animationDuration: '14s', animationDelay: '-8s' }} />
          <span className="stadium-mote absolute top-[68%] left-[76%] h-2.5 w-2.5 rounded-full bg-sky-300 shadow-[0_0_14px_#3b95ff]" style={{ animationDuration: '16s', animationDelay: '-2s' }} />
          <span className="stadium-mote absolute top-[84%] left-[22%] h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_12px_#f5b700]" style={{ animationDuration: '13s', animationDelay: '-10s' }} />
        </div>
      )}

      {/* 11. Subtle Perimeter Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_55%,rgba(2,6,16,0.72)_100%)]" />
    </div>
  );
};
