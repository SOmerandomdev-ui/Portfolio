import { memo } from "react";

// The far side of each orbit appears above the shadow through gravitational lensing.
function orbit(i, moving) {
  const t = i / 31;
  const r = 108 + 182 * t;
  const h = 81 + 45 * t;
  const depth = 9 + 26 * t;
  const path = [
    `M ${-r} 0`,
    `C ${-r} ${-depth} -105 0 -73 ${-h * 0.56}`,
    `C -36 ${-h * 1.16} 36 ${-h * 1.16} 73 ${-h * 0.56}`,
    `C 105 0 ${r} ${-depth} ${r} 0`,
    `C ${r} ${depth} ${-r} ${depth} ${-r} 0 Z`,
  ].join(" ");

  return (
    <g key={i} opacity={(1 - t) ** 1.4} stroke={i < 6 ? "#fff2d4" : "#ffab65"}>
      {!moving ? <path d={path} strokeWidth="2" opacity=".39" /> : (
          <path
            className="accretion-stream"
            d={path}
            pathLength="1000"
            strokeWidth={i % 3 ? 1 : 2}
            strokeDasharray="48 27 4 36 119 86 27 153"
            strokeDashoffset={i * 137}
            style={{ "--orbit-end": i * 137 - 1000, animationDuration: `${8 * (r / 108) ** 1.5}s` }}
          />
      )}
    </g>
  );
}

// Only the moving highlights repaint. Keep the expensive glow on static paths.
const disk = Array.from({ length: 32 }, (_, i) => orbit(i, false));
const streams = Array.from({ length: 16 }, (_, i) => orbit(i * 2, true));

export default memo(function BlackHole() {
  return (
    <div className="home-black-hole" aria-hidden="true">
      <svg viewBox="-320 -200 640 400">
        <g className="disk-glow" transform="rotate(-13)" fill="none" strokeLinecap="round">
          <circle r="72" fill="#010103" stroke="#ffab65" strokeWidth="3" />
          <circle r="70" stroke="#fff4dc" strokeWidth="1.5" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`M -133 4 Q -93 7 -69 43 C -37 ${90 + i * 3} 37 ${90 + i * 3} 69 43 Q 93 7 133 4`}
              stroke="#ffb06e"
              opacity={0.5 - i * 0.08}
              strokeWidth="1.6"
            />
          ))}
          {disk}
        </g>
        <g transform="rotate(-13)" fill="none" strokeLinecap="round">
          {streams}
        </g>
      </svg>
    </div>
  );
});
