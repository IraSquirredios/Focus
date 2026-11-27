import { Draft, PayloadAction, createSlice } from '@reduxjs/toolkit';
import { ApplicationErrors, validateField } from './application.validation';
import { IApplication, TypeChallengeStatus } from '@/types';

export interface IApplicationStore {
  task_id: string;
  status: TypeChallengeStatus;
  title?: string;
  description?: string;
  organization_id: string;
  last_name: string;
  first_name: string;
  middle_name: string;
  photo_main: string;
  photo_small?: string;
  category: string;
  birth_date: string;
  email: string;
  phone: string;
  education: string;
  specialty: string;
  job: string;
  getting_started: string;
  personal_data_consent: boolean;
  professional_description: string;
  competitions_description: string;
  video_link: string;
  target: string;
  justification: string;
  hobbies: string;
  additional_info: string;
  additional_material: string;
  type?: string;
  participant_id?: string;
  sex: 'female' | 'male';
}

interface IState {
  items: IApplicationStore[];
  application: IApplicationStore;
  errors: Partial<Record<keyof IApplicationStore, string>>;
  isSubmitted: boolean;
}

const initialApplication: IApplicationStore = {
  task_id: '',
  status: 'draft',
  organization_id: '',
  title: '',
  description: '',

  /** main */
  last_name: '',
  first_name: '',
  middle_name: '',
  photo_main: '',
  photo_small: '',
  category: '',
  birth_date: '',
  email: '',
  phone: '',
  education: '',
  specialty: '',
  job: '',
  getting_started: '',
  personal_data_consent: false,

  /** professional */
  professional_description: '',
  competitions_description: '',
  video_link: '',

  /** motivation */
  target: '',
  justification: '',
  hobbies: '',

  /** additional */
  additional_info: '',
  additional_material: '',

  /** hidden */
  type: 'employee',
  participant_id: '',
  sex: 'female'
};

const ALL_DRAFTS_KEY = 'application_drafts_map'; // ключ для хранения всех черновиков

/** функции для работы с localStorage */
const getDraftsFromLS = (): Record<string, IApplicationStore> => {
  try {
    const saved = localStorage.getItem(ALL_DRAFTS_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch (error) {
    console.error('Ошибка чтения из localStorage:', error);
    return {};
  }
};

const saveDraftToLS = (application: IApplicationStore) => {
  try {
    const key = application.task_id || 'new_draft';
    const drafts = getDraftsFromLS();
    drafts[key] = application;
    localStorage.setItem(ALL_DRAFTS_KEY, JSON.stringify(drafts));
  } catch (error) {
    console.error('Ошибка записи в localStorage:', error);
  }
};

const removeDraftFromLS = (taskId: string) => {
  try {
    const key = taskId || 'new_draft';
    const drafts = getDraftsFromLS();
    delete drafts[key];
    localStorage.setItem(ALL_DRAFTS_KEY, JSON.stringify(drafts));
  } catch (error) {
    console.error('Ошибка удаления из localStorage:', error);
  }
};

/** функция для получения taskId из текущего URL страницы */
const getTaskIdFromURL = () => {
  if (typeof window === 'undefined') return '';

  // ищем ID в пути вида /applications/edit/{taskId} или /edit/{taskId}
  const match = window.location.pathname.match(/edit\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : '';
};

function loadInitialDraft() {
  const drafts = getDraftsFromLS();
  const currentUrlTaskId = getTaskIdFromURL();

  if (currentUrlTaskId && drafts[currentUrlTaskId]) {
    return drafts[currentUrlTaskId];
  }

  if (!currentUrlTaskId && drafts['new_draft']) {
    return drafts['new_draft'];
  }

  return initialApplication;
}

const initialState: IState = {
  items: [],
  application: loadInitialDraft(),
  errors: {},
  isSubmitted: false
};

export const applicationStore = createSlice({
  name: 'application',
  initialState,
  reducers: {
    setTaskId: (state, { payload }: PayloadAction<string>) => {
      const oldKey = state.application.task_id || 'new_draft';
      state.application.task_id = payload;

      removeDraftFromLS(oldKey);
      saveDraftToLS(state.application);
    },
    updateField: <K extends keyof IApplicationStore>(
      state: Draft<typeof initialState>,
      { payload }: PayloadAction<{ field: K; value: IApplicationStore[K] }>
    ) => {
      const { field, value } = payload;

      if (typeof state.application[field] === 'boolean') {
        state.application[field] = Boolean(value) as IApplicationStore[K];
      } else {
        state.application[field] = value;
      }

      state.application[field] = value as never;

      if (Object.keys(state.errors).length) {
        const error = validateField(field, String(value));

        if (error) {
          state.errors[field] = error;
        } else {
          delete state.errors[field];
        }
      }

      saveDraftToLS(state.application);
    },
    startNewApplication: (state) => {
      state.application = { ...initialApplication };
      state.errors = {};
    },
    setIsSubmitted: (state, { payload }: PayloadAction<boolean>) => {
      state.isSubmitted = payload;
    },
    setApplications: (state, { payload }: PayloadAction<IApplication[]>) => {
      const newArr: IApplicationStore[] = payload.map((item) => ({
        task_id: item.task_id,
        status: item.status,
        title: item.title,
        description: item.description,
        organization_id: item.fields.organization.organization_id,
        first_name: item.fields.participant.first_name,
        last_name: item.fields.participant.last_name,
        middle_name: item.fields.participant.middle_name || '',
        birth_date: item.fields.participant.birth_date,
        email: item.fields.participant.contact_email,
        photo_main: item.fields.participant.photo_main,
        photo_small: item.fields?.participant?.photo_small,
        phone: item.fields.participant.contact_phone,
        education: item.fields.participant.education,
        specialty: item.fields.participant.specialty,
        personal_data_consent: item.fields.participant.personal_data_consent,
        job: item.fields.organization.specialty_title,
        getting_started: item.fields.organization.start_work_date,
        category: item.fields.competition.category,
        video_link: item.fields.competition.media[0]?.value || '',
        competitions_description: item.fields.competition.urls[0]?.value || '',
        additional_material: item.fields.competition.urls[1].value || '',
        professional_description: item.fields.competition.materials[0]?.value || '',
        target: item.fields.competition.materials[1]?.value || '',
        justification: item.fields.competition.materials[2]?.value || '',
        hobbies: item.fields.competition.materials[3]?.value || '',
        additional_info: item.fields.competition.materials[4]?.value || '',
        participant_id: item?.fields?.participant?.participant_id,
        type: item?.fields?.participant?.type,
        sex: item?.fields?.participant?.sex || 'female'
      }));

      state.items = newArr;
    },
    setApplicationData: (state, { payload }: PayloadAction<IApplication>) => {
      const formattedApp: IApplicationStore = {
        task_id: payload.task_id,
        status: payload.status,
        title: payload.title,
        description: payload.description,
        organization_id: payload.fields.organization.organization_id,
        first_name: payload.fields.participant.first_name,
        last_name: payload.fields.participant.last_name,
        middle_name: payload.fields.participant.middle_name || '',
        birth_date: payload.fields.participant.birth_date,
        email: payload.fields.participant.contact_email,
        photo_main: payload.fields.participant.photo_main,
        photo_small: payload.fields?.participant?.photo_small,
        phone: payload.fields.participant.contact_phone,
        education: payload.fields.participant.education,
        specialty: payload.fields.participant.specialty,
        personal_data_consent: payload.fields.participant.personal_data_consent,
        job: payload.fields.organization.specialty_title,
        getting_started: payload.fields.organization.start_work_date,
        category: payload.fields.competition.category,
        video_link: payload.fields.competition.media[0]?.value || '',
        competitions_description: payload.fields.competition.urls[0]?.value || '',
        additional_material: payload.fields.competition.urls[1]?.value || '',
        professional_description: payload.fields.competition.materials[0]?.value || '',
        target: payload.fields.competition.materials[1]?.value || '',
        justification: payload.fields.competition.materials[2]?.value || '',
        hobbies: payload.fields.competition.materials[3]?.value || '',
        additional_info: payload.fields.competition.materials[4]?.value || '',
        participant_id: payload?.fields?.participant?.participant_id,
        type: payload?.fields?.participant?.type,
        sex: payload?.fields?.participant?.sex || 'female'
      };

      removeDraftFromLS('new_draft');
      state.application = formattedApp;
      saveDraftToLS(formattedApp);
    },
    setErrors: (state, { payload }: PayloadAction<ApplicationErrors>) => {
      state.errors = payload;
    },
    clearErrors: (state) => {
      state.errors = {};
    },
    setApplicationById: (state, { payload }: PayloadAction<string>) => {
      const drafts = getDraftsFromLS();

      if (drafts[payload]) {
        state.application = drafts[payload];
      } else {
        const current = state.items.find((item) => item.task_id === payload);
        if (current) {
          state.application = current;
        } else {
          console.warn(`Заявка с id=${payload} не найдена`);
        }
      }
    },
    deleteCurrentDraft: (state) => {
      if (state.application.task_id) {
        removeDraftFromLS(state.application.task_id);
      } else {
        removeDraftFromLS('new_draft');
      }

      state.application = { ...initialApplication };
      state.errors = {};
    },
    updateApplicationInList: (state, { payload }: PayloadAction<IApplicationStore>) => {
      const updated = payload;
      state.items = state.items.map((item) => (item.task_id === updated.task_id ? updated : item));
    },
    resetApplication: (state) => {
      removeDraftFromLS(state.application.task_id);
      state.application = { ...initialApplication };
    }
  }
});

export const applicationActions = applicationStore.actions;
export default applicationStore.reducer;
