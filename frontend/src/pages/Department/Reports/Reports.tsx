import { ReactNode, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Breadcrumb, Tooltip } from '@heathmont/moon-core-tw';
import { ArrowsRight, GenericHome } from '@heathmont/moon-icons-tw';
import { departmentLoyaltyChart } from '@/mocks/widgets';
import { loyaltyReportLayout } from '@/mocks/Dashbords';
import { Sidebar, CompareBtn, SearchComp, SearchPopup, LoadingPage } from '@/components/index';
import BackToTopBtn from '@/components/BackToTopBtn/BackToTopBtn';
import LayoutTemplate from '@/components/LayoutTemplate/LayoutTemplate';
import accountModules from '@/config/accountModules';
import { useAppSelector } from '@/hooks';
import { fetchPollById, getTeamReport } from '@/requests';
import { formatDate, getDataFromLocalStorage } from '@/utils';
import { TypeModule, IReportResponse, IWidget, PollInfo } from '@/types';
import HelpButton from '@/components/HelpButton/HelpButton';
import AccessGuard from '@/components/AccessGuard/AccessGuard';
import styles from './Reports.module.css';

const DepReports = () => {
  const [widgets, setWidgets] = useState<IWidget[]>([]);
  const [pollInfo, setpollInfo] = useState<PollInfo>();
  const [loading, setLoading] = useState<boolean>(false);
  const [response, setResponse] = useState<IReportResponse>();
  const [orgTitle, setOrgTitle] = useState<string>('');
  const [breadcrumbs, setBreadcrumbs] = useState<ReactNode[]>([]);
  const { structure, organizations } = useAppSelector((s) => s.government);
  const isMenuSmall = useAppSelector((s) => s.ui.isMenuSmall);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [title, setTitle] = useState<string>('');
  const { orgId, pollId, reportId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  /** конфигурация модуля */
  const localModulesConfig: TypeModule = getDataFromLocalStorage('modulesSettings');
  const newConfig = accountModules(localModulesConfig);
  const isBlocked = newConfig.organization.is_blocked;

  const btns = [
    {
      link: response?.report.hint.url,
      hint: response?.report.hint.text,
      img: '/imgs/main/indicator.svg'
    }
  ];

  const getPollInfo = async () => {
    if (!pollId) return;

    setLoading(true);

    try {
      const poll = await fetchPollById(pollId);
      setpollInfo(poll);
    } catch (error) {
      console.log('Ошибка загрузки информации об опросе: ', error);
    } finally {
      setLoading(false);
    }
  };

  const getDate = (start?: string, end?: string) => {
    const dateEnd = new Date(end || '');
    const currentDate = new Date();
    const formStart = formatDate(start || '');
    const formEnd = formatDate(end || '');

    if (start && end) {
      if (dateEnd >= currentDate) return `Исследование проводится с ${formStart} по ${formEnd}`;
      else return `Исследование проводилось с ${formStart} по ${formEnd}`;
    } else if (!start && end) {
      if (dateEnd >= currentDate) return `Исследование проводится до ${formEnd}`;
      else return `Исследование проводилось до ${formEnd}`;
    } else if (start && !end) return `Исследование проводится с ${formStart}`;
  };

  const getReport = async () => {
    setLoading(true);

    if (!reportId || !pollId) return;

    const result = await getTeamReport(reportId, pollId);
    const values = result[0];
    const q1 = values.report_info.questions.question1;
    const q2 = values.report_info.questions.question2;
    const neededValues = [
      {
        id: 'w0',
        value: q1.indicators.participants.value
      },
      {
        id: 'w1',
        value: q1.indicators.loyality.value + '%',
        description: q1.block_hints.loyality
      },
      {
        id: 'w2',
        value: q1.indicators.detractors.value + '%',
        description: q1.block_hints.detractors
      },
      {
        id: 'w3',
        value: q1.indicators.passives.value + '%',
        description: q1.block_hints.passives
      },
      {
        id: 'w4',
        value: q1.indicators.promoters.value + '%',
        description: q1.block_hints.promoters
      },
      {
        id: 'cH1',
        value: q1.answers.map((answer: any) => answer.count),
        labels: q1.answers.map((answer: any) => answer.value),
        question: q1.title,
        questionDesc: q1.hint,
        valueSum: q1.indicators.participants.value
      },
      {
        id: 'w5',
        value: q2.indicators.participants.value
      },
      {
        id: 'w6',
        value: q2.indicators.loyality.value + '%',
        description: q1.block_hints.loyality
      },
      {
        id: 'w7',
        value: q2.indicators.detractors.value + '%',
        description: q1.block_hints.detractors
      },
      {
        id: 'w8',
        value: q2.indicators.passives.value + '%',
        description: q1.block_hints.passives
      },
      {
        id: 'w9',
        value: q2.indicators.promoters.value + '%',
        description: q1.block_hints.promoters
      },
      {
        id: 'cH2',
        value: q2.answers.map((answer: any) => answer.count),
        labels: q2.answers.map((answer: any) => answer.value),
        question: q2.title,
        questionDesc: q2.hint,
        valueSum: q2.indicators.participants.value
      }
    ];

    setResponse(values);

    departmentLoyaltyChart.forEach((el) => {
      const valueObj = neededValues.find((value) => value.id === el.id);

      if (!valueObj) return;

      if (el.type === 'simple') {
        // @ts-expect-error any
        el.data[0].value = valueObj.value;
        el.description = valueObj.description;
      } else if (el.type === 'chart.bar') {
        // @ts-expect-error any
        el.data.main.datasets[0].data = valueObj.value;
        // @ts-expect-error any
        el.data.main.labels = valueObj.labels;
        el.questionDesc = valueObj.questionDesc;
        el.question = valueObj.question;
        el.chartBarValueSum = valueObj.valueSum;
      }
    });

    setWidgets(departmentLoyaltyChart);
    setTitle(values.report.title);
    setLoading(false);
  };

  useEffect(() => {
    if (!reportId || !pollId) return;

    getReport();
    getPollInfo();
  }, [reportId, pollId]);

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken && accessToken !== 'undefined') return;
    else
      navigate('/login', {
        state: {
          prevUrl: location.pathname
        }
      });
  }, [structure]);

  useEffect(() => {
    if (!organizations?.length || !response) return;
    const currentOrg = organizations.find((el) => el.organization_id === response.report.organization_data.organization_id)?.additional_info?.title_abbreviation;
    currentOrg ? setOrgTitle(currentOrg) : setOrgTitle(response.report.organization_data.title);
  }, [organizations, response]);

  useEffect(() => {
    if (!orgTitle) return;

    const breadcrumbs = [
      <Link to="/" aria-label="Home" key="Home" style={{ marginRight: '8px' }}>
        <GenericHome className="text-moon-24" style={{ marginRight: '8px', marginBottom: '-20px' }} />
      </Link>,
      <Link to={`/organization/${orgId}/polls`} style={{ marginRight: '8px', marginLeft: '8px' }}>
        {orgTitle}
      </Link>,
      <span key="Current" style={{ marginLeft: '8px' }}>
        {`Отчет «${title}»`}
      </span>
    ];
    setBreadcrumbs(breadcrumbs);
  }, [orgTitle, orgId, title]);

  return (
    <section className={styles.container}>
      <Helmet>
        <title>{`Отчет «${title}»`}</title>
      </Helmet>
      <Sidebar />
      {loading ? (
        <LoadingPage />
      ) : response ? (
        <main className={isMenuSmall ? `${styles.main} ${styles.main_small}` : `${styles.main}`}>
          <BackToTopBtn />
          <div className={styles.top_container}>
            <Breadcrumb breadcrumbs={breadcrumbs} divider={<ArrowsRight className="text-moon-16 rtl:rotate-180" style={{ verticalAlign: 'center' }} />} />
            <div className={styles.top_container_right}>
              <CompareBtn />
              <SearchComp setOpen={setSearchOpen} />
              <HelpButton />
            </div>
          </div>
          <h1 className={styles.heading}>{`Отчет «${title}»`}</h1>
          <AccessGuard hasAccess={isBlocked}>
            <div className={styles.header}>
              <div className={styles.info}>
                <div className={styles.date}>{getDate(pollInfo?.dateStart, pollInfo?.dateEnd)}</div>
                <div className={styles.desc}>{response.report.description}</div>
              </div>
              <div className={styles.btns}>
                {btns.map((el, i) => (
                  <Tooltip key={i}>
                    <Tooltip.Trigger>
                      <div style={{ backgroundImage: `url(${el.img})` }} className={styles.btn}></div>
                    </Tooltip.Trigger>
                    <Tooltip.Content position="right" className="tooltip">
                      <Link to={el.link || ''} target="_blank">
                        {el.hint}
                      </Link>
                      <Tooltip.Arrow />
                    </Tooltip.Content>
                  </Tooltip>
                ))}
              </div>
            </div>
            <div className={styles.hero}>{response.report.organization_data.title}</div>
            {widgets.length ? <LayoutTemplate widgets={widgets} containerClassName="loyalty_report_layout" pageName="loyaltyReport" layout={loyaltyReportLayout} widgetType="chart" /> : <></>}
          </AccessGuard>
        </main>
      ) : (
        <></>
      )}
      <SearchPopup active={searchOpen} setActive={setSearchOpen} />
    </section>
  );
};

export default DepReports;
