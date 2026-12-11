import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, GraduationCap, Calendar, Users, Sparkles, Info, Hourglass } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const ELIGIBILITY_ITEMS = [
  "Interested 3rd-year students (Naval Arch & Ocean Eng.)",
  "Ideal cohort: 10–15 trainees",
  "Zero interviews or shortlisting",
  "Everyone starts on the same footing",
  "Merit decided on actual Month 1–2 work",
  "6-month remote format (6th semester)",
];

// 28-point starburst for the foil seal
const burst = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * Math.PI * 2;
    const r = i % 2 ? 44 : 50;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
})();

export const EligibilityCertificateSection: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        // ---------- Certificate: drop-in, signature, seal slam ----------
        const cert = root.querySelector<HTMLElement>("[data-cert]");
        if (cert) {
          const tl = gsap.timeline({ scrollTrigger: { trigger: cert, start: "top 82%", once: true } });
          tl.from(cert, { y: 80, opacity: 0, rotateX: -28, transformPerspective: 1000, duration: 1.1, ease: "expo.out" })
            .from("[data-cert-in]", { y: 14, opacity: 0, duration: 0.5, stagger: 0.09, ease: "power3.out" }, 0.4)
            .fromTo("[data-sign]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" }, 1)
            .fromTo("[data-seal]", { scale: 3.2, opacity: 0, rotation: -60 }, { scale: 1, opacity: 1, rotation: -8, duration: 0.45, ease: "power4.in" }, 1.7)
            .to(cert, { y: 5, duration: 0.07, yoyo: true, repeat: 1 }, 2.1)
            .add(() => {
              const host = root.querySelector<HTMLElement>("[data-confetti]");
              if (!host) return;
              for (let i = 0; i < 22; i++) {
                const c = document.createElement("span");
                const s = 6 + Math.random() * 7;
                c.className = "absolute left-0 top-0 block rounded-[2px]";
                c.style.cssText = `width:${s}px;height:${s * 0.55}px;background:${["#FFD84D", "#B9B4FF", "#3B31DE", "#fff"][i % 4]}`;
                host.appendChild(c);
                const ang = Math.random() * Math.PI * 2;
                const dist = 70 + Math.random() * 130;
                gsap.fromTo(
                  c,
                  { x: 0, y: 0, opacity: 1, rotation: 0 },
                  { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist + 50, rotation: Math.random() * 600, opacity: 0, duration: 1.3 + Math.random() * 0.6, ease: "power2.out", onComplete: () => c.remove() }
                );
              }
            }, 2.1);
          gsap.to("[data-seal-ring]", { rotation: 360, duration: 22, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
          gsap.to("[data-foil]", { xPercent: 420, duration: 2.6, ease: "power1.inOut", repeat: -1, repeatDelay: 2.6, delay: 3 });

          // Pointer tilt
          if (window.matchMedia("(hover: hover)").matches) {
            const rx = gsap.quickTo(cert, "rotationX", { duration: 0.5, ease: "power3" });
            const ry = gsap.quickTo(cert, "rotationY", { duration: 0.5, ease: "power3" });
            gsap.set(cert, { transformPerspective: 1000 });
            const move = (e: PointerEvent) => {
              const r = cert.getBoundingClientRect();
              const nx = (e.clientX - r.left) / r.width - 0.5;
              const ny = (e.clientY - r.top) / r.height - 0.5;
              rx(-ny * 10);
              ry(nx * 12);
              const g = cert.querySelector<HTMLElement>("[data-glare]");
              if (g) g.style.background = `radial-gradient(420px circle at ${(nx + 0.5) * 100}% ${(ny + 0.5) * 100}%, rgba(255,255,255,0.45), transparent 55%)`;
            };
            const leave = () => {
              rx(0);
              ry(0);
              const g = cert.querySelector<HTMLElement>("[data-glare]");
              if (g) g.style.background = "transparent";
            };
            cert.addEventListener("pointermove", move);
            cert.addEventListener("pointerleave", leave);
          }
        }

        // ---------- PPO counter + notes ----------
        const ppo = root.querySelector<HTMLElement>("[data-ppo]");
        if (ppo) {
          const o = { v: 0 };
          gsap.to(o, {
            v: 1200,
            duration: 1.8,
            ease: "power3.out",
            scrollTrigger: { trigger: ppo, start: "top 88%", once: true },
            onUpdate: () => (ppo.textContent = Math.round(o.v).toLocaleString("en-US")),
          });
        }
        gsap.from("[data-note]", { y: 40, opacity: 0, duration: 0.8, stagger: 0.15, ease: "power3.out", scrollTrigger: { trigger: "[data-notes]", start: "top 88%", once: true } });
        gsap.to("[data-hourglass]", { rotation: 180, duration: 1.4, ease: "power2.inOut", repeat: -1, repeatDelay: 1.2 });
        gsap.to("[data-spark]", { rotation: 20, scale: 1.2, duration: 1.1, repeat: -1, yoyo: true, ease: "sine.inOut" });

        // ---------- Eligibility checklist ----------
        gsap.from("[data-join-head] > *", { y: 24, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "[data-join]", start: "top 82%", once: true } });
        const items = gsap.utils.toArray<HTMLElement>("[data-elig]");
        const tl2 = gsap.timeline({ scrollTrigger: { trigger: "[data-elig-list]", start: "top 85%", once: true } });
        items.forEach((it, i) => {
          tl2.from(it, { x: -36, opacity: 0, duration: 0.5, ease: "power3.out" }, i * 0.18);
          tl2.fromTo(it.querySelector("[data-tick]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: "power2.out" }, i * 0.18 + 0.3);
          tl2.fromTo(it.querySelector("[data-tickbg]"), { scale: 0 }, { scale: 1, duration: 0.35, ease: "back.out(3)" }, i * 0.18 + 0.25);
        });

        // ---------- Ticket stub ----------
        const stub = gsap.timeline({ scrollTrigger: { trigger: "[data-stub]", start: "top 90%", once: true } });
        stub
          .from("[data-stub]", { y: 50, opacity: 0, duration: 0.8, ease: "power3.out" })
          .from("[data-stub-cell]", { y: 14, opacity: 0, duration: 0.4, stagger: 0.12 }, 0.4)
          .fromTo("[data-fee-stamp]", { scale: 3, opacity: 0, rotation: -40 }, { scale: 1, opacity: 1, rotation: -12, duration: 0.4, ease: "power4.in" }, 1);
        gsap.to("[data-fee-stamp]", { scale: 1.06, duration: 1.4, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 2 });
      }, root);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="eligibility" ref={rootRef} className="relative bg-[#F4F3EE] text-[#0B0B14] py-12 md:py-16 blueprint-grid-y overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/3 h-72 w-72 rounded-full bg-[#FFD84D]/35 blur-[100px]" />
      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#3B31DE] tracking-widest uppercase">(08)</span>
            <span data-rule className="h-px w-8 bg-[#3B31DE]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#0B0B14]/65">Certificate &amp; Eligibility</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#0B0B14]/10 px-3 py-1 font-mono-tech text-[11px] font-semibold text-[#0B0B14]">
            <Calendar className="h-3.5 w-3.5 text-[#3B31DE]" /> Expected Start: Jan / Feb 2027
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* LEFT: certificate + PPO */}
          <div className="lg:col-span-7 relative overflow-hidden rounded-[28px] bg-[#0B0B14] text-white p-5 sm:p-7 border border-[#2A2A40] shadow-[0_40px_90px_-40px_rgba(30,24,128,0.9)]">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_85%_0%,rgba(59,49,222,0.5),transparent_70%),radial-gradient(40%_40%_at_0%_100%,rgba(255,216,77,0.12),transparent_70%)]" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#3B31DE]/25 border border-[#3B31DE] px-3 py-0.5 font-mono-tech text-[11px] text-[#B9B4FF]">
                <Award className="h-3.5 w-3.5" /> Completion &amp; Next Steps
              </div>
              <h2 data-gsap-words className="mt-3 font-display font-extrabold text-2xl sm:text-3xl leading-tight">
                Certificates &amp; PPOs
              </h2>

              {/* The certificate */}
              <div className="relative mt-5" style={{ perspective: "1000px" }}>
                <div data-confetti aria-hidden="true" className="pointer-events-none absolute right-[14%] bottom-[18%] z-30 h-0 w-0" />
                <div
                  data-cert
                  className="relative overflow-hidden rounded-xl p-3 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] will-change-transform"
                  style={{ background: "linear-gradient(135deg,#E9C766,#FFF1B8 40%,#C99A06 70%,#F4D77A)" }}
                >
                  <div className="relative rounded-lg bg-[#FFFDF4] px-5 py-6 sm:px-8 sm:py-7 text-[#0B0B14]">
                    {/* guilloche + ornaments */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-lg opacity-60"
                      style={{
                        backgroundImage:
                          "repeating-radial-gradient(circle at 50% 120%, rgba(185,134,11,0.12) 0 1px, transparent 1px 9px), repeating-radial-gradient(circle at 50% -20%, rgba(59,49,222,0.07) 0 1px, transparent 1px 10px)",
                      }}
                    />
                    <div aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-md border border-[#B8860B]/50" />
                    {[
                      "left-3 top-3",
                      "right-3 top-3 rotate-90",
                      "right-3 bottom-3 rotate-180",
                      "left-3 bottom-3 -rotate-90",
                    ].map((c) => (
                      <svg key={c} aria-hidden="true" viewBox="0 0 24 24" className={`absolute h-6 w-6 text-[#B8860B] ${c}`}>
                        <path d="M2 22 V6 C2 3.8 3.8 2 6 2 H22" fill="none" stroke="currentColor" strokeWidth="1.6" />
                        <circle cx="6" cy="6" r="1.6" fill="currentColor" />
                      </svg>
                    ))}

                    <div className="relative text-center">
                      <div data-cert-in className="mx-auto flex w-fit items-center gap-2">
                        <img src="/entntlogo.svg" alt="" className="h-5 w-5" />
                        <span className="font-display font-extrabold tracking-[0.3em] text-sm text-[#1E1880]">ENTNT</span>
                      </div>
                      <div data-cert-in className="mt-3 font-mono-tech text-[10px] uppercase tracking-[0.35em] text-[#B8860B]">Certificate of Completion</div>
                      <h3 data-cert-in className="mt-2 font-display font-extrabold text-2xl sm:text-[30px] leading-tight text-[#0B0B14] flex items-center justify-center gap-2">
                        <GraduationCap className="h-6 w-6 text-[#3B31DE]" /> ENTNT Completion Certificate
                      </h3>
                      <p data-cert-in className="mx-auto mt-2 max-w-md text-[13px] text-[#0B0B14]/70 leading-relaxed">
                        Awarded to every student who completes the full 6-month training programme.
                      </p>

                      <div data-cert-in className="mt-5 flex items-end justify-between gap-4 px-2">
                        <div className="text-left">
                          <svg viewBox="0 0 160 56" className="h-12 w-36" aria-hidden="true">
                            <path
                              data-sign
                              pathLength={1}
                              strokeDasharray="1"
                              strokeDashoffset="1"
                              d="M6 40 C 18 6, 30 56, 44 26 S 62 10, 70 34 S 92 54, 104 22 S 130 40, 154 14"
                              fill="none"
                              stroke="#1E1880"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="h-px w-36 bg-[#0B0B14]/40" />
                          <div className="mt-1 font-mono-tech text-[9px] uppercase tracking-wider text-[#0B0B14]/55">ENTNT Programme Lead</div>
                        </div>

                        {/* Foil seal */}
                        <div data-seal className="relative h-[92px] w-[92px] shrink-0">
                          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full drop-shadow-[0_6px_10px_rgba(120,80,0,0.45)]" aria-hidden="true">
                            <defs>
                              <radialGradient id="sealGold" cx="35%" cy="30%" r="80%">
                                <stop offset="0%" stopColor="#FFF4B8" />
                                <stop offset="55%" stopColor="#FFD84D" />
                                <stop offset="100%" stopColor="#A87800" />
                              </radialGradient>
                              <path id="sealRing" d="M50,50 m-33,0 a33,33 0 1,1 66,0 a33,33 0 1,1 -66,0" />
                            </defs>
                            <polygon points={burst} fill="url(#sealGold)" stroke="#9A7000" strokeWidth="0.8" />
                            <circle cx="50" cy="50" r="38" fill="none" stroke="#9A7000" strokeOpacity="0.6" strokeWidth="0.8" />
                            <g data-seal-ring>
                              <text fontSize="7.2" fontWeight="800" fill="#5E4500" fontFamily="JetBrains Mono, monospace" letterSpacing="1.4">
                                <textPath href="#sealRing" textLength="204" lengthAdjust="spacing">ENTNT ✦ COMPLETION ✦ 6 MONTHS ✦</textPath>
                              </text>
                            </g>
                            <text x="50" y="52" textAnchor="middle" fontSize="20" fontWeight="900" fill="#5E4500" fontFamily="Plus Jakarta Sans, sans-serif">6</text>
                            <text x="50" y="63" textAnchor="middle" fontSize="6" fontWeight="800" fill="#5E4500" fontFamily="JetBrains Mono, monospace" letterSpacing="1">MONTHS</text>
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div data-glare aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-xl" />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
                    <div data-foil className="absolute -inset-y-6 -left-1/3 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
                  </div>
                </div>
              </div>

              {/* PPO + IIT note */}
              <div data-notes className="mt-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
                <div data-note className="sm:col-span-3 relative overflow-hidden rounded-2xl border border-[#FFD84D]/50 bg-gradient-to-br from-[#3B31DE] to-[#1E1880] p-4 shadow-[0_20px_50px_-20px_rgba(255,216,77,0.35)]">
                  <span aria-hidden="true" className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#FFD84D]/30 blur-2xl" />
                  <div className="relative flex items-center gap-2 font-display font-bold text-sm text-white">
                    <Sparkles data-spark className="h-4 w-4 text-[#FFD84D] shrink-0" /> $1,200/month Pre-Placement Offers
                  </div>
                  <div className="relative mt-2 font-display font-extrabold text-4xl text-[#FFD84D] tabular-nums leading-none">
                    $<span data-ppo>1,200</span>
                    <span className="ml-1 text-base text-white/70">/month</span>
                  </div>
                  <p className="relative mt-2 text-[12.5px] text-[#B9B4FF] leading-relaxed">Standout performers at Month 6 may receive full-time PPOs at $1,200/month.</p>
                </div>

                <div data-note className="sm:col-span-2 rounded-2xl border border-dashed border-[#B9B4FF]/40 bg-white/[0.04] p-4">
                  <div className="flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-wider text-[#B9B4FF]">
                    <Hourglass data-hourglass className="h-3.5 w-3.5 shrink-0" /> IIT Madras Certificate Note
                  </div>
                  <p className="mt-1.5 text-[12px] text-white/70 leading-relaxed">
                    ENTNT aims to collaborate toward an IIT Madras certificate for next year&apos;s cohort (subject to department/CODE agreement; not guaranteed for this first cohort).
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 font-mono-tech text-[9.5px] text-[#B9B4FF]">
                    <Info className="h-3 w-3" /> not guaranteed · first cohort
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: who can join */}
          <div data-join className="lg:col-span-5 rounded-[28px] bg-white border border-[#0B0B14]/10 p-5 sm:p-7 flex flex-col shadow-[0_30px_70px_-40px_rgba(11,11,20,0.5)]">
            <div data-join-head>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#3B31DE]/10 px-3 py-0.5 font-mono-tech text-[11px] font-semibold text-[#3B31DE]">
                <Users className="h-3.5 w-3.5" /> Who Can Join?
              </div>
              <h2 className="mt-3 font-display font-extrabold text-2xl sm:text-3xl text-[#0B0B14] leading-tight">
                Show up curious. <span className="text-[#3B31DE]">Let your work speak.</span>
              </h2>
              <p className="mt-2 text-[13px] text-[#0B0B14]/70 leading-relaxed">
                No resume screening or interviews—interested third-year students join directly and earn selection through real Month 1–2 output.
              </p>
            </div>

            <ul data-elig-list className="mt-4 space-y-2">
              {ELIGIBILITY_ITEMS.map((item) => (
                <li key={item} data-elig className="flex items-center gap-3 rounded-xl border border-[#0B0B14]/8 bg-[#F4F3EE] px-3.5 py-2.5 text-[13px] font-medium text-[#0B0B14] leading-snug">
                  <span data-tickbg className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3B31DE]">
                    <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden="true">
                      <path data-tick pathLength={1} strokeDasharray="1" strokeDashoffset="0" d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Ticket stub */}
            <div data-stub className="relative mt-5 overflow-hidden rounded-2xl bg-[#0B0B14] text-white">
              <span className="absolute -left-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white" />
              <span className="absolute -right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white" />
              <div className="grid grid-cols-3 divide-x divide-dashed divide-white/20">
                <div data-stub-cell className="px-4 py-4">
                  <div className="font-mono-tech text-[10px] uppercase text-[#8A8AA0]">Duration</div>
                  <div className="mt-0.5 font-display font-extrabold text-lg">6 Months</div>
                </div>
                <div data-stub-cell className="px-4 py-4">
                  <div className="font-mono-tech text-[10px] uppercase text-[#8A8AA0]">Start</div>
                  <div className="mt-0.5 font-display font-extrabold text-lg">Jan / Feb 2027</div>
                </div>
                <div data-stub-cell className="relative px-4 py-4 bg-[#3B31DE]">
                  <div className="font-mono-tech text-[10px] uppercase text-[#B9B4FF]">Fee</div>
                  <div className="mt-0.5 font-display font-extrabold text-lg">Free (₹0)</div>
                  <span
                    data-fee-stamp
                    aria-hidden="true"
                    className="pointer-events-none absolute right-1 top-1 rotate-[-12deg] rounded-md border-2 border-[#FFD84D] px-1.5 py-0.5 font-display text-[9px] font-extrabold uppercase tracking-widest text-[#FFD84D]"
                  >
                    zero fee
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
