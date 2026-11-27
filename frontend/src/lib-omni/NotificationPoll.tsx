import { useLocation } from 'react-router-dom';
import { OmniNotificationWidgetPoll } from './omni-notification-widget/OmniNotificationWidgetPoll';

type Props = {
  /** Префиксы путей, на которых запросы и показ уведомлений отключены */
  excludePaths?: string[];
};

export function NoticePoll({ excludePaths = ['/login'] }: Props) {
  const { pathname } = useLocation();

  const isExcluded = excludePaths.some(
    (path) => pathname === path || pathname.startsWith(path.endsWith('/') ? path : `${path}/`)
  );

  if (isExcluded) return null;

  return (
    <OmniNotificationWidgetPoll
      baseUrl={import.meta.env.DEV ? '/notice-api' : 'https://messages.doocot.skroy.ru'}
      projectId={import.meta.env.VITE_PROJECT_ID}
      getToken={() => localStorage.getItem('accessToken')}
    />
  );
}