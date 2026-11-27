import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAppSelector } from '@/hooks';
import chevronDown from '../../../assets/icons/icon-chevron-down.svg';

import type {
  TypeFilterKey,
  IFiltersInterface as FiltersState,
  TypeSortValue,
  IFilter as FilterConfig,
  IFiltersProps as Props,
} from '../../../types';
import filterIcon from '../../../assets/icons/icon-filter.svg';
import sortingIcon from '../../../assets/icons/icon-sorting.svg';

import { CustomCheckbox, CustomRadio } from './CustomInputs';

export function Filters({ filters, setFilters, sort, setSort }: Props) {
  // Читаем опции из Redux
  const options = useAppSelector((state) => state.focus.options);
  console.log('options из Redux:', options);

  // Формируем FILTERS на лету из реальных данных
  const FILTERS: FilterConfig[] = useMemo(
    () => [
      { key: 'type', title: 'Тип задачи', options: options.type },
      { key: 'status', title: 'Статус', options: options.status },
      { key: 'project', title: 'Проект', options: options.project },
    ],
    [options.type, options.status, options.project],
  );

  const [openedFilter, setOpenedFilter] = useState<TypeFilterKey | ''>('');
  const [openedPanel, setOpenedPanel] = useState<'filters' | 'sort' | ''>('');
  const [draftFilters, setDraftFilters] = useState<FiltersState>(filters);
  const [draftSort, setDraftSort] = useState<TypeSortValue>(sort);

  const openFiltersPanel = () => {
    setOpenedFilter('');
    setDraftFilters(filters);
    setOpenedPanel('filters');
  };

  const openSortPanel = () => {
    setOpenedFilter('');
    setDraftSort(sort);
    setOpenedPanel('sort');
  };

  const closePanel = () => setOpenedPanel('');

  const toggleDropdown = (filterKey: TypeFilterKey): void => {
    setOpenedFilter((currentFilter) =>
      currentFilter === filterKey ? '' : filterKey,
    );
  };

  const toggleOption = (filterKey: TypeFilterKey, option: string): void => {
    setDraftFilters((currentFilters) => {
      const currentOptions = currentFilters[filterKey];
      const optionIsSelected = currentOptions.includes(option);
      const nextOptions = optionIsSelected
        ? currentOptions.filter((item) => item !== option)
        : [...currentOptions, option];
      return {
        ...currentFilters,
        [filterKey]: nextOptions,
      };
    });
  };

  const applyOneFilter = (filterKey: TypeFilterKey): void => {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [filterKey]: draftFilters[filterKey],
    }));
    setOpenedFilter('');
  };

  const applyAllFilters = (): void => {
    setFilters(draftFilters);
    closePanel();
  };

  const resetFilters = (): void => {
    const emptyFilters: FiltersState = {
      type: [],
      status: [],
      project: [],
    };
    setFilters(emptyFilters);
    setDraftFilters(emptyFilters);
    setOpenedFilter('');
    closePanel();
  };

  const applySort = () => {
    setSort(draftSort);
    closePanel();
  };

  const resetSort = () => {
    setSort('');
    setDraftSort('');
    closePanel();
  };

  const getButtonText = (filter: FilterConfig) => {
    const selected = filters[filter.key];
    if (selected.length === 0) return filter.title;
    if (selected.length === 1) return selected[0];
    return `${filter.title}: ${selected.length}`;
  };

  const filtersPanelIsOpen = openedPanel === 'filters';
  const sortPanelIsOpen = openedPanel === 'sort';
  const overlayIsOpen = filtersPanelIsOpen || sortPanelIsOpen;

  useEffect(() => {
    if (!overlayIsOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenedPanel('');
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [overlayIsOpen]);

  const panelClass = `fixed bottom-0 right-0 top-0 z-[1000] flex h-screen w-[360px] flex-col bg-blue-50 shadow-2xl transition-transform duration-300`;
  const optionClass = `flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm text-bulma transition hover:bg-gohan`;

  return (
    <section className="relative left-[2px] top-[23px] mb-4">
      <div className="flex items-center gap-3">
        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e5e7eb] transition hover:bg-beerus"
          type="button"
          onClick={openSortPanel}
          aria-label="Открыть сортировку"
        >
          <img className="h-5 w-5" src={sortingIcon} alt="" aria-hidden="true" />
        </button>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e5e7eb] transition hover:bg-beerus"
          type="button"
          onClick={openFiltersPanel}
          aria-label="Открыть фильтры"
        >
          <img className="h-5 w-5" src={filterIcon} alt="" aria-hidden="true" />
        </button>

        {FILTERS.map((filter) => {
          const isOpen = openedFilter === filter.key;
          return (
            <div className="relative" key={filter.key}>
              <button
                className="flex h-10 w-[256px] items-center justify-between gap-4 rounded-lg border bg-goku px-3 text-sm text-bulma transition hover:bg-gohan"
                type="button"
                onClick={() => toggleDropdown(filter.key)}
                aria-expanded={isOpen}
                style={{ border: '1px solid #E2E3E6' }}
              >
                <span>{getButtonText(filter)}</span>
                <img src={chevronDown} className={`text-trunks transition-transform ${isOpen ? 'rotate-180' : ''}`}/>
              </button>
              {isOpen && (
                <div className="absolute left-0 top-12 z-30 min-w-[220px] rounded-xl border border-beerus bg-blue-50 p-2 shadow-xl">
                  {filter.options.map((option) => (
                    <label className={optionClass} key={option}>
                      <CustomCheckbox
                        checked={draftFilters[filter.key].includes(option)}
                        onChange={() => toggleOption(filter.key, option)}
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                  <button
                    className="mt-2 h-9 w-full rounded-lg bg-piccolo px-3 text-sm font-medium text-bulma transition hover:opacity-90"
                    type="button"
                    onClick={() => applyOneFilter(filter.key)}
                  >
                    Применить
                  </button>
                </div>
              )}
            </div>
          );
        })}

        <button
          className="h-10 shrink-0 border-0 bg-transparent px-2 text-sm font-semibold text-piccolo transition hover:opacity-80"
          type="button"
          aria-label="Сбросить фильтры"
          onClick={resetFilters}
        >
          Сбросить фильры
        </button>
      </div>

      {createPortal(
        <>
          <div
            className={`fixed inset-0 z-[999] bg-black/25 transition-opacity duration-300 ${
              overlayIsOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
            }`}
            onClick={closePanel}
          />

          <aside
            className={`${panelClass} ${
              filtersPanelIsOpen
                ? 'visible translate-x-0 pointer-events-auto'
                : 'invisible translate-x-full pointer-events-none'
            }`}
            aria-hidden={!filtersPanelIsOpen}
          >
            <div className="flex min-h-16 items-center justify-between border-b border-beerus px-5">
              <h2 className="m-0 text-lg font-semibold text-bulma">Фильтры</h2>
              <button
                className="flex h-8 w-8 items-center justify-center rounded-md text-2xl text-trunks transition hover:bg-gohan hover:text-bulma"
                type="button"
                onClick={closePanel}
                aria-label="Закрыть фильтры"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {FILTERS.map((filter) => (
                <div className="mb-6" key={filter.key}>
                  <h3 className="mb-2 text-sm font-medium text-trunks">{filter.title}</h3>
                  {filter.options.map((option) => (
                    <label className={optionClass} key={option}>
                      <CustomCheckbox
                        checked={draftFilters[filter.key].includes(option)}
                        onChange={() => toggleOption(filter.key, option)}
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex gap-2 border-t border-beerus p-5">
              <button
                className="h-10 flex-1 rounded-lg bg-piccolo px-4 text-sm font-medium text-bulma transition hover:opacity-90"
                type="button"
                onClick={applyAllFilters}
              >
                Применить
              </button>
              <button
                className="h-10 flex-1 rounded-lg bg-gohan px-4 text-sm text-bulma transition hover:bg-beerus"
                type="button"
                onClick={resetFilters}
              >
                Сбросить фильры
              </button>
            </div>
          </aside>

          <aside
            className={`${panelClass} ${
              sortPanelIsOpen
                ? 'visible translate-x-0 pointer-events-auto'
                : 'invisible translate-x-full pointer-events-none'
            }`}
            aria-hidden={!sortPanelIsOpen}
          >
            <div className="flex min-h-16 items-center justify-between border-b border-beerus px-5">
              <h2 className="m-0 text-lg font-semibold text-bulma">Сортировка</h2>
              <button
                className="flex h-8 w-8 items-center justify-center rounded-md text-2xl text-trunks transition hover:bg-gohan hover:text-bulma"
                type="button"
                onClick={closePanel}
                aria-label="Закрыть сортировку"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="mb-6">
                <h3 className="mb-2 text-sm font-medium text-trunks">Дата создания</h3>
                <label className={optionClass}>
                  <CustomRadio
                    name="sorting"
                    checked={draftSort === 'newest'}
                    onChange={() => setDraftSort('newest')}
                  />
                  <span>Сначала новые</span>
                </label>
                <label className={optionClass}>
                  <CustomRadio
                    name="sorting"
                    checked={draftSort === 'oldest'}
                    onChange={() => setDraftSort('oldest')}
                  />
                  <span>Сначала старые</span>
                </label>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-medium text-trunks">Статус</h3>
                <label className={optionClass}>
                  <CustomRadio
                    name="sorting"
                    checked={draftSort === 'working'}
                    onChange={() => setDraftSort('working')}
                  />
                  <span>Сначала в работе</span>
                </label>
                <label className={optionClass}>
                  <CustomRadio
                    name="sorting"
                    checked={draftSort === 'deadline'}
                    onChange={() => setDraftSort('deadline')}
                  />
                  <span>Сначала ближайший срок</span>
                </label>
              </div>
            </div>
            <div className="flex gap-2 border-t border-beerus p-5">
              <button
                className="h-10 flex-1 rounded-lg bg-piccolo px-4 text-sm font-medium text-bulma transition hover:opacity-90"
                type="button"
                onClick={applySort}
              >
                Применить
              </button>
              <button
                className="h-10 flex-1 rounded-lg bg-gohan px-4 text-sm text-bulma transition hover:bg-beerus"
                type="button"
                onClick={resetSort}
              >
                Сбросить
              </button>
            </div>
          </aside>
        </>,
        document.body,
      )}
    </section>
  );
}
