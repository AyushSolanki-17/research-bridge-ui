# Short commands for this repository. Run `make` to list them.
.DEFAULT_GOAL := help
api ?= http://127.0.0.1:8000
.PHONY: help setup dev try check e2e fix

help: ## List the commands
	@grep -E '^[a-z-]+:.*## ' $(firstword $(MAKEFILE_LIST)) | awk -F ':.*## ' '{printf "  make %-10s %s\n", $$1, $$2}'

setup: ## Install everything and turn on the commit message check
	npm ci

dev: ## Start the app on port 3000
	npm run dev

try: ## Start the app on the first free port from 3100: make try api=http://127.0.0.1:8100
	@port=$$(node -e "const net = require('net'); (async () => { for (let p = 3100; p < 3200; p++) { const free = await new Promise(r => { const s = net.createServer().once('error', () => r(false)).once('listening', () => s.close(() => r(true))).listen(p, '127.0.0.1'); }); if (free) { console.log(p); return; } } process.exit(1); })()"); \
	echo "Starting try web app on http://127.0.0.1:$$port (API: $(api))"; \
	API_URL="$(api)" npx next dev --hostname 127.0.0.1 --port "$$port"

check: ## Run every check: style, complexity, types, build and tests
	npm run check

e2e: ## Test the whole product in Chrome: make e2e api=http://127.0.0.1:8100
	API_URL="$(api)" npx playwright test

fix: ## Correct formatting and simple problems
	npm run fix
