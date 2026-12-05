#!/usr/bin/env bash
set -euo pipefail

pnpm test:lockfile
pnpm install --frozen-lockfile
pnpm -r --filter './packages/*' build
pnpm --filter @pleno-audit/audit-extension exec wxt prepare
pnpm test:coverage
pnpm lint
bash .github/scripts/check-unsafe-spread.sh
pnpm build
pnpm test:ui
pnpm exec tsc -p tsconfig.packages.json --noEmit
pnpm vitest run '.property.'
