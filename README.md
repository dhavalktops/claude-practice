# CCA-F Practice — Claude Certified Architect (Foundations) Exam Trainer

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Nuxt](https://img.shields.io/badge/Nuxt-4-00DC82?logo=nuxt&logoColor=white)
![No backend](https://img.shields.io/badge/backend-none-blue)

An unlimited-practice web app for the **Claude Certified Architect – Foundations (CCA-F)** certification exam.
Frontend-only (Nuxt 4 + Pinia + Tailwind) — no backend, no database. All progress is stored in your browser's `localStorage`.

> **Unofficial study aid.** This project is community-built and is **not affiliated with, endorsed by, or sponsored by Anthropic**. "Claude" and "Claude Certified Architect" are trademarks of Anthropic, PBC. See the [Disclaimer](#disclaimer) before publishing or sharing.

## What it does

- **Practice Mode** — mirrors the real exam's structure: each session randomly locks **4 of 6 scenarios** and samples questions **proportionally to the official domain weights** (27 / 20 / 20 / 18 / 15). Pick 10, 20, 40, or 60 questions. Instant feedback with the correct answer + full explanation after every submit.
- **Domain Drill** — focus on a single domain (e.g. Agent Architecture) to fix weak spots.
- **Review Mistakes** — auto-curated pool of questions you recently missed; they retire when you answer them correctly again.
- **Bookmarks** — press `M` during any question to save it for later drilling.
- **Stats** — lifetime accuracy, per-domain accuracy bars, last-10-session trend, trap-tag analysis, and daily streak.
- **480-question bank** of original, exam-style scenarios covering every published task statement (1.1–1.7, 2.1–2.5, 3.1–3.6, 4.1–4.6, 5.1–5.6) across all 5 domains and 6 scenarios, plus the common "Trap Detector" patterns and the Architect's Reference Matrix decision logic.

## Exam facts modeled by this app

| Fact | Value |
|---|---|
| Questions on real exam | 60 scenario-based MCQs |
| Time | 120 minutes |
| Passing | 720 / 1000 (the app uses 72% as the passing bar) |
| Scenarios | 4 of 6 appear per attempt |
| Domain weights | Agent Arch 27% · Claude Code 20% · Prompts 20% · Tool/MCP 18% · Context 15% |

## Requirements

- **Node.js 20.x or newer** (required by Nuxt 4; LTS recommended) — check with `node -v`
- npm 9+ (bundled with Node)

## Run it

```bash
# 1. Install dependencies (first time only)
npm install

# 2. Start the dev server
npm run dev
```

Open **http://localhost:3000** in your browser. That's it — no API keys, no environment variables, no database.

## Build for production / deploy anywhere

```bash
# Generate a fully static site (output in .output/public)
npm run generate

# Preview the production build locally
npm run preview
```

The generated `.output/public` folder is plain static files — host it on Netlify, Vercel, GitHub Pages, or any web server.

## Keyboard shortcuts (during a session)

| Key | Action |
|---|---|
| `1` – `4` | Select option A–D |
| `Enter` | Submit answer / next question |
| `M` | Bookmark / un-bookmark the current question |
| `Esc` | End session |

## Project structure

This uses the Nuxt 4 directory structure: application code lives under `app/` (the `srcDir`), while config, `public/`, and tooling stay at the project root.

```
├── nuxt.config.ts           # Nuxt 4 config (SPA mode, modules)
├── tailwind.config.ts
├── public/favicon.svg
├── scripts/validate-bank.mjs  # bank integrity checker
└── app/                     # srcDir — all application code
    ├── app.vue
    ├── assets/data/questions/ # The question bank — 10 JSON files (base + wave-2 per domain)
    ├── components/            # QuestionCard, OptionButton, FeedbackPanel, stats widgets…
    ├── composables/           # useTheme (dark/light/system), useKeyboardNav
    ├── layouts/default.vue    # Nav + footer shell
    ├── pages/                 # /, /practice, /drill, /review, /bookmarks, /stats, /results/[id]
    ├── plugins/               # pinia-plugin-persistedstate
    ├── stores/                # Pinia: questionBank, session (resumable), progress (persisted)
    ├── types/                 # Shared TypeScript types
    └── utils/                 # exam-constants (weights/scenarios), sampling (weighted random)
```

## How the randomization works

1. Practice session starts → 4 of the 6 scenarios are randomly locked (like the real exam).
2. The requested question count is split across the 5 domains using **largest-remainder rounding** of the official weights, so a 20-question session is always 5/4/4/4/3.
3. Questions are sampled from the locked scenarios, skipping the last 30 recently-served questions when possible, then shuffled.
4. Your answers update per-domain stats, per-trap-tag stats, and the missed-question pool — all locally.

## Your data

Everything lives in `localStorage` under the keys `cca-f-progress-v1` and `cca-f-session-v1`.
"Reset all data" on the Stats page clears history/streak/missed pool but **keeps bookmarks and theme preference**. Clearing your browser storage removes everything.

## Adding or editing questions

Edit the JSON files in `app/assets/data/questions/` (each domain has two files: the base bank and a `-2.json` second wave). After editing, you can sanity-check counts, answer-letter balance, scenario coverage, and near-duplicate stems with:

```bash
node scripts/validate-bank.mjs
```

Each question follows this schema:

```jsonc
{
  "id": "q-d1-cs-001",               // unique
  "domain": "agent-architecture",     // one of the 5 domain ids
  "scenario": "customer-support",     // one of the 6 scenario ids
  "taskStatement": "1.5",
  "difficulty": "medium",             // easy | medium | hard
  "question": "…stem…",
  "options": [
    { "id": "A", "text": "…" },
    { "id": "B", "text": "…" },
    { "id": "C", "text": "…" },
    { "id": "D", "text": "…" }
  ],
  "correctAnswer": "B",
  "explanation": "…why correct, why others wrong…",
  "tags": ["hooks", "compliance"]
}
```

The bank loads at build time — restart `npm run dev` after editing.

## Contributing

Contributions are welcome! Good first contributions:

- Add or refine questions in `app/assets/data/questions/` (run `node scripts/validate-bank.mjs` before opening a PR — it checks counts, answer-letter balance, scenario coverage, and near-duplicate stems).
- Improve explanations or fix inaccuracies.
- UI/UX and accessibility improvements.

Please open an issue to discuss larger changes first.

## Author

**Dhaval K** · [dhavalkanjariya@topsinfosolutions.com](mailto:dhavalkanjariya@topsinfosolutions.com) · [github.com/dhavalkanjariya](https://github.com/dhavalkanjariya)

Built as a personal study tool for the CCA-F certification and released as open source to help others prepare.

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

You are free to use, modify, and distribute the **code**. Note that this applies to the source code; see the Disclaimer below regarding the exam-content and trademarks.

## Disclaimer

This is an **independent, unofficial** study aid created by the community. It is **not affiliated with, authorized, endorsed, or sponsored by Anthropic, PBC**. "Claude", "Claude Code", and "Claude Certified Architect – Foundations (CCA-F)" are trademarks of Anthropic, PBC, used here only for identification and descriptive purposes (nominative fair use).

- The practice questions are **original, paraphrased scenarios** written to teach the publicly described exam domains and concepts — they are **not** the real exam questions and do not guarantee any score or outcome.
- This tool is provided "as is" with no warranty. Always rely on the **official exam guide and Anthropic Academy practice exam** as your authoritative sources.
- If you forked this from private/confidential preparation material, make sure anything you publish contains **only your own original content** and no confidential or copyrighted source text. (See the publishing note below.)

> **Before you publish to a public repo:** initialize git **inside this `app/` folder only** — do **not** publish the parent directory, which may contain private source PDFs/notes. The included `.gitignore` keeps build artifacts and any `.env` files out of the repo.

---

Good luck — aim for **900+** in practice before booking the real exam. 🚀
