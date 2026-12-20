<p align="center">
  <img src="apps/web/public/icons/lumen-icon-maskable-512.png" alt="Lumen" width="96">
</p>

<h1 align="center">Lumen</h1>

<p align="center">
  GEO dashboard for Thai brands and agencies: see how ChatGPT, Gemini, Claude, Perplexity and Google AI talk about your brand.
  <br />
  แดชบอร์ด GEO สำหรับแบรนด์และเอเจนซีไทย ดูว่า AI พูดถึงแบรนด์คุณแค่ไหน เทียบกับคู่แข่ง
</p>

## What Lumen Does

- **Visibility, rank and share of voice**, tracked daily, with trends before and after your work starts.
- **Automatic runs.** Every prompt is asked several times a day on each AI engine and the results are averaged, because AI answers differ every time.
- **Citations.** The sites AI pulls from when it answers, so you know where to place content and PR.
- **Thai and English brand names.** Mention matching handles Thai script, aliases and competitors.
- **Reports** for clients and stakeholders.

## Phase 1 Roadmap

- [ ] Free 7-day pitch project for agencies, convertible to a paid project
- [ ] Citation gap view: Thai sites (Pantip, Wongnai, review sites) that cite competitors but not you
- [ ] Monthly PDF report with the agency's own logo
- [ ] Pricing in THB (Stripe, PromptPay) and support through LINE
- [ ] Thai interface (`apps/web/messages/th.json`)
- [ ] Thai prompt suggestions by business category

## Development

Requirements: Node.js 24, pnpm, Docker, PostgreSQL 15+ (or the Docker one).

```bash
pnpm install
cp .env.example .env   # see packages/docs/content/docs/developer-guide/development-setup.mdx
pnpm --filter @workspace/lib exec drizzle-kit migrate
pnpm dev               # web app on http://localhost:3000, plus the worker
```

The full setup, including the stub provider for UI work without API keys, is in
[development-setup.mdx](packages/docs/content/docs/developer-guide/development-setup.mdx).
Every environment variable is listed in
[configuration.mdx](packages/docs/content/docs/developer-guide/configuration.mdx).

Real tracking needs a scraper key (for example [Cloro](https://cloro.dev)) for ChatGPT and Google,
and an [OpenRouter](https://openrouter.ai) key for onboarding and mention judging.

## Architecture

<p align="center">
  <img src=".github/assets/architecture.svg" alt="Lumen system architecture" width="100%">
</p>

A web app (TanStack Start) serves the dashboard and REST API. A worker (pg-boss) schedules and runs
prompts against the AI engines. PostgreSQL stores both the data and the job queue.

- `apps/web`: dashboard, REST API, MCP server
- `apps/worker`: scheduled prompt runs, mention judging, reports
- `apps/cli`: `lumen` CLI for self-hosted setup with Docker Compose
- `packages/lib`: database schema, metrics, citations, mention matching
- `packages/config`: plans, markets, models, environment
- `packages/docs`: technical documentation (MDX)

## Credits and License

Lumen is built on [Elmo](https://github.com/elmohq/elmo) by Blue Whale Software, LLC, used under the
MIT License. Lumen is not affiliated with or endorsed by Elmo.

Released under the [MIT License](LICENSE.md).
