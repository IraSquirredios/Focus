# Boost — геймификация сотрудников

Модуль boost: значки (badges), ачивки, рейтинги.

- **Версия:** 0.1.0
- **Ответственный:** команда boost
- **Ветка:** `dev.boost`
- **Окружение:** `boost.sigma.skroy.ru`
- **URL:** `/boost/<submodule>`

## Подмодули
- `overview` — обзор модуля (шаблонный)

## API-сервисы
- `VITE_BOOST_PLANKA_URL` — сервис «Планка»
- `VITE_BOOST_MAIN_URL` — основной сервис boost

## Метаданные модуля
См. `config.ts` — версия, описание, подмодули, сервисы.
Название модуля берётся из `modules.ts` (`title`), не дублируется здесь.

## Публичный API
См. `index.ts` — что модуль экспортирует наружу.

## Структура

modules/boost/
- README.md
- index.ts ← публичный API
- config.ts ← метаданные модуля
- types.ts
- BoostRouter.tsx ← диспетчер подмодулей
- api/ ← api-вызовы
- pages/ ← страницы подмодулей
- components/ ← компоненты модуля
- theme/ ← тема boost (пока пусто)

## Что можно копировать для нового модуля
- `BoostRouter.tsx` — структура диспетчера.
- `config.ts` — метаданные (version, description, submodules, services).
- `pages/Overview/` — шаблон overview-страницы.
- `api/` — шаблон api-модуля.
