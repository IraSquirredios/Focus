import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatDate } from '@/utils';
import { pollsPopupLayout } from '@/mocks/Dashbords';
import { ReportsInfo, ElementWidgetProps } from '@/types';
import { Checkbox } from '../ElementWidgets/Elements';
import LayoutTemplate from '../LayoutTemplate/LayoutTemplate';
import styles from './Popup.module.css';

type Props = {
  page: string;
  active: boolean;
  setActive: (arg: boolean) => void;
  heading: string;
  description: string;
  btnHeading: string;
  btnOnClick: () => void;
  dates: { answer_id: string; date: string }[];
  reports: ReportsInfo[];
  pollId?: string;
};

const PollResultPopus = (props: Props) => {
  const [chosenReport, setChosenReport] = useState<string>('');
  const [btnDisabled, setBtnDisabled] = useState<boolean>(true);
  const [checkedDates, setCheckedDates] = useState<{ value: string; label: string }[]>([]);
  const [widgets, setWidgets] = useState<ElementWidgetProps[]>([]);
  const { employeeId, orgId } = useParams();

  const decideImg = (reportType: string, active: boolean) => {
    switch (reportType) {
      case 'Выгрузить в .csv':
        return active ? '/imgs/polls/csv-active.svg' : '/imgs/polls/csv.svg';
      case 'Выгрузить в .xlsx':
        return active ? '/imgs/polls/xlsx-active.svg' : '/imgs/polls/xlsx.svg';
      default:
        return active ? '/imgs/polls/poll-icon-active.svg' : '/imgs/polls/poll-icon.svg';
    }
  };

  useEffect(() => {
    if (!props.reports?.length) return;

    const widgetsData = props.reports.map((el, i) => ({
      type: 'pollResultCard',
      id: `pollResultCard-${i + 1}`,
      label: el.title,
      value: el.report_id,
      img: decideImg(el.title, false),
      imgActive: decideImg(el.title, true),
      setChosen: setChosenReport,
      chosen: chosenReport
    }));
    // @ts-expect-error any
    setWidgets(widgetsData);
  }, [props.reports, chosenReport]);

  console.log(props.reports);

  useEffect(() => {
    if (chosenReport && (checkedDates.length || (props.page === 'organization' && props.pollId))) setBtnDisabled(false);
    else setBtnDisabled(true);
  }, [chosenReport, checkedDates]);

  useEffect(() => {
    if (!props.dates.length) return;
    const lastDateI = props.dates.length - 1;
    setCheckedDates([{ value: props.dates[lastDateI].answer_id, label: props.dates[lastDateI].date }]);
  }, [props.dates]);

  const closePopup = () => {
    props.setActive(false);
    setTimeout(() => {
      setChosenReport('');
    }, 500);
  };

  const getLink = () => {
    if (props.page === 'organization') {
      return `/organization/${orgId}/report/${chosenReport}/organization/${props.pollId}`
    } else {
      return checkedDates.length
        ? `/employee/${employeeId}/report/${chosenReport}/person/${checkedDates[0].value}`
        : ''
    }
  };

  return (
    <div className={props.active ? `${styles.container} ${styles.active}` : `${styles.container}`} onClick={closePopup}>
      <div className={props.active ? `${styles.content} ${styles.active}` : `${styles.content}`} onClick={(e) => e.stopPropagation()} style={{ width: '880px' }}>
        <div className={styles.header}>
          <h2 className={styles.heading}>{props.heading}</h2>
          <button className={styles.exit_btn} onClick={closePopup}></button>
        </div>
        <div className={styles.main}>
          <p className={styles.description}>{props.description}</p>
          <div className={styles.main_content}>
            {widgets.length ? (
              <div className={styles.layout_container}>
                <LayoutTemplate 
                  widgets={widgets}
                  containerClassName="polls_popout_layout"
                  pageName="polls"
                  layout={pollsPopupLayout}
                />
              </div>
            ) : (
              <></>
            )}
            <div className={styles.divider} style={!props.dates.length ? { display: 'none' } : {}}></div>
            <div className={styles.dates}>
              {props.dates.map((el) => (
                <Checkbox 
                  key={el.answer_id}
                  label={formatDate(el.date)}
                  value={el.answer_id}
                  border
                  addCheckMain={setCheckedDates}
                  checkedValuesMain={checkedDates}
                />
              ))}
            </div>
          </div>
          <div className={styles.btns} style={{ marginTop: '30px' }}>
            <Link 
              to={getLink() || ''}
              target="_blank"
              className={btnDisabled ? `${styles.btn2} ${styles.disabled}` : `${styles.btn2}`}
            >
              {props.btnHeading}
            </Link>
            {/* <CSVLink data={props.data} id="csvLink" filename={props.filename} className={styles.hidden} ref={csvLink} target="_blank" /> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PollResultPopus;
