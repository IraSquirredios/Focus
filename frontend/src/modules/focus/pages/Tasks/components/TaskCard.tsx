import type { IOneTaskProps } from '../../../types';
import { parseDate, daysUntil } from '../../../utils/dateUtils';
import { AdditionalIformation } from './AdditionalIformation';

import styles from './Components.module.css';

export function TaskCard({ task }: IOneTaskProps) {
  const { title, description, status, fields } = task;

  const deadlineStr = fields?.cf_deadline;
  const project = fields?.cf_project || 'Без проекта';
  const type = fields?.cf_type || 'Без типа';

  // Фоматирование дат под вид "16 октября"
  const formattedDeadline = deadlineStr
    ? parseDate(deadlineStr).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
      })
    : '';

  const daysLeft = deadlineStr ? daysUntil(deadlineStr) : Infinity;

  const deadlineClass =
  daysLeft < 0
    ? 'text-red-600 bg-red-50'
    : daysLeft <= 3
    ? 'text-amber-600 bg-amber-50'
    : 'text-blue-600 bg-blue-50';

  return (
    <article
      className={`
        ${styles.task_card} 
        flex
        items-center
        justify-between
        gap-6
        rounded-xl
        border
        border-beerus
        bg-[#F6F7FA]
        px-6
        py-5
        transition
        duration-200
        hover:-translate-y-px
        hover:shadow-md
      `}
    >
      <button type="button" aria-label={`Редактировать ${title}`} onClick={()=>window.dispatchEvent(new CustomEvent('focus-edit',{detail:task}))}>Изменить</button><AdditionalIformation task={task}/>
      <div className="min-w-0 flex-1">
        <h3 className="m-0 text-base font-semibold text-bulma">
          {title || 'Без названия'}
        </h3>

        <p className="mt-1 text-sm text-trunks">
          {description || 'Без описания'}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-6">
        <div className="flex min-w-[95px] max-w-[95px] flex-col items-center gap-1 text-center break-words">
          <span className="text-base text-bulma">
            {type || 'Без типа'}
          </span>

          <span className="text-[13px] text-[#7a7f87]">
            Тип задачи
          </span>
        </div>

        <div className="flex min-w-[95px] max-w-[95px] flex-col items-center gap-1 text-center break-words">
          <span className="text-base text-bulma">
            {status || 'Без статуса'}
          </span>

          <span className="text-[13px] text-[#7a7f87]">
            Статус
          </span>
        </div>

        <div className="flex min-w-[95px] max-w-[95px] flex-col items-center gap-1 text-center break-words">
          <span className="text-base text-bulma">
            {project || 'Без проекта'}
          </span>

          <span className="text-[13px] text-[#7a7f87]">
            Проект
          </span>
        </div>

        <div
          className={`
            inline-flex
            min-h-6
            items-center
            whitespace-nowrap
            rounded-md
            px-2.5
            py-0.5
            text-sm
            font-semibold
            ${deadlineStr ? deadlineClass : 'text-trunks bg-gohan'}
          `}
        >
          {deadlineStr ? `до ${formattedDeadline}` : 'без дедлайна'}
        </div>
      </div>
    </article>
  );
}
