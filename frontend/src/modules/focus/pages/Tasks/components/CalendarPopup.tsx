import { useMemo } from 'react';
import { CustomRadio } from './CustomInputs';


const WEEK_DAYS = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

import type { ICalendarPopupProps as Props } from '../../../types';


export function CalendarPopup({
  viewDate,
  selectedRange,
  preset,
  onPresetChange,
  onViewChange,
  onDayClick,
  onClose,
}: Props) {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const days = useMemo(() => {
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(year, month, 1 - offset);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [year, month]);

  const sameDay = (firstDate: Date, secondDate: Date) =>
    firstDate.toDateString() === secondDate.toDateString();

  return (
    <div
      className="absolute left-0 top-[calc(100%+8px)] z-50 w-[340px] rounded-xl border border-beerus bg-blue-50 p-4 shadow-xl"
      role="dialog"
      aria-label="Выбор диапазона дат"
    >
      <button
        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md text-xl text-trunks transition hover:bg-gohan hover:text-bulma"
        type="button"
        onClick={onClose}
        aria-label="Закрыть"
      >
        ×
      </button>

      <div className="pr-10">
        <label className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm text-bulma transition hover:bg-gohan">
          <CustomRadio
            name="weekPreset"
            checked={preset === 'all'}
            onChange={() => onPresetChange('all')}
          />
          <span className="font-medium">Сбросить фильтрацию по датам</span>
        </label>
        <label className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm text-bulma transition hover:bg-gohan">
          <CustomRadio
            name="weekPreset"
            checked={preset === 'current'}
            onChange={() => onPresetChange('current')}
          />
          <span>Эта неделя</span>
        </label>
        <label className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm text-bulma transition hover:bg-gohan">
          <CustomRadio
            name="weekPreset"
            checked={preset === 'next'}
            onChange={() => onPresetChange('next')}
          />
          <span>Следующая неделя</span>
        </label>
      </div>

      <div className="my-3 h-px bg-beerus" />

      <div className="mb-3 flex items-center">
        <strong className="flex-1 text-base font-semibold text-bulma">
          {MONTHS[month]} {year}
        </strong>
        <div className="flex gap-1">
          <button
            className="flex h-8 w-8 items-center justify-center rounded-md text-xl text-trunks transition hover:bg-gohan hover:text-bulma"
            type="button"
            onClick={() => onViewChange(new Date(year, month - 1, 1))}
            aria-label="Предыдущий месяц"
          >
            ‹
          </button>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-md text-xl text-trunks transition hover:bg-gohan hover:text-bulma"
            type="button"
            onClick={() => onViewChange(new Date(year, month + 1, 1))}
            aria-label="Следующий месяц"
          >
            ›
          </button>
        </div>
      </div>

      <div className="mb-1 grid grid-cols-7">
        {WEEK_DAYS.map((day) => (
          <span
            key={day}
            className="flex h-8 items-center justify-center text-xs font-medium text-trunks"
          >
            {day}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1">
        {days.map((date) => {
          const outside = date.getMonth() !== month;
          const weekend = date.getDay() === 0 || date.getDay() === 6;
          const range =
            date >= selectedRange.start && date <= selectedRange.end;
          const edge =
            sameDay(date, selectedRange.start) ||
            sameDay(date, selectedRange.end);

          return (
            <button
              type="button"
              key={date.toISOString()}
              className={`
                flex h-9 w-full items-center justify-center rounded-md text-sm transition
                ${outside ? 'text-trunks/40' : weekend ? 'text-red-600' : 'text-bulma'}
                ${range ? 'bg-[#4f75ff]/10' : 'hover:bg-gohan'}
                ${edge ? 'bg-[#4f75ff] text-white hover:bg-[#4f75ff]' : ''}
              `}
              style={
                edge
                  ? { backgroundColor: '#4f75ff', color: '#ffffff' }
                  : undefined
              }
              onClick={() => onDayClick(date)}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
