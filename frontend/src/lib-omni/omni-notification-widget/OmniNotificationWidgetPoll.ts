import { useEffect, useRef } from 'react';
import { useNotification } from 'omni-notice-sigma-notification-widget';
import './OmniNotificationWidgetPoll.css';

type Chit = {
  status: string;
  message_type: string;
  title: string;
  description: string;
  text: string;
  picture: { main: string; preview: string; cover: string; icon: string; emoji: string };
  action?: { url: string; title: string; type: string };
  message_id: string;
};

type ChitItem = { status: string; chit: Chit; is_read: boolean };

type ChitsResponse = {
  detail?: { code: string; message: string };
  data: ChitItem[];
  info: { count: number; total: number; page: number; page_size: number };
};

type Props = {
  baseUrl: string;
  projectId: string;
  getToken?: () => string | null;
  intervalMs?: number;
};

const storageKey = (projectId: string) => `omni-notice:seen:${projectId}`;

function loadSeen(projectId: string): Set<string> {
  try {
    const raw = localStorage.getItem(storageKey(projectId));
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function saveSeen(projectId: string, seen: Set<string>) {
  try {
    // храним последние 500, чтобы не рос бесконечно
    localStorage.setItem(storageKey(projectId), JSON.stringify([...seen].slice(-500)));
  } catch {
    /* localStorage может быть недоступен */
  }
}

export function OmniNotificationWidgetPoll({
  baseUrl,
  projectId,
  getToken,
  intervalMs = 1000 * 60 * 5 // 5 мин
}: Props) {
  const { add } = useNotification();

  // Актуальные add/getToken в ref, чтобы они не перезапускали опрос при каждом рендере родителя.
  const addRef = useRef(add);
  addRef.current = add;
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  useEffect(() => {
    const seen = loadSeen(projectId);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | undefined;
    let stopped = false;

    const poll = async () => {
      if (stopped) return;

      // отменяем предыдущий запрос, если он ещё в полёте, и не даём ему плодить цикл
      controller?.abort();
      clearTimeout(timer);
      const ctrl = new AbortController();
      controller = ctrl;

      try {
        const token = getTokenRef.current?.();

        const res = await fetch(`${baseUrl}/my/chits/`, {
          signal: ctrl.signal,
          credentials: 'include',
          headers: {
            'Project-ID': projectId,
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          }
        });

        if (!res.ok) {
          console.warn(`[omni-notice] poll failed: HTTP ${res.status}`);
          return;
        }

        const json: ChitsResponse = await res.json();

        for (const { chit, is_read } of json.data ?? []) {
          if (is_read || seen.has(chit.message_id)) continue;

          addRef.current({
            id: chit.message_id,
            status: chit.status,
            title: chit.title,
            description: chit.description,
            picture: chit.picture,
            action: chit.action ? { title: chit.action.title, url: chit.action.url } : undefined
          });
          seen.add(chit.message_id);
        }
        saveSeen(projectId, seen);
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          console.warn('[omni-notice] poll failed', e);
        }
      } finally {
        // следующий запрос только после завершения предыдущего,
        // не в фоновой вкладке и только если этот запрос не был отменён/заменён новым
        if (!stopped && !ctrl.signal.aborted && !document.hidden) {
          timer = setTimeout(poll, intervalMs);
        }
      }
    };

    // при возврате на вкладку сразу проверяем и возобновляем цикл
    const onVisibility = () => {
      if (!document.hidden) {
        poll();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    poll(); // первый запрос сразу при входе

    return () => {
      stopped = true;
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [baseUrl, projectId, intervalMs]);

  return null;
}