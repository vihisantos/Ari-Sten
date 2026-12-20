# Ari Sten — QA Web

The GitHub Pages root is a browser build of the **complete Ari Sten demonstration interface**, using the same React Native screens as the Expo Go demo. The entry screen has an explicit **Entrar no sistema** action; it opens the app's demonstration workspace without asking for a real account or password.

## Public preview

After the merge and Pages deployment, open `https://vihisantos.github.io/Ari-Sten/` and choose **Entrar no sistema**. The crypto-only probe remains at `/Ari-Sten/crypto/`.

## What the web QA contains

- The official transparent Ari Sten logo from `assets/branding/ari-sten-mark-original.png`.
- A warm white/beige light theme and the same responsive navigation, patient-demo flow, assessment modules, history and settings screens used by the in-app demo.
- Only fictitious information. The demo state exists in memory and is discarded when the page is reloaded.
- A web-only adapter for silhouette choices (`src/db/silhouettes-demo.web.ts`) that never imports SQLite or browser storage.
- The independent browser crypto probe at `/crypto/`.

This is a **demonstration entrance, not real authentication**. It does not connect to an account, API, clinical database, Supabase, or remote storage. The patient and assessment flows remain synthetic and must not receive real patient information.

## Run locally

```bash
npm ci
EXPO_PUBLIC_ARI_DEMO=1 npx expo start --web
```

The standalone crypto probe can be served from the repository root over HTTPS or localhost, then opened at `/qa-web/`.

## Publish with GitHub Actions

The workflow `.github/workflows/qa-web-pages.yml` runs dependency checks, TypeScript, ESLint, automated tests and a production web export on pull requests. After changes reach `main`, it publishes the Expo web build at the GitHub Pages root (with the `/Ari-Sten` project-site base path) and the static crypto probe at `/crypto/`.

The workflow copies the official PNG logo into the crypto probe folder so its logo and favicon are served locally from the same deployment. The Expo web export bundles its own styles and assets, avoiding the previous standalone stylesheet deployment dependency for the main app.

## Crypto probe

The browser harness uses PBKDF2-SHA-256 because Web Crypto does not provide Argon2id. It validates a synthetic AES-256-GCM round-trip, preservation of a password containing an embedded NUL byte, and rejection of modified authenticated content. **Passing browser tests does not validate Argon2id, react-native-quick-crypto, the Android native build, or clinical backup security.**

## Data handling

No real login, backend, clinical database, browser storage, analytics, or network requests are part of the demonstration UI. The browser-only silhouette adapter stores bounded demo choices in module memory only. Never enter patient data or real passwords.
