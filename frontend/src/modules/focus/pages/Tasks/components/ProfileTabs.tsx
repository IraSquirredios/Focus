import dotsIcon from '../../../assets/icons/icon-dots.svg';

export function ProfileTabs() {
  return (
    <nav
      className="
        mb-6
        flex
        h-11
        w-full
        shrink-0
        items-center
        rounded-lg
        bg-gohan
        p-1
      "
    >
      <button
        className="
          h-9
          min-w-0
          flex-1
          rounded-lg
          px-4
          text-sm
          tracking-[0.5px]
          text-trunks
          transition
          hover:bg-goku/70
          hover:text-bulma
        "
        type="button"
      >
        Информация
      </button>

      <button
        className="
          h-9
          min-w-0
          flex-1
          rounded-lg
          px-4
          text-sm
          tracking-[0.5px]
          text-trunks
          transition
          hover:bg-goku/70
          hover:text-bulma
        "
        type="button"
      >
        Архитектура личности
      </button>

      <button
        className="
          h-9
          min-w-0
          flex-1
          rounded-lg
          px-4
          text-sm
          tracking-[0.5px]
          text-trunks
          transition
          hover:bg-goku/70
          hover:text-bulma
        "
        type="button"
      >
        Опросы и исследования
      </button>

      <button
        className="
          h-9
          min-w-0
          flex-1
          rounded-lg
          bg-goku
          px-4
          text-sm
          tracking-[0.5px]
          font-medium
          text-piccolo
          shadow-sm
        "
        type="button"
      >
        Цели и задачи
      </button>

      <button
        className="
          flex
          h-9
          w-12
          shrink-0
          items-center
          justify-center
          rounded-lg
          transition
          hover:bg-goku/70
        "
        type="button"
        aria-label="Дополнительные действия"
      >
        <img
          className="h-1 w-4"
          src={dotsIcon}
          alt=""
          aria-hidden="true"
        />
      </button>
    </nav>
  );
}
