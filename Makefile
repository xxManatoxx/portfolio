.PHONY: setup dev up stop restart down exec console web-dev web-install web-test web-e2e web-e2e-api web-storybook api-bundle api-gen api-install api-test api-lint sync-skills sync-agents sync-rules sync ci

# Initial setup: install all dependencies, generate API, and start services
setup:
	npm install
	cd web && npm install
	docker compose build
	docker compose up -d
	make api-install
	make api-gen
	cd web && npm run dev -- -p 3001

# Start all services (containers + frontend dev server)
dev:
	docker compose up -d
	cd web && npm run dev -- -p 3001

# Start containers in the background
up:
	docker compose up -d

# Stop containers without removing them
stop:
	docker compose stop

# Restart containers
restart:
	docker compose restart

# Stop and remove containers, networks, and volumes
down:
	docker compose down

# Enter the root shell of the web container
exec:
	docker compose exec web bash

# Open the Rails console in the web container
console:
	docker compose exec web rails console

# --- Frontend (Local) ---

# Install all workspace dependencies
web-install:
	npm install

# Start the frontend development server on port 3001
web-dev:
	cd web && npm run dev -- -p 3001

# Start Storybook
web-storybook:
	cd web && npm run storybook

# Run frontend unit tests
web-test:
	cd web && npx vitest run --config vitest.config.unit.ts

# Run frontend E2E tests (Playwright, headless)
# Usage: make web-e2e / make web-e2e spec=e2e/home.spec.ts
web-e2e:
	cd web && npx playwright test $(spec)

# Run E2E tests with real Rails API (requires: docker compose up)
# Usage: make web-e2e-api / make web-e2e-api spec=e2e/api-auth.spec.ts
web-e2e-api:
	cd web && E2E_WITH_API=true NEXT_PUBLIC_API_MOCK=false npx playwright test $(spec)

# --- API Generation ---

# Generate openapi.json from Zod schemas
api-bundle:
	npx tsx packages/api-contract/generate.ts

# Generate API client, types, MSW mocks via Orval, and shared enum JSON/TS
api-gen: api-bundle
	cd packages/api-contract && npx orval
	npx tsx packages/api-contract/generate-enums.ts

# --- Skills ---

# Sync skills from .claude/ (source of truth) to .agents/ (Antigravity)
# - .claude/rules/ → .agents/rules/, .claude/skills/ → .agents/skills/ にパス置換
# - .claude/agents/ → .agents/workflows/ にパス置換
sync-skills:
	rsync -a --delete .claude/skills/ .agents/skills/
	@find .agents/skills -name '*.md' -exec sed -i '' \
		-e 's|\.claude/rules/|.agents/rules/|g' \
		-e 's|\.claude/skills/|.agents/skills/|g' \
		-e 's|\.claude/agents/|.agents/workflows/|g' {} +

# Convert .claude/agents/ to .agents/workflows/ for Antigravity
# - Remove Claude Code 固有の name: フィールド
# - .claude/rules/ → .agents/rules/, .claude/skills/ → .agents/skills/ にパス置換
# - .claude/agents/ → .agents/workflows/ にパス置換
sync-agents:
	mkdir -p .agents/workflows
	@for f in .claude/agents/*.md; do \
		name=$$(basename "$$f" .md); \
		sed -e '1,/^---$$/{/^name:/d;}' \
		    -e 's|\.claude/rules/|.agents/rules/|g' \
		    -e 's|\.claude/skills/|.agents/skills/|g' \
		    -e 's|\.claude/agents/|.agents/workflows/|g' \
		    "$$f" > ".agents/workflows/$$name.md"; \
	done
	@echo "Synced agents to .agents/workflows/"

# Sync rules from .claude/rules/ (source of truth) to .agents/rules/ (Antigravity)
# - フロントマターを Claude Code 形式 → Antigravity 形式に変換
#   alwaysApply: true  → trigger: always_on
#   alwaysApply: false → trigger: model_decision
sync-rules:
	bash scripts/convert-rules-for-antigravity.sh
	@echo "Synced rules to .agents/rules/"

# Sync all: skills + agents + rules
sync:
	make sync-skills
	make sync-agents
	make sync-rules

# --- Backend (Container) ---

# Install backend dependencies (rebuilds image to apply Gemfile changes)
api-install:
	docker compose build web
	docker compose up -d web

# Run backend tests
# Usage: make api-test [spec=spec/models/user_spec.rb]
api-test:
	docker compose exec -e RAILS_ENV=test web bundle exec rspec $(spec)

# Run backend linter
# Usage: make api-lint / make api-lint fix=1
api-lint:
	docker compose exec web bundle exec rubocop $(if $(fix),--autocorrect,)

# Run full CI pipeline: BE test → Rubocop → FE test → FE lint → E2E (mock) → E2E (API)
# 前提: docker compose up でコンテナが起動済みであること
ci:
	make api-test
	make api-lint
	make web-test
	cd web && npm run lint
	make web-e2e
	make web-e2e-api
