import type { IDateRange } from "../types";


// Для TaskList
export function* eachDay(start: Date, end: Date): Generator<Date> {
  const current = new Date(start);
  current.setHours(0, 0, 0, 0);

  const last = new Date(end);
  last.setHours(0, 0, 0, 0);

  while (current <= last) {
    yield new Date(current);
    current.setDate(current.getDate() + 1);
  }
}

// ДляTaskCard парсинг даты формата "YYYY-MM-DD"
export const parseDate = (value: string): Date => {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day); // месяц в JS начинается с 0
  };

// Логика расчета дней до дедлайна для цвета бейджа
export const daysUntil = (value: string): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = parseDate(value);
    target.setHours(0, 0, 0, 0);
    return Math.round((target.getTime() - today.getTime()) / 86_400_000);
  };

// Для ProfileMeta
export const getWeek = (date: Date): IDateRange => {
  const start = new Date(date);

  start.setHours(0, 0, 0, 0);

  const day = (date.getDay() + 6) % 7;
  start.setDate(date.getDate() - day);

  const end = new Date(start);

  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return {
    start,
    end,
  };
};