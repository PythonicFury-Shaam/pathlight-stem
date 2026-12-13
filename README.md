# Pathlight
### Make exploring the future in STEM easier for every girl.

**Pathlight** is an interactive STEM exploration platform designed to help girls and young women discover potential careers, learn about inspiring women working in STEM, and identify educational and extracurricular opportunities to support their ambitions.

Rather than simply providing information, Pathlight brings career exploration, role models and opportunity discovery together in one accessible platform.

## Live Demo

**Explore Pathlight:** https://pathlight-stem.ai.studio/

The live version is hosted through Google AI Studio and remains accessible as long as the project stays published.
## Explore Pathlight

Pathlight helps students turn their interests into opportunities for further exploration.

### 1. Women in STEM
Discover women across STEM disciplines, explore their achievements and contributions, and see the possibilities that exist within these fields.

### 2. Explore Your Interests
Identify subjects, interests and areas of curiosity to establish a starting point for exploring relevant STEM pathways.

### 3. Discover Careers
Explore suggested careers based on academic backgrounds, interests and preferences.

Career profiles include:
- Career descriptions and responsibilities.
- Relevant skills and educational pathways.
- Areas of specialisation.
- Further resources and suggested next steps.

Explore fields such as computational physics, computational astrophysics and aerospace engineering.

### 4. Scholarships and Funding
Discover region-aware scholarship and funding resources to investigate ways of supporting further education. Links and available eligibility information help students explore potential opportunities.

### 5. Competitions and Research
Explore STEM competitions, research programmes and other extracurricular opportunities to develop knowledge, apply interests and gain experience beyond the classroom.

### 6. My Path
Save interesting careers and opportunities in one place, revisit discoveries and organise potential next steps.

## An Interactive Experience

The homepage features a full-screen, pinned scrolling journey built around an original book-to-landscape animation.

It uses **150 optimised WebP frames (1280 × 720)** stored in `public/assets/book-journey/`. Scroll progress maps directly to the image sequence, keeping the visual transformation synchronised with the user's movement.

The experience reflects Pathlight's central idea: opening a book of possibilities and discovering pathways that could shape a student's future.

## Pages

| Route | Description |
|---|---|
| `/` | Interactive homepage |
| `/explore` | Interests and academic profile |
| `/careers` | Career recommendations |
| `/scholarships` | Scholarship and funding resources |
| `/opportunities` | Competitions and research programmes |
| `/my-path` | Saved careers and opportunities |

## Technology and Personalisation

**Interactive homepage:** Full-screen scrolling experience using 150 optimised WebP frames and scroll-controlled image mapping.

**Accounts:** Username and password authentication, without email or Google sign-in. Passwords are salted and hashed using scrypt, with account records stored in `data/users.json`. HTTP-only session cookies expire after seven days.

**Personalised exploration:** Profile information is stored in the browser and used to rank career pathways. Career matching currently uses keyword-based logic, not AI assessment.

**Optional Pathway Assistant:** A Gemini API integration can be enabled through the Express endpoint in `server.ts`. It requires a server-side `GEMINI_API_KEY`. See `.env.example`.

## Information and Reliability

Pathlight uses recognised information sources to support career and opportunity exploration.

- **Careers:** U.S. Bureau of Labor Statistics (BLS) and O*NET occupational profiles.
- **Scholarships:** Region-aware links to recognised funding sources, with embedded scholarship deadlines from DegreeStep and direct-link fallbacks.
- **Labour-market information:** Links to official country-specific sources where available.

Pathlight does not invent career statistics, claim to provide live-matched scholarships or guarantee eligibility. Students should confirm funding requirements and application deadlines directly with the relevant organisations.

## Getting Started

**Requirements:** Node.js, npm and optionally Git.

Clone the repository:

```bash
git clone <repository-url>
cd pathlight
```

Install dependencies:

```bash
npm ci
```

Alternatively, use `npm install`.

Start the development server:

```bash
npm run dev
```

Open `http://127.0.0.1:3000`.

### Development Checks

```bash
npm run lint
npm run build
```

- `npm run lint` performs the TypeScript check.
- `npm run build` generates the production build in `dist/`.
- No automated test suite is currently configured in `package.json`.

## Privacy and Deployment

The current account system is designed for a locally run prototype.

- Passwords are never stored in plain text.
- User records and password hashes are stored locally in a JSON file.
- Sessions use HTTP-only cookies with a seven-day expiry.
- Profile details and saved items remain in browser local storage and are not synchronised across devices or with accounts.
- Account recovery and data deletion workflows are not yet implemented.

These limitations are explained in My Path.

**Before public deployment**, the prototype should be upgraded with a managed database, a unique randomly generated `SESSION_SECRET`, HTTPS, secure session configuration, account recovery and data deletion functionality, and an appropriate privacy and security review for its intended audience.

## Design

Pathlight uses a dark interface with warm and cool accents, balancing a professional appearance with an inviting exploration experience.

| Element | Colour |
|---|---|
| Deep Ink | `#101827` |
| Raised Surface | `#19263A` |
| Card Surface | `#22324A` |
| Primary Text | `#F4F5F7` |
| Secondary Text | `#B6C0CD` |
| Primary Accent | `#F0B968` |
| Secondary Accent | `#7CCFD0` |
| Borders | `#34445A` |

## Our Vision

A student's ambitions should not be limited by how easily she can access information or discover opportunities.

Pathlight brings together careers, role models and educational opportunities to help girls explore their potential and find possible ways forward.

**Every girl should be able to imagine a future in STEM — and discover how to pursue it.**

### PATHLIGHT
*Your future belongs in STEM.*
