# Pathlight

Pathlight is a responsive STEM exploration site for InnovateHER's Education & Opportunity track. The home route is a full-screen, pinned scroll journey built from the supplied book-to-landscape sequence. Scroll progress maps across 150 optimized 1280×720 WebP frames in `public/assets/book-journey/` for finer, fluid movement. The frames are used directly so the image stays synchronized with scrolling.

## Run locally

1. Install dependencies with `npm ci` (or `npm install`).
2. Start the local site with `npm run dev`.
3. Open `http://127.0.0.1:3000`.

## Checks

- `npm run lint` runs the TypeScript check.
- `npm run build` creates the production build in `dist/`.
- There is no automated test suite configured in `package.json` yet.

## Accounts and privacy

Pathlight supports username/password accounts without email or Google sign-in. Usernames and salted, scrypt-hashed passwords are stored in `data/users.json`; the password itself is never stored. Sessions use an HTTP-only cookie that expires after seven days. Profile details and saved items remain in that browser's local storage and are not synced to the account or another device. The account prompt in My Path explains this limitation.

This file-based account setup is for a locally run prototype. Before public deployment, replace the JSON file with a managed database, set a unique random `SESSION_SECRET`, add HTTPS and account recovery and data deletion flows, and review privacy needs for the intended audience. Career matching is a keyword-based starting point, not an AI assessment. Country links lead to official labour-market sources; Pathlight does not invent career-level figures for countries where matching data is not integrated.

Internal navigation opens separate pages: `/explore`, `/careers`, `/scholarships`, `/opportunities`, and `/my-path`. The Explore profile is saved in this browser and used to rank career pathways. Scholarship deadlines are embedded from DegreeStep, with a direct link fallback.

## Palette

Deep Ink `#101827`, Raised Surface `#19263A`, Card Surface `#22324A`, Primary Text `#F4F5F7`, Secondary Text `#B6C0CD`, Primary Accent `#F0B968`, Secondary Accent `#7CCFD0`, and Borders `#34445A`.

## Reliable career and funding information

Career cards link to official U.S. Bureau of Labor Statistics or O*NET role profiles. Scholarship links are region-aware starting points from official sources. Pathlight does not show live matched awards or invent deadlines; confirm eligibility and dates with the funding sponsor.

## Optional pathway guide

The Express endpoint in `server.ts` needs `GEMINI_API_KEY` in the server environment. The key stays server-side. See `.env.example` for the variable name.
