# MUHPIPS

**Understand Trading. Master the Markets.**

MUHPIPS is a bilingual (English and Kiswahili) trading education platform designed to make financial-market learning clear, practical and accessible. Its learning topics include Forex, Gold (XAUUSD), Cryptocurrency, Indices, Stocks, Commodities, Price Action and Smart Money Concepts.

## Live website

https://ais-pre-4ahgptfpsoox4l7hojamie-596168324637.europe-west1.run.app

The live URL above is the Google AI Studio deployment supplied by the project owner. A deployment URL does not by itself prove that every deployed change has been synchronized to this repository.

## Repository synchronization status

The `ai-studio-phase2-sync` branch is the working branch for synchronizing the current Google AI Studio project into GitHub. The repository contents have not yet been independently verified as an exact match for the live deployment.

**Do not treat this repository snapshot as a verified backup of the live application until the latest complete project export has been compared, imported and built successfully.**

## Product scope

- English and Kiswahili learning experience.
- Trading education for beginners through advanced learners.
- Forex, Gold, Crypto, Indices, Stocks and Commodities.
- Structured learning paths, lessons, quizzes and glossary.
- Practical trading calculators and a trading journal.
- Freemium membership concept: Free, Pro and Elite.
- MT5 automated-trading development, with real-money execution kept disabled until persistence, security, broker execution and demo validation gates pass.

## Technology

The committed application manifest identifies a React 19, TypeScript and TanStack Start/Vite application. Tailwind CSS and Supabase-related integration may be used by the application; verify the current source and environment configuration before deployment.

## Local development

Requirements: Node.js and npm.

```sh
git clone https://github.com/MuhTech/muhpips.git
cd muhpips
npm install
npm run dev
```

## Quality checks

```sh
npm run lint
npm test
npm run build
```

Run these checks against the synchronized project before merging or deploying. Do not commit secrets, local environment files, broker credentials, MT5 terminal data, or generated runtime state.

## Trading and risk notice

MUHPIPS is an educational platform and software project, not a promise of trading returns or investment advice. Trading involves substantial risk. Automated trading must remain disabled in production until all release gates have been independently validated. No strategy or bot can guarantee profits.
