# DESIGN.md — Asimply

This file is the single source of truth for how Asimply looks. If any other instruction conflicts with it, this file wins. Do not add colors, fonts, effects, or icon styles that are not defined here.

## 1. Brand in one line

Calm, precise, honest. A premium tool for search growth that never overstates what it knows.

The visual idea that makes the site unique: **solid = measured, dashed/hatched = estimated.** Every card, chart, badge and border follows this rule. It mirrors the product's honesty positioning ("Measured vs estimated").

The logo is four L-shaped corner pieces around a plus-shaped gap. That geometry is the site's motif (corner brackets, 2x2 grids, plus-gap cursor).

## 2. Color tokens

Values marked ~ were estimated from a PNG. Replace with exact brand values when available.

| Token | Value | Use |
|---|---|---|
| `--paper` | `#F7F6F4` | Page background |
| `--surface` | `#FFFFFF` | Cards, inputs |
| `--ink` | `#2E1F27` | Text, dark section, solid Measured fills (~) |
| `--muted` | `#6E6670` | Secondary text |
| `--line` | `rgba(46,31,39,0.10)` | Hairlines, card borders |
| `--line-strong` | `rgba(46,31,39,0.24)` | Hover borders, input focus-adjacent |
| `--accent` | `#0A35FF` | Primary CTA fill, active states, focus rings, ONE highlight per section (~) |
| `--accent-hover` | `#0929D6` | Primary CTA hover |
| `--accent-on-dark` | `#6F8BFF` | Blue text/icons on `--ink` backgrounds |
| `--accent-tint` | `rgba(10,53,255,0.12)` | Estimate hatch only |
| `--paper-2` | `#EFEDE8` | Alternate section tint (paper shades only) |

Rules:
- Accent is used only for: primary button fill, active nav/step state, focus rings, and one highlight per section (a single word, a number, or a bracket).
- No other hues anywhere. No success-green, no warning-yellow. Status is expressed with ink, muted, accent, and icons.
- Dark section: `--ink` background, `--paper` text, `--accent-on-dark` for blue.
- No gradients, except: (a) one extremely faint radial paper-to-white glow behind the hero product, (b) the hatch texture for Estimate (see section 8).

## 3. Typography

| Role | Font | Notes |
|---|---|---|
| Headlines | Instrument Serif | Regular weight. ONE italic word per headline. |
| UI + body | Geist | 400/500/600 only |
| Labels, badges, numbers, code | Geist Mono | Uppercase for labels, 0.08em tracking |

Load via Google Fonts (`Instrument Serif` incl. italic, `Geist`, `Geist Mono`). Provide fallbacks: `Georgia, serif` / `system-ui, sans-serif` / `ui-monospace, monospace`.

Scale (desktop → mobile):

| Style | Size | Line-height | Tracking |
|---|---|---|---|
| Display (hero h1) | 96px → 48px | 1.02 | -0.02em |
| H2 | 64px → 36px | 1.05 | -0.02em |
| H3 | 32px → 24px | 1.15 | -0.01em |
| Body large | 18px | 1.6 | 0 |
| Body | 16px | 1.6 | 0 |
| Small | 14px | 1.5 | 0 |
| Mono label | 11-12px | 1.3 | 0.08em, uppercase |
| Big number | 120px → 72px | 1 | -0.03em, serif |

Rules:
- Headings are max ~14 words and break in 2-3 balanced lines (`text-wrap: balance`).
- Italic word: wrap in `<em>`, styled serif italic, same color as the heading (not accent) except in the hero where it may use accent.
- Never use bold serif. Never fake italics.

## 4. Layout

- 12-column grid, max-width 1200px, side padding 24px mobile / 40px desktop.
- Section vertical padding: 120-160px desktop, 72-96px mobile.
- Hairline dividers (`1px solid var(--line)`) between major sections.
- Dot-grid texture (8px pitch, ink at 6%) allowed ONLY behind the hero.
- Breakpoints: 375 / 768 / 1024 / 1440.
- Spacing scale (4px base): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160.

## 5. Shape and depth

- Cards: 24px radius, `1px solid var(--line)`, `--surface` fill. No shadow stacks. One optional shadow only for floating elements (the approval-gate card): `0 24px 48px -24px rgba(46,31,39,0.18)`.
- Inner elements: 16px radius. Inputs: 12px. Buttons and badges: pill (999px).
- Depth comes from borders and tonal paper shades, not blur or glow.
- Glass/blur is allowed in exactly one place: the sticky nav after 80px scroll (paper at 80% + `backdrop-filter: blur(12px)`).

## 6. Components

**Nav.** Pill container, centered, max 960px, 56px tall, `--surface` with hairline border. Logo left, links center, "Log in" (text) and "Start Free" (primary) right. After 80px scroll becomes a full-width sticky bar with blurred paper. Product item opens a mega-menu with four items (SEO audits, AEO readiness, AI visibility, AI Autopilot), each with a Lucide icon, title, one-line description.

**Buttons.** 44px high, pill, 20px horizontal padding, Geist 500 15px.
- Primary: `--accent` fill, white text, trailing white `ArrowRight` icon. Hover: arrow translates 2px right, fill → `--accent-hover`.
- Secondary: transparent, `1px solid var(--ink)`. Hover: fill `--ink` at 4%.
- Text link: ink, underline implemented as a pseudo-element that animates `scaleX` 0→1 from the left.
- Focus: `outline: 2px solid var(--accent); outline-offset: 3px`.

**Badges.** Mono 11px uppercase, 24px high, pill, 10px padding.
- `MEASURED`: solid ink fill, paper text, 6px solid dot at left.
- `ESTIMATE`: transparent, `1px dashed var(--ink)`, ink text, 6px hollow dot.
- `ILLUSTRATIVE EXAMPLE`: transparent, no border, muted text, `CornerBrackets` mini variant.
- Status chips (Pending / Approved / Verified): outlined pill with Lucide icon; Approved/Verified use ink fill.

**Cards.** See section 5. Hover (interactive cards only): translateY(-2px), border → `--line-strong`.

**Inputs.** 48px high, 12px radius, `--surface`, hairline border, focus ring accent. Domain input is joined to the Start Free button inside one pill container on desktop; stacked on mobile.

**Accordion (FAQ).** Row with hairline divider, question in Geist 500 20px, `Plus` icon that rotates to `Minus` state by swapping icons (no spinning). Answer in muted body.

**Tables (comparison).** Sticky header, hairline row dividers, no zebra, mono for numbers, `Check` icon for included features, `Minus` icon (muted) for not included.

**CornerBrackets.** Four 12px L-shaped marks, 1.5px stroke, ink at 40%, positioned at the corners of illustrative cards and the hero workspace mock. They draw in on scroll (see MOTION.md).

**Plus-gap cursor.** On interactive demos only: a 20px plus-shaped outline cursor that replaces the default cursor, ink at 70%. Disabled on touch devices and under reduced-motion.

## 7. Logo mark

Rounded square of four L-shaped pieces (top-left accent, top-right ink, bottom-left ink, bottom-right accent) with a plus-shaped gap. Build as an inline SVG component `<LogoMark />` with `piece` refs so the intro animation can move each piece. Geometry below is **approximate**; swap in the official SVG when available (keep the four `<path>` pieces separate).

```svg
<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Asimply">
  <!-- top-left (accent) -->
  <path data-piece="tl" fill="var(--accent)"
    d="M14 0H115V65H65V115H0V14A14 14 0 0 1 14 0Z"/>
  <!-- top-right (ink) -->
  <path data-piece="tr" fill="var(--ink)"
    d="M125 0H226A14 14 0 0 1 240 14V115H175V65H125Z"/>
  <!-- bottom-left (ink) -->
  <path data-piece="bl" fill="var(--ink)"
    d="M0 125H65V175H115V240H14A14 14 0 0 1 0 226Z"/>
  <!-- bottom-right (accent) -->
  <path data-piece="br" fill="var(--accent)"
    d="M175 125H240V226A14 14 0 0 1 226 240H125V175H175Z"/>
</svg>
```

Variants: `full` (colors), `ink` (all ink), `ghost` (ink at 6% for footer), `on-dark` (accent-on-dark + paper). Minimum size 20px. Clear space = width of the plus gap x 2.

## 8. Signature language: Measured vs Estimate

Apply to every card, chart, bar, table row and badge showing data.

```css
.is-measured {
  border: 1px solid var(--ink);
  background: var(--surface);
}
.is-estimate {
  border: 1px dashed var(--line-strong);
  background-color: var(--surface);
  background-image: repeating-linear-gradient(
    135deg, var(--accent-tint) 0 1px, transparent 1px 8px
  );
}
```

- Measured charts: solid ink bars/lines, solid dots.
- Estimate charts: hatched bars with dashed outline, plus a **variance band** (min-max across 2-5 runs) drawn as a thin range line with end caps. Always label sample count ("3 runs").
- Never show a bare number for an estimate. Always show model, test date, exact prompt, sample count nearby.
- Empty state is "Not measured yet" in mono muted. Never fake data. Sample data is labelled `ILLUSTRATIVE EXAMPLE`.

## 9. Icons

Lucide only (`lucide-react`). `strokeWidth={1.5}`, size 18-20 (24 in feature headers), `currentColor`, never filled, never emoji.

Suggested mapping (swap for the user's chosen icons if provided):

| Use | Icon |
|---|---|
| SEO audits | `ScanSearch` |
| AEO readiness | `MessageSquareQuote` |
| AI visibility | `Radar` |
| AI Autopilot | `Bot` |
| Approval gate | `ShieldCheck` |
| Rollback / diff | `History` |
| Audit log | `ScrollText` |
| Verification | `BadgeCheck` |
| Domain / site | `Globe` |
| JSON-LD | `Braces` |
| Integrations fallback | `Plug` |
| Arrow CTA | `ArrowRight` |
| Accordion | `Plus`, `Minus` |
| Included / not included | `Check`, `Minus` |
| Menu (mobile) | `Menu`, `X` |

## 10. Imagery and illustration

- No stock photos, no 3D blobs, no illustrations with faces.
- The product UI is the hero: build mock screens in HTML/CSS (not images), always labelled `ILLUSTRATIVE EXAMPLE`.
- No fake customer logos, testimonials, ratings or stats. The integrations strip uses real integration names only (Search Console, GA4, Bing Webmaster Tools, WordPress, OpenAI, Gemini, Perplexity) as monochrome ink wordmarks/text with a Lucide fallback.

## 11. Accessibility

- Text contrast >= 4.5:1 (muted on paper must pass; if not, darken `--muted`).
- Visible focus on every interactive element.
- Accordions and tabs use correct ARIA (`aria-expanded`, `aria-controls`, `role="tablist"`).
- One `<h1>` per page, logical h2/h3 order, landmarks (`header`, `nav`, `main`, `footer`).
- Motion obeys `prefers-reduced-motion` (see MOTION.md).
- Hit targets >= 44px on touch.

## 12. Do not

- No purple/blue AI gradients, neon, glassmorphism (except sticky nav), drop-shadow stacks, glow.
- No emoji, no filled icons, no icon-in-colored-circle decoration.
- No more than one accent highlight per section.
- No centered body paragraphs longer than 3 lines.
- No hype words: revolutionary, supercharge, 10x, game-changing, unlock, seamless.
- No invented numbers, testimonials, logos, or awards.
- No second typeface for headlines, no bold serif, no text shadows.

## 13. Tailwind tokens (paste into tailwind.config)

```js
theme: {
  extend: {
    colors: {
      paper: '#F7F6F4', 'paper-2': '#EFEDE8', surface: '#FFFFFF',
      ink: '#2E1F27', muted: '#6E6670',
      accent: { DEFAULT: '#0A35FF', hover: '#0929D6', dark: '#6F8BFF' },
    },
    fontFamily: {
      serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      sans: ['Geist', 'system-ui', 'sans-serif'],
      mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
    },
    borderRadius: { card: '24px', inner: '16px' },
    maxWidth: { page: '1200px' },
    transitionTimingFunction: { asimply: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  },
}
```
