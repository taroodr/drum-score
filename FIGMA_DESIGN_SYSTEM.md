# Drum Score Lab — Figma Design System Rules

Guidelines for translating Figma designs into this codebase via the Figma MCP.

---

## 1. Framework & Tooling

| Concern | Answer |
|---|---|
| UI Framework | React 19 (App Router, Next.js 16) |
| Language | TypeScript |
| Styling | **Vanilla CSS** — single global file `src/app/globals.css` |
| CSS Framework | None (no Tailwind, no CSS Modules, no Styled Components) |
| Fonts | Google Fonts via `<link>` in layout |
| Build | Next.js + Cloudflare Workers (`@opennextjs/cloudflare`) |

**Rule:** Do not introduce Tailwind, CSS Modules, or any CSS-in-JS library. All styles go into `src/app/globals.css` using the existing token and naming conventions.

---

## 2. Design Tokens

All tokens are CSS custom properties on `:root` / `[data-theme="dark"]` (default) and overridden by `[data-theme="light"]`. Always use `var(--token)` — never hard-code hex values.

### Color Tokens

| Token | Dark value | Light value | Usage |
|---|---|---|---|
| `--paper` | `#1e242c` | `#fbfbf8` | Card / panel background |
| `--paper-edge` | `#30353c` | `#e6e2da` | Borders, dividers |
| `--ink` | `#e9edf3` | `#1b1b1b` | Primary text |
| `--muted` | `#8b94a4` | `#6a6a6a` | Secondary text, disabled |
| `--accent` | `#d85a5a` | `#d14a2b` | CTA buttons, active states |
| `--body-bg` | gradient `#141920→#0f1318` | gradient `#f3f3ee→#ecece6` | `<body>` background |
| `--shadow` | `0 14px 32px rgba(0,0,0,0.4)` | `0 14px 32px rgba(0,0,0,0.08)` | Elevation / depth |

Additional domain-specific colors (drum editor only — do not use in general UI):
- Playback cursor: `#ff6b6b`
- Flam/accent notes: `#ff8c5a`
- Ghost notes: `#999ca2`

### Typography Tokens

| Token | Value |
|---|---|
| `--font-sans` | `"Space Grotesk", "Helvetica Neue", Arial, sans-serif` |
| `--font-mono` | `"JetBrains Mono", "SFMono-Regular", Menlo, Monaco, monospace` |

**Rule:** Use `var(--font-sans)` for all UI text, `var(--font-mono)` for notation/code only.

---

## 3. Typography Scale

```css
h1           { font-size: clamp(28px, 3vw, 40px); }
h2           { font-size: 18px; }
h3           { font-size: 14px; }
.site-logo   { font-size: 18px; font-weight: 700; }
.site-nav    { font-size: 13px; color: var(--muted); }
.eyebrow     { font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; font-weight: 600; color: var(--muted); }
.subtle      { font-size: 14px; color: var(--muted); }
.helper      { font-size: 12px; color: var(--muted); }
body         { font-family: var(--font-sans); color: var(--ink); }
```

---

## 4. Spacing & Layout

No spacing scale tokens — spacing is written as literal pixel values. Common values used throughout the codebase:

| Context | Value |
|---|---|
| Component gap (large) | `28px` |
| Component gap (medium) | `16px` |
| Component gap (small) | `8–14px` |
| Page horizontal padding | `24px` (desktop), `16px` (mobile) |
| Page vertical padding | `40–64px` top, `80px` bottom |
| Border-radius (card) | `12–18px` |
| Border-radius (button) | `8px` (square), `999px` (pill) |
| Border-radius (avatar) | `50%` (circle) |

Max content width: `min(1200px, 100%)` for editor shell, `860px` for legal/content pages.

---

## 5. Component Patterns

### Server vs. Client Components

- **Pages** (`src/app/(en)/`, `src/app/[lang]/`) are **async Server Components** by default.
- **Interactive components** in `src/components/` are all `"use client"`.
- When adding a new UI component from Figma: if it needs `useState` / `useEffect` / event handlers, add `"use client"` at the top; otherwise keep it a server component.

### Existing Components

| File | What it renders |
|---|---|
| `SiteHeader.tsx` | Fixed top nav with logo, nav links, theme toggle, auth |
| `SiteFooter.tsx` | Footer links + language selector dropdown |
| `AuthButton.tsx` | Google sign-in / user avatar button |
| `DrumGrid.tsx` | Full drum notation editor (complex, do not modify lightly) |
| `VerovioViewer.tsx` | Read-only SVG sheet music (wraps Verovio WASM) |
| `AdBanner.tsx` | AdSense display ad (`slot`, `format`, `className` props) |
| `ScoreList.tsx` | Modal list of saved cloud scores |
| `CopyScoreToEditorButton.tsx` | Button that imports MusicXML into the editor |
| `MyScoresPageClient.tsx` | Paginated list of the user's own scores |
| `PublicProfilePageClient.tsx` | Profile edit form |

---

## 6. CSS Class Naming Convention

The project uses a **BEM-inspired flat naming** (no strict BEM syntax, no utility classes):

```
Block:    .site-header  .grid-shell  .content-card  .modal-overlay
Element:  .site-header-inner  .site-logo-icon  .content-card h2
State:    .active  .playing  .ghost  .disabled-link  .measure-start
Utility:  .button-row  .headline-actions  .helper  .subtle  .eyebrow
Domain:   .staff-body  .cell  .playback-bar  .legend-*  .score-*
```

**Rule:** Follow the same flat naming pattern. Do not introduce BEM `__` / `--` separators or utility class libraries.

---

## 7. Button Styles

Three button variants exist in the CSS:

```css
/* Primary CTA — pill shape, accent red, glow shadow */
.cta { background: #d85a5a; border-radius: 999px; font-weight: 700; }

/* Ghost / secondary */
button.ghost { background: transparent; border: 1px solid var(--paper-edge); border-radius: 8px; }

/* Disabled link */
.disabled-link { opacity: 0.4; pointer-events: none; }
```

For new buttons from Figma: map to `.cta` (primary), `button.ghost` (secondary), or a new class following the same pattern.

---

## 8. Card Pattern

```css
.content-card {
  padding: 16px;
  border-radius: 12px;
  border: 1px solid var(--paper-edge);
  background: var(--paper);
  display: grid;
  gap: 8px;
}
```

Use `.content-card` for any content card shown in a grid. Cards live inside `.content-grid` (auto-fit, minmax 250px).

---

## 9. Responsive Breakpoints

| Breakpoint | Applies to |
|---|---|
| `max-width: 480px` | Mobile — hide nav, shrink header, single-column |
| `max-width: 720px` | Tablet — stack controls, simplify grid labels |
| `max-width: 900px` | Large tablet — adjust staff column widths |

**Rule:** Add media queries as overrides at the bottom of `globals.css`, grouped by breakpoint.

---

## 10. Icon System

**No icon library.** The project uses only:
1. **Unicode emojis** for decorative icons (🥁 🌐 ☀️ 🌙)
2. **Inline SVG** only for the Google sign-in button logo
3. **Text characters** (`•`, `x`) for drum notation symbols

**Rule:** When a Figma component uses an icon, use an emoji if available or a minimal inline SVG `<svg>` element. Do not install icon libraries.

---

## 11. Theming

- Theme is stored in `localStorage` as `"dark"` or `"light"`.
- Applied as `data-theme` attribute on `<html>`.
- An inline blocking script in both layouts prevents flash-of-wrong-theme.
- All CSS that changes between themes must be expressed as `var(--token)` **or** scoped under `[data-theme="light"] .class-name { }`.

**Rule:** Any new component must work in both themes. Test both `data-theme` values.

---

## 12. Internationalization

- 21 languages supported, managed via `LanguageProvider` context.
- Translation strings live in `src/lib/i18n.ts`.
- Use the `useLanguage()` hook to get `t("key")` and `locale`.
- Route helpers: `localePath(locale, "/path")` from `src/lib/locales.ts`.
- Both `(en)` and `[lang]` route groups must be updated in parallel for any page change.

---

## 13. Asset Handling

- Static assets: `public/` directory, referenced as `/filename`.
- Open Graph image: `/ogp.svg`.
- External images (user avatars from Google): use `<img>` with `referrerPolicy="no-referrer"` (not Next.js `<Image>` — Firebase/Google avatar URLs are external and unoptimizable).
- No CDN configuration beyond Cloudflare Pages.

---

## 14. Adding a New Component from Figma

1. Create `src/components/MyComponent.tsx`.
2. Add `"use client"` if interactive.
3. Use CSS custom properties for all colors, `var(--font-sans)` for text.
4. Add any new CSS classes to the bottom of `src/app/globals.css`.
5. Include `[data-theme="light"]` overrides if any colors are theme-sensitive.
6. Add responsive rules under the appropriate `@media` breakpoint.
7. If the component appears on both English and localized pages, add it to both `(en)/` and `[lang]/` route files.
