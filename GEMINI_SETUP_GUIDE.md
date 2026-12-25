# BIZBOX 360 V14.0 — Gemini AI Setup Guide

Official portal: `https://aistudio.google.com/`

## Architecture
- Server-side only adapter: `api/_shared/aiService.ts` using `@google/genai` Interactions API (`gemini-helium`, `store: false`).
- Prompt-injection sanitizer (`sanitizePromptInput`) runs before model calls.
- Deterministic 5-language (`vi`/`en`/`zh`/`ja`/`ko`) fallback runs whenever `AI_ENABLED !== 'true'` or `GEMINI_API_KEY` is absent.

## Environment Variables (Server-Only)
- `AI_ENABLED="true"` (leave `"false"` until ready)
- `AI_PROVIDER="gemini"` (default `"deterministic"`)
- `GEMINI_API_KEY="<your-server-key>"` (NEVER prefix with `VITE_`)
- `GEMINI_MODEL="gemini-helium"`
- `AI_TIMEOUT_MS="12000"`
