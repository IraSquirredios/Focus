import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchReportsByReportId, fetchReportsByTemplate } from '@/requests';
import { formatDate, numberPlural, getStatus } from '@/utils';
import { useCopyToClipboard } from '@/customHooks/useCopyToClipboard';
import { PollInfo, ReportsInfo } from '@/types';
import { Button } from '@/components/ElementWidgets/Elements';
import PollResultPopus from '@/components/Popups/PollReportPopup';
import PopupEmpty from '@/components/Popups/PopupEmpty';
import styles from './Polls.module.css';

type Props = {
  poll: PollInfo;
};

interface IStatus {
  value: string;
  label: string;
  copyDisabled: boolean;
  style: { color?: string; backgroundColor: string }
}

const PollLine = ({ poll }: Props) => {
  const [status, setStatus] = useState<IStatus>();
  const [url, setUrl] = useState<string>('');
  const [popupActive, setPopupActive] = useState<boolean>(false);
  const [transactionData, _setTransactionData] = useState<string>('');
  const [reports, setReports] = useState<ReportsInfo[]>([]);
  const [_results, setResults] = useState<string>('');
  const [_fileName, setFileName] = useState<string>('');
  const [_loading, setLoading] = useState<boolean>(false);
  const [_value, copy] = useCopyToClipboard();

  const disabled = status?.label === "завершен" || status?.label === "черновик";
  const endStatus = "завершен";

  useEffect(() => {
    setStatus(getStatus(poll.dateStart, poll.dateEnd));

    if (poll) setUrl(`${import.meta.env.VITE_POLLS_URL}/survey/${poll.pollId}`);

    const heading = poll.adminHeading
      .split(' ')
      .map((word) => {
        return word[0] ? word[0].toUpperCase() + word.substring(1) : {};
      })
      .join(' ')
      .split(' ')
      .join('');
    setFileName(heading);
  }, [poll]);

  const downloadReport = () => {};

  useEffect(() => {
    if (!transactionData) return;

    const changedData = transactionData
      ?.replace(/""/g, '')
      .replace(/,/g, ';')
      .replace(/"[^"]+"/g, function (v) {
        return v.replace(/;/g, ', ').replace(/:/, ' : ');
      })
      .replace(/"[^"]+"/g, function (v) {
        return v.replace(/"/g, '');
      });

    setResults(changedData);
  }, [transactionData]);

  const activatePopup = async () => {
    setLoading(true);

    if (reports.length) {
      setLoading(false);
      setPopupActive(true);
      return;
    }

    const result = await fetchReportsByTemplate(poll.templateId, 'organization');
    if (!result.length) {
      setReports([]);
      setLoading(false);
      setPopupActive(true);
      return;
    }
    const reportIds = result.map((el: any) => el.report_id);
    const requests: Promise<any>[] = [];
    reportIds.forEach((el: string) => {
      requests.push(fetchReportsByReportId(el));
    });
    const data = await Promise.all(requests);
    if (data.length) {
      setReports(data);
      setLoading(false);
      setPopupActive(true);
    }
  };

  return (
    <li className={styles.poll_container}>
      <div className={styles.poll_heading}>
        <h3 className={styles.poll_title}>{poll.adminHeading}</h3>
        <p className={styles.poll_desc}>{poll.adminDescription}</p>
      </div>
      <div className={styles.poll_date_container}>
        <div className={styles.poll_date}>
          {formatDate(poll.dateStart)}
        </div>
        <p className={styles.poll_date_subheading}>старт</p>
      </div>
      <div className={styles.poll_date_container}>
        <div className={styles.poll_date}>
          {formatDate(poll.dateEnd)}
        </div>
        <p className={styles.poll_date_subheading}>завершение</p>
      </div>
      <div className={styles.poll_status} style={status?.style}>
        {status?.label}
      </div>
      <div className={styles.poll_reports}>
        <div className={styles.poll_result}>{poll.resultsAmount}</div>
        <div className={styles.poll_result_sub}>
          {numberPlural(poll.resultsAmount, 'ответ', 'ответа', 'ответов')}
        </div>
      </div>
      <div className={styles.poll_btns}>
        <Link 
          to={`/poll/edit/${poll.pollId}`}
          target='_blank'
          rel='noopener noreferrer'
          title='перейти к редактированию опроса'
          className={`${styles.poll_edit_btn} ${status?.label === endStatus ? styles.disabled : ''}`}
          onClick={(e) => {
            if (status?.label === endStatus) {
              e.preventDefault();
            }
          }}
        />
        <button
          disabled={disabled}
          title='копировать ссылку на опрос'
          onClick={() => copy(url)}
          className={`${styles.poll_copy_btn} ${disabled ? styles.disabled : ''}`}
        />
        <Button 
          label="Результаты"
          width="164px"
          marginLeft="12px"
          disabled={poll.resultsAmount ? false : true}
          onClick={activatePopup}
        />
      </div>
      {reports.length ? (
        <PollResultPopus
          page="organization"
          active={popupActive}
          setActive={setPopupActive}
          heading="Отчеты"
          description="Выберите нужный тип отчета"
          btnHeading="Далее"
          btnOnClick={downloadReport}
          dates={[]}
          pollId={poll.pollId}         
          reports={reports}          
        />
      ) : (
        <PopupEmpty 
          text="Отчеты по данному шаблону пока недоступны"
          active={popupActive}
          setActive={setPopupActive}
        />
      )}
    </li>
  );
};

export default PollLine;
