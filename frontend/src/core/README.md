# core — ядро Sigma

Общие принципы и соглашения системы:
- api-слой, доступ к данным
- общие UI-компоненты (дроверы, алерты, меню, попапы и др.)
- layout-as-config (`LayoutTemplate`)
- security (CASL, ability, `Can`, `ProtectedRoute`)
- общие типы, утилиты, конфиги
- темы (`core/theme/<name>/theme.css`)

## Правила
- `core` **не зависит** ни от `modules`, ни от `app`, ни от `shared`.
- Изменения в `core` — **только через MR с ревью maintainer'а**. Команды могут предлагать MR, но не мержить.
- Постепенно в `core` переезжает старое (`@/components`, `@/services`, `@/security`, …) по мере продуктовых задач.
- **Новый код в `core`** — только по согласованию с maintainer'ом.