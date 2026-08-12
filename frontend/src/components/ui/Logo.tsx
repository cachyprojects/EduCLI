import React from "react";

export default function Logo({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="180 0 440 220" width="440" height="220" className={className} style={style}>
      <defs>
        <filter id="shadow3d" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000000" floodOpacity="0.8"/>
        </filter>
        <filter id="glowHeavy" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="16" result="blur1" />
          <feGaussianBlur stdDeviation="32" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="glowLight" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <linearGradient id="glassEdu" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff"/>
          <stop offset="100%" stopColor="#e2e8f0"/>
        </linearGradient>
        <linearGradient id="neonCLI" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4ade80"/>
          <stop offset="50%" stopColor="#0ea5e9"/>
          <stop offset="100%" stopColor="#a855f7"/>
        </linearGradient>
      </defs>

      <g transform="translate(400, 105)">
        <g fontFamily="system-ui, -apple-system, sans-serif" fontWeight="900" fontSize="110" letterSpacing="-2">
          <text x="-2" y="0" textAnchor="end" dominantBaseline="central" fill="url(#glassEdu)" filter="url(#shadow3d)">Edu</text>
          
          <text x="2" y="0" textAnchor="start" dominantBaseline="central" fill="url(#neonCLI)" filter="url(#glowHeavy)" opacity="0.6">CLI</text>
          <text x="2" y="0" textAnchor="start" dominantBaseline="central" fill="url(#neonCLI)" filter="url(#glowLight)" opacity="0.9">CLI</text>
          <text x="2" y="0" textAnchor="start" dominantBaseline="central" fill="url(#neonCLI)" filter="url(#shadow3d)">CLI</text>
          <text x="2" y="0" textAnchor="start" dominantBaseline="central" fill="#ccfbf1">CLI</text>
        </g>

        <text x="2" y="62" textAnchor="middle" dominantBaseline="central" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="16" fontWeight="700" letterSpacing="12" fill="#9ca3af">E-Dziennik</text>
      </g>
    </svg>
  );
}
