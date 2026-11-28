# Design Document

## Overview

The Portfolio_Site is a single static web page built from three files and no dependencies:

- `index.html` — one HTML document containing every section (nav, hero, stats, projects, references, approach, services, contact, footer).
- `styles.css` — one stylesheet. All brand colors are declared once as CSS custom properties (the red/white/gold tokens) and reused everywhere.
- `script.js` — one small script with two responsibilities: the mobile navigation toggle (with `aria-expanded`) and a scroll fade-in using `IntersectionObserver`.

Design decisions that follow directly from the requirements and the "smallest complete solution" constraint:

- **No framework, no build step (12.7).** Plain HTML/CSS and one vanilla-JS file. Nothing is transpiled or bundled; the files are served as authored.
- **Content lives in the HTML (Out of Scope: no data file).** Project text, testimonials, figures, and services are written directly into `index.html`. There is no content model to load, validate, or serialize.
- **Progressive enhancement.** The page is fully readable and navigable with CSS alone. JavaScript only adds the mobile menu toggle and the fade-in. If JS is absent or fails, all content is visible and all links work (11.3, 12.2).
- **Tokens in one place (1.1).** The palette is defined once in `:root` and referenced by variable, so a single edit changes the whole site.

No visual or image assets are specified here; the Owner supplies their own text and images, placed into the HTML and `images/` folder.

## Architecture

```mermaid
graph TD
  B[Browser] --> H[index.html]
  H --> C[styles.css]
  H --> J[script.js]
  H --> I[images/*]
  J -.enhances.-> H
  subgraph Page sections
    Nav --> Hero --> Stats --> Projects --> References --> Approach --> Services --> Contact --> Footer
  end
```

The document is a single scrollable page. Navigation is in-page anchor links (`href="#projects"` etc.) pointing at section `id`s; the browser handles scrolling natively, enhanced by `scroll-behavior: smooth` in CSS (disabled under reduced motion).

Layering:

1. **Structure** — semantic landmarks: `<header>` (contains `<nav>`), `<main>` (contains all content sections), `<footer>`. Each section is a `<section>` with one top-level heading (12.5).
2. **Presentation** — `styles.css`. Mobile-first; media queries at 768px (Mobile_Viewport boundary) and 1024px (Desktop_Viewport) adjust layout.
3. **Behavior** — `script.js`, loaded with `defer`, feature-detecting and attaching the two enhancements.

### Responsive strategy

- Base styles target narrow screens (single-column grids, stacked nav collapsed behind a toggle).
- `@media (min-width: 1024px)` switches the projects grid to 3 columns (5.3), the approach pillars to a 3-across row (7.3), and shows the full nav link list inline.
- Widths use relative units and `max-width` containers so the page never overflows horizontally from 320–2560px (12.1).

## Components and Interfaces

Because this is a static page, "components" are HTML section templates plus two JS functions. The interfaces below are the DOM contracts `script.js` relies on.

### Navigation_Bar (`<header><nav>`)

- Contains the Owner name/logo and a `<ul>` of anchor links to `#projects`, `#approach`, `#services`, `#contact` (2.1).
- A toggle `<button class="nav-toggle" aria-expanded="false" aria-controls="nav-menu">` precedes the menu. It is shown only below 768px via CSS (2.4).
- Fixed to the top with `position: fixed` (2.2); `<main>` gets top padding equal to nav height so content is not hidden.

### Hero_Section (`#hero` / `<section>`)

- Owner name, headline (with at least one `<span class="gold">` word, 3.3), tagline (≤200 chars, 3.1), primary CTA link to `#contact` (3.4), secondary link to `#projects` (3.5).
- `min-height: 90vh` on desktop (3.2). Background Primary_Red (1.3).

### Stats_Section, Projects_Section, References_Section, Approach_Section, Services_Section, Contact_Section, Footer

- **Stats** (`#stats`): 3–4 `.stat` items, each a static number + label (4.1). Background Primary_Red (1.3).
- **Projects** (`#projects`): a `<ul class="projects-grid">` of `.project-card`s, each with `<img alt="…">` (12.4), title, short description, and a link to the project (5.1, 5.2). Grid is 1 column on mobile, 3 on desktop (5.3, 5.4). Card link `:hover`/`:focus-within` shows an Accent_Gold border (5.5). Project images use `loading="lazy"` (12.8).
- **References** (`#references`): a `<ul>` of testimonial items (quote, author name, author role) (6.1); an optional logo row that wraps (6.2), each logo `<img>` with alt text.
- **Approach** (`#approach`): exactly three `.pillar`s, each with a gold icon, title, description (7.1, 7.2); side by side on desktop (7.3).
- **Services** (`#services`): service items (title + ≤300-char description, 8.1) and a list of skill tags (8.2).
- **Contact** (`#contact`): CTA headline, a `mailto:` link, the email address as visible selectable text, and social links (9.1, 9.3). Background Primary_Red (1.3).
- **Footer** (`<footer>`): Owner name, copyright with year, social links (10.1), and a "back to top" link to `#hero` (10.2).

### `script.js` interface

```
initNavToggle():
  - find .nav-toggle and #nav-menu
  - on click: toggle an "open" class on the menu and flip aria-expanded true/false (2.5)

initFadeIn():
  - if prefers-reduced-motion: reduce is set -> do nothing (content already visible) (11.2)
  - else: observe every [data-fade] section with IntersectionObserver;
    on intersect, add class "is-visible" and unobserve
```

Fade-in contract with CSS: `[data-fade]` is visible by default; a `.js-enabled [data-fade]` rule (added by the script setting a class on `<html>`) starts it transparent and translated, and `.is-visible` transitions it in over 400–800ms (11.1). Because the hidden state only applies once the script marks the document JS-enabled, a no-JS or failed-JS load leaves all content visible (11.3).

## Data Models

There is no runtime data model, store, or serialization. The only structured values in the system are the design tokens in `styles.css`:

```css
:root {
  --color-red:   #B3121F; /* Primary_Red */
  --color-white: #FFFFFF; /* White */
  --color-gold:  #C9A227; /* Accent_Gold */
  --color-ink:   #1A1A1A; /* body text on white */
  /* derived role tokens */
  --bg-page: var(--color-white);
  --fade-duration: 600ms; /* within 400–800ms */
}
```

Color role pairings (text-on-background), which the contrast check validates:

| Role | Foreground | Background | Required ratio |
|------|-----------|-----------|----------------|
| Body text on page | `--color-ink` | `--color-white` | ≥ 4.5:1 |
| Body text on hero/stats/contact | `--color-white` | `--color-red` | ≥ 4.5:1 |
| Gold highlight on red | `--color-gold` | `--color-red` | ≥ 3:1 (large text / decorative) |
| Focus outline on white | `--color-gold` | `--color-white` | ≥ 3:1 |

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

This feature is almost entirely static HTML/CSS layout and progressive-enhancement behavior, which is verified by example, edge-case, and static-analysis checks rather than property-based testing. The single requirement that reduces to an input-varying pure function is the WCAG contrast-ratio computation over the palette's color-role pairings. One property captures it.

### Property 1: Every declared color pairing meets its contrast threshold

*For all* text/background role pairings declared in the palette (see the Data Models table), the WCAG 2.x relative-luminance contrast ratio computed from the two token colors is greater than or equal to the ratio required for that pairing's role (4.5:1 for body text, 3:1 for large text and the focus outline).

**Validates: Requirements 1.5, 1.6, 12.3**

## Error Handling

There is no server, input parsing, or persistence, so error handling is about graceful degradation and robust defaults:

- **JavaScript absent or failed (11.3, 12.2):** All content and links work without JS. The fade-in hidden state is applied only after the script marks the document JS-enabled, so a failure leaves every section visible. The mobile menu, when the toggle script has not run, falls back to showing the nav links (CSS default for the no-`js-enabled` state keeps links reachable).
- **Reduced motion (11.2):** `@media (prefers-reduced-motion: reduce)` removes transitions and sets `scroll-behavior: auto`; the fade-in script also no-ops, so content appears immediately.
- **Missing images (12.4):** Every `<img>` carries descriptive `alt` text, so a broken or slow image still conveys meaning.
- **No email client (9.3):** The email address is rendered as visible, selectable text alongside the `mailto:` link so a Visitor can copy it.
- **Unknown/anchor-only links:** In-page anchors target existing section `id`s; there are no external runtime dependencies that can fail to load the core page.

## Testing Strategy

Testing is intentionally light and proportionate to a static, dependency-free page. No framework, runner, or build is introduced beyond one tiny script for the single property.

### Property test (1 property)

- **Contrast ratios** — a small standalone script (`tests/contrast.mjs`, run with `node`) that hard-codes the WCAG relative-luminance formula and iterates the palette role pairings from the Data Models table, asserting each meets its threshold.
  - Library: use a minimal property-based testing library for JavaScript (e.g. `fast-check`) **only if** colors are generated; since the palette is a fixed finite set, the check may instead enumerate all declared pairings exhaustively, which is stronger than sampling. If randomized generation is used (e.g. generating large-text sizes or candidate shades), configure **minimum 100 iterations**.
  - Tag: `// Feature: personal-portfolio-site, Property 1: Every declared color pairing meets its contrast threshold`
  - This is the single automated property test; it is the authoritative check for Requirements 1.5, 1.6, 12.3.

### Example and edge-case checks (manual or lightweight scripted)

- **Structure / accessibility (static):** Validate `index.html` with the W3C validator (or a local HTML lint) and a lightweight accessibility pass (e.g. axe DevTools or Lighthouse) covering: semantic landmarks present (12.5), every `<img>` has `alt` (12.4), `<title>` and `<meta name="description">` present (12.6), single logical heading order (12.5), no framework/CSS-framework/build references (12.7), project images have `loading="lazy"` (12.8).
- **Navigation (example):** Each nav/CTA/back-to-top anchor `href` resolves to an existing section `id` (2.3, 3.4, 3.5, 10.2); the toggle flips `aria-expanded` and shows/hides `#nav-menu` (2.5); the `mailto:` href carries the correct scheme and address (9.2).
- **Responsive (example):** At 320px and 2560px there is no horizontal scroll (12.1); at <768px the nav shows the toggle and stacks cards to one column (2.4, 5.4); at ≥1024px projects are 3 columns (5.3) and pillars are side by side (7.3).
- **Graceful degradation (edge case):** With `prefers-reduced-motion: reduce`, sections are visible with no transition and no smooth scroll (11.2); with JavaScript disabled, all sections are visible and links work (11.3, 12.2).
- **Keyboard (example):** Tab through every interactive element; each is reachable, operable, and shows the Accent_Gold focus outline (12.2, 12.3).

### Why property-based testing is limited here

Per the PBT applicability guidance, UI rendering, layout, responsive breakpoints, and CSS-driven animation are not input-varying pure functions and are better served by static validation, visual inspection, and example-based DOM checks. Only the contrast-ratio computation is a genuine "for all pairings" property, so exactly one property test is specified.
