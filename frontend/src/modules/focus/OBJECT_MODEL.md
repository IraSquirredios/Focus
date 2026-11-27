# Фокус — Загрузка задач сотрудника

## Объектная модель модуля "Фокус"

## 📖 Описание
Веб-страница продукта Сигма для вывода актуальных задач сотрудника

## 🛠 Технологии
- React 19.2.8
- TypeScript ~6.0.2
- Redux Toolkit 2.12.0 (стейт-менеджмент)
- Axios 1.20.0 (HTTP-клиент)
- TailwindCSS 3.4.19
- Vite (сборка)


### Взаимодействие фронтенда с бэкендом

Frontend === Backend
│ │
│── GET /user_id/JWT token ──►│ (запрос к бэкенду 
                                на получение задач) │─────► |── GET /api/tasks/{node_id} ──►| (запрос бэкенда к Райде)
│◄── Tasks List ────────────│ (передача фронтенду задач)    │◄── Raida Tasks List ────────────│ (ответ Райды бэкенду)


## 📁 Структура проекта

src/modules/focus/
├── index.ts                    # экспортирует FocusRouter
├── FocusRouter.tsx             # основной роут
├── types.ts                    # типы и интерфейсы
├── api/                        # API-слой модуля focus
│   ├── README.md               
│   └── requests.ts             # запросы для получения задач
├── store/
│   ├── slices.ts               # слайсы Redux Toolkit
├── utils/
│   └── dateUtils.ts            # дополнительные функции
└── pages/
    ├── Overview/               # визитка модуля
    │   ├── Overview.tsx
    │   ├── layout.ts
    │   └── widgets.json        # виджеты
    └── Tasks/                  # страница задач
        ├── TasksPage.tsx       # связующий компонент
        └── components/         # состовляющие компоненты
            ├── Header.tsx
            ├── Sidebar.tsx
            ├── ProfileTabs.tsx
            ├── EmployeeInfo.tsx
            ├── ProfileMeta.tsx
            ├── ProfileActions.tsx
            ├── Filters.tsx
            ├── TaskList.tsx
            ├── TaskCard.tsx
            └── CalendarPopup.tsx

## Описание компонентов

- Проект состоит из 11 компонентов:

### 1. Компонент TasksPage
Назначение: Базовый шаблон приложения, который рендерит общую структуру страниц

Структура:
TasksPage
├── Header (шапка с логотипом и кнопками)
├── EmployeeInfo (информация сотрудника)
├── ProfileTabs (разделы информации сотрудника)
├── ProfileMeta (обработка календаря)
├── ProfileActions (дополнительные возможности)
├── Filters (панель фильтрации и сортировки задач)
├── TaskList (вывод задач)
└── Sidebar (боковая панель)

Используемые сторы:
setTasks — вывод полученных задач

## Описание Сторов

### 1. focusSlice

Назначение: Универсальный слайс для обработки всех необходимых состояний

Пример использования:
```typescript
import { useAppSelector, useAppDispatch } from '@/hooks';
import { setCount } from '../../../store/slices'; 

// Получение начальной даты календаря
const startDate = useAppSelector((state) => state.focus.dateRange.start);

// Получение конечной даты календаря
const endDate = useAppSelector((state) => state.focus.dateRange.end);

// Получение списка задач
const tasksToShow = useAppSelector((state) => state.focus.tasks);
```
