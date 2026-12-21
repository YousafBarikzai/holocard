# HoloCard

**Your identity, minted.** A mobile-first PWA that turns a profile into a collectible holographic identity card you can tilt, flip, share by QR code and collect.

- 100% client-side. No accounts, no backend, no analytics, no paid APIs.
- Cards are shared as a **compact, versioned snapshot inside the link** (`#/c/1.<payload>`). It is not a live profile.
- Data lives in your browser's `localStorage`. Export/import a JSON backup from **You**.
- **Showcase Mode** (You → Showcase, or "See the demo" on the welcome screen) is a guided 8-step demo with sample people, kept completely separate from real data.

## Stack
React 18 · TypeScript · Vite · Tailwind (UI chrome) · hand-written CSS for the card (CSS 3D, no WebGL) · Zustand (persisted) · `lz-string` + `qrcode` · `vite-plugin-pwa`.

## Develop
```bash
npm install
npm run dev       # http://localhost:5173/holocard/
npm test          # share-codec & sanitising tests
npm run build     # type-check + production build into dist/
```

## Deploy (GitHub Pages)
Push to `main`; `.github/workflows/deploy.yml` builds and publishes. Enable it once under **Settings → Pages → Source: GitHub Actions**. The base path is taken from the repository name automatically.

## Secrets & easter eggs
There is one hidden edition. It rewards patience, not luck: no randomness, no purchases.

## Architecture
```
src/card/        HoloCard renderer (3D shell, foil/glare layers, tilt engine, emblems, edition CSS)
src/editions/    Edition registry
src/reveal/      Cinematic mint reveal + secret-edition unlock sequence
src/features/    Screens: Mint, Card, Studio, Vault, Share, Received, Portfolio, Profile, Showcase
src/data/        Models + sanitising, share codec, stores, samples, backup/import
```
Adding an edition = one registry entry + one `[data-edition=…]` block in `card.css`.

## Privacy
Sharing only includes what you toggle on. Photos are resized and stored on-device and are **never** included in links. Imported/received cards are sanitised (length-clamped, HTML stripped, only `https:`/`mailto:` links kept).
