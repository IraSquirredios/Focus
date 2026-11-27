import styles from './Polls.module.css';
import { Button } from '@/components/ElementWidgets/Elements';
import { formatDate } from '@/utils';
import PollResultPopus from '@/components/Popups/PollReportPopup';
import { useEffect, useState } from 'react';
import { EmpPollInfo, ReportsInfo } from '@/types';
import { fetchReportsByReportId, fetchReportsByTemplate } from '@/requests';
import LoadingPopup from '@/components/Popups/LoadingPopup/LoadingPopup';
import PopupEmpty from '@/components/Popups/PopupEmpty';

type Props = {
  report: EmpPollInfo;
};

const PollLine = (props: Props) => {
  const report = props.report;
  const [popupActive, setPopupActive] = useState(false);
  const [reports, setReports] = useState<ReportsInfo[]>([]);
  const [lastReportDate, setLastReportDate] = useState('');
  const [loading, setLoading] = useState(false);
  const downloadReport = () => {};

  const activatePopup = async () => {
    setLoading(true);
    if (reports.length) {
      setLoading(false);
      setPopupActive(true);
      return;
    }
    const result = await fetchReportsByTemplate(report.template_id, 'person');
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

  useEffect(() => {
    console.log(report);

    if (!report) return;
    const lastDateI = report.dates.length - 1;
    setLastReportDate(report.dates[lastDateI].date);
    // getReports();
  }, [report]);

  return (
    <li className={styles.poll_container}>
      <div className={styles.poll_heading}>
        <h3 className={styles.poll_title}>{report.title || report.template_title}</h3>
        <p className={styles.poll_desc}>{report.description}</p>
      </div>
      <div className={styles.poll_date_container}>
        <div className={styles.poll_date}>{formatDate(lastReportDate)}</div>
        <div className={styles.poll_date_subheading}>дата последнего ответа</div>
      </div>
      <div className={styles.poll_btns}>
        <Button label="Результаты" width="164px" onClick={activatePopup} />
        {/* <Button label="Результаты" width="164px" onClick={activatePopup} disabled={btnDisabled} /> */}
      </div>
      {loading ? (
        <LoadingPopup active={loading} />
      ) : !reports.length ? (
        <PopupEmpty text="Отчеты по данному шаблону пока не доступны" active={popupActive} setActive={setPopupActive} />
      ) : (
        <PollResultPopus
          page="employee"
          reports={reports}
          active={popupActive}
          setActive={setPopupActive}
          heading="Отчеты"
          description="Выберите нужный тип отчета и дату исследования"
          btnHeading="Далее"
          btnOnClick={downloadReport}
          // filename={fileName}
          // data={results}
          dates={report.dates}
        />
      )}
    </li>
  );
};

export default PollLine;
