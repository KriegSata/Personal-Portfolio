# Implementation Plan: Personal Portfolio Site

## Overview

Three hand-written files (`index.html`, `styles.css`, `script.js`) plus one Node contrast check. No framework, no build step, no dependencies.

## Tasks

- [ ] 1. Build the page structure in `index.html`
  - `<title>`, `<meta name="description">`, link `styles.css`, `<script src="script.js" defer>`
  - `<header><nav>` with Owner name, `.nav-toggle` button (`aria-expanded="false"`, `aria-controls="nav-menu"`), and `#nav-menu` links to `#projects`, `#approach`, `#services`, `#contact`
  - `<main>` with sections `#hero`, `#stats`, `#projects`, `#references`, `#approach`, `#services`, `#contact`, each with `data-fade` and one heading in logical order
  - Hero: name, headline with a `<span class="gold">` word, tagline ≤200 chars, CTA to `#contact`, secondary link to `#projects`
  - Stats: 3–4 static number + label items; Projects: `<ul class="projects-grid">` of `.project-card`s (image with `alt` and `loading="lazy"`, title, description, link)
  - References: `<ul>` of quote/name/role items and optional logo row with `alt`; Approach: exactly three `.pillar`s (icon, title, description)
  - Services: title + ≤300-char description items and skill tags; Contact: CTA headline, `mailto:` link, visible email text, social links
  - `<footer>`: Owner name, copyright with year, social links, back-to-top link to `#hero`
  - _Requirements: 2.1, 2.3, 3.1, 3.4, 3.5, 4.1, 5.1, 5.2, 6.1, 6.2, 7.1, 8.1, 8.2, 9.1, 9.2, 9.3, 10.1, 10.2, 12.4, 12.5, 12.6, 12.7, 12.8_

- [ ] 2. Write `styles.css` and the contrast check
  - [ ] 2.1 Implement tokens and responsive layout in `styles.css`
    - `:root` tokens `--color-red`, `--color-white`, `--color-gold`, `--color-ink`, `--fade-duration: 600ms`
    - White page background; red backgrounds for hero, stats, contact; gold for `.gold`, dividers, pillar icons, primary button hover
    - Fixed nav with `main` top padding; mobile-first single column; toggle shown and links collapsed below 768px only when `.js-enabled`; at ≥1024px projects 3 columns, pillars side by side, hero `min-height: 90vh`
    - Gold border on `.project-card:hover`/`:focus-within`; gold `:focus-visible` outline; `max-width` containers, no horizontal overflow
    - `scroll-behavior: smooth`; `.js-enabled [data-fade]` hidden/translated, `.is-visible` transitions in; `prefers-reduced-motion: reduce` removes transitions and smooth scroll
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.2, 2.4, 3.2, 3.3, 5.3, 5.4, 5.5, 6.2, 7.2, 7.3, 11.1, 11.2, 11.3, 12.1, 12.3_

  - [ ]* 2.2 Write property test for color contrast in `tests/contrast.mjs`
    - **Property 1: Every declared color pairing meets its contrast threshold**
    - Enumerate all pairings from the design's Data Models table with the WCAG relative-luminance formula; exit non-zero on failure; run with `node tests/contrast.mjs`
    - **Validates: Requirements 1.5, 1.6, 12.3**

- [ ] 3. Implement `script.js`
  - Add `js-enabled` class to `<html>`
  - `initNavToggle()`: toggle `open` on `#nav-menu` and flip `aria-expanded`
  - `initFadeIn()`: no-op under `prefers-reduced-motion: reduce` or without `IntersectionObserver` (mark all visible); otherwise add `is-visible` on intersect and unobserve
  - _Requirements: 2.5, 11.1, 11.2, 11.3, 12.2_

- [ ] 4. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
  - Manually check: HTML validates, keyboard reachability with gold focus outline, no horizontal scroll at 320px and 2560px, JS-disabled and reduced-motion pages show all content.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Property 1 is the only automated test; the remaining checks are manual, per the design's Testing Strategy

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "3"] },
    { "id": 2, "tasks": ["2.2"] },
    { "id": 3, "tasks": ["4"] }
  ]
}
```
