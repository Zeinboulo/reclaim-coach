# Reclaim — Home Hypertrophy & Productivity Coach

Evidence-based 4-day Upper/Lower home hypertrophy workout tracker, automatic rest timer, nutrition & creatine ledger, and GitHub-style 52-week productivity heatmap.

## Structure
- `frontend/`: React + TypeScript + Vite PWA (`base: '/reclaim-coach/'`) deployed via GitHub Pages.
- `backend/`: Node.js 24 + Express + Zod + built-in `node:sqlite` REST API (`/api/v1/...`) with `Dockerfile` and `render.yaml`.
- `.agents/skills/`: Downloaded frontend & backend agent skills (`frontend-design`, `api-design-principles`, `nodejs-backend-patterns`).

## Local Development
```powershell
# Backend
cd backend
npm.cmd install
npm.cmd test
npm.cmd start

# Frontend
cd frontend
npm.cmd install
npm.cmd run dev
```
