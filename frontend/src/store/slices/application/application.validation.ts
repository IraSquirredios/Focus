import { IApplicationStore } from './application.store';

export type ApplicationErrors = Partial<Record<keyof IApplicationStore, string>>;

const patterns: Partial<Record<keyof IApplicationStore, RegExp>> = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^(\+7)?[\s-]?\(?[3489]\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/,
  photo_main: /^https:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/,
  video_link: /^https:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/,
  competitions_description: /^https:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/,
};

const errorMessages: Partial<Record<keyof IApplicationStore, string>> = {
  organization_id: "Выберите организацию",
  last_name: "Введите фамилию",
  first_name: "Введите имя",
  photo_main: "Загрузите фотографию",
  category: "Выберите номинацию",
  birth_date: "Укажите дату рождения",
  email: "Введите email",
  phone: "Введите телефон в формате +79991234567",
  education: "Введите образование участницы",
  specialty: "Введите специальность участницы",
  job: "Введите должность участницы",
  getting_started: "Заполните поле",
  professional_description: "Заполните поле",
  competitions_description: "Вставьте ссылку",
  video_link: "Вставьте ссылку",
  target: "Заполните поле",
  justification: "Заполните поле",
  hobbies: "Заполните поле",
  personal_data_consent: "Подтвердите согласие"
};

const isValidDate = (value: string) => {
  const pattern =
    /^(19|20)\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;

  if (!pattern.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(year, month - 1, day);

  /** проверка существования даты */ 
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return false;
  }

  /** не раньше 1900 года */
  if (year < 1900) {
    return false;
  }

  /** не позже сегодняшнего дня */
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (date > today) {
    return false;
  }

  return true;
};

export const validateField = (field: keyof IApplicationStore, value: string) => {
  if (!value.trim()) {
    return errorMessages[field] ?? "Обязательное поле";
  }

  switch (field) {
    case "birth_date":
      if (!isValidDate(value)) {
        return "Введите корректную дату";
      }
      break;
    case "getting_started":
      if (!isValidDate(value)) {
        return "Введите корректную дату";
      }
      break;
  }

  const pattern = patterns[field];

  if (pattern && !pattern.test(value)) {
    switch (field) {
      case "email":
        return "Некорректный email";
      case "photo_main":
      case "competitions_description":
      case "video_link":
        return "Некорректная ссылка";
      case "phone":
        return "Некорректный номер телефона";
      default:
        return "Некорректное значение";
    }
  }

  return "";
};

export const validateApplication = (application: IApplicationStore, orgsCount: number) => {
  const errors: ApplicationErrors = {};

  const requiredFields: (keyof IApplicationStore)[] = [
    'last_name',
    'first_name',
    'photo_main',
    'category',
    'birth_date',
    'email',
    'phone',
    'education',
    'specialty',
    'job',
    'getting_started',
    'professional_description',
    'video_link',
    'target',
    'justification',
    'hobbies'
  ];

  if (orgsCount > 1) {
    requiredFields.push('organization_id');
  }

  requiredFields.forEach((field) => {
    const value = application[field];

    if (typeof value === "string") {
      const error = validateField(field, value);

      if (error) {
        errors[field] = error;
      }
    }
  });

  if (!application.personal_data_consent) {
    errors.personal_data_consent = errorMessages.personal_data_consent;
  }

  return errors;
};
