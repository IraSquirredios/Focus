import { useAbility } from '@casl/react';
import type { TypeActions, TypeAppAbility, TypeSubjects } from '@/types';


// хук для программной проверки прав доступа
export function usePermissions() {
  const ability = useAbility<TypeAppAbility>();

  return {
    can: (action: TypeActions, subject: TypeSubjects) => ability.can(action, subject),
    cannot: (action: TypeActions, subject: TypeSubjects) => ability.cannot(action, subject)
  };
}
