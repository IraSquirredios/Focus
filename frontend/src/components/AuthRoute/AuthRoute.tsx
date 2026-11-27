import { PropsWithChildren } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export const AuthRoute = ({ children }: PropsWithChildren) => {
  const { pathname } = useLocation();
  const token = localStorage.getItem('accessToken');

  const publicRoutes = [
    '/login',
    '/register',
  ];

  const isPublic = publicRoutes.some(route => pathname.startsWith(route));

  // для публичных страниц токен не проверяем
  if (isPublic) {
    return <>{children}</>;
  }

  // для остальных проверяем
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};