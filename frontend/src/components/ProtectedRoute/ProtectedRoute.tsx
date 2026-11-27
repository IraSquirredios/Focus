import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AbilityContext } from '@/security/AbilityContext';
import { TypeActions, TypeSubjects } from '@/types';

interface ProtectedRouteProps {
  action: TypeActions;
  subject: TypeSubjects;
  children: JSX.Element;
}

export const ProtectedRoute = ({
  action,
  subject,
  children
}: ProtectedRouteProps) => {
  const ability = useContext(AbilityContext);

  if (!ability.can(action, subject)) {
    return <Navigate to="/403" replace />;
  }

  return children;
};