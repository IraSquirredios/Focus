import CheckScores from './CheckScores/CheckScores';
import ChooseEmp from './ChooseEmp';
import CreateProfile from './CreateProfile/CreateProfile';
import CreateUser from './CreateUser/CreateUser';
import EditEmp from './EditEmp/EditEmp';
import ExtendedSearch from './ExtendedSearch/ExtendedSearch';
import FireEmployee from './FireEmployee/FireEmployee';
import HireEmployee from './HireEmployee/HireEmploye';
import ManageAccess from './ManageAccess/ManageAccess';
import CreateOrganization from './Organizations/CreateOrganization';
import EditOrganization from './Organizations/EditOrganization';
import EmployeeProfileView from './Organizations/EmployeeProfileView';
import EditEmployeeProfile from './Organizations/EditEmployeeProfile';
import EditEmployeeUser from './Organizations/EditEmployeeUser';
import OrganizationEmployees from './Organizations/OrganizationEmployees';
import OrganizationsView from './Organizations/OrganizationsView';
import OrganizationView from './Organizations/OrganizationView';
import SkillChange from './SkillChange/SkillChange';

export const adminConfig = [
  {
    type: 'search',
    sections: [
      {
        section: 'employee',
        info: {
          default: {
            heading: 'Поиск сотрудника',
            description: 'Выберите сотрудника, для которого вносите новые данные',
            btns: [
              { text: 'Освободить от должности', type: 'action', section: 'employee', block: 'manage', action: 'fire-employee' },
              { text: 'Принять на работу', type: 'action', section: 'employee', block: 'manage', action: 'hire-employee' },
              { text: 'Посмотреть результаты оценок', type: 'action', section: 'employee', block: 'skills', action: 'show-assessment' },
              { text: 'Добавить результаты оценки', type: 'action', section: 'employee', block: 'skills', action: 'make-assessment' },
              { text: 'Изменить должность', type: 'action', section: 'employee', block: 'specialty', action: 'edit-specialty' }
            ],
            stepAmount: 1,
            page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <ChooseEmp btns={btns} setSearchExtended={setSearchExtended} setStep={setStep} />
          },
          defaultExtended: {
            heading: 'Расширенный поиск сотрудника',
            description: 'Заполните одно или несколько полей и нажмите кнопку  «Найти»',
            btns: [
              { text: 'Освободить от должности', type: 'action', section: 'employee', block: 'manage', action: 'fire-employee' },
              { text: 'Принять на работу', type: 'action', section: 'employee', block: 'manage', action: 'hire-employee' },
              { text: 'Посмотреть результаты оценок', type: 'action', section: 'employee', block: 'skills', action: 'show-assessment' },
              { text: 'Добавить результаты оценки', type: 'action', section: 'employee', block: 'skills', action: 'make-assessment' },
              { text: 'Изменить должность', type: 'action', section: 'employee', block: 'specialty', action: 'edit-specialty' }
            ],
            stepAmount: 1,
            page: (btns: [], setSearchExtended: (arg: boolean) => void) => <ExtendedSearch btns={btns} setSearchExtended={setSearchExtended} />
          },
          specified: [
            {
              block: 'skills',
              actions: [
                {
                  action: 'show-assessment',
                  heading: 'Поиск сотрудника для просмотра результатов оценок',
                  description: 'Выберите сотрудника, чтобы просмотреть результаты оценок',
                  btns: [{ text: 'Посмотреть результаты оценок', type: 'action', section: 'employee', block: 'skills', action: 'show-assessment' }],
                  stepAmount: 1,
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <ChooseEmp btns={btns} setSearchExtended={setSearchExtended} setStep={setStep} />
                },
                {
                  action: 'make-assessment',
                  heading: 'Поиск сотрудника для добавления оценок',
                  description: 'Выберите сотрудника, чтобы добавить результаты его оценок',
                  btns: [{ text: 'Добавить результаты оценки', type: 'action', section: 'employee', block: 'skills', action: 'make-assessment' }],
                  stepAmount: 1,
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <ChooseEmp btns={btns} setSearchExtended={setSearchExtended} setStep={setStep} />
                }
              ]
            },
            {
              block: 'specialty',
              actions: [
                {
                  action: 'edit-specialty',
                  heading: 'Поиск сотрудника для изменения должности',
                  description: 'Выберите сотрудника, чтобы изменить его должность',
                  btns: [{ text: 'Изменить должность', type: 'action', section: 'employee', block: 'specialty', action: 'edit-specialty' }],
                  stepAmount: 1,
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <ChooseEmp btns={btns} setSearchExtended={setSearchExtended} setStep={setStep} />
                }
              ]
            },
            {
              block: 'manage',
              actions: [
                {
                  action: 'fire-employee',
                  heading: 'Поиск сотрудника для освобождения от должности',
                  description: 'Выберите сотрудника, чтобы освободить его от должность',
                  btns: [{ text: 'Освободить от должности', type: 'action', section: 'employee', block: 'manage', action: 'fire-employee' }],
                  stepAmount: 1,
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <ChooseEmp btns={btns} setSearchExtended={setSearchExtended} setStep={setStep} />
                },
                {
                  action: 'hire-employee',
                  heading: 'Поиск сотрудника для приема сотрудника на работу',
                  description: 'Выберите сотрудника, чтобы принять его на работу',
                  btns: [{ text: 'Принять на работу', type: 'action', section: 'employee', block: 'manage', action: 'hire-employee' }],
                  stepAmount: 1,
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <ChooseEmp btns={btns} setSearchExtended={setSearchExtended} setStep={setStep} />
                }
              ]
            }
          ]
        }
      },
      {
        section: 'user',
        info: {
          default: {
            heading: 'Поиск пользователя',
            description: 'Выберите пользователя, для которого вносите новые данные',
            btns: [{ text: 'Изменить доступы', type: 'action', section: 'user', block: 'organization', action: 'manage-access' }],
            stepAmount: 1,
            page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <ChooseEmp btns={btns} setSearchExtended={setSearchExtended} setStep={setStep} />
          },
          defaultExtended: {
            heading: 'Расширенный поиск пользователя',
            description: 'Заполните одно или несколько полей и нажмите кнопку  «Найти»',
            btns: [{ text: 'Изменить доступы', type: 'action', section: 'user', block: 'organization', action: 'manage-access' }],
            stepAmount: 1,
            page: (btns: [], setSearchExtended: (arg: boolean) => void) => <ExtendedSearch btns={btns} setSearchExtended={setSearchExtended} />
          },
          specified: [
            {
              block: 'organization',
              actions: [
                {
                  action: 'manage-access',
                  heading: 'Поиск сотрудника для изменения доступа',
                  description: 'Выберите сотрудника, чтобы изменить его доступ к организациям',
                  btns: [{ text: 'Изменить доступы', type: 'action', section: 'user', block: 'organization', action: 'manage-access' }],
                  stepAmount: 1,
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <ChooseEmp btns={btns} setSearchExtended={setSearchExtended} setStep={setStep} />
                }
              ]
            }
          ]
        }
      }
    ]
  },
  {
    type: 'action',
    sections: [
      {
        section: 'employee',
        info: {
          specified: [
            {
              block: 'skills',
              actions: [
                {
                  action: 'show-assessment',
                  heading: 'Результаты оценок',
                  description: 'Чтобы убрать оценку из кабинета, выключите переключатель у нужной строки. Для возврата к списку компетенций нажмите “назад”',
                  btns: [],
                  stepAmount: 2,
                  // @ts-expect-error any
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <CheckScores setStep={setStep} />
                },
                {
                  action: 'make-assessment',
                  heading: 'Добавление результатов оценки сотрудника',
                  description:
                    'Выберите необходимую компетенцию и внесите для нее инструмент и результат оценки (числовой или текстовый), дату проведения оценки. При необходимости вы можете добавить еще несколько компетенций. После внесения всех оценок для данного сотрудника нажмите «Сохранить»',
                  btns: [],
                  stepAmount: 1,
                  // @ts-expect-error any
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <SkillChange setStep={setStep} />
                }
              ]
            },
            {
              block: 'specialty',
              actions: [
                {
                  action: 'edit-specialty',
                  heading: 'Изменение должности сотрудника',
                  description:
                    'Выберите из списка новую должность сотрудника и дату вступления. Если новая должность не отменяет предыдущую, поставьте галочку «Совмещение должностей (профессий)». Нажмите «Сохранить», когда все данные будут введены.',
                  btns: [],
                  stepAmount: 1,
                  /// @ts-expect-error any
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <EditEmp setStep={setStep} />
                }
              ]
            },
            {
              block: 'manage',
              actions: [
                {
                  action: 'create-profile',
                  heading: 'Создание профиля',
                  description: '',
                  btns: [],
                  // @ts-expect-error any
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <CreateProfile setStep={setStep} />
                },
                {
                  action: 'edit-profile',
                  heading: 'Изменение профильных данных сотрудника',
                  description: 'Редактирование личных данных и контактной информации сотрудника',
                  page: () => <EditEmployeeProfile />
                },
                {
                  action: 'edit-user',
                  heading: 'Изменение пользовательских данных сотрудника',
                  description: 'Редактирование пользовательских данных сотрудника',
                  btns: [],
                  page: () => <EditEmployeeUser />
                },
                {
                  action: 'fire-employee',
                  heading: 'Увольнение сотрудника',
                  description: '',
                  btns: [
                    { text: 'Назад', type: 'action', section: 'employee', block: 'manage', action: 'fire-employee' },
                    { text: 'Освободить от должности', type: 'action', section: 'employee', block: 'skills', action: 'show-assessment' }
                  ],
                  // stepAmount: 2,
                  /// @ts-expect-error any
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <FireEmployee setStep={setStep} />
                },
                {
                  action: 'hire-employee',
                  heading: 'Прием сотрудника на работу',
                  description:
                    'Выберите организацию, в которую принят выбранный сотрудник. Укажите название должности и дату начала работы. Вы можете сохранить данные в таком виде или заполнить дополнительные поля в расширенных настройках.',
                  btns: [],
                  // @ts-expect-error any
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <HireEmployee setStep={setStep} />
                }
              ]
            }
          ]
        }
      },
      {
        section: 'user',
        info: {
          specified: [
            {
              block: 'organization',
              actions: [
                {
                  action: 'manage-access',
                  heading: 'Управление доступом к организациям',
                  description: 'Выберите из списка корпоративный аккаунт, затем включите/выключите переключатель доступа возле нужных организаций и нажмите «Сохранить»',
                  btns: [],
                  stepAmount: 2,
                  // @ts-expect-error any
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <ManageAccess setStep={setStep} />
                }
              ]
            },
            {
              block: 'manage',
              actions: [
                {
                  action: 'create-user',
                  heading: 'Создание пользователя',
                  description: '',
                  btns: [],
                  // @ts-expect-error any
                  page: (btns: [], setSearchExtended: (arg: boolean) => void, setStep: (arg: number) => void) => <CreateUser setStep={setStep} />
                }
              ]
            }
          ]
        }
      },
      {
        section: 'organizations',
        info: {
          specified: [
            {
              block: 'manage',
              actions: [
                {
                  action: 'create-org',
                  heading: 'Создание организации',
                  description: '',
                  btns: [],
                  page: () => <CreateOrganization />
                },
                {
                  action: 'edit-org',
                  heading: 'Редактирование организации',
                  description: '',
                  btns: [],
                  page: () => <EditOrganization />
                }
              ]
            }
          ]
        }
      }
    ]
  },
  {
    type: 'view',
    sections: [
      {
        section: 'organizations',
        info: {
          specified: [
            {
              block: 'list',
              actions: [
                {
                  action: 'view',
                  heading: 'Организации',
                  page: () => <OrganizationsView />
                }
              ]
            },
            {
              block: 'organization',
              actions: [
                {
                  action: 'view',
                  heading: 'Организация',
                  page: () => <OrganizationView />
                },
                {
                  action: 'employees',
                  heading: 'Сотрудники организации',
                  page: () => <OrganizationEmployees />
                }
              ]
            },
            {
              block: 'employees',
              actions: [
                {
                  action: 'view',
                  heading: 'Профиль сотрудника',
                  page: () => <EmployeeProfileView />
                }
              ]
            }
          ]
        }
      }
    ]
  }
];
