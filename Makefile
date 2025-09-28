SHELL := /bin/zsh

.PHONY: help dev test e2e load fmt down kube-deploy

help:
	@echo "Available targets:"
	@echo "  dev         Start local stack (docker-compose), run migrations + seed"
	@echo "  test        Run unit + integration + web unit tests"
	@echo "  e2e         Run Cypress E2E against local stack"
	@echo "  load        Run k6 load tests"
	@echo "  fmt         Run formatters (Spotless, Prettier)"
	@echo "  down        Stop local stack and clean volumes"
	@echo "  kube-deploy Render and apply Helm manifests"

dev:
	@echo "Starting local dev stack..."
	docker compose -f infra/docker/compose.yml up -d
	@echo "Applying migrations and seeding (services perform Flyway on startup)..."

test:
	@echo "Running backend unit & integration tests (to be implemented)"
	@echo "Running web unit tests (to be implemented)"

e2e:
	@echo "Running Cypress E2E"
	cd tests/e2e && npm install && npm run e2e

load:
	@echo "Running k6 load tests"
	k6 run tests/load/chat_broadcast.js

fmt:
	@echo "Running formatters (to be implemented)"

down:
	@echo "Stopping and cleaning local stack..."
	docker compose -f infra/docker/compose.yml down -v

kube-deploy:
	@echo "Rendering and applying Helm manifests (to be implemented)"


