import modules from '@/config/modules';
import type { ISidebarItem } from '@/types';

const moduleSetting = modules.modules;

export const productMenu: ISidebarItem[] = [
  {
    heading: null,
    icon: moduleSetting.organization.icon,
    is_active: false,
    is_hidden: false,
    is_blocked: moduleSetting.organization.is_blocked,
    items: null,
    title: 'Главная',
    to: {
      module: 'organizations',
      params: {
        board: '/structure'
      }
    }
  },
  {
    heading: null,
    icon: 'orgs',
    title: 'Оргструктура',
    is_active: false,
    is_hidden: false,
    is_blocked: false,
    items: null,
    to: {
      module: 'organizations',
      params: {
        board: '/list'
      }
    }
  },
  {
    heading: null,
    icon: moduleSetting.reports.icon,
    is_active: false,
    is_hidden: false,
    is_blocked: false,
    title: 'Аналитика',
    to: null,
    items: [
      {
        heading: null,
        icon: null,
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        title: 'Движение персонала',
        items: null,
        to: {
          module: 'reports',
          params: {
            board: 'staff'
          }
        }
      },
      {
        heading: null,
        icon: null,
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Вовлеченность и лояльность',
        to: {
          module: 'reports',
          params: {
            board: 'engagement'
          }
        }
      },
      {
        heading: null,
        icon: null,
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Компетентность',
        to: {
          module: 'reports',
          params: {
            board: '360'
          }
        }
      },
      {
        heading: null,
        icon: null,
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Команда',
        to: {
          module: 'reports',
          params: {
            board: 'team'
          }
        }
      },
      {
        heading: null,
        icon: null,
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Сравнение ОИВ',
        to: {
          module: 'reports',
          params: {
            board: 'departmentcomparison'
          }
        }
      }
    ]
  },
  {
    heading: null,
    icon: moduleSetting.search.icon,
    is_active: false,
    is_hidden: false,
    is_blocked: false,
    to: null,
    title: 'Поиск',
    items: [
      {
        heading: null,
        icon: null,
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'По компетенциям',
        to: {
          module: 'search',
          params: {
            board: '/search/skills'
          }
        }
      }
    ]
  },
  {
    heading: null,
    icon: moduleSetting.polls.icon,
    is_active: false,
    is_hidden: false,
    is_blocked: false,
    to: null,
    title: 'Опросы',
    items: [
      {
        heading: null,
        icon: null,
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Создать опрос',
        to: {
          module: 'polls',
          params: {
            board: '/poll/templates'
          }
        }
      },
      {
        heading: null,
        icon: null,
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Все опросы',
        to: {
          module: 'polls',
          params: {
            board: '/polls/account'
          }
        }
      }
    ]
  },
  {
    heading: null,
    icon: moduleSetting.competitions.icon,
    is_active: false,
    is_hidden: false,
    is_blocked: moduleSetting.competitions.is_blocked,
    items: null,
    title: 'Конкурсы',
    to: {
      module: 'competitions',
      params: {
        board: '/competitions'
      }
    }
  },
  {
    heading: null,
    icon: moduleSetting.help.icon,
    is_active: false,
    is_hidden: false,
    is_blocked: false,
    items: null,
    title: 'Справка',
    to: {
      module: 'help',
      params: {
        board: '/help'
      }
    }
  }
];

export default productMenu;