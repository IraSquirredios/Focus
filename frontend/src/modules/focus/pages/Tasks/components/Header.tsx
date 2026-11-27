import homeIcon from '../../../assets/icons/icon-sidebar-home.svg';
import arrowIcon from '../../../assets/icons/icon-arrow-right.svg';
import searchIcon from '../../../assets/icons/icon-search.svg';
import infoIcon from '../../../assets/icons/icon-sidebar-info.svg';

export function Header() {
  return (
    <header className="w-full border-b border-beerus bg-goku px-5 py-2">
      <div className="flex min-h-10 translate-x-[2px] translate-y-[8px] items-center justify-between">
        <div className="flex items-center gap-2 text-sm tracking-[0.5px] text-trunks">
          <img
            className="h-5 w-5 shrink-0"
            src={homeIcon}
            alt=""
            aria-hidden="true"
          />

          <img
            className="h-4 w-4 shrink-0"
            src={arrowIcon}
            alt=""
            aria-hidden="true"
          />

          <span className="text-bulma">
            Иванова Маргарита Ивановна
          </span>

          <img
            className="h-4 w-4 shrink-0"
            src={arrowIcon}
            alt=""
            aria-hidden="true"
          />

          <span>Цели и задачи</span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div
            className="
              flex
              h-10
              w-64
              -translate-x-[5px]
              items-center
              gap-2
              rounded-lg
              border
              border-beerus
              bg-goku
              px-2.5
              transition
              focus-within:border-piccolo
              focus-within:ring-2
              focus-within:ring-piccolo/10
            "
          >
            <img
              className="h-[22px] w-[22px] -translate-x-[2px] shrink-0"
              src={searchIcon}
              alt=""
              aria-hidden="true"
            />

            <input
              className="
                min-w-0
                flex-1
                border-0
                bg-transparent
                text-sm
                text-bulma
                outline-none
                placeholder:text-trunks
              "
              type="text"
              placeholder="Поиск"
            />
          </div>

          <button
            className="
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-lg
              bg-gohan
              transition
              hover:bg-beerus
            "
            type="button"
            aria-label="Информация"
          >
            <img
              className="h-5 w-5"
              src={infoIcon}
              alt=""
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
