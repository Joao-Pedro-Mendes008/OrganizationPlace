import React, { useId } from 'react';
import { GitCommitHorizontal, KeyRound, ShieldCheck } from 'lucide-react';
import { useThemeAndA11y } from '../context/ThemeAndA11yContext';

const inks: Record<string, [string, string, string]> = {
  'frame-commit-green': ['#72ffc0', '#108965', '#d2ffdf'],
  'frame-jvm-amber': ['#ff9946', '#c34522', '#fff1a8'],
  'frame-zerotrust-cyan': ['#58e5ff', '#2866b8', '#daffff'],
  'frame-staff-gold': ['#ffd469', '#ab6524', '#fff6c0'],
};

export function FramedAvatar({
  frame,
  size,
  photo,
  initials,
}: {
  frame: string;
  size: number;
  photo?: string;
  initials: string;
}) {
  const { palette } = useThemeAndA11y();
  const id = 'ring' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const [light, shadow, shine] = inks[frame] ?? ['#a1a69e', '#515950', '#c2c7bc'];
  const glow = !!inks[frame];
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-grid',
        placeItems: 'center',
        width: size,
        height: size,
        flexShrink: 0,
      }}
    >
      <span
        style={{
          display: 'grid',
          placeItems: 'center',
          width: '72%',
          height: '72%',
          borderRadius: '50%',
          overflow: 'hidden',
          background: palette.elevated,
          color: palette.text,
          fontSize: size * 0.26,
          fontWeight: 600,
        }}
      >
        {photo ? (
          <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          initials
        )}
      </span>
      <svg
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
        width={size}
        height={size}
        viewBox="0 0 100 100"
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2=".75" y2="1">
            <stop stopColor={shine} />
            <stop offset=".32" stopColor={light} />
            <stop offset=".58" stopColor={shadow} />
            <stop offset=".83" stopColor={light} />
            <stop offset="1" stopColor={shine} />
          </linearGradient>
        </defs>
        <g
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
          stroke={`url(#${id})`}
          style={{ filter: glow ? 'drop-shadow(0 0 ' + size * 0.036 + 'px ' + light + '99)' : undefined }}
        >
          <circle cx="50" cy="50" r="37" strokeWidth={glow ? 3 : 2} />
          {frame === 'frame-commit-green' && (
            <>
              <circle cx="50" cy="50" r="43" stroke={light} strokeWidth="1.6" strokeDasharray="54 13.55" />
              {[0, 90, 180, 270].map((a) => (
                <g key={a} transform={`rotate(${a} 50 50)`}>
                  <path d="M24 20 Q30 7 44 7 H56" stroke={light} strokeWidth="2" />
                  <circle cx="50" cy="7" r="4" fill="#103829" stroke={shine} strokeWidth="2" />
                </g>
              ))}
              <path d="M44 92l4 4 9-9" stroke={shine} strokeWidth="3" />
            </>
          )}
          {frame === 'frame-jvm-amber' &&
            [0, 120, 240].map((a) => (
              <g key={a} transform={`rotate(${a} 50 50)`}>
                <path d="M12 61C-3 26 35-6 72 15" strokeWidth="3" />
                <path d="M10 66C-9 17 54-18 80 24" stroke={light} strokeWidth="1.3" />
                <path d="M23 17l8-8 10 1-11 7z" fill={shine} stroke={light} />
                <circle cx="72" cy="15" r="2.8" fill={shine} stroke="none" />
              </g>
            ))}
          {frame === 'frame-zerotrust-cyan' && (
            <>
              <path d="M50 3L88 17L94 37Q95 80 50 98Q5 80 6 37L12 17Z" strokeWidth="3" />
              {[0, 180].map((a) => (
                <g key={a} transform={`rotate(${a} 50 50)`} stroke={light} strokeWidth="2">
                  <path d="M6 45l10-24 23-12M11 35v-9l9-9h9" />
                  <circle cx="20" cy="17" r="2.5" fill={shine} />
                </g>
              ))}
              <path d="M42 87l8-5 8 5-8 9z" fill="#154765" stroke={shine} strokeWidth="1.6" />
            </>
          )}
          {frame === 'frame-staff-gold' && (
            <>
              <circle cx="50" cy="50" r="41" stroke={light} strokeWidth="1.2" />
              {[1, -1].map((s) => (
                <g key={s} transform={s === 1 ? '' : 'translate(100 0) scale(-1 1)'}>
                  <path d="M51 94Q-12 84 14 22" stroke={light} strokeWidth="2" />
                  {[0, 19, 38, 57, 76].map((a) => (
                    <path
                      key={a}
                      transform={`rotate(${a} 50 50)`}
                      d="M39 92Q28 82 22 85Q28 96 39 92Z"
                      fill={light}
                      stroke={shine}
                      strokeWidth=".8"
                    />
                  ))}
                </g>
              ))}
              <path
                d="M35 4l10 6 5-9 5 9 10-6-5 13Q50 14 40 17Z"
                stroke={shine}
                fill={shadow}
                strokeWidth="1.6"
              />
              <path d="M50 84l7 8-7 7-7-7z" fill={light} stroke={shine} />
            </>
          )}
        </g>
      </svg>
    </span>
  );
}

export function Medal({ badge, size = 30 }: { badge: string; size?: number }) {
  const [Icon, color] =
    badge === 'badge-bug-hunter'
      ? ([ShieldCheck, '#79eabd'] as const)
      : badge === 'badge-e2ee-pioneer'
        ? ([KeyRound, '#c6aeff'] as const)
        : ([GitCommitHorizontal, '#ffc58e'] as const);
  return (
    <span
      aria-hidden
      style={{
        display: 'inline-grid',
        placeItems: 'center',
        flexShrink: 0,
        width: size,
        height: size,
        borderRadius: '50%',
        color,
        background: '#1d2323',
        border: '1px solid ' + color,
        boxShadow: 'inset 0 0 ' + size * 0.25 + 'px ' + color + '70,0 0 9px ' + color + '40',
      }}
    >
      <Icon size={size * 0.62} />
    </span>
  );
}

export function Cover({ banner }: { banner: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '') + 'cover';
  const matrix = banner === 'banner-primer-matrix';
  const tree = banner === 'banner-sql-blueprint';
  const cipher = banner === 'banner-cipher-grid';
  const [bg, ink] = matrix
    ? ['#10392e', '#76edb2']
    : tree
      ? ['#173651', '#8ddcff']
      : cipher
        ? ['#35214b', '#d4adff']
        : ['#303533', '#f6b186'];
  return (
    <svg aria-hidden width="100%" height="100%" style={{ display: 'block', background: bg }}>
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width="144" height="72">
          {matrix ? (
            Array.from({ length: 72 }, (_, i) => (
              <rect
                key={i}
                x={(i % 12) * 12 + 1}
                y={Math.floor(i / 12) * 12 + 1}
                width="9"
                height="9"
                rx="2"
                fill={ink}
                opacity={0.1 + (0.8 * ((i * 37) % 17)) / 17}
              />
            ))
          ) : tree ? (
            <g stroke={ink} fill={bg}>
              <path d="M72 0v30H24v18m48-18h48v18M24 57v9h48v6m48-15v9H72" opacity=".7" />
              {[24, 120, 72].map((x) => (
                <rect key={x} x={x - 17} y={x === 72 ? 6 : 44} width="34" height="12" rx="3" />
              ))}
            </g>
          ) : cipher ? (
            <g stroke={ink} fill="none">
              {[0, 48, 96, 144].map((x) => (
                <g key={x} transform={`translate(${x} 0)`}>
                  <path d="M0 0l24 12v24L0 48l-24-12V12ZM0 48v24M0 8l16 8v16L0 40l-16-8V16Z" opacity=".52" />
                  <path d="M-5 24l5-6 5 6-5 6z" fill={ink} />
                </g>
              ))}
            </g>
          ) : (
            <path d="M0 0L144 72M0 72L144 0M0 36L72 0l72 36-72 36z" stroke={ink} opacity=".4" fill="none" />
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
