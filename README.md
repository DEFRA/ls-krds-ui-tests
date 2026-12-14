# ls-krds-ui-tests

[![Run Journey Tests on GitHub](https://github.com/DEFRA/ls-krds-ui-tests/actions/workflows/journey-tests.yml/badge.svg)](https://github.com/DEFRA/ls-krds-ui-tests/actions/workflows/journey-tests.yml)
[![Latest Journey Test Results](https://img.shields.io/endpoint?url=https://defra.github.io/ls-krds-ui-tests/summary.json)](https://defra.github.io/ls-krds-ui-tests/)

Playwright end-to-end journey test suite for [`ls-krds-ui`](https://github.com/DEFRA/ls-krds-ui), built for Defra's Core Delivery Platform (CDP).

> Click the **Latest Journey Test Results** badge above to open the latest HTML report on GitHub Pages.

## Prerequisites

- Node.js `>=24` (see `.nvmrc`)
- Docker & Docker Compose (for running the isolated local/CI stack)

## Setup

```bash
npm install
npx playwright install chromium
cp .env.example .env
```

## Running Tests

### 1. Isolated Docker Compose stack (matches GitHub Actions)

`compose.yml` spins up `floci`, `data-bridge-stub`, `mongodb`, `redis`, `cdp-defra-id-stub`, `ls-keeper-data-api`, `ls-krds-ui`, and the Playwright `tests` container on an isolated Docker bridge network:

- **[test/data/seed.sql](test/data/seed.sql)** holds the readable SQLite test data for holdings and CPH holders.
- **`data-bridge-stub`** ([docker/scripts/data-bridge-stub/server.mjs](docker/scripts/data-bridge-stub/server.mjs)) compiles `seed.sql` into a `.sqlite` file, uploads it to `floci` (local S3), and serves `/api/etl/staging/sqlite/latest` with the `floci` download URL so `ls-keeper-data-api` loads our deterministic test data instead of its built-in fake dataset.

```bash
docker compose up -d --wait ls-krds-ui
docker compose run --rm --build tests
docker compose down -v
```

### 2. Docker dependencies + host `ls-krds-ui` and Playwright (Local debugging)

Add `STUB_APP_BASE_URL=http://localhost:3200` to your `.env` so `cdp-defra-id-stub` uses `localhost:3200` for browser redirects, then start the dependencies (including `data-bridge-stub` so `ls-keeper-data-api` loads `test/data/seed.sql` via `floci`):

```bash
docker compose up -d --wait floci data-bridge-stub mongodb redis ls-keeper-data-api cdp-defra-id-stub
```

Run `ls-krds-ui` on your host (`npm run dev` on `http://localhost:3000`) and run Playwright locally:

```bash
npm test
```

### 3. Against a deployed environment

Set `KRDS_UI_BASE_URL` (or `BASE_URL`) and `STUB_BASE_URL` in `.env`, then run:

```bash
npm test
```

## CI/CD

### GitHub Actions

- **[.github/workflows/journey-tests.yml](.github/workflows/journey-tests.yml)**: Runs on every push to `main` (and `workflow_dispatch` / `workflow_call`). Checks formatting and linting, runs the `compose.yml` Playwright stack, uploads `playwright-report`, and publishes the HTML report and `summary.json` badge to GitHub Pages.
- **[.github/workflows/check-pull-request.yml](.github/workflows/check-pull-request.yml)**: Runs the same checks and Docker Compose suite on pull requests to `main`.
- **[.github/workflows/publish.yml](.github/workflows/publish.yml)**: Builds `Dockerfile` and publishes the test-suite image on pushes to `main`.

### CDP Portal

CDP Portal does not run `compose.yml`; instead it runs the image built from `Dockerfile` via `entrypoint.sh` against the deployed environment (`BASE_URL`), then executes `npm run report:publish` (`./bin/publish-tests.sh`) to upload `playwright-report/` to `$RESULTS_OUTPUT_S3_PATH`.

## Formatting and Linting

```bash
npm run format:check
npm run lint
```
