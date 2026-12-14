# ENTNT × IIT Madras · Design System (Master)

Source of truth for the marketing site. Built with the UI/UX Pro Max skill:
`--design-system` for "professional career training program university engineering"
returned **Swiss Modernism 2.0** with an *institutional navy + brass accent* palette.
The skill's suggested fonts (EB Garamond / Crimson Text) read too archival for a
student audience, so the headings use the skill's "News Editorial" pairing heading
(Newsreader) and keep Instrument Sans for body (anti-slop: no Inter/Roboto).

## Direction
Nautical chart, not SaaS template: chart-paper background, deep navy "night sea"
sections, one brass accent reserved for the conversion action and pay tickets.

## Colour tokens (`src/styles/index.css`)
| Role | Token | Hex | Use |
|---|---|---|---|
| Primary | `--color-primary` | `#1F5FAD` | links, highlights, active states, focus ring |
| Primary hover / active | `--color-primary-hover` / `-active` | `#194F91` / `#123D73` | |
| Secondary | `--color-secondary` | `#9EC3EA` | accents and highlights on navy |
| Accent (CTA) | `--color-accent` | `#E8B04B` | Apply buttons, pay tickets, voyage ship |
| Accent hover | `--color-accent-hover` | `#D99D33` | |
| Background | `--color-bg` | `#F4F1EA` | chart paper |
| Background tint | `--color-bg-tint` | `#E7EEF6` | alternating light section |
| Surface | `--color-surface` | `#FFFFFF` | cards on paper |
| Ink | `--color-ink` | `#0B1B2E` | headings, dark sections |
| Ink 2 | `--color-ink-2` | `#132A45` | raised surfaces on navy |
| Body | `--color-body` | `#2B3A4D` | body text on light |
| Muted | `--color-muted` | `#5A6778` | muted text on light (≥4.5:1) |
| Muted on dark | `--color-muted-on-dark` | `#A9B6C6` | muted text on navy |
| Border | `--color-border` / `-dark` | `#D9D3C4` / `#22364F` | |
| Evaluation (teal) | — | `#0F7C86` (text `#0B6670`) | Month-2 selection / evaluation only |
| Success / Warning / Error / Info | `--color-success` … | `#2E7D5B` / `#B7791F` / `#C0392B` / `#1F5FAD` | always paired with an icon or text |
| Disabled | `--color-disabled` | `#A9B0BA` | plus `disabled` attribute and opacity 0.45 |

Rules: one brass CTA per view; muted text never below `ink/65` on paper or `white/60` on navy;
no purple; no gradients except the hero underline and voyage line.

## Typography
- Display: **Newsreader** 500–600, optical sizing, `-0.012em`, balanced wrap. Extra-bold classes are clamped to 600.
- Body: **Instrument Sans** 400/500/600, 16px base, line-height 1.5–1.7.
- Labels / data: **JetBrains Mono**, uppercase, wide tracking, 11px minimum.
- Scale: 11 · 12 · 14 · 16 · 18 · 24 · 32 · 44 · 60 · 72.

## Spacing, radius, elevation
- 4/8px rhythm; section padding 80–112px desktop, 64–80px mobile; container 1200px.
- Radius: 12px controls, 16–22px cards, full for pills. One soft shadow level for floating cards only.

## Motion (GSAP)
- Standard tier: reveal 0.4–0.8s `power3.out`, stagger 40–60ms, exits faster than entries.
- Only motion that explains something: voyage ship progress, timeline fill, checkpoint demo.
- Every timeline respects `prefers-reduced-motion`.

## Accessibility
- Visible `:focus-visible` ring (primary on light, brass on navy).
- Body text ≥ 4.5:1, large text ≥ 3:1; minimum text size 11px (labels) / 14px (copy).
- Decorative icons `aria-hidden`; touch targets ≥ 44px on mobile.
