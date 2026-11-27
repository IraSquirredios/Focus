import Cookies from 'js-cookie';
import { jwtDecode } from "jwt-decode";
import { pollStatusKey } from './constants';
import { apiService } from './services';
import { IJWTPayload, INavigationModule, ISidebarItem, ProfileInfo, TypeChallengeStatus } from '@/types';

interface IStatusStyle {
  text: string;
  color: string;
  backgroundColor: string;
}

// форматирует дату
export const formatDate = (date: string) => {
  if (!date) return '-';

  // dd.MM.yyyy
  if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(date)) {
    const [day, month, year] = date.split('.');

    return `${day.padStart(2, '0')}.${month.padStart(2, '0')}.${year}`;
  }

  // yyyy-MM-dd или yyyy-MM-ddTHH:mm:ss...
  const datePart = date.split('T')[0];

  if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
    const [year, month, day] = datePart.split('-');

    return `${day}.${month}.${year}`;
  }

  return '-';
};

//	Склоняет числа по падежам
export const numberPlural = (number: number, one: string, two: string, five: string) => {
  //	Garbage In, Garbage Out
  if (Number.isNaN(number)) return number;

  //	Падежи не зависят от знака числа
  let _number = number;
  //	Для чисел, больших, чем 100 принципы те же самые
  _number %= 100;
  //	Числа, большие 20 склоняются так же, как числа до 10.
  if (_number > 19) _number %= 10;
  //	Определеяем падежи
  if (_number == 0 || _number > 4) return five;
  if (_number == 1) return one;
  return two;
};

export function getFullname(firstname?: string, lastname?: string, middlename?: string) {
  const fn = firstname || '';
  const ln = lastname || '';
  const mn = middlename || '';
  return `${ln} ${fn} ${mn}`.trim();
}

export const getClass = (indicator: string, value: string | number | undefined) => {
  switch (indicator) {
    case 'staffing':
      return Number(value) < 80 ? 'red' : Number(value) <= 90 ? 'yellow' : '';
    case 'turnover':
      return Number(value) > 20 ? 'red' : Number(value) >= 10 ? 'yellow' : '';
    case 'engagement':
      return Number(value) < 4 ? 'red' : Number(value) <= 4.7 ? 'yellow' : '';
    case 'loyalty':
      return Number(value) < -10 ? 'red' : Number(value) <= 50 ? 'yellow' : '';
    case 'threeSixty':
      return Number(value) < 2 ? '' : Number(value) < 75 ? 'red' : Number(value) <= 90 ? 'yellow' : '';
    case 'training_ratio':
      return Number(value) < 40 ? 'red' : Number(value) < 71 ? 'yellow' : '';
    case 'burnout':
      return Number(value) > 50 ? 'red' : Number(value) >= 30 ? 'yellow' : '';
    case 'burnoutLevel':
      return value === 'Высокий' ? 'red' : '';
    default:
      return '';
  }
};

export const getHostname = () => {
  try {
    return new URL(window.location.href).hostname.toLowerCase();
  } catch (err) {
    return window.location.hostname.toLowerCase();
  }
};

export const getDomainFromAddress = () => {
  const host = getHostname();

  return host || '';
};

export const getSettingsFromCookie = (name: string) => {
  const raw = Cookies.get(name);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
};

export const getDataFromLocalStorage = (name: string) => {
  const raw = localStorage.getItem(name);
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
};

export const getAuthorityLabel = (isAuthority: boolean | null | undefined) => {
  return isAuthority === false ? 'Организации' : 'Органы власти';
};

export function truncateString(input: string, maxLength: number): string {
  if (input.length <= maxLength) {
    return input;
  }

  return `${input.substring(0, maxLength)}...`;
}

// функции для админки

const fetchProfileInfoById = (profile_id: string) => {
  return apiService
    .request({ name: 'getProfilesById', pathParams: { id: profile_id } })
    .then((resp: any) => resp.data.data)
    .catch(() => []);
};

const fetchEmpInfoById = (profile_id: string) => {
  return apiService
    .request({ name: 'getEmployeeById', pathParams: { employeeId: profile_id } })
    .then((resp: any) => {
      return resp.data.data;
    })
    .catch(() => []);
};

export const getEmpInfo = async (empId: string, setEmpInfo: (arg: ProfileInfo) => void) => {
  if (!empId) return;
  const result = await fetchProfileInfoById(empId);

  const formattedResult = result.map((el: any) => {
    return {
      id: el.profile_id,
      name: getFullname(el.first_name, el.last_name, el.middle_name),
      img: el.photo_small || ''
    };
  });
  const orgInfo = await fetchEmpInfoById(empId);

  const newRes = formattedResult.map((el: any) => {
    const find = orgInfo.find((item: any) => item.profile_data.profile_id === el.id);
    if (!find) return { ...el };
    else {
      return {
        ...el,
        organizationData: find.organization_data.map((el: any) => {
          return {
            id: el.organization_id,
            title: el.additional_info?.title_abbreviation || el.title,
            specialties: el.specialties.map((spec: any) => {
              return { id: spec.specialty_id, title: find.specialty_data?.find((item: any) => item.specialty_id === spec.specialty_id)?.title || 'Должность не указана' };
            })
          };
        })
        // specialties: find.specialty_data?.map((el: any) => {
        //   return {
        //     id: el.specialty_id,
        //     title: el.title
        //   };
        // })
      };
    }
  });
  setEmpInfo(newRes[0]);
};

// статус опроса

export const getStatus = (start: string, end: string) => {
  if (!start) return pollStatusKey.draft;

  const dateStart = new Date(start).setHours(0, 0, 0, 0);
  const dateEnd = new Date(end).setHours(0, 0, 0, 0);
  const currentDate = new Date().setHours(0, 0, 0, 0);

  if (!end) {
    if (dateStart > currentDate) return pollStatusKey.planned;
    else return pollStatusKey.active;
  } else {
    if (dateStart > currentDate) return pollStatusKey.planned;
    if (dateEnd < currentDate) return pollStatusKey.finished;
    else return pollStatusKey.active;
  }
};

export const returnStatus = (status: TypeChallengeStatus) => {
  const STATUS: Record<string, IStatusStyle> = {
    'in progress': { text: 'новая', color: '#487BFE', backgroundColor: '#EDF2FF' },
    approved: { text: 'одобрена', color: '#348638', backgroundColor: '#EAF7EB'  },
    rejected: { text: 'отклонена', color: '#E65443', backgroundColor: '#FCE7E5' },
    draft: { text: 'черновик', color: '#767A7F', backgroundColor: '#F5F6F9' },
  };

  return STATUS[status] || { text: '', color: 'transparent' };
};

export const getRandomColor = () => {
  var letters = '0123456789ABCDEF';
  var color = '#';
  for (var i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

const tokenKeyName = 'accessToken';

const getToken = (name?: string) => {
  return localStorage.getItem(name || tokenKeyName);
};

const proceedToAuthorization = () => {
  const token = localStorage.getItem('accessToken');
  return token;
};

const proceedToErrorPage = () => {
  console.log('storage access denied');
};

const checkStorageAccess = async () => {
  if (document.hasStorageAccess && getToken()) {
    return document.hasStorageAccess();
  }
  return false;
};

export const requestStorageAccess = async () => {
  const hasStorageAccess = await checkStorageAccess();
  console.log('access:' + hasStorageAccess);
  if (hasStorageAccess) {
    return proceedToAuthorization();
  }
  console.log('get access');
  return (
    document
      // @ts-expect-error any
      .requestStorageAccess({ localStorage: true })
      .then((handle) => {
        // @ts-expect-error any
        localStorage.setItem(tokenKeyName, handle.localStorage.getItem(tokenKeyName));
        return proceedToAuthorization();
      })
      .catch(() => {
        proceedToErrorPage();
      })
  );
};

export const romanize = (num: number) => {
  if (isNaN(num)) return NaN;
  let digits = String(+num).split(''),
    key = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM', '', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC', '', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'],
    roman = '',
    i = 3;
  // @ts-expect-error any
  while (i--) roman = (key[+digits.pop() + i * 10] || '') + roman;
  return Array(+digits.join('') + 1).join('M') + roman;
};

export const getAscOrDescSorting = (preSortedData: [], labels: string[], sortedDataAsc: [], sortedDataDesc: [], sort: string) => {
  const sortedLabels: string[] = [];
  if (sort === 'desc') {
    labels.forEach((el: string, i: number) => {
      const value = preSortedData[i];
      const sortedValueIndex = sortedDataDesc.findIndex((el) => el === value);
      // @ts-expect-error any
      sortedDataDesc.splice(sortedValueIndex, 1, undefined);
      sortedLabels[sortedValueIndex] = el;
    });
  }
  if (sort === 'asc') {
    labels.forEach((el: string, i: number) => {
      const value = preSortedData[i];
      const sortedValueIndex = sortedDataAsc.findIndex((el) => el === value);
      // @ts-expect-error any
      sortedDataAsc.splice(sortedValueIndex, 1, null);
      sortedLabels[sortedValueIndex] = el;
    });
  }
  return {
    labels: sortedLabels,
    sorting: sort === 'desc' ? (a: number, b: number) => b - a : (a: number, b: number) => a - b
  };
};

export const decodeJWT = (token: string) => {
  return jwtDecode<IJWTPayload>(token);
};

export const getModuleNavigateTabs = (module: INavigationModule)  => {
  return module.items.filter(item => !item.is_hidden);
};

export const getSidebarItems = (items: ISidebarItem[]): ISidebarItem[] => {
  return items
    .filter(item => !item.is_hidden)
    .map(item => ({
      ...item,
      items: item.items
        ? getSidebarItems(item.items)
        : null
    }));
};

/** рекурсивный подсчет заполненных полей */
export const countFilledFields = (item: any): number => {
  if (!item) return 0;

  if (typeof item === 'string') {
    return item.trim() !== '' ? 1 : 0;
  }
  if (typeof item === 'number') {
    return 1;
  }
  if (typeof item === 'boolean') {
    return item === true ? 1 : 0;
  }
  if (Array.isArray(item)) {
    return item.reduce((acc, el) => acc + countFilledFields(el), 0);
  }
  if (typeof item === 'object') {
    return Object.values(item).reduce((acc: number, val) => acc + countFilledFields(val), 0);
  }

  return 0;
};

const getYearWord = (value: number) => {
  if (value % 10 === 1 && value % 100 !== 11) return 'год';
  if ([2, 3, 4].includes(value % 10) && ![12, 13, 14].includes(value % 100)) {
    return 'года';
  }

  return 'лет';
};

const getMonthWord = (value: number) => {
  if (value % 10 === 1 && value % 100 !== 11) return 'месяц';
  if ([2, 3, 4].includes(value % 10) && ![12, 13, 14].includes(value % 100)) {
    return 'месяца';
  }

  return 'месяцев';
};

const getDayWord = (value: number) => {
  if (value % 10 === 1 && value % 100 !== 11) return 'день';
  if ([2, 3, 4].includes(value % 10) && ![12, 13, 14].includes(value % 100)) {
    return 'дня';
  }

  return 'дней';
};

export const getDateDifference = (date: string | Date) => {
  const start = new Date(date);
  const end = new Date();

  if (Number.isNaN(start.getTime())) {
    return '';
  }

  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();

  if (days < 0) {
    months--;

    const daysInPreviousMonth = new Date(
      end.getFullYear(),
      end.getMonth(),
      0
    ).getDate();

    days += daysInPreviousMonth;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  const parts: string[] = [];

  if (years > 0) {
    parts.push(`${years} ${getYearWord(years)}`);
  }

  if (months > 0) {
    parts.push(`${months} ${getMonthWord(months)}`);
  }

  if (days > 0 || parts.length === 0) {
    parts.push(`${days} ${getDayWord(days)}`);
  }

  return parts.join(' ');
};

export const formatPhone = (phone: string) => {
  if (!phone) return '-';

  const digits = phone.replace(/\D/g, '');

  if (digits.length !== 11 || digits[0] !== '7') {
    return phone;
  }

  return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
};
