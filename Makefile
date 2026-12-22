# Short commands for this repository. Run `make` to list them.
.DEFAULT_GOAL := help
.PHONY: help setup dev check fix

help: ## List the commands
	@grep -E '^[a-z-]+:.*## ' $(firstword $(MAKEFILE_LIST)) | awk -F ':.*## ' '{printf "  make %-10s %s\n", $$1, $$2}'

setup: ## Install everything and turn on the commit message check
	npm ci

dev: ## Start the app on port 5173
	npm run dev

check: ## Run every check: style, complexity, types, build and tests
	npm run check

fix: ## Correct formatting and simple problems
	npm run fix
