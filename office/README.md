# Dr. Hany Financial Terminal — EGX pilot
Status: development branch; not an official bank system.
Upstream: https://github.com/RitOnchain/opentick, baseline 5ca2a77fc4cc3e97cfd19509753653a6c237b265; MIT copyright retained.

## Run locally (zero dependency)
From repository root: `python3 -m http.server 8765 --bind 127.0.0.1 --directory docs` then open `http://127.0.0.1:8765/egx/`.
The EGX viewer is a separate read-only page. No external network calls or trading; synthetic demo stands apart from CSV imports. CSV header: date,open,high,low,close,volume; ascending ISO calendar dates, two or more rows. The source and use permission are user attestations, not external license verification. FAIT/EGP, FAITA/USD mapping must be reconfirmed against the exchange instrument master before real integration. Daily bars only; no holiday or corporate-action adjustment validation. Never upload actual prices or bank files to the public repository.

## Tests / evidence (2026-12-20)
- Node 24.24.0: `node --permission --allow-fs-read=. web/engine.test.mjs` — 16/16, including mocked Binance.
- `node --permission --allow-fs-read=. --test --test-isolation=none office/egx.test.mjs` — 15/15.
- `node --permission --allow-fs-read=. --test --test-isolation=none office/activepieces.test.mjs` — 6/6.
- Local original dev server: 8 HTTP checks passed (health, instruments, daily candles, missing marker, cross-origin, malformed parameter, foreign host, HTML).
- Local Playwright Chromium unavailable; app.mjs syntax checked. Deployed Pages opened successfully in cloud Chrome; EGP/USD switch and missing CSV rejection verified visually. Chart axis clipping identified and corrected in source; redeployment verification required. Full CSV upload/export and mobile QA pending. No actual Binance, EGX, or Rattle binary tests.
- Activepieces manual synthetic-only flow created, published, tested and executed on 2026-12-20. Result Run Succeeded; elapsed 908 ms, Code 102 ms. Manual trigger, no schedule or calls out. Cloud step uses fixed synthetic fixture if no payload. No licensed/real data transmitted. Actual CSV-to-cloud end-to-end connection remains pending. Internal project/run links intentionally omitted from public repository.

## Data rights
EGID identifies itself as authorized distributor: https://www.egidegypt.com/ and https://egidegypt.com/market-data.html. Its display/non-display licensing must be checked before using any API or redistributing market data. Public bank IR disclosures https://www.faisalbank.com.eg/en/Investor-Relations are not a price feed. No zero-cost licensed live feed verified. Until rights are confirmed, use synthetic or lawfully exported CSV locally. Broker/data vendor export rights must permit intended use; cloud export and redistribution require separate verification. Do not scrape or bypass access controls.

## Security findings / boundaries
- Upstream default localhost is appropriate. Never bind the development server to a public interface. Original dev server uses generated prices; its LIVE / DEV label must not be read as verified live market data.
- Token can appear in URL/query parameters in upstream RemoteBackend and EventSource; avoid exposing tokens in logs, history or links. Require HTTPS and proper authorization before network deployment.
- Upstream HTML uses innerHTML rendering; data escaped in several places but not comprehensively penetration-tested; audit before extending with untrusted instrument data.
- LiveBackend can return synthetic order book if no live cached depth exists. Do not rely on that book as real. It refreshes stale feed across markets; market-specific freshness needs independent verification for production.
- Native server has not been built or audited end to end. Dev server differs from documented Rattle connection limits. No production security certification.
- EGX viewer: bounded CSV, numeric and date checks, textContent rendering, CSP blocks outbound connections; no bank information, no authentication or secret handling, no order placement. No real-time assertions.
- Office integration: summarize local file, review provenance; only synthetic summaries enter cloud validator. The deterministic dedupeKey is an identifier, not persistent deduplication storage. Future automatic routing requires explicit durable store and usage permission, plus monitoring of free quota. No webhook or background task enabled.

## 2026-12-21 — safer import and actual handoff candidate
- CSV input now requires `symbol,currency,date,open,high,low,close,volume` in every row. Both the selected ticker and currency must match; mixed instruments and legacy ambiguous CSV are rejected. Download the built-in sample or use the test import button; a pasted CSV or file may be imported, not both. Training classification requires exact equality with the canonical fixture.
- Public official EGX disclosure confirms both ticker symbols and associated ISINs: https://beta.egx.com.eg/ar/news/298646 (26 Nov 2026). This confirms identifiers are used by the exchange, not an official ticker-to-currency master or a license to redistribute prices.
- EGID's One Stock Feed, EOD products, delayed and real-time data: https://egidegypt.com/market-data.html. No no-cost automated licensed price feed verified. Real records stay local; source rights remain an attestation rather than verified entitlement.
- New explicit handoff validator `office/activepieces-handoff.mjs`: exact canonical synthetic output only; no hardcoded fallback, no unknown keys accepted. Paste JSON copied from training view as `payload` into a manual Draft Code step. It does not accept real market data or send any outbound request.
- Regression: original engine 16/16, prior EOD/cloud validator 21/21, new handoff suite 16/16. Reproduce: `node --permission --allow-fs-read=. --test --test-isolation=none office/egx.test.mjs office/activepieces.test.mjs office/handoff.test.mjs`.
- Versioned asset URLs avoid stale browser cache. Deployed end-to-end browser/cloud test not yet claimed in this commit.
- Additional Node UI-contract harness: 9/9 checks using a mocked DOM, including real app event handlers, synthetic import, clipboard JSON -> independent validator, historical-path isolation, local export filename, wrong ticker and asynchronous stale-file race. Not a desktop/mobile browser rendering test.
- Prevent a slow file read from replacing the view after a different symbol or demo is selected. Errors retain the last successful view and explicitly say so.
