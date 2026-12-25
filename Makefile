.PHONY: help install dev build start typecheck lint check clean ports stop db-up db-down db-generate db-migrate db-seed db-backup admin-reset

PORT ?= 3000
ENV_FILE ?= .env.local

help: ## Show available targets
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies
	bun install

dev: ## Run the dev server (PORT=3000, ENV_FILE=.env.docker for the local database)
	bun --env-file=$(ENV_FILE) run dev --port $(PORT)

build: ## Production build
	bun run build

start: build ## Build, then serve the production build
	bun run start --port $(PORT)

typecheck: ## Type-check with tsc
	bun run typecheck

lint: ## Lint with ESLint
	bun run lint

check: typecheck lint build ## Typecheck, lint and build (run before pushing)

clean: ## Remove build output (.next, out)
	rm -rf .next out tsconfig.tsbuildinfo

ports: ## Show the process listening on PORT
	@lsof -nP -iTCP:$(PORT) -sTCP:LISTEN || echo "port $(PORT) is free"

stop: ## Stop whatever listens on PORT (SIGTERM)
	@pids=$$(lsof -t -nP -iTCP:$(PORT) -sTCP:LISTEN); \
	if [ -z "$$pids" ]; then \
		echo "nothing listening on $(PORT)"; \
	else \
		ps -o pid=,comm= -p $$(echo $$pids | tr ' ' ','); \
		kill $$pids && echo "stopped: $$(echo $$pids)"; \
	fi

ENV := bun --env-file=$(ENV_FILE)

db-up: ## Start the local Postgres in Docker (port 54329)
	docker compose up -d --wait

db-down: ## Stop the local Postgres (data is kept)
	docker compose down

db-generate: ## Create a migration from schema changes
	$(ENV) x drizzle-kit generate

db-migrate: ## Apply migrations to the database in ENV_FILE
	$(ENV) x drizzle-kit migrate

db-seed: ## Add sample guests (local database only)
	$(ENV) scripts/seed.ts

db-backup: ## Save guests and wishes to backups/ (use ENV_FILE=... for production)
	bun --env-file=$(ENV_FILE) scripts/backup.ts

admin-reset: ## Forgot the admin password: go back to ADMIN_PASSWORD (use ENV_FILE=... for production)
	bun --env-file=$(ENV_FILE) scripts/admin-reset.ts
