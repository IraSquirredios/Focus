import logo from '../../../assets/icons/icon-logo.svg';
import homeIcon from '../../../assets/icons/icon-sidebar-home.svg';
import diagramIcon from '../../../assets/icons/icon-sidebar-diagramma.svg';
import bagIcon from '../../../assets/icons/icon-sidebar-bag.svg';
import usersIcon from '../../../assets/icons/icon-sidebar-users.svg';
import questionIcon from '../../../assets/icons/icon-sidebar-question.svg';
import searchIcon from '../../../assets/icons/icon-sidebar-search.svg';
import infoIcon from '../../../assets/icons/icon-sidebar-info.svg';
import bellIcon from '../../../assets/icons/icon-bell.svg';
import settingsIcon from '../../../assets/icons/icon-settings.svg';
import avatarIcon from '../../../assets/icons/icon-avatar.svg';

export function Sidebar() {
  const mainMenu = [
    {
      label: 'Главная',
      icon: homeIcon,
      active: true,
    },
    {
      label: 'Аналитика',
      icon: diagramIcon,
    },
    {
      label: 'Орг. структура',
      icon: bagIcon,
    },
    {
      label: 'Сотрудники',
      icon: usersIcon,
    },
    {
      label: 'Опросы',
      icon: questionIcon,
    },
    {
      label: 'Поиск',
      icon: searchIcon,
    },
    {
      label: 'Справка',
      icon: infoIcon,
    },
  ];

  const bottomMenu = [
    {
      label: 'Уведомления',
      icon: bellIcon,
    },
    {
      label: 'Настройки',
      icon: settingsIcon,
    },
  ];

  return (
    <aside
      className="
        flex
        h-[1240px]
        self-start
        w-[240px]
        shrink-0
        flex-col
        bg-[#e8eeff]
        px-5
        pb-12
        pt-6
      "
    >
      <div className="relative mb-16 px-1">
        <img
          className="block w-[160px] -translate-x-[4px] -translate-y-[4px]"
          src={logo}
          alt="Сигма"
        />
        <span className="absolute right-1 top-0 text-trunks" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="m15 5-7 7 7 7" />
          </svg>
        </span>
      </div>

      <nav className="flex -translate-x-[1px] -translate-y-[7px] flex-col gap-[10px]">
        {mainMenu.map((item) => (
          <a
            key={item.label}
            href="#"
            className={`
              flex
              min-h-[42px]
              items-center
              gap-3
              rounded-lg
              px-3
              text-sm
              font-normal
              transition

              ${
                item.active
                  ? 'bg-piccolo/10 text-piccolo'
                  : 'text-trunks hover:bg-goku/60 hover:text-bulma'
              }
            `}
          >
            <img
              className="
                h-5
                w-5
                shrink-0
                object-contain
              "
              src={item.icon}
              alt=""
              aria-hidden="true"
            />

            <span className="leading-5">
              {item.label}
            </span>
            {['Аналитика', 'Опросы', 'Поиск'].includes(item.label) && (
              <svg className="ml-auto shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="m9 5 7 7-7 7" />
              </svg>
            )}
          </a>
        ))}
      </nav>

      <div className="mt-auto -translate-x-[2px] translate-y-[4px]">
        <nav className="mb-[60px] flex flex-col gap-[9px]">
          {bottomMenu.map((item) => (
            <a
              key={item.label}
              href="#"
              className="
                flex
                min-h-[42px]
                items-center
                gap-3
                rounded-lg
                px-3
                text-sm
                text-trunks
                transition
                hover:bg-goku/60
                hover:text-bulma
              "
            >
              <img
                className="
                  h-5
                  w-5
                  shrink-0
                  object-contain
                "
                src={item.icon}
                alt=""
                aria-hidden="true"
              />

              <span className="leading-5">
                {item.label}
              </span>
            </a>
          ))}
        </nav>

        <div
          className="
            flex
            items-center
            gap-3
            rounded-xl
            px-3
            py-3
          "
        >
          <img
            className="
              h-11
              w-11
              shrink-0
            "
            src={avatarIcon}
            alt=""
            aria-hidden="true"
          />

          <div className="min-w-0">
            <div
              className="
                truncate
                text-sm
                font-semibold
                leading-5
                text-bulma
              "
            >
              Мария
            </div>

            <div
              className="
                truncate
                text-xs
                leading-4
                text-trunks
              "
            >
              mail@mail.ru
            </div>
          </div>
          <svg className="ml-auto shrink-0 text-trunks" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="m9 5 7 7-7 7" />
          </svg>
        </div>
      </div>
    </aside>
  );
}
