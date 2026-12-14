import React from "react";

/* A soft swell between two sections: the upper colour spills over the lower one like water. */
export const WaveEdge: React.FC<{ from: string; to: string; flip?: boolean }> = ({ from, to, flip }) => (
  <div aria-hidden="true" className="relative -my-px h-10 w-full md:h-14" style={{ background: to }}>
    <svg viewBox="0 0 1440 56" preserveAspectRatio="none" className="absolute -top-px left-0 h-[calc(100%+1px)] w-full" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M0 0 H1440 V20 C 1260 54, 1060 6, 860 26 S 460 56, 260 30 S 60 10, 0 24 Z" fill={from} />
    </svg>
  </div>
);
