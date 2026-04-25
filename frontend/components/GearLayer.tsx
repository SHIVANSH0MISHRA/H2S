import React from 'react';

// Gear SVG path generator
function gearPath(cx: number, cy: number, outerR: number, innerR: number, teeth: number, toothDepth: number) {
  const points: string[] = [];
  const total = teeth * 4;
  for (let i = 0; i < total; i++) {
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const isOuter = i % 4 < 2;
    const r = isOuter ? outerR + toothDepth : outerR;
    points.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
  }
  return `M ${points.join(' L ')} Z`;
}

export default function GearLayer() {
  return (
    <svg
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 2 }}
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 1440 900"
    >
      <defs>
        {/* Teal gear gradient */}
        <radialGradient id="gTeal" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00d2a0" stopOpacity="0.7"/>
          <stop offset="100%" stopColor="#005540" stopOpacity="0.2"/>
        </radialGradient>
        {/* Amber gear gradient */}
        <radialGradient id="gAmber" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.7"/>
          <stop offset="100%" stopColor="#7c3a00" stopOpacity="0.2"/>
        </radialGradient>
        {/* Dark teal gradient for mid layer */}
        <radialGradient id="gTealDark" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00b88a" stopOpacity="0.5"/>
          <stop offset="100%" stopColor="#002218" stopOpacity="0.1"/>
        </radialGradient>
      </defs>

      {/* ── BOTTOM-RIGHT cluster: large amber + medium teal (locking pair) ── */}
      {/* Large amber gear — bottom right, locking */}
      <g style={{ opacity: 0.35 }}>
        <g className="gear-lock-ccw" style={{ transformOrigin: '1300px 780px' }}>
          <path
            d={gearPath(1300, 780, 130, 80, 14, 18)}
            fill="url(#gAmber)"
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeOpacity="0.5"
          />
          {/* Hub */}
          <circle cx="1300" cy="780" r="38" fill="#020d0f" stroke="#f59e0b" strokeWidth="1.5" strokeOpacity="0.4"/>
          <circle cx="1300" cy="780" r="14" fill="#f59e0b" fillOpacity="0.2" stroke="#f59e0b" strokeWidth="1" strokeOpacity="0.6"/>
        </g>
      </g>

      {/* Medium teal gear meshing with amber — locking clockwise */}
      <g style={{ opacity: 0.45 }}>
        <g className="gear-lock-cw" style={{ transformOrigin: '1130px 740px' }}>
          <path
            d={gearPath(1130, 740, 75, 48, 10, 12)}
            fill="url(#gTeal)"
            stroke="#00d2a0"
            strokeWidth="1.5"
            strokeOpacity="0.6"
          />
          <circle cx="1130" cy="740" r="22" fill="#020d0f" stroke="#00d2a0" strokeWidth="1.5" strokeOpacity="0.5"/>
          <circle cx="1130" cy="740" r="8"  fill="#00d2a0" fillOpacity="0.25" stroke="#00d2a0" strokeWidth="1" strokeOpacity="0.7"/>
        </g>
      </g>

      {/* Small amber gear — continuously spinning, low opacity layer */}
      <g style={{ opacity: 0.3 }} className="gear-pulse">
        <g className="gear-spin-cw" style={{ transformOrigin: '1020px 690px' }}>
          <path
            d={gearPath(1020, 690, 44, 28, 8, 8)}
            fill="url(#gAmber)"
            stroke="#f59e0b"
            strokeWidth="1"
            strokeOpacity="0.45"
          />
          <circle cx="1020" cy="690" r="13" fill="#020d0f" stroke="#f59e0b" strokeWidth="1" strokeOpacity="0.4"/>
        </g>
      </g>

      {/* ── TOP-LEFT cluster: large teal slow spin + small amber ── */}
      <g style={{ opacity: 0.38 }}>
        <g className="gear-spin-cw" style={{ transformOrigin: '120px 100px' }}>
          <path
            d={gearPath(120, 100, 110, 68, 12, 16)}
            fill="url(#gTealDark)"
            stroke="#00d2a0"
            strokeWidth="1.5"
            strokeOpacity="0.4"
          />
          <circle cx="120" cy="100" r="32" fill="#020d0f" stroke="#00d2a0" strokeWidth="1.5" strokeOpacity="0.35"/>
          <circle cx="120" cy="100" r="12" fill="#00d2a0" fillOpacity="0.15" stroke="#00d2a0" strokeWidth="1" strokeOpacity="0.5"/>
        </g>
      </g>

      <g style={{ opacity: 0.42 }}>
        <g className="gear-spin-ccw" style={{ transformOrigin: '278px 90px' }}>
          <path
            d={gearPath(278, 90, 58, 36, 9, 10)}
            fill="url(#gAmber)"
            stroke="#f59e0b"
            strokeWidth="1.2"
            strokeOpacity="0.55"
          />
          <circle cx="278" cy="90" r="17" fill="#020d0f" stroke="#f59e0b" strokeWidth="1.2" strokeOpacity="0.5"/>
          <circle cx="278" cy="90" r="6"  fill="#f59e0b" fillOpacity="0.25" stroke="#f59e0b" strokeWidth="1" strokeOpacity="0.6"/>
        </g>
      </g>

      {/* ── CENTER-LEFT: very large faint teal ghost gear ── */}
      <g style={{ opacity: 0.18 }} className="gear-pulse">
        <g className="gear-spin-cw" style={{ transformOrigin: '-40px 480px' }}>
          <path
            d={gearPath(-40, 480, 200, 130, 18, 25)}
            fill="none"
            stroke="#00d2a0"
            strokeWidth="1.5"
            strokeOpacity="0.8"
          />
          <circle cx="-40" cy="480" r="60" fill="none" stroke="#00d2a0" strokeWidth="1" strokeOpacity="0.5"/>
        </g>
      </g>

      {/* ── BOTTOM-CENTER: medium amber ghost gear ── */}
      <g style={{ opacity: 0.28 }}>
        <g className="gear-spin-ccw" style={{ transformOrigin: '720px 950px' }}>
          <path
            d={gearPath(720, 950, 90, 58, 11, 13)}
            fill="url(#gAmber)"
            stroke="#f59e0b"
            strokeWidth="1.2"
            strokeOpacity="0.4"
          />
          <circle cx="720" cy="950" r="27" fill="#020d0f" stroke="#f59e0b" strokeWidth="1" strokeOpacity="0.4"/>
        </g>
      </g>

      {/* ── TOP-RIGHT: small teal accent gear ── */}
      <g style={{ opacity: 0.5 }}>
        <g className="gear-lock-cw" style={{ transformOrigin: '1380px 80px' }}>
          <path
            d={gearPath(1380, 80, 60, 38, 9, 10)}
            fill="url(#gTeal)"
            stroke="#00d2a0"
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />
          <circle cx="1380" cy="80" r="18" fill="#020d0f" stroke="#00d2a0" strokeWidth="1.5" strokeOpacity="0.6"/>
          <circle cx="1380" cy="80" r="7"  fill="#00d2a0" fillOpacity="0.3"  stroke="#00d2a0" strokeWidth="1" strokeOpacity="0.8"/>
        </g>
      </g>
    </svg>
  );
}
