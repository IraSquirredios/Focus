import { Main, Professional, Motivation, Additional } from './Sections';

export const editingConfig = [
  {
    section: 'Main',
    info: {
      name: 'Основная информация',
      description: 'Личные данные, контакты, место работы',
      page: () => <Main />,
      prevLink: '',
      nextLink: 'Professional'
    }
  },
  {
    section: 'Professional',
    info: {
      name: 'Профессиональный путь и достижения',
      description: 'Карьера, достижения, награды',
      page: () => <Professional />,
      prevLink: 'Main',
      nextLink: 'Motivation'
    }
  },
  {
    section: 'Motivation',
    info: {
      name: 'Мотивация и личность',
      description: 'Цели участия, жизнь вне работы',
      page: () => <Motivation />,
      prevLink: 'Professional',
      nextLink: 'Additional'
    }
  },
  {
    section: 'Additional',
    info: {
      name: 'Дополнительные материалы',
      description: 'Дополнительная информация о заявке',
      page: () => <Additional />,
      prevLink: 'Motivation',
      nextLink: ''
    }
  }
];
