# Northwind (instrumented)

The instrumented twin of [darrenhuggins/northwind](https://github.com/darrenhuggins/northwind): the same demo app with the Novus "Install Novus" PR already applied. It exists so a demo can show Novus installed, apply the Novus plan, and then be put back.

- `northwind` stays bare, for the first-scan discovery demo.
- This repo carries the instrumentation. Live at https://darrenhuggins.github.io/northwind-instrumented/

## Demo cycle

1. Run the demo: merge the Novus plan PRs here; each merge to `main` redeploys Pages.
2. Reset: `scripts/reset-to-baseline.sh` (use `--dry-run` first). It saves the demo end state as a `demo-YYYYMMDD-HHMM` tag, closes open Novus PRs, deletes `novus/*` branches, and force-pushes `main` back to the tag `baseline-installed`.
3. Reset or deactivate the app in Novus by hand.

## Develop

```bash
npm install
npm run dev
```
