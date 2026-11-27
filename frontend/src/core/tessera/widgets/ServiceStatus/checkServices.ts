/**
 * Проверка доступности API-сервиса.
 *
 * Делает GET-запрос (CORS должен быть настроен на сервисе)
 * и возвращает true, если сервис ответил 2xx.
 *
 * Используется виджетом service.status.
 */
export async function checkServiceAvailability(url: string | undefined): Promise<boolean> {
  if (!url) return false;

  try {
    const response = await fetch(url, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-store',
    });
    return response.ok;
  } catch {
    return false;
  }
}