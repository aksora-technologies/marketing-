import React, { useEffect, useRef, useState } from "react";
import { PORTS } from "./ports";

/* Top-of-page voyage bar: the reading progress as a route, with every section as a port and a small ship. */
export const VoyageProgress: React.FC = () => {
  const fillRef = useRef<HTMLDivElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);
  const [stops, setStops] = useState<number[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setStops(
        PORTS.map((p) => {
          const el = document.getElementById(p.id);
          if (!el) return 0;
          const top = el.getBoundingClientRect().top + window.scrollY;
          return Math.min(1, Math.max(0, top / max));
        })
      );
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const p = Math.min(1, Math.max(0, window.scrollY / max));
        if (fillRef.current) fillRef.current.style.transform = `scaleX(${p})`;
        if (shipRef.current) shipRef.current.style.left = `${p * 100}%`;
        const y = window.scrollY + window.innerHeight * 0.35;
        let idx = 0;
        PORTS.forEach((pt, i) => {
          const el = document.getElementById(pt.id);
          if (el && el.getBoundingClientRect().top + window.scrollY <= y) idx = i;
        });
        setCurrent(idx);
      });
    };
    measure();
    onScroll();
    const ro = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[3px]">
      <div className="absolute inset-0 bg-[#B9B4FF]/20" />
      <div
        ref={fillRef}
        className="absolute inset-0 origin-left bg-gradient-to-r from-[#3B31DE] via-[#B9B4FF] to-[#FFD84D]"
        style={{ transform: "scaleX(0)" }}
      />
      {stops.map((s, i) => (
        <span
          key={PORTS[i].id}
          title={PORTS[i].name}
          className="absolute top-1/2 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#0B0B14]/40 transition-colors duration-300"
          style={{ left: `${s * 100}%`, background: i <= current ? "#FFD84D" : "#FFFFFF" }}
        />
      ))}
      <div ref={shipRef} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: "0%" }} title={PORTS[current]?.name}>
        <svg viewBox="0 0 22 10" className="h-[10px] w-[22px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
          <path d="M1 2 H 14 L 21 5 L 14 8 H 1 Z" fill="#FFD84D" stroke="#0B0B14" strokeWidth="0.8" />
          <rect x="3" y="3.4" width="3" height="3.2" rx="0.5" fill="#0B0B14" />
        </svg>
      </div>
    </div>
  );
};
