# Ari Sten — QA Web

The static browser QA lives in `qa-web/`. It is deliberately independent from Expo, React Native, Metro, the clinical app entry point, SQLCipher, and the native crypto provider.

## Run locally

Serve the repository root over HTTPS or localhost, then open `/qa-web/`. For example:

```bash
npx serve .
```

Opening the HTML directly with `file://` is not supported because Web Crypto requires a secure context.

## Publish with GitHub Actions

The workflow `.github/workflows/qa-web-pages.yml` runs the browser probe tests on pull requests. After changes reach `main`, it publishes the static files through GitHub Actions to **GitHub Pages** (no Vercel project, external hosting service, backend, or secrets required). The repository must have GitHub Pages configured to use **GitHub Actions** as its build/deployment source. The published page is served from the repository's GitHub Pages URL.

## What it validates

- Browser Web Crypto availability.
- A synthetic AES-256-GCM round-trip.
- Preservation of a password containing an embedded NUL byte.
- Rejection of a modified authenticated ciphertext.

The browser harness uses PBKDF2-SHA-256 because Web Crypto does not provide Argon2id. **A passing browser test does not validate Argon2id, react-native-quick-crypto, the Android native build, or clinical backup security.** Those require a separate native test on a physical device.

## Data handling

The page uses fixed synthetic test content, generates a fresh random salt and IV for each run, and does not use a backend, browser storage, analytics, or network requests. It must never receive patient data or real passwords.

## Next step

Once the web UI and shared test contract are stable, connect the same QA presentation to the native Argon2id provider in the dedicated Android QA build. Keep production routes and the clinical database out of the QA app.
