import { IVisibilityConfig } from '@/types';

/** инфо о rules.component смотри в types.ts (type TypeSubjects) */
export const defaultVisibilityConfig: IVisibilityConfig = {
  version: '1.0.0',
  updatedAt: new Date().toISOString(),
  rules: [
    {
      component: 'NewApplication',
      action: 'view',
      include: ['admin','federal_committee', 'organization']
    },
    {
      component: 'ApplicationField',
      action: 'view',
      include: ['admin', 'federal_committee', 'organization'],
      exclude: ['regional_jury', 'regional_committee']
    },
    {
      component: 'ApplicationDroverActionButton',
      action: 'view',
      include: ['admin', 'federal_committee', 'regional_committee']
    },
    {
      component: 'ApplicationLineEditButton',
      action: 'view',
      include: ['admin', 'federal_committee', 'organization']
    }
  ]
};
