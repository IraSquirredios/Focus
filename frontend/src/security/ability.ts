import { AbilityBuilder, createMongoAbility } from '@casl/ability';
import {
  IComponentVisibilityRule,
  IVisibilityConfig,
  TypeActions,
  TypeAppAbility,
  TypeSubjects
} from '@/types.js';

// глобальный конфиг, который будет загружен при авторизации
let currentVisibilityConfig: IVisibilityConfig | null = null;

// функция для загрузки конфига из админки
export function loadVisibilityConfig(config: IVisibilityConfig) {
  currentVisibilityConfig = config;
  localStorage.setItem('visibilityConfig', JSON.stringify(config));
}

// загружаем конфиг из localStorage при инициализации
export function loadStoredConfig(): IVisibilityConfig | null {
  try {
    const stored = localStorage.getItem('visibilityConfig');
    if (stored) {
      currentVisibilityConfig = JSON.parse(stored);
      return currentVisibilityConfig;
    }
  } catch (error) {
    console.error('Ошибка загрузки конфига из localStore: ', error);
  }

  return null;
}

// проверяет, разрешен ли доступ по правилу из конфига
function isAllowedByConfig(rule: IComponentVisibilityRule) {
  if (!rule) return null; // null означает "нет правила, используй ability.ts"
  
  const { include, exclude, priority = 'include' } = rule;
  const userGroups = localStorage.getItem('groups') ?? '[]'

  // если указан include, проверяем
  if (include && include.length > 0) {
    const hasIncludeAccess = include.some(group => userGroups.includes(group));
    
    // если приоритет у include, то доступ разрешен только если группа в списке
    if (priority === 'include') {
      return hasIncludeAccess;
    }
    
    // если приоритет у exclude, но include тоже есть
    if (priority === 'exclude' && exclude && exclude.length > 0) {
      const hasExcludeAccess = exclude.some(group => userGroups.includes(group));
      return hasIncludeAccess && !hasExcludeAccess;
    }    
    
    return hasIncludeAccess;
  }
  
  // если указан только exclude
  if (exclude && exclude.length > 0) {
    const hasExcludeAccess = exclude.some(group => userGroups.includes(group));
    return !hasExcludeAccess;
  }
  // если нет ни include, ни exclude — доступ разрешен всем
  return true;
}

export function defineAbilityForUser(externalConfig?: IVisibilityConfig) {
  const { can, cannot, build } = new AbilityBuilder<TypeAppAbility>(createMongoAbility);

  const groups = localStorage.getItem('groups');

  // загружаем конфиг, если передан
  if (externalConfig) {
    loadVisibilityConfig(externalConfig);
  }
  
  // если конфиг не загружен, пробуем из localStorage
  if (!currentVisibilityConfig) {
    loadStoredConfig();
  }

  /** ================================================ */
  // 1. БАЗОВЫЕ ПРАВА (ABILITY.TS) - жесткие правила
  /** ================================================ */

  can('view', 'MainPage');
  can('view', 'Sidebar');
  can('view', 'Department');
  can('view', 'Reports');
  can('view', 'Search');
  can('view', 'TemplatesList');
  can('view', 'Polls');
  can('view', 'PollsList');
  can('view', 'Competitions');
  can('view', 'CompetitionsList');
  can('view', 'Help');

  /**  === ПРАВА ДЛЯ АДМИНИСТРАТОРА ===  */
  /** у администратора полный доступ ко всему */
  if (groups?.includes('admin')) {
    can('manage', 'AdminPage');
    can('manage', 'MainPage');
    can('manage', 'Sidebar');
    can('manage', 'Department');
    can('manage', 'Employee');
    can('manage', 'EmployeeComparison');
    can('manage', 'Reports');
    can('manage', 'DevReports');
    can('manage', 'DevReports');
    can('manage', 'TeamPage');
    can('manage', 'Search');
    can('manage', 'TemplatesList');
    can('manage', 'Polls');
    can('manage', 'PollsList');
    can('manage', 'Competitions');
    can('manage', 'CompetitionsList');
    can('manage', 'NewApplication');
    can('manage', 'Help');
  }

  /**  === ПРАВА ДЛЯ ОРГАНИЗАЦИЙ ===  */
  if (groups?.includes('organization')) {
    can('view', 'NewApplication');  // может видеть заявки
  }

  /** ================================================ */
  // 2. ПРИМЕНЯЕМ JSON-КОНФИГ (переопределяем ability.ts)
  /** ================================================ */

  if (currentVisibilityConfig) {    
    // для каждого правила в конфиге проверяем и переопределяем
    currentVisibilityConfig.rules.forEach(rule => {
     
      // пока оставлю на тест
      // console.log(
      //   rule.component,
      //   rule.action,
      //   isAllowedByConfig(rule)
      // );

      const { component, action = 'view' } = rule;
      const isAllowed = isAllowedByConfig(rule);
      
      // приводим к типам
      const typedComponent = component as TypeSubjects;
      const typedAction = action as TypeActions;
      
      if (isAllowed) {
        // если конфиг говорит "разрешить" - добавляем право
        can(typedAction, typedComponent);
      } else {
        // если конфиг говорит "запретить" - явно запрещаем
        cannot(typedAction, typedComponent);
      }
      // если isAllowed === null - пропускаем, используем ability.ts
    });
  }

  /** ================================================ */
  // 3. ОГРАНИЧЕНИЯ (всегда применяются, их нельзя переопределить)
  /** ================================================ */

  if (groups?.includes('contestants')) {
    cannot('update', 'Polls');
    cannot('delete', 'Polls');
    cannot('create', 'Polls');
    cannot('create', 'Competitions');
    cannot('update', 'Competitions');
    cannot('delete', 'Competitions');
  }

  return build();
}
