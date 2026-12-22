# BIZBOX — Business & Workplace Super App

**One Platform. Every Business Need.**  
**Một nền tảng. Mọi nhu cầu doanh nghiệp.**

Unified multi-tenant B2B commerce, workplace services, office space, equipment rental, procurement, and business management platform targeting Vietnam first with international expansion readiness.

## Modes
- `DEMO_MODE` (default): Runs out-of-the-box without external API keys or database credentials. Uses clearly labeled synthetic Vietnamese demo data and browser `localStorage` persistence via `src/lib/db/adapter.ts`. No actual payments or escrow are processed.
- `CONNECTED_MODE`: Ready for PostgreSQL / Supabase adapters, server-side Gemini Interactions API (`GEMINI_API_KEY`), licensed payment providers, and NEXO ecosystem APIs.

## Quick Start
```bash
npm install
npm run dev      # Express + Vite middleware on http://localhost:3000
npm run lint     # TypeScript checking
npm run build    # Production Vite bundle
```

## Tech Stack
- React 19 + TypeScript + Vite
- Tailwind CSS v4 (solid flat enterprise tokens: `#155EEF`, `#FF7500`, `#101828`, `#F5F7FA`, `#FFFFFF`)
- `Be Vietnam Pro` + `JetBrains Mono` (`tabular-nums`)
- Express v4 full-stack server with `/api/v1/*` routes
- Recharts for 2027–2031 financial planning dashboard
- `lucide-react` icons

## Localization
- Vietnamese (`vi`, default), English (`en`), Simplified Chinese (`zh`), Japanese (`ja`)
- Default currency: `VND` · Timezone: `Asia/Ho_Chi_Minh`
