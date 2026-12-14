import React, { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { NAV_ITEMS } from "../data/programmeData";

interface NavbarProps {
  onOpenApplyModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenApplyModal }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("#hero");

  useEffect(() => {
    let sectionTops: Array<{ href: string; top: number }> = [];
    let raf = 0;
    let lastScrolled = false;
    let lastActive = "#hero";

    const measure = () => {
      sectionTops = NAV_ITEMS.map((item) => {
        const el = document.querySelector(item.href) as HTMLElement | null;
        return { href: item.href, top: el ? el.getBoundingClientRect().top + window.scrollY : Infinity };
      });
    };

    const sync = () => {
      const y = window.scrollY;
      const isScrolled = y > 36;
      if (isScrolled !== lastScrolled) {
        lastScrolled = isScrolled;
        setScrolled(isScrolled);
      }
      const mid = y + window.innerHeight * 0.35;
      let nextActive = lastActive;
      for (let i = sectionTops.length - 1; i >= 0; i--) {
        if (sectionTops[i].top <= mid) {
          nextActive = sectionTops[i].href;
          break;
        }
      }
      if (nextActive !== lastActive) {
        lastActive = nextActive;
        setActiveId(nextActive);
      }
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        sync();
      });
    };

    const onLayout = () => {
      measure();
      sync();
    };

    onLayout();
    const ro = new ResizeObserver(onLayout);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("voyage:layout", onLayout);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("voyage:layout", onLayout);
      cancelAnimationFrame(raf);
    };
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
          scrolled
            ? "bg-[#F4F3EE]/96 text-[#0B0B14] border-b border-dashed border-[#0B0B14]/15 shadow-sm"
            : "bg-[#0B0B14]/88 text-white border-b border-dashed border-[#2A2A40]"
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-3.5 md:px-10">
          {/* Brand Lockup — Minimal */}
          <a
            href="#hero"
            onClick={(e) => handleLinkClick(e, "#hero")}
            className="flex items-center group"
            aria-label="ENTNT Home"
          >
            <img
              src="/entntlogo.svg"
              alt="ENTNT"
              className={`h-8 w-auto transition-all duration-300 ${
                scrolled ? "" : "brightness-0 invert"
              }`}
            />
          </a>

          {/* Desktop Links */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className={`roll-btn rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? scrolled
                        ? "bg-[#0B0B14] text-white"
                        : "bg-[#3B31DE] text-white"
                      : scrolled
                        ? "text-[#0B0B14]/70 hover:text-[#0B0B14] hover:bg-[#0B0B14]/5"
                        : "text-white/80 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <span className="roll-track">
                    <span className="roll-primary">{item.label}</span>
                    <span className="roll-secondary" aria-hidden="true">
                      {item.label}
                    </span>
                  </span>
                </a>
              );
            })}
          </nav>

          {/* CTA & Mobile Menu Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenApplyModal}
              className={`roll-btn hidden sm:inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${
                scrolled
                  ? "bg-[#3B31DE] text-white hover:bg-[#0B0B14] shadow-sm"
                  : "bg-[#B9B4FF] text-[#0B0B14] hover:bg-white"
              }`}
            >
              <span className="roll-track">
                <span className="roll-primary">
                  Apply / Portal Info <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
                <span className="roll-secondary" aria-hidden="true">
                  Apply / Portal Info <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              className={`lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                scrolled
                  ? "border-navy-900/20 text-navy-900 hover:bg-brand-light"
                  : "border-white/25 text-white hover:bg-white/10"
              }`}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/95 backdrop-blur-lg pt-20 px-6 pb-8 flex flex-col justify-between lg:hidden overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="space-y-1.5">
            {NAV_ITEMS.map((item, idx) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className="flex items-center justify-between py-3.5 border-b border-dashed border-white/15 text-white text-xl font-display font-bold"
              >
                <span className="flex items-center gap-3">
                  <span className="font-mono-tech text-xs text-brand-cyan">
                    [0{idx + 1}]
                  </span>
                  {item.label}
                </span>
                <ArrowUpRight className="h-5 w-5 text-white/50" />
              </a>
            ))}
          </div>

          <div className="pt-6 space-y-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenApplyModal();
              }}
              className="w-full rounded-2xl bg-brand-yellow py-3.5 px-5 text-navy-950 font-semibold text-base flex items-center justify-center gap-2"
            >
              Explore Application Readiness <ArrowUpRight className="h-4 w-4" />
            </button>
            <p className="text-center text-xs text-white/60 font-mono-tech">
              JAN / FEB 2027 · 10–15 TRAINEES · NO INTERVIEWS
            </p>
          </div>
        </div>
      )}
    </>
  );
};
