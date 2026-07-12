# Pawn Backend

Backend для управления залогами, клиентами и каталогом товаров ломбарда.

В составе запускаются:

- `gateway` - HTTP API и Swagger;
- `client` - React-приложение оператора;
- `pledge-service` - gRPC микросервис залогов и выкупа;
- `consumers-service` - gRPC микросервис клиентов;
- `catalog-service` - gRPC микросервис каталога: разделы, категории, подкатегории и товары;
- `postgres` - база данных.

## Требования

- Docker
- Docker Compose
- Make

## Запуск

```bash
make up
```

Команда соберет образы и поднимет контейнеры в Docker network.

После запуска:

- HTTP API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/api/docs`
- Клиентское приложение: `http://localhost:5173`
- gRPC pledge-service: `localhost:50058`
- gRPC catalog-service: `localhost:50059`
- gRPC consumers-service: `localhost:50060`
- PostgreSQL: `localhost:5432`

## Полезные команды

```bash
make deploy
```

Собрать и поднять всю группу контейнеров, включая frontend.

```bash
pnpm client:dev
```

Запустить React-приложение на Vite. По умолчанию API проксируется на `http://localhost:3000`.

```bash
pnpm build:client
```

Собрать клиентское приложение.

```bash
make logs
```

Посмотреть логи контейнеров.

```bash
make ps
```

Посмотреть статус контейнеров.

```bash
make down
```

Остановить контейнеры.

## Важно

Gateway общается с микросервисами внутри Docker network:

- `pledge-service:50058`
- `catalog-service:50059`
- `consumers-service:50060`

Клиентский контейнер общается с gateway внутри той же Docker network:

- `gateway:3000`

Shared packages из `packages/*` собираются один раз на этапе Docker build и
используются сервисами уже в собранном виде.
