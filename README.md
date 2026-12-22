# HoloCard

A digital business card, professional profile and portfolio. Design it on your phone, then share it with a QR code or a link.

- Five templates: Executive, Creative, Technology, Entrepreneur, Minimalist
- A Studio for type, layout, colour, logo, photograph, orientation, sections and motion
- Several cards per person, for different purposes
- QR codes, links and vCard files containing only what the owner has made public
- A contact collection with favourites, search, categories and private meeting notes
- Project case studies with image galleries, and a full-screen presentation mode
- A networking screen with your code, quick actions and "who you met" capture
- Follow-up reminders (with calendar export), tags, history and CSV or vCard export
- Brand kits and downloadable card images
- A guided showcase with fictional people
- Installable, works offline, no account, no analytics, no server

## How sharing works

The link contains a compressed snapshot of the public profile after the `#`, so it is never sent to the web host. Shared cards do not update themselves; a new link does. Photos, logos, background and project images stay on the device unless the owner chooses to add a small photo to a link.

Formats: `1.` (version 1, still readable), `2.` (links) and `Q` (the same data for QR codes). The dictionary in `src/data/codec.ts` is part of the format and must not be edited.

## Develop

```
npm install
npm run dev
npm test
npm run build
npx playwright install chromium   # once
npm run test:e2e                  # tests the build in dist
```

Pushing to `main` runs the unit tests, builds, and runs the browser tests against that build. GitHub Pages is only updated if all of them pass. To check a deployed site, run `E2E_BASE_URL=https://<user>.github.io/holocard/ npm run test:e2e`.
