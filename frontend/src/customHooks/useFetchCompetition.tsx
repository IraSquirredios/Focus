import { useCallback, useRef, useState } from 'react';
import { applicationActions } from '@/store/slices/application/application.store';
import { useAppDispatch } from '@/hooks';
import { getApplicationsById, getCompetitionById } from '@/requests';
import { API_PER_PAGE_LIMIT } from '@/constants';
import { IApplication, ICompetition } from '@/types';

type TypeProps = {
  questId?: string;
  processId?: string;
};

export const useFetchCompetition = ({ questId }: TypeProps) => {
  const [competition, setCompetition] = useState<ICompetition>();
  const [processId, setProcessId] = useState<string>('');
  const [applications, setApplications] = useState<IApplication[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchingMore, setFetchingMore] = useState<boolean>(false);
  const [apiPage, setApiPage] = useState<number>(1);
  const [hasMoreApiData, setHasMoreApiData] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);
  const loadingRef = useRef<boolean>(false);
  const fetchingMoreRef = useRef<boolean>(false);
  const dispatch = useAppDispatch();

  const fetchCompetition = useCallback(
    async (id: string) => {
      if (loading) return;

      try {
        if (id) {
          const result = await getCompetitionById(id);
          setCompetition(result);
          setProcessId(result.options?.application?.process_id);

          return result;
        }
      } catch (error) {
        console.error('Ошибка загрузки информации о конкурсе, ', error);
      }
    },
    [loading]
  );

  const fetchApplications = useCallback(
    async (processIdOverride?: string) => {
      const currentProcessId = processIdOverride ?? processId;

      if (loadingRef.current || !questId || !currentProcessId) {
        return null;
      }

      loadingRef.current = true;
      setLoading(true);
      setNotFound(false);

      try {
        const result = await getApplicationsById(questId, currentProcessId, 1, API_PER_PAGE_LIMIT);

        if (!Array.isArray(result)) {
          setNotFound(true);
          setApplications([]);
          setHasMoreApiData(false);

          return null;
        }

        dispatch(applicationActions.setApplications(result));
        setApplications(result);
        setApiPage(1);
        setHasMoreApiData(result.length >= API_PER_PAGE_LIMIT);

        return result;
      } catch (error) {
        console.error('Ошибка загрузки заявок, ', error);
        return null;
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [questId, processId, dispatch]
  );

  const loadNextApiBatch = useCallback(async () => {
    if (loadingRef.current || fetchingMoreRef.current || !hasMoreApiData || !questId || !processId) {
      return;
    }

    fetchingMoreRef.current = true;
    setFetchingMore(true);

    try {
      const nextPage = apiPage + 1;
      const nextBatch = await getApplicationsById(questId, processId, nextPage, API_PER_PAGE_LIMIT);

      if (nextBatch.length > 0) {
        setApplications((prev) => [...prev, ...nextBatch]);
        setApiPage(nextPage);
      }

      if (nextBatch.length < API_PER_PAGE_LIMIT) {
        setHasMoreApiData(false);
      }
    } catch (error) {
      console.error('Ошибка подгрузки следующих заявок, ', error);
    } finally {
      fetchingMoreRef.current = false;
      setFetchingMore(false);
    }
  }, [questId, processId, apiPage, hasMoreApiData]);

  return {
    competition,
    applications,
    loading,
    fetchingMore,
    apiPage,
    hasMoreApiData,
    notFound,
    fetchCompetition,
    fetchApplications,
    loadNextApiBatch
  };
};
