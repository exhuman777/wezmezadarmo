```text
 _       __                       _____             __
| |     / /__  ____  ____ ___  __/__  /  ____ _____/ /___ __________ ___  ____
| | /| / / _ \/_  / / __ `__ \/ _ \/ /  / __ `/ __  / __ `/ ___/ __ `__ \/ __ \
| |/ |/ /  __/ / /_/ / / / / /  __/ /__/ /_/ / /_/ / /_/ / /  / / / / / / /_/ /
|__/|__/\___/ /___/_/ /_/ /_/\___/____/\__,_/\__,_/\__,_/_/  /_/ /_/ /_/\____/

```

<p align="center"><b>Find out which Polish state benefits you qualify for. Free, anonymous, no account.</b></p>

<p align="center">
  <a href="https://www.wezmezadarmo.com">wezmezadarmo.com</a>
</p>

<p align="center">
  <img alt="License: AGPL-3.0" src="https://img.shields.io/badge/License-AGPL--3.0-blue.svg">
  <img alt="Status: Live" src="https://img.shields.io/badge/status-live-brightgreen.svg">
  <img alt="Privacy: stateless, privacy-first" src="https://img.shields.io/badge/privacy-stateless%2C%20privacy--first-success.svg">
</p>

## What it does

You answer a short anonymous questionnaire (age, sex, household, situation). A deterministic rule engine matches you against 133 hand-verified Polish benefits and subsidies. You get a list of what you qualify for, with amounts, required documents, application steps and links to the official source. An AI assistant answers follow-up questions, limited to the verified dataset.

Covered: ZUS, NFZ, PFRON, KRUS, social welfare (MOPS), labour office, housing, energy, education, taxes, local programs.

## Why it exists

Most people never claim what they are entitled to. The rules sit on dozens of portals, in bureaucratic language. WezmeZadarmo ("take it for free") puts them in one place and checks them against your situation in a minute.

It is a free public good, not a business. The engine and dataset are open so others can reuse and fork them.

## Live

**https://www.wezmezadarmo.com**

## How it works

- **Matcher:** deterministic TypeScript rules in `src/engine/matcher.ts`. No AI decides eligibility.
- **Dataset:** one `Benefit` object per program in `src/engine/benefits/`, each with an official source URL and a verification date.
- **Assistant:** Google Gemini via OpenRouter. Answers come only from the verified dataset, cite sources, and point to the right office when the answer is unknown. Eight topic agents (`src/agents/`) are picked by keyword routing.
- **Privacy:** the calculator needs no account and no PESEL. Answers are matched and discarded. Chat history stays in your browser (`localStorage`, expires after 7 days). IPs are held in RAM for 24 hours for rate limiting only.
- **Feeds:** a GitHub Actions cron (`.github/workflows/rss-fetch.yml`) caches RSS from sources that block Vercel IPs. A Cloudflare Worker in `cf-worker/` serves as optional real-time proxy.

## Quick start

Requires Node.js and npm.

```bash
git clone https://github.com/exhuman777/wezmezadarmo.git
cd wezmezadarmo
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The calculator works with no API keys. The AI chat needs `OPENROUTER_API_KEY`. Supabase keys are needed for the database-backed features.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run e2e` | Playwright end-to-end tests |
| `npx tsc --noEmit` | Type check |

## Project structure

```text
src/
  engine/       matcher, types, benefits dataset (src/engine/benefits/)
  agents/       8 topic agents, router, per-agent knowledge
  app/          Next.js App Router: pages and /api routes
  components/   UI
  data/         static content, blog sources
cf-worker/      Cloudflare Worker proxy for RSS
scripts/        RSS cache, source checks
supabase/       SQL migrations
docs/           benefits schema, audits
e2e/            Playwright tests
```

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Supabase, Vercel.

Account panels and logins are switched off. Their URLs redirect to public pages.

## Data sources

Benefits come only from official Polish government sources:

[gov.pl](https://www.gov.pl) · [zus.pl](https://www.zus.pl) · [nfz.gov.pl](https://www.nfz.gov.pl) · [pfron.org.pl](https://www.pfron.org.pl) · [krus.gov.pl](https://www.krus.gov.pl) · [praca.gov.pl](https://www.praca.gov.pl) · [podatki.gov.pl](https://www.podatki.gov.pl)

No third-party data, no scraped content, no AI-written benefit descriptions. The dataset is open data under [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/). Schema: [docs/benefits-schema.md](docs/benefits-schema.md).

## B2B API

Companies can integrate the eligibility engine over REST (HR portals, fintech apps, NGO case management). An API key is required. Details: https://www.wezmezadarmo.com/dla-firm. To get a key, use the "Napisz do nas" form in the site footer.

## Roadmap

We applied to the NLnet NGI Zero Commons Fund with this plan. NLnet did not fund it, but thanked us for the work and said they valued the project a lot. The plan stays the roadmap: reusable, privacy-first commons infrastructure that any EU country or NGO can fork:

1. Benefits-as-code schema for eligibility rules, amounts, sources and documents.
2. Open dataset of the verified Polish benefits.
3. Engine extracted into a standalone, tested library.
4. Stateless matching from the smallest necessary question set, plus a published security review.
5. Internationalisation, reference instances for the Netherlands and Germany, fork-and-deploy docs.
6. WCAG 2.2 AA accessibility and a contributor workflow for keeping data current.

## Contributing

The most useful contribution is adding or fixing a benefit. See [CONTRIBUTING.md](CONTRIBUTING.md).

A benefit needs:
- An official source URL (gov.pl, zus.pl, nfz.gov.pl and similar).
- Eligibility criteria, amount, application channel, required documents.
- A currently active program and a fresh `dataWeryfikacji`.

Before a PR, run `npx tsc --noEmit` and `npm test`.

Security issues: use GitHub private vulnerability reporting, see [SECURITY.md](SECURITY.md). Do not open a public issue.

## License

Code: AGPL-3.0, see [LICENSE](LICENSE). Benefits dataset (`src/engine/benefits/`): CC-BY-4.0.

## Author

[github.com/exhuman777](https://github.com/exhuman777)

Developed pro bono as a civic tech contribution.
