import { FC, ReactNode, useContext } from 'react';
import { AbilityContext } from '@/security/AbilityContext';
import { TypeActions, TypeSubjects } from '@/types';

interface ICanProps {
  I: TypeActions;
  a: TypeSubjects;
  children: ReactNode;
  fallback?: ReactNode;
}

export const Can: FC<ICanProps> = ({ I, a, children, fallback = null }) => {
  const ability = useContext(AbilityContext);

  if (!ability) {
    return <>{fallback}</>;
  }

  return ability.can(I, a)
    ? <>{children}</>
    : <>{fallback}</>;
};