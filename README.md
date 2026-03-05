# UltraMind Monorepo (Expo app + Next.js web)

## Structure
- `/web` → Next.js (deploy this folder to Vercel as the **Root Directory**)
- `/app` → Expo React Native app (build with EAS)

## Deploy to Vercel
- In Vercel project settings, set **Root Directory** to `web`.
- Framework Preset: **Next.js**.

## Run locally
```bash
# Web
cd web
npm i
npm run dev

# Mobile
cd ../app
npm i
npx expo start
```