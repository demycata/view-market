# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Financial dashboard for Argentine market with real-time data: sovereign bonds, dollar exchange rates across banks, and crypto prices.

## Architecture

```
Frontend (React + Vite + Tailwind)
       ↓ HTTP/JSON
Backend (Express + TypeScript + node-cache)
       ↓ HTTP/JSON
External APIs (DolarAPI, CoinGecko)
```

- Backend caches API responses for 30s to reduce external calls
- Frontend polls backend every 30s for auto-refresh

## Commands (Backend: `/backend`)

```bash
npm run dev    # ts-node-dev with hot reload on port 3001
npm run build  # Compile TypeScript to dist/
npm start      # Run compiled server
npm run lint   # ESLint check
npm test       # Jest tests
```

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/bonds` | Argentine sovereign bonds (AL30, GD30, AL35, GD35, AE38, GD38) |
| `GET /api/dollar` | Dollar rates (Banco Nación, Galicia, Santander, Blue) |
| `GET /api/crypto` | Crypto prices (BTC, ETH, USDT) with 24h change |
| `GET /api/health` | Server status and cache stats |

## External APIs

- **DolarAPI.com** - Dollar exchange rates (free, no API key)
- **CoinGecko** - Cryptocurrency data (free tier available)
- Bonds data is currently mocked; integrate IOL/BYMA API for production

## Configuration

Environment variables in `backend/.env`:

- `PORT` - Server port (default: 3001)
- `CACHE_TTL` - Cache time-to-live in seconds (default: 30)
- `ALLOWED_ORIGINS` - CORS allowed origins
- `RATE_LIMIT_*` - Optional rate limiting

## Code Structure

- `backend/src/server.ts` - Main Express server with all endpoints, caching logic, and error handling
- Data generation helpers (`generateChartData`, `calculateVariation`) simulate historical data for demos

## Notes

- TypeScript config uses `moduleResolution: bundler` with `noEmit: true` for dev; `tsc` emits to `dist/` for production
- All endpoints have fallback data if external APIs fail
- CORS enabled for `localhost:5173` (Vite default) and `localhost:3000`
