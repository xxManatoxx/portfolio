.PHONY: up down test lint e2e ci

# 隔離テスト環境（トップレベルの docker compose とポートが被らない）
# DB: 15432, API: 13000, Firebase Auth: 19099, Firebase UI: 14000

# Start isolated test containers
up:
	bin/test-runner up

# Stop isolated test containers
down:
	bin/test-runner down

# Run rspec
# Usage: make test [spec=spec/requests/api/v1/item_groups_spec.rb]
test:
	bin/test-runner run $(spec)

# Run rubocop
# Usage: make lint / make lint fix=1
lint:
	bin/test-runner lint $(if $(fix),--autocorrect,)

# Run Playwright E2E with isolated API
# Usage: make e2e [spec=e2e/api-auth.spec.ts]
e2e:
	bin/test-runner e2e $(spec)

# Full backend CI: test → lint → E2E
ci: up test lint e2e
