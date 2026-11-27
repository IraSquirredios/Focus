# Соглашения по проекту

## Naming

Все файлы в `camelCase`  
Компоненты в `PascalCase`  
Все директории в `kebab-case`

## Branches

Названия веток:

- `feat/description-in-kebab-case` - что-то новое. новый виджет, страница и тп. или же изменение существующих страниц, виджетов и тп.
- `fix/description-in-kebab-case` - багфиксы, правки и тп
- `refactor/description-in-kebab-case` - рефакторинг

примеры:

- `feature/create-time-slot-widget`
- `fix/cannot-pick-time-slot`
- `refactor/time-slot-widget`

## Commits

Перед коммитом желательно добавить категорию:

- `feat:` - добавили что-то новое или изменили существующее
- `fix:` - поправили баг
- `refactor:` - рефакторинг
- `style:` - изменение стилей
  или что-то подобное

  примеры:

  - `feat: add new time-slot widget`
  - `feat: update time-slot widget`
  - `fix: fix bug when we couldn't pick a time-slot in time-slot widget`
  - `refactor: move time-slot picking feature from /widgets to /features folder`
  - `style: change time-slot widget styles`

