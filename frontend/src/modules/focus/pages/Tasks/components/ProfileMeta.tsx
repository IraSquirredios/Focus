import { useState } from 'react';
import calendarIcon from '../../../assets/icons/icon-calendar.svg';
import { CalendarPopup } from './CalendarPopup';
import { getWeek } from '../../../utils/dateUtils';
import { useAppSelector, useAppDispatch } from '@/hooks';
import { setDateRange } from '../../../store/slices';
import type { IDateRange, TypePreset } from '../../../types';

const formatDate = (date: Date) => {
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export function ProfileMeta() {
  const countTasks = useAppSelector((state) => state.focus.count);
  const dateRange = useAppSelector((state) => state.focus.dateRange);
  const dispatch = useAppDispatch();

  const [isOpen, setIsOpen] = useState(false);
  const [range, setRange] = useState<IDateRange>(dateRange || getWeek(new Date()));
  const [preset, setPreset] = useState<TypePreset>(dateRange ? 'custom' : 'all');
  const [viewDate, setViewDate] = useState(
    () => new Date(range.start.getFullYear(), range.start.getMonth(), 1),
  );

  // Состояние для отслеживания этапа выбора диапазона
  const [selectionStep, setSelectionStep] = useState<'start' | 'end'>('start');

  const selectPreset = (value: TypePreset): void => {
    if (value === 'all') {
      setPreset('all');
      dispatch(setDateRange(null));
      setSelectionStep('start');
      return;
    }

    const date = new Date();
    if (value === 'next') {
      date.setDate(date.getDate() + 7);
    }
    const nextRange = getWeek(date);
    setPreset('custom');
    setRange(nextRange);
    setViewDate(new Date(nextRange.start.getFullYear(), nextRange.start.getMonth(), 1));
    dispatch(setDateRange(nextRange));
    setSelectionStep('start');
  };

  // Произвольный выбор диапазона двумя кликами
  const selectDay = (date: Date): void => {
    if (selectionStep === 'start') {
      // Первый клик — устанавливаем начало. Конец временно = начало (один день).
      // В Redux пока не диспатчим — фильтр применится после выбора конца.
      setRange({ start: date, end: date });
      setPreset('custom');
      setSelectionStep('end');
    } else {
      // Второй клик — устанавливаем конец. Если дата раньше начала — меняем местами.
      const start = date < range.start ? date : range.start;
      const end = date < range.start ? range.start : date;
      const newRange = { start, end };

      setRange(newRange);
      setPreset('custom');
      dispatch(setDateRange(newRange));
      setSelectionStep('start');
    }
  };

  return (
    <div className="relative z-10">
      <button
        className="relative flex min-w-[275px] flex-col gap-1 rounded-xl bg-goku px-6 py-4 pr-12 text-left shadow-sm transition hover:shadow-md"
        type="button"
        onClick={() => setIsOpen((value) => !value)}
      >
        <div className="flex items-center text-base leading-6 tracking-[-0.5px]">
          <span className="text-trunks">Даты: </span>
          <span className="ml-1 text-[15px] text-bulma">
            {dateRange ? `${formatDate(dateRange.start)} – ${formatDate(dateRange.end)}` : 'Все'}
          </span>
        </div>
        <div className="flex items-center text-base leading-6">
          <span className="text-trunks">Загруженность: </span>
          <span className="ml-1 text-bulma">
            <span className="font-semibold">{countTasks}</span> задач
          </span>
        </div>
        <img
          className="absolute right-4 top-4 h-6 w-6"
          src={calendarIcon}
          alt=""
          aria-hidden="true"
        />
      </button>
      {isOpen && (
        <CalendarPopup
          viewDate={viewDate}
          selectedRange={range}
          preset={preset}
          onPresetChange={selectPreset}
          onViewChange={setViewDate}
          onDayClick={selectDay}
          onClose={() => {
            setIsOpen(false);
            // Если пользователь закрыл попап, не закончив выбор — сбрасываем этап
            setSelectionStep('start');
          }}
        />
      )}
    </div>
  );
}
