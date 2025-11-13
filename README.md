# Redirect Engine

Lightweight Cloudflare Workers redirect engine that maps short paths to destination URLs.

## Key features:
- **Build-time redirects**: `src/redirects.txt` is parsed into a generated `src/redirects.js` array to avoid runtime fetches.
- **Worker entrypoint**: `src/index.js` exports the required `fetch` handler and delegates logic to an internal handler.
- **Fast dev loop**: generator skips rewriting unchanged output to reduce rebuilds.

## Get started

- **Prerequisites:** Node.js (16+), `npm`, Cloudflare `wrangler` for deployment.
- **Install deps:**

```powershell
cd "redirect-engine"
npm install
```

## Available scripts
- **`npm run dev`**: Start development server (runs generator first).
- **`npm run start`**: Alias for `dev`.
- **`npm run test`**: Run unit tests (runs generator first).
- **`npm run deploy`**: Builds and deploys via `wrangler deploy`. The generator runs automatically before deploy (`predeploy`).

## Redirects format
- File: `src/redirects.txt`
- Each non-empty, non-comment line should be:

```
/from-path -> https://example.com/destination
```

- Lines starting with `#` are treated as comments and ignored.
- The generator script `scripts/generate-redirects.mjs` parses `redirects.txt` and writes `src/redirects.js` which exports an array of objects: `[{ from, to }, ...]`.

## Behavior & extension points
- `src/index.js` imports the generated `redirects.js` and performs lookup logic. You can update `handleRequest` to change matching rules (prefix, exact, regex, host-aware, status code).
- For dynamic updates without redeploy: consider using Cloudflare KV or R2.

## Development tips
- The generator skips writing the output file if nothing changed to avoid unnecessary bundler rebuilds and speed up `npm run dev`.
- If you change `src/redirects.txt` manually, the generator runs automatically on the next `npm run dev` / `npm run test` / `npm run deploy`.
- Don't forget to update `routes` in `wrangler.jsonc` to match your desired redirect paths.

## Troubleshooting
- If you see 404 when the worker tries to fetch `/redirects.txt`, ensure you are not issuing a runtime HTTP fetch to an external origin. This project uses a build-time generator so the worker reads `src/redirects.js` directly.
- Use `npm run dev` and then request an `/r/...` path to exercise the redirect handler locally.

## Next steps / ideas
- Implement parsing to support status codes and wildcard/regex rules.
- Add tests for the redirect lookup logic and edge cases.
