import styles from './EmpReports.module.css';
import { useEffect, useState } from 'react';
// import { useEffect, useState } from 'react';
// import { useAppDispatch } from '@/hooks';
// import { setMenuSmall } from '@/store/slices/ui.store';
import { fetchReportByReportAnswerIds } from '@/requests';
import { useParams, Link } from 'react-router-dom';
import { LoadingPage } from '@/components';
import EmpCard from '@/components/ElementWidgets/Elements/EmpCard/EmpCard';
import { ProfileInfo } from '@/types';
import { Tooltip } from '@heathmont/moon-core-tw';
import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import { burnoutReportLayout } from '@/mocks/Dashbords';
import { burnoutReportHelp } from '@/help';

type Props = {
  isVisible: boolean;
  empInfo?: ProfileInfo;
};

const EmpReports = (props: Props) => {
  const [reportInfo, setReportInfo] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [widgets, setWidgets] = useState([]);
  // const dispatch = useAppDispatch();
  const { reportId, answerId } = useParams();

  const btns = [
    {
      link: reportInfo?.report?.hint?.url,
      hint: reportInfo?.report?.hint?.text,
      img: '/imgs/main/indicator.svg'
    }
  ];

  const getReport = async () => {
    setLoading(true);
    if (!reportId || !answerId) return;
    const result = await fetchReportByReportAnswerIds(reportId, answerId);
    // console.log(result);

    if (result.length) setReportInfo(result[0]);
    setLoading(false);
  };

  // TODO расширить сайдбар при выходе со страницы

  useEffect(() => {
    // localStorage.setItem('isMenuSmall', 'true');
    // dispatch(setMenuSmall(true));
    getReport();
  }, []);

  useEffect(() => {
    if (!reportInfo.report_info) return;
    console.log(reportInfo);

    const formingWidgets = [
      {
        type: 'progressChart',
        id: `progressChart-1`,
        label: 'Общие показатели',
        data: {
          value: reportInfo?.report_info?.total_points,
          datasets: Object.values(reportInfo?.report_info?.phases).map((el: any) => ({
            label: el.title,
            value: el.points
          })),
          legend: {
            maxValue: reportInfo.report?.legend?.phase_legend?.total_points,
            ranges: Object.values(reportInfo?.report?.legend?.phase_legend)
              .filter((el: any) => el.title)
              .map((el: any) => ({
                label: el.title,
                start: el.start,
                end: el.end
              }))
          }
        }
      },
      {
        type: 'progressChart',
        id: `progressChart-2`,
        label: 'I. Фаза напряжения',
        data: {
          datasets: Object.values(reportInfo?.report_info?.phases?.phase1?.symptoms).map((el: any) => ({
            label: el.title,
            value: el.points
          })),
          legend: {
            maxValue: reportInfo.report?.legend?.symptom_legend?.total_points,
            ranges: Object.values(reportInfo?.report?.legend?.symptom_legend)
              .filter((el: any) => el.title && el.start !== 20)
              .map((el: any) => ({
                label: el.title,
                start: el.start,
                end: el.end
              }))
          }
        }
      },
      {
        type: 'textContainer',
        id: `textContainer-1`,
        label: 'Содержательная интерпретация фазы I',
        text: burnoutReportHelp.find((el) => el.title === 'phase1')?.text
      },
      {
        type: 'progressChart',
        id: `progressChart-3`,
        label: 'II. Фаза резистенции',
        data: {
          datasets: Object.values(reportInfo?.report_info?.phases?.phase2?.symptoms).map((el: any) => ({
            label: el.title,
            value: el.points
          })),
          legend: {
            maxValue: reportInfo.report?.legend?.symptom_legend?.total_points,
            ranges: Object.values(reportInfo?.report?.legend?.symptom_legend)
              .filter((el: any) => el.title && el.start !== 20)
              .map((el: any) => ({
                label: el.title,
                start: el.start,
                end: el.end
              }))
          }
        }
      },
      {
        type: 'textContainer',
        id: `textContainer-2`,
        label: 'Содержательная интерпретация фазы II',
        text: burnoutReportHelp.find((el) => el.title === 'phase2')?.text
      },
      {
        type: 'progressChart',
        id: `progressChart-4`,
        label: 'III. Фаза истощения',
        data: {
          datasets: Object.values(reportInfo?.report_info?.phases?.phase3?.symptoms).map((el: any) => ({
            label: el.title,
            value: el.points
          })),
          legend: {
            maxValue: reportInfo.report?.legend?.symptom_legend?.total_points,
            ranges: Object.values(reportInfo?.report?.legend?.symptom_legend)
              .filter((el: any) => el.title && el.start !== 20)
              .map((el: any) => ({
                label: el.title,
                start: el.start,
                end: el.end
              }))
          }
        }
      },
      {
        type: 'textContainer',
        id: `textContainer-3`,
        label: 'Содержательная интерпретация фазы III',
        text: burnoutReportHelp.find((el) => el.title === 'phase3')?.text
      }
    ];
    // @ts-ignore
    setWidgets(formingWidgets);
  }, [reportInfo]);

  return (
    <div className={`${styles.container} employee_page`} id="empPage" style={props.isVisible ? {} : { display: 'none' }}>
      {loading ? (
        <LoadingPage />
      ) : reportInfo ? (
        <div className={styles.content}>
          <header className={styles.header}>
            <div className={styles.info}>
              <h1 className={styles.heading}>{reportInfo?.report?.title}</h1>
              <div className={styles.date} style={!reportInfo?.report?.date ? { display: 'none' } : {}}>{`Исследование от ${reportInfo?.report?.date}`}</div>
              <p className={styles.description}>{reportInfo?.report?.description}</p>
            </div>
            <div className={styles.btns}>
              {btns.map((el, i) => (
                <Tooltip key={i}>
                  <Tooltip.Trigger>
                    <div style={{ backgroundImage: `url(${el.img})` }} className={styles.btn}></div>
                  </Tooltip.Trigger>
                  <Tooltip.Content position="right" className="tooltip">
                    <Link target="_blank" to={el.link}>
                      {el.hint}
                    </Link>

                    <Tooltip.Arrow />
                  </Tooltip.Content>
                </Tooltip>
              ))}

              {/* <button className={styles.btn}></button> */}
            </div>
          </header>
          <EmpCard empInfo={props.empInfo} backgroundColor="#fff" heading="bold" imgSize="68px" fontSize="24px" />
          <main className={styles.main}>
            <div className={styles.layout_container}>
              {/* @ts-ignore */}
              {widgets.length ? <LayoutTemplate widgets={widgets} containerClassName="burnout_report_layout" pageName="burnout" layout={burnoutReportLayout} /> : <></>}
            </div>
          </main>
        </div>
      ) : (
        <></>
      )}
    </div>
  );
};

export default EmpReports;
