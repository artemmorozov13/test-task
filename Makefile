COMPOSE ?= docker compose

.PHONY: up deploy down build logs ps urls

up:
	$(COMPOSE) up -d --build
	@$(MAKE) --no-print-directory urls

deploy: up

down:
	$(COMPOSE) down

build:
	$(COMPOSE) build

logs:
	$(COMPOSE) logs -f

ps:
	$(COMPOSE) ps

urls:
	@printf "\n"
	@printf "Сервисы запущены:\n"
	@printf "  Frontend:      http://localhost:5173\n"
	@printf "  Backend API:   http://localhost:3000/api\n"
	@printf "  Swagger docs:  http://localhost:3000/api/docs\n"
	@printf "\n"
