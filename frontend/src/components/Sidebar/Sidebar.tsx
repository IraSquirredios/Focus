import { forwardRef, ReactNode, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Tooltip } from '@heathmont/moon-core-tw';
import cn from 'classnames';
import { setMenuSmall } from '@/store/slices/ui.store';
import modules from '@/config/modules';
import { productMenu } from '@/config/menu';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { getDataFromLocalStorage, getDomainFromAddress, getSidebarItems } from '@/utils';
import { ISidebarItem, ISidebarSettings } from '@/types';
import User from './User/User';
import UserMenu from './User/UserMenu';
import Icon from '../Icon/Icon';
import styles from './Sidebar.module.css';

interface ISidebarItemProps {
  small: boolean;
  item: ISidebarItem;
  children?: ReactNode;
}

interface ISidebarItemWithTooltipProps {
  small: boolean;
  title: string;
  children: ReactNode;
}

const Sidebar = () => {
  const { filters, filterDeputies } = useAppSelector((state) => state.government);
  const [openedMenu, setOpenedMenu] = useState<string>('');
  const [menuActive, setMenuActive] = useState<boolean>(false);
  const [small, setSmall] = useState<boolean>(false);
  const [logoUrl, setLogoUrl] = useState<string>('/imgs/sidebar/logo.svg');
  const [logoSmallUrl, setLogoSmallUrl] = useState<string>('/imgs/sidebar/logo-small.svg');
  const location = useLocation();
  const currentPath = location.pathname;
  const dispatch = useAppDispatch();
  const accountId = localStorage.getItem('accountId') || '';
  const moduleSetting = modules.modules;

  const profile = getDataFromLocalStorage('profile');

  /** ищем конфиг бокового меню в localStorage */
  const localSettings: ISidebarSettings = getDataFromLocalStorage('sidebarSettings');

  const basePath: string = getDataFromLocalStorage('baseSettings')?.base_url?.value;

  const iconsMap: Record<string, string> = {
    Главная: moduleSetting.organization.icon,
    Конкурсы: moduleSetting.competitions.icon,
    Оргструктура: 'orgs',
    Аналитика: moduleSetting.reports.icon,
    Поиск: moduleSetting.search.icon,
    Опросы: moduleSetting.polls.icon,
    Справка: moduleSetting.help.icon
  };

  const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  const getCurrentBoard = () => {
    const segments = currentPath.split('/').filter(Boolean);

    if (segments.length < 2) {
      return undefined;
    }

    // /module/board/...
    if (!UUID_REGEX.test(segments[1])) {
      return segments[1];
    }

    // /module/:id/board/...
    return segments[2];
  };

  /** находим и строим маршрут */
  const buildPath = (item: ISidebarItem) => {
    if (!item.to) return '/';

    if (item.title === 'Главная') {
      return '/';
    }

    return `/${item.to.module}` === item.to.params.board
      ? item.to.params.board
      : `/${item.to.module}${item.to.params.board}`;
  };

  const isLinkActive = (item: ISidebarItem) => {
    if (item.title === 'Главная') {
      return currentPath === '/';
    }

    const routeModule = currentPath.split('/')[1];
    const activeModule = (modules.aliases as Record<string, string>)?.[routeModule] ?? routeModule;

    return item.to?.module === activeModule;
  };

  const isBoardActive = (board: string) => {
    if (!board || board === 'none') {
      return false;
    }

    // board задан как полный путь: /module/submodule
    if (board.startsWith('/')) {
      return currentPath === board || currentPath.startsWith(`${board}/`);
    }

    return getCurrentBoard() === board;
  };

  const isButtonActive = (item: ISidebarItem) => {
    if (!item.items) return false;

    return item.items.some((subItem) => {
      const board = subItem.to?.params.board;

      return isBoardActive(board ?? '');
    });
  };

  const isGroupOpened = (item: ISidebarItem) => {
    return openedMenu === item.title || isButtonActive(item);
  };

  const config = {
    logo: {
      img: logoUrl,
      imgSmall: logoSmallUrl,
      link: basePath ?? '/'
    },
    setSmall: {
      btnIcon: '/imgs/sidebar/menu-arrow.png',
      onClick: () => setSmall(!small)
    },
    mainMenu: {
      default_collapsed: true,
      items: productMenu
    },
    accountInfo: {
      name: `${profile.first_name} ${profile.last_name}`,
      email: profile.login || '',
      image: profile.avatar
    }
  };

  /** если есть, подставляем пользовательский конфиг, нет - базовый */
  const sourceItems = Array.isArray(localSettings?.items)
    ? getSidebarItems(localSettings.items)
    : getSidebarItems(config.mainMenu.items as ISidebarItem[]);

  const sidebarSettings = sourceItems.map((item) => {
    return {
      ...item,
      icon: item.icon ?? iconsMap[item.title]
    };
  });

  /** пункт без вложенного меню */
  const SidebarLink = forwardRef<HTMLAnchorElement, ISidebarItemProps>(({ item }, ref) => (
    <Link
      ref={ref}
      className={cn(styles.menu_list_link, {
        [styles.menu_list_link_small]: small,
        [styles.menu_list_link_disabled]: item.is_blocked,
        [styles.menu_list_link_active]: isLinkActive(item)
      })}
      to={buildPath(item)}
    >
      <Icon
        name={item.icon}
        path="sidebar"
        isBlocked={item.is_blocked}
        active={isLinkActive(item)}
        className={styles.menu_icon}
      />
      {!small && item.title}
    </Link>
  ));

  /** пункт с вложенными меню */
  const SidebarButton = forwardRef<HTMLButtonElement, ISidebarItemProps>(({ item, children }, ref) => (
    <button
      ref={ref}
      disabled={item.is_blocked}
      className={cn(styles.menu_list_btn, {
        [styles.menu_list_btn_small]: small,
        [styles.menu_list_btn_active]: isButtonActive(item)
      })}
      onClick={() => {
        if (small) {
          setSmall(false);
        }

        setOpenedMenu(openedMenu === item.title ? '' : item.title);
      }}
    >
      <Icon
        name={item.icon}
        path={'sidebar'}
        isBlocked={item.is_blocked}
        className={cn(styles.menu_icon)}
      />
      {!small && item.title}
      {children}
    </button>
  ));

  const SidebarItemWithTooltip = ({ small, title, children }: ISidebarItemWithTooltipProps) => {
    if (!small) {
      return <>{children}</>;
    }

    return (
      <Tooltip>
        <Tooltip.Trigger>{children}</Tooltip.Trigger>

        <Tooltip.Content
          position="right"
          className="tooltip"
        >
          {title}
          <Tooltip.Arrow />
        </Tooltip.Content>
      </Tooltip>
    );
  };

  useEffect(() => {
    const domainParam = getDomainFromAddress();
    let isActive = true;

    const applyStylesSettings = (settings?: {
      logo?: { value?: string };
      logo_small?: { value?: string };
      is_authority?: { value?: boolean };
    }) => {
      if (!isActive || !settings) return;

      const logo = settings.logo?.value;
      const logoSmall = settings.logo_small?.value;
      if (logo) setLogoUrl(logo);
      if (logoSmall) setLogoSmallUrl(logoSmall);
    };

    const loadStylesSettings = async () => {
      const settings: Record<string, any> = getDataFromLocalStorage('baseSettings');

      if (settings) {
        applyStylesSettings(settings);
        return;
      }

      if (accountId && domainParam) {
        try {
          const settings: Record<string, any> = await getDataFromLocalStorage('baseSettings');
          if (settings) {
            applyStylesSettings(settings);
          }
        } catch (err) {
          console.warn('[Sidebar] Не удалось загрузить настройки base аккаунта:', err);
        }
      }
    };

    loadStylesSettings();

    return () => {
      isActive = false;
    };
  }, [accountId]);

  useEffect(() => {
    if (small) {
      localStorage.setItem('isMenuSmall', 'true');
      dispatch(setMenuSmall(true));
    } else {
      localStorage.removeItem('isMenuSmall');
      dispatch(setMenuSmall(false));
    }
  }, [small, dispatch]);

  return (
    <section className={!small ? `${styles.container}` : cn(styles.container, styles.container_small)}>
      <button
        onClick={() => config.setSmall.onClick()}
        className={!small ? `${styles.menu_btn}` : cn(styles.menu_btn, styles.menu_btn_small)}
      />
      <Link
        to={config.logo.link}
        className={!small ? `${styles.logo}` : cn(styles.logo, styles.logo_small)}
      >
        <img src={!small ? config.logo.img : config.logo.imgSmall} />
      </Link>
      <nav className={styles.nav}>
        <ul className={styles.menu_list}>
          {sidebarSettings.map((item) => (
            <li
              key={item.title}
              className={styles.menu_list_item}
            >
              {item.to !== null ? (
                <SidebarItemWithTooltip
                  small={small}
                  title={item.title}
                >
                  <SidebarLink
                    small={small}
                    item={item}
                  />
                </SidebarItemWithTooltip>
              ) : (
                <div className={styles.menu_list_btn_container}>
                  <SidebarItemWithTooltip
                    small={small}
                    title={item.title}
                  >
                    <SidebarButton
                      small={small}
                      item={item as any}
                    />
                  </SidebarItemWithTooltip>
                  <ul
                    className={styles.expandable_container}
                    style={isGroupOpened(item as any) && !small ? {} : { display: 'none' }}
                  >
                {item.items?.map((i) => {
                  const board = i.to?.params.board ?? '';

                  return (
                    <li
                      key={i.title}
                      className={styles.expandable_container_item}
                    >
                      <a
                        href={
                          board !== 'none' && item.title === 'Аналитика'
                            ? filters.length && filterDeputies.length
                              ? `/reports/${board}/filter/p/${filterDeputies.join(',')}/o/${filters.join(',')}`
                              : filters.length
                                ? `/reports/${board}/filter/o/${filters.join(',')}`
                                : filterDeputies.length
                                  ? `/reports/${board}/filter/p/${filterDeputies.join(',')}`
                                  : `/reports/${board}`
                            : board !== 'none'
                              ? `${board}`
                              : ''
                        }
                        className={cn(styles.expandable_container_link, {
                          [styles.expandable_container_link_disabled]: i.is_blocked
                        })}
                        key={board}
                        style={
                          isBoardActive(board)
                            ? {
                                backgroundColor: 'var(--accent-color)',
                                color: '#fff',
                                fontWeight: 500
                              }
                            : {}
                        }
                      >
                        {i.title}
                      </a>
                    </li>
                  );
                })}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ul>
        <div className={styles.user_menu_container}>
          <User
            mode="sidebar"
            arrow={true}
            name={config.accountInfo.name}
            email={config.accountInfo.email}
            img={config.accountInfo.image}
            small={small}
            onClick={setMenuActive}
            menuActive={menuActive}
          />
          <UserMenu
            active={menuActive}
            setActive={setMenuActive}
            userName={config.accountInfo.name}
            userEmail={config.accountInfo.email}
            userPic={config.accountInfo.image}
            small={small}
          />
        </div>
      </nav>
    </section>
  );
};

export default Sidebar;
