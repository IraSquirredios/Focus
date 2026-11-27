export default {
  main: {
    is_breadcrumbs: true,
    is_heading: true,
    title: 'Главная',
    description: '',
    hint: {
      text: '',
      url: '',
      action: 'link',
      action_header: ''
    },
    breadcrumbs: 'full',
    items: [
      {
        heading: null,
        icon: '',
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Структура',
        to: {
          module: 'organizations',
          params: {
            board: 'structure'
          }
        }
      },
      {
        heading: null,
        icon: '',
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Общие показатели',
        to: {
          module: 'organizations',
          params: {
            board: 'stats'
          }
        }
      },
      {
        heading: null,
        icon: '',
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Организации',
        to: {
          module: 'organizations',
          params: {
            board: 'list'
          }
        }
      }
    ]
  },
  organizations: {
    is_breadcrumbs: false,
    is_heading: true,
    title: 'Оргструктура',
    description: '',
    hint: {
      text: '',
      url: '',
      action: 'link',
      action_header: ''
    },
    breadcrumbs: 'full',
    items: [
      {
        heading: null,
        icon: null,
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Об организации',
        to: {
          module: 'organization',
          params: {
            board: 'about'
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
        title: 'Общие показатели',
        to: {
          module: 'organization',
          params: {
            board: 'stats'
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
        title: 'Структура',
        to: {
          module: 'organization',
          params: {
            board: 'structure'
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
        title: 'Сотрудники',
        to: {
          module: 'organization',
          params: {
            board: 'employees'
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
        title: 'Опросы и исследования',
        to: {
          module: 'organization',
          params: {
            board: 'polls'
          }
        }
      }
    ]
  },
  employee: {
    is_breadcrumbs: true,
    is_heading: true,
    title: '',
    description: '',
    hint: {
      text: '',
      url: '',
      action: 'link',
      action_header: ''
    },
    breadcrumbs: 'full',
    items: [
      {
        heading: null,
        icon: null,
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Информация',
        to: {
          module: 'employee',
          params: {
            board: 'info'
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
        title: 'Показатели',
        to: {
          module: 'employee',
          params: {
            board: 'stats'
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
        title: 'Опросы и исследования',
        to: {
          module: 'employee',
          params: {
            board: 'polls'
          }
        }
      }
    ]
  },
  team: {
    is_breadcrumbs: true,
    is_heading: true,
    title: '',
    description: '',
    hint: {
      text: '',
      url: '',
      action: 'link',
      action_header: ''
    },
    breadcrumbs: 'full',
    items: [
      {
        heading: null,
        icon: null,
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'О команде',
        to: {
          module: 'team',
          params: {
            board: 'about'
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
        title: 'Показатели',
        to: {
          module: 'team',
          params: {
            board: 'stats'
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
        title: 'Сотрудники',
        to: {
          module: 'team',
          params: {
            board: 'employees'
          }
        }
      }
    ]
  },
  competitions: {
    is_breadcrumbs: true,
    is_heading: true,
    title: 'Конкурсы',
    description: 'В этом разделе вы можете работать с доступными конкурсами и управлять заявками',
    hint: {
      text: '',
      url: '',
      action: 'link',
      action_header: ''
    },
    breadcrumbs: 'full',
    items: [
      {
        heading: null,
        icon: '',
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Информация о конкурсе',
        to: {
          module: 'competitions',
          params: {
            board: 'about'
          }
        }
      },
      {
        heading: null,
        icon: '',
        is_active: false,
        is_hidden: false,
        is_blocked: false,
        items: null,
        title: 'Мои заявки',
        to: {
          module: 'competitions',
          params: {
            board: 'applications'
          }
        }
      }
    ]
  }
};
