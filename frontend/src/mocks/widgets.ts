import { emitter } from '@/bus';
import { apiService } from '@/services';
import { store } from '@/store';
import type { IWidget, IWidgetBarChart } from '@/types';
import { getClass, numberPlural } from '@/utils';

const CHART_TABS: any = [
  'f164a500-5aa4-4dfe-80aa-858569bf652a',
  'e21ac8c8-8657-4853-870f-89b93e78813a',
  '18c059ac-a801-42f1-9bc1-dd17b0f3a882',
  '880817cf-c2c3-474c-981f-ab258e349c60',
  'a1b9d903-94fd-4d18-bf6f-0c6b84e24152',
  'beee95e3-5fc9-45ad-a89b-992eeb2e3d59',
  'fa50d790-adc1-42d9-8211-a85b4025d26d',
];
const CHART_DATA: any = {
  'item-1': 'min',
  'item-2': 'min',
  'item-3': 'max',
  'item-4': 'max',
  'item-5': 'average',
  'item-6': 'average'
};

//  Агрегатные значения для графиков сравнения организаций
const getxval = (annotate: any, indicator_index: any) => {
  let xvaldata = {
    'f164a500-5aa4-4dfe-80aa-858569bf652a': {
      min: 3.8,
      max: 4.8,
      average: 4.3
    },
    'e21ac8c8-8657-4853-870f-89b93e78813a': {
      min: -37.9,
      max: 75,
      average: 5.4
    },
    '18c059ac-a801-42f1-9bc1-dd17b0f3a882': {
      min: 57.5,
      max: 103.7,
      average: 86.5
    },
    '880817cf-c2c3-474c-981f-ab258e349c60': {
      min: 8.8,
      max: 47,
      average: 23
    },
    'a1b9d903-94fd-4d18-bf6f-0c6b84e24152': {
      min: 80.8,
      max: 94.4,
      average: 87
    },
    'beee95e3-5fc9-45ad-a89b-992eeb2e3d59': {
      min: 22.5,
      max: 42.9,
      average: 34.6
    },
    'f499da63-bea1-424f-ab1a-19c333a7a6a2': {
      min: 2,
      max: 10,
      average: 5
    },
    'fa50d790-adc1-42d9-8211-a85b4025d26d': {
      min: 0,
      max: 100,
      average: 52
    },
  };
  // @ts-ignore
  return xvaldata[CHART_TABS[indicator_index]][CHART_DATA[annotate]];
};

//  Цвет линий для аннотаций
const getbcolor = (annotate: any) => {
  if (annotate == 'item-2' || annotate == 'item-4' || annotate == 'item-6') return 'rgba(248, 124, 86, 1)';
  return 'rgba(50, 136, 179, 1)';
};

//  Положение для аннотаций
const getPosition = (annotate: any) => {
  if (annotate == 'item-1' || annotate == 'item-2') return 'start';
  if (annotate == 'item-3' || annotate == 'item-4') return 'end';
  if (annotate == 'item-5' || annotate == 'item-6') return 'center';
};

let selectedChartTabIndex = 0;
// @ts-ignore
emitter.on('setChartTabIndex', (i: number) => (selectedChartTabIndex = i));

async function preFilterData(widget: IWidget, indicatorId: string, sortType: 'asc' | 'desc', slice: number, filter: string[]): Promise<IWidget> {
  const widgetData = widget.data as IWidgetBarChart;
  const organizations = store.getState().government.organizations;
  const orgListOfId = organizations?.map((org: any) => org.organization_id);

  const { data } = await apiService.request({
    name: 'getCommonIndicatorsById',
    pathParams: {
      indicatorId,
      organizations: orgListOfId
    }
  });

  const dataList = data.stat.sort((a: any, b: any) => {
    const aValue = a.values[indicatorId].value;
    const bValue = b.values[indicatorId].value;
    return sortType === 'asc' ? aValue - bValue : bValue - aValue;
  });

  var orgData = [];
  if (filter?.length > 0) {
    var orgs_id: any = {};
    filter.forEach((f) => {
      orgs_id[f] = 1;
    });
    var tmpList: any[] = [];
    if (dataList) {
      dataList.forEach((dl: any) => {
        if (orgs_id[dl?.organization_id] == 1) {
          tmpList.push(dl);
        }
      });
      orgData = tmpList;
    }
  } else {
    orgData = dataList;
  }
  //  Берем Топ-slice организаций
  orgData = orgData.slice(0, slice);

  widgetData.main.labels = [];
  widgetData.main.datasets[0].data = [];
  orgData.forEach((d: any) => {
    const org: any = organizations?.find((org) => org.organization_id === d.organization_id);
    const title = org?.additional_info?.title_abbreviation?.split(' ') || org.title.split(' ') || '';

    widgetData.main.labels?.push(title);
    widgetData.main.datasets[0].data.push(d.values[indicatorId].value);
  });

  return widget;
}

export const reportStaffWidget: IWidget[] = [
  {
    id: 'w0',
    type: 'simple',
    title: '',
    data: [
      { title: 'Фактическая численность', data_type: 'department.employee_actual_count', value: null },
      { title: 'Штатная численность', data_type: 'department.employee_statee_count', value: null }
    ],
    meta: {
      assessment_type: 'person',
      assessments: ['88407df5-cfc0-4159-853e-ee184a733716', 'd3b9c4a0-148f-4d9f-ae80-a1100ed4bbda']
    },
    multipleChoiceAggregate: 'sum'
  },
  {
    id: 'staffing',
    type: 'simple',
    title: '',
    description:
      'Укомплектованность — это степень заполнения штатных должностей сотрудниками.<br><br> \
                  Среднее по правительству: 87.8%<br>Целевое значение: &gt;90%',
    data: [{ title: 'Укомплектованность', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['18c059ac-a801-42f1-9bc1-dd17b0f3a882']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value < 80 ? 'red' : value < 90 ? 'yellow' : 'green';
    },
    multipleChoiceAggregate: 'average'
  },
  {
    id: 'turnover',
    type: 'simple',
    title: '',
    description:
      'Текучесть кадров — это процент сотрудников, которые уволились из организации за год.<br><br> \
                  Среднее по правительству: 22.9%<br>Целевое значение: &lt;10%',
    data: [{ title: 'Текучесть', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['880817cf-c2c3-474c-981f-ab258e349c60']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value > 20 ? 'red' : value > 10 ? 'yellow' : 'green';
    },
    multipleChoiceAggregate: 'average'
  },
  {
    id: 'wComp',
    type: 'composed',
    title: 'Увольнения в 2024 году',
    width: '897px',
    height: '100%',
    data: {
      sidebarWidget: {
        width: '151px',
        type: 'simple',
        backgroundColor: '#F6F7FA',
        height: '100%',
        color: 'var(--main-black)',
        valueFontSize: '40px',
        valueLineHeight: '48px',
        small: true,
        data: [{ title: 'Всего уволено', data_type: 'department.employee_actual_count', value: null }],
        meta: {
          assessment_type: 'person',
          assessments: ['dcb91aa7-1c7c-472e-8c5b-d343f89b6a43']
        },
        multipleChoiceAggregate: 'sum'
      },
      tabs: [
        {
          name: 'По возрасту',
          widget: {
            type: 'chart.bar',
            title: '',
            width: '100%',
            data: {
              main: {
                labels: ['до 35 лет', '36-60 лет', 'старше 60 лет'],
                datasets: [
                  {
                    data: [null, null, null],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['38e147e5-b858-4e82-b02b-d40d576fb872', '9610e47b-94b2-44e6-bc10-76a643b07490', '437ccb44-0d0a-4400-af93-b17b68b4c727']
            },
            multipleChoiceAggregate: 'sum'
          }
        },
        {
          name: 'По стажу',
          widget: {
            type: 'chart.bar',
            title: '',
            data: {
              main: {
                labels: ['до 1 года', '1-5 лет', '5-15 лет', 'более 15 лет'],
                datasets: [
                  {
                    data: [null, null, null, null],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['57dab7e3-23bf-448d-b6e9-9aff719c661f', '6c4572b9-e06b-4ae0-8d2d-36e48198a81f', '8993db9a-bc1e-465d-b989-50416c88be5d', 'a70e9072-535b-4e20-94c0-0bf5d8e4c024']
            },
            multipleChoiceAggregate: 'sum'
          }
        },
        {
          name: 'По должности',
          widget: {
            type: 'chart.bar',
            title: '',
            data: {
              main: {
                labels: ['Cпециалистов', 'Руководителей'],
                datasets: [
                  {
                    data: [null, null],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['39469139-c1e5-4c83-9136-632b69b15358', '7a77a9c8-d719-44b0-bb5b-44231c4a0c04']
            },
            multipleChoiceAggregate: 'sum'
          }
        }
      ]
    }
  },
  {
    id: 'quittingReasons',
    type: 'simple',
    title: 'Причины увольнений',
    data: [
      { title: 'Топ-1', data_type: '', value: '' },
      { title: 'Топ-2', data_type: '', value: '' },
      { title: 'Топ-3', data_type: '', value: '' }
    ],
    meta: {
      assessment_type: 'person',
      assessments: ['4f294f07-963d-4f4f-bf33-df0328ae5b29', '7a82fe83-5aca-4fc9-818a-58a9b78fe188', 'dfee831d-cede-4e41-8434-d6442d30c51f']
    }
  },
  // {
  //   id: 'top3High',
  //   type: 'composed',
  //   title: 'Рейтинг ОИВ по кадровым показателям',
  //   subTitle: 'верхние позиции рейтинга',
  //   data: {
  //     tabs: [
  //       {
  //         name: 'Текучесть, %',
  //         widget: {
  //           type: 'chart.horizontal_bar',
  //           data: {
  //             main: {
  //               labels: [],
  //               datasets: [
  //                 {
  //                   data: [0, 0, 0],
  //                   backgroundColor: '#B9D9EB',
  //                   barPercentage: 0.8,
  //                   categoryPercentage: 0.8,
  //                   datalabels: {
  //                     color: 'var(--main-black)',
  //                     font: {
  //                       size: 16,
  //                       weight: 700
  //                     }
  //                   }
  //                 }
  //               ]
  //             }
  //           },
  //           meta: {
  //             assessment_type: 'person',
  //             assessments: ['', '', '']
  //           },
  //           preFilterData: (widget: IWidget) => {
  //             const filteredDepGov = store
  //               .getState()
  //               .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
  //               .map((el) => el._organizations)
  //               .flat();
  //             const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
  //             const w = preFilterData(widget, '880817cf-c2c3-474c-981f-ab258e349c60', 'asc', 3, filters);
  //             return w;
  //           }
  //         }
  //       },
  //       {
  //         name: 'Укомплектованность, %',
  //         widget: {
  //           type: 'chart.horizontal_bar',
  //           width: '100%',
  //           data: {
  //             main: {
  //               labels: [],
  //               datasets: [
  //                 {
  //                   data: [0, 0, 0],
  //                   backgroundColor: '#B9D9EB',
  //                   datalabels: {
  //                     color: 'var(--main-black)',
  //                     font: {
  //                       size: 16,
  //                       weight: 700
  //                     }
  //                   }
  //                 }
  //               ]
  //             }
  //           },
  //           meta: {
  //             assessment_type: 'person',
  //             assessments: ['', '', '']
  //           },
  //           preFilterData: (widget: IWidget) => {
  //             const filteredDepGov = store
  //               .getState()
  //               .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
  //               .map((el) => el._organizations)
  //               .flat();
  //             const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
  //             const w = preFilterData(widget, '18c059ac-a801-42f1-9bc1-dd17b0f3a882', 'desc', 3, filters);
  //             return w;
  //           }
  //         }
  //       }
  //     ]
  //   }
  // },
  // {
  //   id: 'top3Low',
  //   type: 'composed',
  //   title: 'Рейтинг ОИВ по кадровым показателям',
  //   subTitle: 'нижние позиции рейтинга',
  //   data: {
  //     tabs: [
  //       {
  //         name: 'Текучесть, %',
  //         widget: {
  //           type: 'chart.horizontal_bar',
  //           data: {
  //             main: {
  //               labels: [],
  //               datasets: [
  //                 {
  //                   data: [0, 0, 0],
  //                   backgroundColor: '#B9D9EB',
  //                   datalabels: {
  //                     color: 'var(--main-black)',
  //                     font: {
  //                       size: 16,
  //                       weight: 700
  //                     }
  //                   }
  //                 }
  //               ]
  //             }
  //           },
  //           meta: {
  //             assessment_type: 'person',
  //             assessments: ['', '', '']
  //           },
  //           preFilterData: (widget: IWidget) => {
  //             const filteredDepGov = store
  //               .getState()
  //               .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
  //               .map((el) => el._organizations)
  //               .flat();
  //             const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
  //             const w = preFilterData(widget, '880817cf-c2c3-474c-981f-ab258e349c60', 'desc', 3, filters);
  //             return w;
  //           }
  //         }
  //       },
  //       {
  //         name: 'Укомплектованность, %',
  //         widget: {
  //           type: 'chart.horizontal_bar',
  //           width: '100%',
  //           data: {
  //             main: {
  //               labels: [],
  //               datasets: [
  //                 {
  //                   data: [0, 0, 0],
  //                   backgroundColor: '#B9D9EB',
  //                   datalabels: {
  //                     color: 'var(--main-black)',
  //                     font: {
  //                       size: 16,
  //                       weight: 700
  //                     }
  //                   }
  //                 }
  //               ]
  //             }
  //           },
  //           meta: {
  //             assessment_type: 'person',
  //             assessments: ['', '', '']
  //           },
  //           preFilterData: (widget: IWidget) => {
  //             const filteredDepGov = store
  //               .getState()
  //               .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
  //               .map((el) => el._organizations)
  //               .flat();
  //             const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
  //             const w = preFilterData(widget, '18c059ac-a801-42f1-9bc1-dd17b0f3a882', 'asc', 3, filters);
  //             return w;
  //           }
  //         }
  //       }
  //     ]
  //   }
  // }
  {
    id: 'top3High',
    type: 'composed',
    title: 'Рейтинг ОИВ по текучести, %',
    data: {
      tabs: [
        {
          name: 'Верхние позиции',
          widget: {
            type: 'chart.horizontal_bar',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [0, 0, 0],
                    backgroundColor: '#B9D9EB',
                    barPercentage: 0.8,
                    categoryPercentage: 0.8,
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['', '', '']
            },
            preFilterData: (widget: IWidget) => {
              const filteredDepGov = store
                .getState()
                .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
                .map((el) => el._organizations)
                .flat();
              const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
              const w = preFilterData(widget, '880817cf-c2c3-474c-981f-ab258e349c60', 'asc', 3, filters);
              return w;
            }
          }
        },
        {
          name: 'Нижние позиции',
          widget: {
            type: 'chart.horizontal_bar',
            sort: 'asc',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [0, 0, 0],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['', '', '']
            },
            preFilterData: (widget: IWidget) => {
              const filteredDepGov = store
                .getState()
                .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
                .map((el) => el._organizations)
                .flat();
              const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
              const w = preFilterData(widget, '880817cf-c2c3-474c-981f-ab258e349c60', 'desc', 3, filters);
              return w;
            }
          }
        }
      ]
    }
  },
  {
    id: 'top3Low',
    type: 'composed',
    title: 'Рейтинг ОИВ по укомплектованности, %',
    data: {
      tabs: [
        {
          name: 'Верхние позиции',
          widget: {
            type: 'chart.horizontal_bar',
            width: '100%',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [0, 0, 0],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['', '', '']
            },
            preFilterData: (widget: IWidget) => {
              const filteredDepGov = store
                .getState()
                .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
                .map((el) => el._organizations)
                .flat();
              const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
              const w = preFilterData(widget, '18c059ac-a801-42f1-9bc1-dd17b0f3a882', 'desc', 3, filters);
              return w;
            }
          }
        },
        {
          name: 'Нижние позиции',
          widget: {
            type: 'chart.horizontal_bar',
            width: '100%',
            sort: 'desc',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [0, 0, 0],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['', '', '']
            },
            preFilterData: (widget: IWidget) => {
              const filteredDepGov = store
                .getState()
                .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
                .map((el) => el._organizations)
                .flat();
              const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
              const w = preFilterData(widget, '18c059ac-a801-42f1-9bc1-dd17b0f3a882', 'asc', 3, filters);
              return w;
            }
          }
        }
      ]
    }
  }
];

export const reportEngagementWidget: IWidget[] = [
  {
    id: 'loyalty',
    type: 'simple',
    description:
      'Показатель оценивает вероятность того, что сотрудники готовы порекомендовать своё текущее место работы. \
                  Методология лояльности основана на результатах показателя eNPS (индекс чистой лояльности сотрудников).<br><br> \
                  Среднее по правительству: 5%<br>Целевое значение: &ge;51%',
    data: [{ title: 'Лояльность', data_type: '', value: '' }],
    meta: {
      assessment_type: 'person',
      assessments: ['e21ac8c8-8657-4853-870f-89b93e78813a']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value < -20 ? 'red' : value < 51 ? 'yellow' : 'green';
    },
    multipleChoiceAggregate: 'average'
  },
  {
    id: 'loyalty_promoters',
    type: 'simple',
    data: [{ title: 'Сторонники', data_type: '', value: '' }],
    meta: {
      assessment_type: 'person',
      assessments: ['697e6d2c-5d8c-46e2-a600-d80d6e84c5b8']
    },
    multipleChoiceAggregate: 'average'
  },
  {
    id: 'loyalty_critics',
    type: 'simple',
    data: [{ title: 'Критики', data_type: '', value: '' }],
    meta: {
      assessment_type: 'person',
      assessments: ['60041b62-564a-4d32-aafc-9b6f72bbab5b']
    },
    multipleChoiceAggregate: 'average'
  },
  {
    id: 'engagmentGrade',
    type: 'chart.horizontal_bar',
    width: '100%',
    title: 'Оценка вовлеченности, балл',
    description:
      'Вовлечённость показывает заинтересованность сотрудников в работе, стремление выполнять свою работу наилучшим образом и достигать результатов.<br><br> \
                  Среднее по правительству: 4.2<br>Целевое значение: &ge;4.5',
    data: {
      main: {
        labels: ['Общая вовлеченность', 'Вовлеченность руководителей', 'Вовлеченность специалистов'],
        datasets: [
          {
            label: '',
            data: [0, 0, 0],
            barPercentage: 0.8,
            categoryPercentage: 0.8,
            datalabels: {
              color: 'var(--main-black)',
              font: {
                weight: 700
              }
            }
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: ['f164a500-5aa4-4dfe-80aa-858569bf652a', 'fb914557-7d7d-467d-b0d5-b95d06beb93a', 'b68c4d63-ea98-4e76-a44a-49bc7d22c811']
    },
    multipleChoiceAggregate: 'average'
  },

  {
    id: 'engagmentFactors',
    type: 'chart.horizontal_bar',
    title: 'Оценка факторов вовлеченности, балл',
    description:
      'Вовлечённость показывает заинтересованность сотрудников в работе, стремление выполнять свою работу наилучшим образом и достигать результатов.\
      <br><br><a href="/help/engagement/" target="_blank">Подробнее о факторах</a>',
    data: {
      main: {
        labels: ['Организационная политика', 'Взаимодействие в коллективе', 'Условия труда', 'Самореализация'],
        datasets: [
          {
            label: '',
            data: [0, 0, 0],
            barPercentage: 0.8,
            categoryPercentage: 0.8,
            datalabels: {
              color: 'var(--main-black)',
              font: {
                weight: 700
              }
            }
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: ['e06cb849-ed74-4a4c-ac69-522d2e9c4c78', '8302fba7-4f5b-4bc8-a983-fd44218f013b', 'bd965f34-ade2-4623-86f4-452f6e728911', '1372fb6f-c4c4-4f05-8219-7a05e5f1a710']
    },
    multipleChoiceAggregate: 'average'
  },
  // {
  //   id: 'top3High',
  //   type: 'composed',
  //   title: 'Рейтинг ОИВ по показателям удовлетворенности',
  //   subTitle: 'верхние позиции рейтинга',
  //   data: {
  //     tabs: [
  //       {
  //         name: 'Вовлеченность',
  //         widget: {
  //           type: 'chart.horizontal_bar',
  //           width: '100%',
  //           data: {
  //             main: {
  //               labels: [],
  //               datasets: [
  //                 {
  //                   data: [0, 0, 0],
  //                   backgroundColor: '#B9D9EB',
  //                   datalabels: {
  //                     color: 'var(--main-black)',
  //                     font: {
  //                       size: 16,
  //                       weight: 700
  //                     }
  //                   }
  //                 }
  //               ]
  //             }
  //           },
  //           meta: {
  //             assessment_type: 'person',
  //             assessments: ['', '', '']
  //           },
  //           preFilterData: (widget: IWidget) => {
  //             const filteredDepGov = store
  //               .getState()
  //               .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
  //               .map((el) => el._organizations)
  //               .flat();
  //             const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
  //             const w = preFilterData(widget, 'f164a500-5aa4-4dfe-80aa-858569bf652a', 'desc', 3, filters);
  //             return w;
  //           }
  //         }
  //       },
  //       {
  //         name: 'Лояльность, %',
  //         widget: {
  //           type: 'chart.horizontal_bar',
  //           width: '100%',
  //           data: {
  //             main: {
  //               labels: [],
  //               datasets: [
  //                 {
  //                   data: [0, 0, 0],
  //                   backgroundColor: '#B9D9EB',
  //                   datalabels: {
  //                     color: 'var(--main-black)',
  //                     font: {
  //                       size: 16,
  //                       weight: 700
  //                     }
  //                   }
  //                 }
  //               ]
  //             }
  //           },
  //           meta: {
  //             assessment_type: 'person',
  //             assessments: ['', '', '']
  //           },
  //           preFilterData: (widget: IWidget) => {
  //             const filteredDepGov = store
  //               .getState()
  //               .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
  //               .map((el) => el._organizations)
  //               .flat();
  //             const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
  //             const w = preFilterData(widget, 'e21ac8c8-8657-4853-870f-89b93e78813a', 'desc', 3, filters);
  //             return w;
  //           }
  //         }
  //       }
  //     ]
  //   }
  // },
  // {
  //   id: 'top3Low',
  //   type: 'composed',
  //   title: 'Рейтинг ОИВ по показателям удовлетворенности',
  //   subTitle: 'нижние позиции рейтинга',
  //   data: {
  //     tabs: [
  //       {
  //         name: 'Вовлеченность',
  //         widget: {
  //           type: 'chart.horizontal_bar',
  //           width: '100%',
  //           data: {
  //             main: {
  //               labels: [],
  //               datasets: [
  //                 {
  //                   data: [0, 0, 0],
  //                   backgroundColor: 'rgba(248, 123, 87, 0.5)',
  //                   datalabels: {
  //                     color: 'var(--main-black)',
  //                     font: {
  //                       size: 16,
  //                       weight: 700
  //                     }
  //                   }
  //                 }
  //               ]
  //             }
  //           },
  //           meta: {
  //             assessment_type: 'person',
  //             assessments: ['', '', '']
  //           },
  //           preFilterData: (widget: IWidget) => {
  //             const filteredDepGov = store
  //               .getState()
  //               .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
  //               .map((el) => el._organizations)
  //               .flat();
  //             const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
  //             const w = preFilterData(widget, 'f164a500-5aa4-4dfe-80aa-858569bf652a', 'asc', 3, filters);
  //             return w;
  //           }
  //         }
  //       },
  //       {
  //         name: 'Лояльность, %',
  //         widget: {
  //           type: 'chart.horizontal_bar',
  //           width: '100%',
  //           data: {
  //             main: {
  //               labels: [],
  //               datasets: [
  //                 {
  //                   data: [0, 0, 0],
  //                   backgroundColor: 'rgba(248, 123, 87, 0.5)',
  //                   datalabels: {
  //                     color: 'var(--main-black)',
  //                     font: {
  //                       size: 16,
  //                       weight: 700
  //                     }
  //                   }
  //                 }
  //               ]
  //             }
  //           },
  //           meta: {
  //             assessment_type: 'person',
  //             assessments: ['', '', '']
  //           },
  //           preFilterData: (widget: IWidget) => {
  //             const filteredDepGov = store
  //               .getState()
  //               .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
  //               .map((el) => el._organizations)
  //               .flat();
  //             const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
  //             const w = preFilterData(widget, 'e21ac8c8-8657-4853-870f-89b93e78813a', 'asc', 3, filters);
  //             return w;
  //           }
  //         }
  //       }
  //     ]
  //   }
  // },
  {
    id: 'top3High',
    type: 'composed',
    title: 'Рейтинг ОИВ по вовлеченности',
    data: {
      tabs: [
        {
          name: 'Верхние позиции',
          widget: {
            type: 'chart.horizontal_bar',
            width: '100%',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [0, 0, 0],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['', '', '']
            },
            preFilterData: (widget: IWidget) => {
              const filteredDepGov = store
                .getState()
                .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
                .map((el) => el._organizations)
                .flat();
              const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
              const w = preFilterData(widget, 'f164a500-5aa4-4dfe-80aa-858569bf652a', 'desc', 3, filters);
              return w;
            }
          }
        },
        {
          name: 'Нижние позиции',
          widget: {
            type: 'chart.horizontal_bar',
            width: '100%',
            sort: 'desc',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [0, 0, 0],
                    backgroundColor: 'rgba(248, 123, 87, 0.5)',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['', '', '']
            },
            preFilterData: (widget: IWidget) => {
              const filteredDepGov = store
                .getState()
                .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
                .map((el) => el._organizations)
                .flat();
              const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
              const w = preFilterData(widget, 'f164a500-5aa4-4dfe-80aa-858569bf652a', 'asc', 3, filters);
              return w;
            }
          }
        }
      ]
    }
  },
  {
    id: 'top3Low',
    type: 'composed',
    title: 'Рейтинг ОИВ по лояльности, %',
    data: {
      tabs: [
        {
          name: 'Верхние позиции',
          widget: {
            type: 'chart.horizontal_bar',
            width: '100%',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [0, 0, 0],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['', '', '']
            },
            preFilterData: (widget: IWidget) => {
              const filteredDepGov = store
                .getState()
                .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
                .map((el) => el._organizations)
                .flat();
              const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
              const w = preFilterData(widget, 'e21ac8c8-8657-4853-870f-89b93e78813a', 'desc', 3, filters);
              return w;
            }
          }
        },
        {
          name: 'Нижние позиции',
          widget: {
            type: 'chart.horizontal_bar',
            width: '100%',
            sort: 'desc',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [0, 0, 0],
                    backgroundColor: 'rgba(248, 123, 87, 0.5)',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['', '', '']
            },
            preFilterData: (widget: IWidget) => {
              const filteredDepGov = store
                .getState()
                .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
                .map((el) => el._organizations)
                .flat();
              const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
              const w = preFilterData(widget, 'e21ac8c8-8657-4853-870f-89b93e78813a', 'asc', 3, filters);
              return w;
            }
          }
        }
      ]
    }
  },
  {
    id: 'roles',
    type: 'simple',
    title: 'Низкие индикаторы вовлеченности',
    data: [
      { title: 'Топ-1', data_type: '', value: '' },
      { title: 'Топ-2', data_type: '', value: '' },
      { title: 'Топ-3', data_type: '', value: '' }
    ],
    meta: {
      assessment_type: 'person',
      assessments: ['00a72636-0562-4b8f-822c-cbd3e9bb9114', '498614af-d5e4-4897-baba-03dd7b70771d', 'e8160a61-5823-418c-a6d0-f4c8fc0829bc']
    }
  }
];

export const report360Widget: IWidget[] = [
  {
    id: 'generalComp',
    type: 'simple',
    data: [{ title: 'Общая компетентность', data_type: '', value: '' }],
    description:
      'Средний уровень соответствия должности по надпрофессиональным компетенциям<br><br> \
                  Среднее по правительству: 86.8%<br>Целевое значение: &ge;90%',
    meta: {
      assessment_type: 'person',
      assessments: ['a1b9d903-94fd-4d18-bf6f-0c6b84e24152']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value < 75 ? 'red' : value < 90 ? 'yellow' : 'green';
    },
    multipleChoiceAggregate: 'average'
  },
  {
    id: 'bossComp',
    type: 'simple',
    data: [{ title: 'Компетентность руководителей', data_type: '', value: '' }],
    meta: {
      assessment_type: 'person',
      assessments: ['6237be77-a8ee-4db6-943f-ef0b828c0786']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value < 75 ? 'red' : value < 90 ? 'yellow' : 'green';
    },
    multipleChoiceAggregate: 'average'
  },
  {
    id: 'employeesComp',
    type: 'simple',
    data: [{ title: 'Компетентность специалистов:', data_type: '', value: '' }],
    meta: {
      assessment_type: 'person',
      assessments: ['9b77ba74-6eff-4cb1-9320-e2e7064037c5']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value < 75 ? 'red' : value < 90 ? 'yellow' : 'green';
    },
    multipleChoiceAggregate: 'average'
  },
  {
    id: 'genGrade',
    type: 'chart.horizontal_bar',
    title: 'Общая оценка уровня развития компетенций, %',
    sort: 'desc',
    description:
      'Средний уровень соответствия должности по надпрофессиональным компетенциям<br><br> \
                  Среднее по правительству: 86.8%<br>Целевое значение: &ge;90%<br><br> \
                  <a href="/help/skills/" target="_blank">Подробнее</a>',
    data: {
      main: {
        labels: [
          'Стратегическое мышление',
          'Руководящие навыки',
          'Вдохновляющее лидерство',
          'Внедрение изменений',
          'Работа в команде',
          'Коммуникация и влияние',
          'Социальная ответственность ',
          'Нацеленность на результат'
        ],
        datasets: [
          {
            label: '',
            data: [0, 0, 0, 0, 0, 0, 0, 0],
            barPercentage: 0.8,
            categoryPercentage: 0.8,
            datalabels: {
              color: 'var(--main-black)',
              font: {
                weight: 700
              }
            }
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: [
        '1a57e0b5-406a-4d95-8198-1bd663c084e2',
        '244d5503-87b0-4dd2-8d4c-cf4dc08b0c4e',
        'b316afd3-d467-4b68-9017-506ab5cadc1a',
        'c5680d89-8157-4d72-a592-a5b0fb9eae7c',
        '71ea21e7-b5b5-4be0-b89d-bf36c05b01fb',
        '1a0c2ac5-e034-4aa5-bef0-8dcdc9393771',
        '6603685d-8ab7-449e-a2c1-6381cf061968',
        'b86486d4-38e0-4ebc-a4f0-915fea5c1440'
      ]
    },
    multipleChoiceAggregate: 'average'
  }
];

export const reportTeamWidget: IWidget[] = [
  /*
  {
    id: 'commonBurnout',
    valuetype: 'burnout',
    type: 'simple',
    description:
      'Определение выраженности и распространенности синдрома выгорания среди сотрудников. \
                  Тестирование проводится для определения ресурсности состояния, способности сотрудника проявлять эмпатию, управлять своими эмоциями.<br><br> \
                  Среднее по правительству: 35<br>Целевое значение: &lt;20',
    data: [{ title: 'Общий уровень выгорания', data_type: '', value: '' }],
    meta: {
      assessment_type: 'person',
      assessments: ['beee95e3-5fc9-45ad-a89b-992eeb2e3d59']
    },
    getClassName: (data: any) => {
      const value = Number(data[0].value);
      return value < 30 ? 'green' : value < 50 ? 'yellow' : 'red';
    },
    multipleChoiceAggregate: 'average'
  },
  {
    id: 'bossBurnout',
    valuetype: 'burnout',
    type: 'simple',
    data: [{ title: 'Уровень выгорания руководителей', data_type: '', value: '' }],
    meta: {
      assessment_type: 'person',
      assessments: ['95474f89-c9a7-48b6-be95-6fc13b1697da']
    },
    getClassName: (data: any) => {
      const value = Number(data[0].value);
      return value < 30 ? 'green' : value < 50 ? 'yellow' : 'red';
    },
    multipleChoiceAggregate: 'average'
  },
  {
    id: 'employeesBurnout',
    valuetype: 'burnout',
    type: 'simple',
    data: [{ title: 'Уровень выгорания специалистов', data_type: '', value: '' }],
    meta: {
      assessment_type: 'person',
      assessments: ['c14ea18b-4465-438e-93db-4013079141d9']
    },
    getClassName: (data: any) => {
      const value = Number(data[0].value);
      return value < 30 ? 'green' : value < 50 ? 'yellow' : 'red';
    },
    multipleChoiceAggregate: 'average'
  },
  */
  {
    id: 'teamRoles',
    type: 'chart.horizontal_bar',
    title: 'Распределение ролей в команде',
    sort: 'desc',

    description:
      'Выявление и классификация ролей, которые играют участники команды.<br><br> \
                  Для успешного функционирования команды необходимо, чтобы в ней были представлены различные роли, \
                  соответствующие специфическим умениям и характеристикам каждого участника.<br><br> \
                  <a href="/help/roles/" target="_blank">Подробнее</a>',
    data: {
      main: {
        labels: ['Аналитик', 'Генератор идей', 'Душа команды', 'Завершитель', 'Искатель ресурсов', 'Исполнитель', 'Координатор', 'Мотиватор'],
        datasets: [
          {
            label: '',
            data: [null, null, null, null, null, null, null, null],
            barPercentage: 0.8,
            categoryPercentage: 0.8,
            datalabels: {
              color: 'var(--main-black)',
              font: {
                weight: 700
              }
            }
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: [
        'cacbadeb-5ffb-4591-b259-ad1f1e6c2e88',
        '5080d95b-37b3-4d1a-a9da-0f8df242359c',
        'c1491bf7-a62d-433e-9c63-29039628f625',
        '3da55a2e-b4cf-4b4f-b77f-8318a565bf1f',
        '74fde3be-efbf-4e8a-b959-6648df48dff8',
        '51d223b7-ce52-42c0-97f7-8aa1ad210d65',
        '0807c595-7da5-46b8-83a9-b5e5b0b7f390',
        'cd18ac91-a963-43ad-a531-958d88f7fec7'
      ]
    },
    multipleChoiceAggregate: 'sum'
  },
  {
    id: 'commonBurnout',
    type: 'chart.pie',
    title: 'Уровни выгорания руководителей, %',
    data: {
      main: {
        labels: ['Низкий', 'Средний', 'Высокий'],
        datasets: [
          {
            label: '',
            data: [0, 0, 0],
            barPercentage: 0.8,
            categoryPercentage: 0.8,
            backgroundColor: ['rgba(50, 136, 179, 0.7)', 'rgba(185, 217, 235, 0.7)', 'rgba(248, 124, 86, 0.7)'],
            datalabels: {
              color: ['#fff', '#181B21', '#181B21']
            },
            borderWidth: 0
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: ['4f9b6649-2c74-4f13-929c-0c268852aeff', '2deeaf2b-6dc5-4a0d-bbd2-dd97b7058bea', '40d16bb2-d179-4b26-a0da-1116d9c908db']
    },
    multipleChoiceAggregate: 'average'
  },
  {
    id: 'commonBurnout2',
    type: 'chart.pie',
    title: 'Уровни выгорания специалистов, %',
    data: {
      main: {
        labels: ['Низкий', 'Средний', 'Высокий'],
        datasets: [
          {
            label: '',
            data: [0, 0, 0],
            barPercentage: 0.8,
            categoryPercentage: 0.8,
            backgroundColor: ['rgba(50, 136, 179, 0.7)', 'rgba(185, 217, 235, 0.7)', 'rgba(248, 124, 86, 0.7)'],
            datalabels: {
              color: ['#fff', '#181B21', '#181B21']
            },
            borderWidth: 0
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: ['472f5a5d-c5ff-42a5-9a1a-5c4c167e1b6b', 'b92a74cd-9e4a-46b9-8d8a-4155b242d6ab', '418307f7-4db4-4038-b8e1-a560d3f06bec']
    },
    multipleChoiceAggregate: 'average'
  },
  /*
  {
    id: 'otherFormat',
    type: 'chart.horizontal_bar',
    title: 'Формат мышления сотрудников',
    sort: 'desc',
    description:
      'Определение способности к обработке и структурированию информации. \
                  Особенности формата мышления влияют на скорость обработки информации и принятия решений, масштаб проектов и тип деятельности, \
                  в которых сотрудник будет наиболее эффективен.<br><br> \
                  <a href="/help/thinking/" target="_blank">Подробнее</a>',
    data: {
      main: {
        labels: ['Амбициозный', 'Интеллектуальный', 'Интуитивный', 'Исследовательский', 'Коммуникабельный', 'Организаторский', 'Практический', 'Презентационный', 'Профессиональный', 'Рациональный', 'Творческий', 'Эмпатичный', 'Эффективный'],
        datasets: [
          {
            label: '',
            data: [null, null, null, null, null, null, null],
            barPercentage: 0.8,
            categoryPercentage: 0.8,
            datalabels: {
              color: 'var(--main-black)',
              font: {
                weight: 700
              }
            }
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: [
        '69af565a-2146-49ea-8967-9868daa5de9f',
        '0f1ea9a6-cbd2-4f75-8b77-44d1b5a60596',
        '762d873a-fe91-4f26-8400-60720eda35ce',
        '36464f0e-1183-4aaa-b3b2-1e6d44a2dcc3',
        '9405ebf1-20e5-465d-8f43-fc62fa6d6325',
        '300ab005-4c6d-4d7b-9b97-0a05ab3f9b3f',
        'e8148950-081b-49e5-9896-1241e29d78ff',
        '3ea1615e-716e-46f6-bcb8-1ae7ab8b6d81',
        'd7436b89-ba06-4d13-88e4-dd556bec7707',
        '08161f06-bd28-40a6-b0ea-957f956662b0',
        'f28692dd-545a-4517-bd35-23e47d186cf8',
        '842ba8df-1158-432b-8e44-568629a47bb9',
        'a1ffd189-7e9d-41d4-9a71-8efe7d9c075d'
      ]
    },
    multipleChoiceAggregate: 'sum'
  },*/
  {
    id: 'top3BurnoutLow',
    type: 'chart.horizontal_bar',
    title: 'ОИВ с минимальным уровнем выгорания',
    data: {
      main: {
        labels: [],
        datasets: [
          {
            label: '',
            data: [],
            barPercentage: 0.8,
            categoryPercentage: 0.8,
            datalabels: {
              color: 'var(--main-black)',
              font: {
                weight: 700
              }
            }
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: ['', '', '']
    },
    preFilterData: (widget: IWidget) => {
      const filteredDepGov = store
        .getState()
        .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
        .map((el) => el._organizations)
        .flat();
      const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
      const w = preFilterData(widget, 'beee95e3-5fc9-45ad-a89b-992eeb2e3d59', 'asc', 3, filters);
      return w;
    }
  },
  {
    id: 'top3BurnoutHigh',
    type: 'chart.horizontal_bar',
    title: 'ОИВ с максимальным уровнем выгорания',
    data: {
      main: {
        labels: [],
        datasets: [
          {
            label: '',
            data: [],
            barPercentage: 0.8,
            categoryPercentage: 0.8,
            backgroundColor: 'rgba(248, 124, 86, 0.7)',
            datalabels: {
              color: 'var(--main-black)',
              font: {
                weight: 700
              }
            }
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: ['', '', '']
    },
    preFilterData: (widget: IWidget) => {
      const filteredDepGov = store
        .getState()
        .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
        .map((el) => el._organizations)
        .flat();
      const filters: string[] = store.getState().government.filters.concat(filteredDepGov);
      const w = preFilterData(widget, 'beee95e3-5fc9-45ad-a89b-992eeb2e3d59', 'desc', 3, filters);
      return w;
    }
  }
];

// employee stats

export const employeeWidget: IWidget[] = [
  {
    id: 'roles',
    type: 'simple',
    data: [
      { title: 'Категория:', data_type: '', value: null },
      { title: 'Роль в команде:', data_type: '', value: null },
      { title: 'Формат мышления:', data_type: '', value: null }
    ],
    meta: {
      assessment_type: 'person',
      assessments: ['', 'decd8404-1d2e-4a7e-9b06-5e730ea3589d', '614e00cf-0706-421d-85bd-c1e13111ff8b']
    }
  },
  {
    id: 'w6',
    type: 'simple',
    valuetype: 'burnout',
    data: [{ title: 'Уровень выгорания', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['beee95e3-5fc9-45ad-a89b-992eeb2e3d59']
    },
    getClassName: (data: any) => {
      const value = Number(data[0].value);
      return value < 30 ? 'green' : value < 50 ? 'yellow' : 'red';
    }
  }
];

export const employeeWidget360: IWidget[] = [
  ...employeeWidget,
  {
    id: 'wH',
    type: 'chart.horizontal_bar',
    title: 'Компетентность',
    data: {
      sidebarWidget: {
        id: 'wS',
        type: 'simple',
        title: 'Целевой балл:',
        data: [{ title: '', data_type: 'department.employee_actual_count', value: null }],
        meta: {
          assessment_type: 'person',
          assessments: ['218858b3-91a3-4a19-92de-d6a0c766a5c1']
        }
      },
      main: {
        labels: ['Средний балл (без самооценки)', 'Самооценка', 'Оценка коллег', 'Оценка руководителя'],
        datasets: [
          {
            label: '',
            data: [null, null, null, null],
            backgroundColor: '#B9D9EB',
            barPercentage: 0.8,
            categoryPercentage: 0.8
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: ['66576a84-acd4-4a8c-af23-5438c4b411b9', 'f404d4b9-5e06-49d6-8336-0ddaedf30447', '57c30e19-1feb-4034-8f2f-c924fe8a724f', '9fffaaad-5545-472d-b47c-044ed7f623e4']
    }
  }
];

export const employeeWidgetSkills: IWidget[] = [
  ...employeeWidget,
  {
    id: 'wR',
    type: 'chart.radar',
    title: 'Оценка уровня развития компетенций',
    description:
      'Уровень соответствия должности по надпрофессиональным компетенциям.<br><br> \
        <a href="/help/skills/" target="_blank">Подробнее</a>',
    data: {
      sidebarWidget: {
        id: 'w0',
        type: 'simple',
        title: 'Соответствие должности',
        // subTitle: 'по «мягким» навыкам',
        widgetTitleFontSize: '18px',
        widgetTitleLineHeight: '18px',
        data: [{ title: 'по компетенциям', data_type: 'department.employee_actual_count', value: null }],
        meta: {
          assessment_type: 'person',
          assessments: ['15cc83fe-0da5-4daa-b28b-67f84c5a4f10']
        },
        getClassName: (data: any) => {
          const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
          return getClass('threeSixty', value);
        }
      },
      main: {
        labels: ['Нацеленность на результат', ['Социальная', 'ответственность'], ['Коммуникация', 'и влияние'], 'Работа в команде', 'Внедрение изменений', ['Вдохновляющее', 'лидерство']],
        datasets: [
          {
            label: 'Сотрудник',
            data: [null, null, null, null, null, null],
            backgroundColor: 'rgba(248, 123, 87, 0.5)'
          },
          {
            label: 'Целевой балл',
            data: [0, 0, 0, 0, 0, 0],
            fill: false,
            borderColor: '#007bc0',
            borderWidth: 3,
            datalabels: {
              display: false, // включаем дата лейблы
              color: '#000',
              font: {
                size: 12
              }
            }
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: [
        'b86486d4-38e0-4ebc-a4f0-915fea5c1440',
        '6603685d-8ab7-449e-a2c1-6381cf061968',
        '1a0c2ac5-e034-4aa5-bef0-8dcdc9393771',
        '71ea21e7-b5b5-4be0-b89d-bf36c05b01fb',
        'c5680d89-8157-4d72-a592-a5b0fb9eae7c',
        'b316afd3-d467-4b68-9017-506ab5cadc1a'
      ],
      assessments_additional: ['218858b3-91a3-4a19-92de-d6a0c766a5c1']
    },
    settings: {
      plugins: {
        legend: {
          display: false
        },
        datalabels: {
          display: false
        }
      },
      scales: {
        r: {
          pointLabels: {
            font: {
              size: 16
            }
          },
          suggestedMax: 2,
          suggestedMin: 0
        }
      }
    }
  }
];

export const employeeWidget360V2: IWidget[] = [
  ...employeeWidget,
  {
    id: 'wH',
    type: 'chart.horizontal_bar',
    title: 'Компетентность',
    data: {
      sidebarWidget: {
        id: 'wS',
        type: 'simple',
        title: 'Целевой балл:',
        data: [{ title: '', data_type: 'department.employee_actual_count', value: null }],
        meta: {
          assessment_type: 'person',
          assessments: ['218858b3-91a3-4a19-92de-d6a0c766a5c1']
        }
      },
      main: {
        labels: ['Средний балл (без самооценки)', 'Самооценка', 'Оценка коллег', 'Оценка руководителя', 'Оценка подчиненных'],
        datasets: [
          {
            label: '',
            data: [null, null, null, null, null],
            backgroundColor: '#B9D9EB',
            barPercentage: 0.8,
            categoryPercentage: 0.8
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: [
        '66576a84-acd4-4a8c-af23-5438c4b411b9',
        'f404d4b9-5e06-49d6-8336-0ddaedf30447',
        '57c30e19-1feb-4034-8f2f-c924fe8a724f',
        '9fffaaad-5545-472d-b47c-044ed7f623e4',
        '245fd9ea-b48a-40d0-aa99-a27d3df2a238'
      ]
    }
  }
];

export const employeeWidgetSkillsV2: IWidget[] = [
  ...employeeWidget,
  {
    id: 'wR',
    type: 'chart.radar',
    title: 'Оценка уровня развития компетенций',
    description:
      'Уровень соответствия должности по надпрофессиональным компетенциям.<br><br> \
        <a href="/help/skills/" target="_blank">Подробнее</a>',
    data: {
      sidebarWidget: {
        id: 'w0',
        type: 'simple',
        title: 'Соответствие должности',
        // subTitle: 'по «мягким» навыкам',
        widgetTitleFontSize: '18px',
        widgetTitleLineHeight: '18px',
        data: [{ title: 'по компетенциям', data_type: 'department.employee_actual_count', value: null }],
        meta: {
          assessment_type: 'person',
          assessments: ['15cc83fe-0da5-4daa-b28b-67f84c5a4f10']
        },
        getClassName: (data: any) => {
          const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
          return getClass('threeSixty', value);
        }
      },
      main: {
        labels: [
          'Нацеленность на результат',
          ['Социальная', 'ответственность'],
          ['Стратегическое', 'мышление'],
          ['Коммуникация', 'и влияние'],
          'Работа в команде',
          ['Внедрение', 'изменений'],
          ['Руководящие', 'навыки'],
          ['Вдохновляющее', 'лидерство']
        ],
        datasets: [
          {
            label: 'Сотрудник',
            data: [null, null, null, null, null, null, null, null],
            backgroundColor: 'rgba(185, 217, 235, 0.5)'
          },
          {
            label: 'Целевой балл',
            data: [0, 0, 0, 0, 0, 0, 0, 0],
            fill: false,
            borderColor: '#007bc0',
            borderWidth: 3,
            datalabels: {
              display: false, // включаем дата лейблы
              color: '#000',
              font: {
                size: 12
              }
            }
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: [
        'b86486d4-38e0-4ebc-a4f0-915fea5c1440',
        '6603685d-8ab7-449e-a2c1-6381cf061968',
        '1a57e0b5-406a-4d95-8198-1bd663c084e2',
        '1a0c2ac5-e034-4aa5-bef0-8dcdc9393771',
        '71ea21e7-b5b5-4be0-b89d-bf36c05b01fb',
        'c5680d89-8157-4d72-a592-a5b0fb9eae7c',
        '244d5503-87b0-4dd2-8d4c-cf4dc08b0c4e',
        'b316afd3-d467-4b68-9017-506ab5cadc1a'
      ],
      assessments_additional: ['218858b3-91a3-4a19-92de-d6a0c766a5c1']
    },
    settings: {
      plugins: {
        legend: {
          display: false
        },
        datalabels: {
          display: false
        }
      },
      scales: {
        r: {
          pointLabels: {
            font: {
              size: 16
            }
          },
          suggestedMax: 2,
          suggestedMin: 0
        }
      }
    }
  }
];

// common stats

export const commonWidgets: IWidget[] = [
  {
    id: 'w0',
    type: 'simple',
    // backgroundColor: 'var(--accent-color)',
    color: '#fff',
    // valueFontSize: '60px',
    // valueLineHeight: '78px',
    width: '447px',
    height: '286px',
    title: '',
    x: 0,
    y: 0,
    w: 2,
    h: 2.6,
    data: [
      { title: 'Фактическая численность', data_type: 'department.employee_actual_count', value: null },
      { title: 'Штатная численность', data_type: 'department.employee_statee_count', value: null }
    ],
    meta: {
      assessment_type: 'person',
      assessments: ['88407df5-cfc0-4159-853e-ee184a733716', 'd3b9c4a0-148f-4d9f-ae80-a1100ed4bbda']
    }
  },
  {
    id: 'wComp',
    type: 'composed',
    title: 'Увольнения в 2024 году',
    width: '897px',
    height: '100%',
    x: 2.03,
    y: 0,
    w: 2.95,
    h: 3.2,
    data: {
      sidebarWidget: {
        width: '151px',
        type: 'simple',
        // backgroundColor: '#F6F7FA',
        height: '100%',
        color: 'var(--main-black)',
        valueFontSize: '40px',
        valueLineHeight: '48px',
        small: true,
        data: [{ title: 'Всего уволено', data_type: 'department.employee_actual_count', value: null }],
        meta: {
          assessment_type: 'person',
          assessments: ['dcb91aa7-1c7c-472e-8c5b-d343f89b6a43']
        }
      },
      tabs: [
        {
          name: 'По возрасту',
          widget: {
            type: 'chart.bar',
            title: '',
            width: '100%',
            data: {
              main: {
                labels: ['до 35 лет', '36-60 лет', 'старше 60 лет'],
                datasets: [
                  {
                    data: [null, null, null],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['38e147e5-b858-4e82-b02b-d40d576fb872', '9610e47b-94b2-44e6-bc10-76a643b07490', '437ccb44-0d0a-4400-af93-b17b68b4c727']
            }
          }
        },
        {
          name: 'По стажу',
          widget: {
            type: 'chart.bar',
            title: '',
            data: {
              main: {
                labels: ['до 1 года', '1-5 лет', '5-15 лет', 'более 15 лет'],
                datasets: [
                  {
                    data: [null, null, null, null],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['57dab7e3-23bf-448d-b6e9-9aff719c661f', '6c4572b9-e06b-4ae0-8d2d-36e48198a81f', '8993db9a-bc1e-465d-b989-50416c88be5d', 'a70e9072-535b-4e20-94c0-0bf5d8e4c024']
            }
          }
        },
        {
          name: 'По должности',
          widget: {
            type: 'chart.bar',
            title: '',
            data: {
              main: {
                labels: ['Cпециалистов', 'Руководителей'],
                datasets: [
                  {
                    data: [null, null],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['39469139-c1e5-4c83-9136-632b69b15358', '7a77a9c8-d719-44b0-bb5b-44231c4a0c04']
            }
          }
        }
      ]
    }
  },
  {
    id: 'wLink',
    type: 'link',
    title: 'Подробная статистика',
    backgroundColor: 'var(--accent-color-secondary)',
    color: 'var(--main-black)',
    x: 0,
    y: 2.63,
    w: 2,
    h: 0.57,
    data: '/reports/staff'
  },
  {
    id: 'wR',
    type: 'chart.radar',
    title: 'Компетентность',
    description:
      'Средний уровень соответствия должности по надпрофессиональным компетенциям.<br><br> \
        <a href="/help/skills/" target="_blank">Подробнее</a>',
    x: 0,
    y: 3.3,
    w: 4.98,
    h: 9,
    data: {
      sidebarWidget: {
        id: 'w0',
        type: 'simple',
        backgroundColor: 'var(--background-grey)',
        color: 'var(--main-black)',
        widgetTitleFontSize: '18px',
        titleFontSize: '14px',
        titleLineHeight: '16px',
        width: '176px',
        height: 'fit-content',
        title: 'Соответствие должности',
        data: [{ title: 'по компетенциям', data_type: 'department.employee_actual_count', value: null }],
        meta: {
          assessment_type: 'person',
          assessments: ['a1b9d903-94fd-4d18-bf6f-0c6b84e24152']
        }
      },
      main: {
        labels: [
          'Нацеленность на результат',
          ['Социальная', 'ответственность'],
          ['Коммуникация', 'и влияние'],
          'Работа в команде',
          'Внедрение изменений',
          ['Вдохновляющее', 'лидерство'],
          ['Руководящие', 'навыки'],
          ['Стратегическое', 'мышление']
        ],
        datasets: [
          {
            label: 'Средняя оценка по Правительству',
            data: [null, null, null, null, null, null, null, null],
            backgroundColor: 'rgba(248, 123, 87, 0.5)'
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: [
        'b86486d4-38e0-4ebc-a4f0-915fea5c1440',
        '6603685d-8ab7-449e-a2c1-6381cf061968',
        '1a0c2ac5-e034-4aa5-bef0-8dcdc9393771',
        '71ea21e7-b5b5-4be0-b89d-bf36c05b01fb',
        'c5680d89-8157-4d72-a592-a5b0fb9eae7c',
        'b316afd3-d467-4b68-9017-506ab5cadc1a',
        '244d5503-87b0-4dd2-8d4c-cf4dc08b0c4e',
        '1a57e0b5-406a-4d95-8198-1bd663c084e2'
      ]
    },
    settings: {
      scales: {
        r: {
          suggestedMin: 10,
          suggestedMax: 100,
          pointLabels: {
            font: {
              size: 16 // сюда пишем размер,
            }
          }
        }
      }
    }
  },
  {
    id: 'w1',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    x: 7,
    y: 0,
    w: 1,
    h: 1,
    title: '',
    description:
      'Укомплектованность — это степень заполнения штатных должностей сотрудниками.<br><br> \
                  Целевое значение: &gt;90%',
    data: [{ title: 'Укомплектованность', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['18c059ac-a801-42f1-9bc1-dd17b0f3a882']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value < 80 ? 'red' : value < 90 ? 'yellow' : 'green';
    }
  },
  {
    id: 'w2',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    x: 7,
    y: 1.1,
    w: 1,
    h: 1,
    title: '',
    description:
      'Текучесть кадров — это процент сотрудников, которые уволились из организации за год.<br><br> \
                  Целевое значение: &lt;10%',
    data: [{ title: 'Текучесть', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['880817cf-c2c3-474c-981f-ab258e349c60']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value > 20 ? 'red' : value > 10 ? 'yellow' : 'green';
    }
  },
  {
    id: 'w3',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    x: 7,
    y: 2.2,
    w: 1,
    h: 1,
    title: '',
    data: [{ title: 'Вакансии', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['a5c0cb03-514e-4810-b83b-8456f4f1ecf8']
    }
  },
  {
    id: 'w4',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    x: 7,
    y: 3.3,
    w: 1,
    h: 1,
    title: '',
    description:
      'Вовлечённость показывает заинтересованность сотрудников в работе, стремление выполнять свою работу наилучшим образом и достигать результатов.<br><br> \
                  Целевое значение: &ge;4.5',
    data: [{ title: 'Вовлеченность', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['f164a500-5aa4-4dfe-80aa-858569bf652a']
    },
    getClassName: (data: any) => {
      const value = Number(data[0].value);
      return value < 4 ? 'red' : value < 4.5 ? 'yellow' : 'green';
    }
  },
  {
    id: 'w5',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    x: 7,
    y: 4.4,
    w: 1,
    h: 1,
    title: '',
    description:
      'Показатель оценивает вероятность того, что сотрудники готовы порекомендовать своё текущее место работы. \
                  Методология лояльности основана на результатах показателя eNPS (индекс чистой лояльности сотрудников).<br><br> \
                  Целевое значение: &ge;51%',
    data: [
      {
        title: 'Лояльность',
        data_type: 'department.employee_actual_count',
        value: null
      }
    ],
    meta: {
      assessment_type: 'person',
      assessments: ['e21ac8c8-8657-4853-870f-89b93e78813a']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value < -10 ? 'red' : value < 51 ? 'yellow' : 'green';
    }
  },
  {
    id: 'w6',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    valuetype: 'burnout',
    x: 7,
    y: 5.5,
    w: 1,
    h: 1,
    description:
      'Определение выраженности и распространенности синдрома выгорания среди сотрудников. \
                  Тестирование проводится для определения ресурсности состояния, способности сотрудника проявлять эмпатию, управлять своими эмоциями.<br><br> \
                  Целевое значение: &lt;20',
    data: [{ title: 'Уровень выгорания', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['beee95e3-5fc9-45ad-a89b-992eeb2e3d59']
    },
    getClassName: (data: any) => {
      const value = Number(data[0].value);
      return value < 30 ? 'green' : value < 50 ? 'yellow' : 'red';
    }
  }
];

export const departmentWidgets: IWidget[] = [
  {
    id: 'w0',
    type: 'simple',
    backgroundColor: 'var(--accent-color)',
    color: '#fff',
    valueFontSize: '60px',
    valueLineHeight: '78px',
    width: '447px',
    height: '286px',
    title: '',
    data: [
      { title: 'Фактическая численность', data_type: 'department.employee_actual_count', value: null },
      { title: 'Штатная численность', data_type: 'department.employee_statee_count', value: null }
    ],
    meta: {
      assessment_type: 'person',
      assessments: ['88407df5-cfc0-4159-853e-ee184a733716', 'd3b9c4a0-148f-4d9f-ae80-a1100ed4bbda']
    }
  },
  {
    id: 'wComp',
    type: 'composed',
    title: 'Увольнения в 2024 году',
    width: '897px',
    height: '100%',
    data: {
      sidebarWidget: {
        width: '151px',
        type: 'simple',
        backgroundColor: '#F6F7FA',
        height: '100%',
        color: 'var(--main-black)',
        valueFontSize: '40px',
        valueLineHeight: '48px',
        small: true,
        data: [{ title: 'Всего уволено', data_type: 'department.employee_actual_count', value: null }],
        meta: {
          assessment_type: 'person',
          assessments: ['dcb91aa7-1c7c-472e-8c5b-d343f89b6a43']
        }
      },
      tabs: [
        {
          name: 'По возрасту',
          widget: {
            type: 'chart.bar',
            title: '',
            width: '100%',
            data: {
              main: {
                labels: ['до 35 лет', '36-60 лет', 'старше 60 лет'],
                datasets: [
                  {
                    data: [null, null, null],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['38e147e5-b858-4e82-b02b-d40d576fb872', '9610e47b-94b2-44e6-bc10-76a643b07490', '437ccb44-0d0a-4400-af93-b17b68b4c727']
            }
          }
        },
        {
          name: 'По стажу',
          widget: {
            type: 'chart.bar',
            title: '',
            data: {
              main: {
                labels: ['до 1 года', '1-5 лет', '5-15 лет', 'более 15 лет'],
                datasets: [
                  {
                    data: [null, null, null, null],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['57dab7e3-23bf-448d-b6e9-9aff719c661f', '6c4572b9-e06b-4ae0-8d2d-36e48198a81f', '8993db9a-bc1e-465d-b989-50416c88be5d', 'a70e9072-535b-4e20-94c0-0bf5d8e4c024']
            }
          }
        },
        {
          name: 'По должности',
          widget: {
            type: 'chart.bar',
            title: '',
            data: {
              main: {
                labels: ['Cпециалистов', 'Руководителей'],
                datasets: [
                  {
                    data: [null, null],
                    backgroundColor: '#B9D9EB',
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: ['39469139-c1e5-4c83-9136-632b69b15358', '7a77a9c8-d719-44b0-bb5b-44231c4a0c04']
            }
          }
        }
      ]
    }
  },
  {
    id: 'wLink',
    type: 'link',
    title: 'Подробная статистика',
    backgroundColor: 'var(--accent-color-secondary)',
    color: 'var(--main-black)',
    data: '/reports/staff'
  },
  {
    id: 'wR',
    type: 'chart.radar',
    title: 'Компетентность',
    description:
      'Средний уровень соответствия должности по надпрофессиональным компетенциям.<br><br> \
        <a href="/help/skills/" target="_blank">Подробнее</a>',
    data: {
      sidebarWidget: {
        id: 'w0',
        type: 'simple',
        backgroundColor: 'var(--background-grey)',
        color: 'var(--main-black)',
        valueFontSize: '40px',
        valueLineHeight: '48px',
        widgetTitleFontSize: '18px',
        titleFontSize: '14px',
        titleLineHeight: '16px',
        width: '176px',
        height: 'fit-content',
        title: 'Соответствие должности',
        data: [{ title: 'по компетенциям', data_type: 'department.employee_actual_count', value: null }],
        meta: {
          assessment_type: 'person',
          assessments: ['a1b9d903-94fd-4d18-bf6f-0c6b84e24152']
        }
      },
      main: {
        labels: [
          'Нацеленность на результат',
          ['Социальная', 'ответственность'],
          ['Коммуникация', 'и влияние'],
          'Работа в команде',
          'Внедрение изменений',
          ['Вдохновляющее', 'лидерство'],
          ['Руководящие', 'навыки'],
          ['Стратегическое', 'мышление']
        ],
        datasets: [
          {
            label: 'Средняя оценка по ОИВ',
            data: [null, null, null, null, null, null, null, null],
            backgroundColor: 'rgba(248, 123, 87, 0.5)'
          },
          {
            label: 'Средняя оценка по Правительству',
            data: [null, null, null, null, null, null, null, null],
            fill: false,
            borderColor: '#007bc0',
            borderWidth: 3,
            datalabels: {
              display: false, // включаем дата лейблы
              color: '#000',
              font: {
                size: 12
              }
            }
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: [
        'b86486d4-38e0-4ebc-a4f0-915fea5c1440',
        '6603685d-8ab7-449e-a2c1-6381cf061968',
        '1a0c2ac5-e034-4aa5-bef0-8dcdc9393771',
        '71ea21e7-b5b5-4be0-b89d-bf36c05b01fb',
        'c5680d89-8157-4d72-a592-a5b0fb9eae7c',
        'b316afd3-d467-4b68-9017-506ab5cadc1a',
        '244d5503-87b0-4dd2-8d4c-cf4dc08b0c4e',
        '1a57e0b5-406a-4d95-8198-1bd663c084e2'
      ]
    },
    settings: {
      plugins: {
        legend: {
          display: false
        },
        datalabels: {
          display: false
        }
      },
      scales: {
        r: {
          suggestedMin: 60,
          suggestedMax: 100,
          pointLabels: {
            font: {
              size: 16 // сюда пишем размер,
            }
          }
        }
      }
    }
  },
  {
    id: 'w1',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    title: '',
    description:
      'Укомплектованность — это степень заполнения штатных должностей сотрудниками.<br><br> \
                  Среднее по правительству: 87.8%<br>Целевое значение: &gt;90%',
    data: [{ title: 'Укомплектованность', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['18c059ac-a801-42f1-9bc1-dd17b0f3a882']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value < 80 ? 'red' : value < 90 ? 'yellow' : 'green';
    }
  },
  {
    id: 'w2',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    title: '',
    description:
      'Текучесть кадров — это процент сотрудников, которые уволились из организации за год.<br><br> \
                  Среднее по правительству: 22.9%<br>Целевое значение: &lt;10%',
    data: [{ title: 'Текучесть', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['880817cf-c2c3-474c-981f-ab258e349c60']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value > 20 ? 'red' : value > 10 ? 'yellow' : 'green';
    }
  },
  {
    id: 'w3',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    title: '',
    data: [{ title: 'Вакансии', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['a5c0cb03-514e-4810-b83b-8456f4f1ecf8']
    }
  },
  {
    id: 'w4',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    title: '',
    description:
      'Вовлечённость показывает заинтересованность сотрудников в работе, стремление выполнять свою работу наилучшим образом и достигать результатов.<br><br> \
                  Среднее по правительству: 4.2<br>Целевое значение: &ge;4.5',
    data: [{ title: 'Вовлеченность', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['f164a500-5aa4-4dfe-80aa-858569bf652a']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value < 4 ? 'red' : value < 4.5 ? 'yellow' : 'green';
    }
  },
  {
    id: 'w5',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    title: '',
    description:
      'Показатель оценивает вероятность того, что сотрудники готовы порекомендовать своё текущее место работы. \
                  Методология лояльности основана на результатах показателя eNPS (индекс чистой лояльности сотрудников).<br><br> \
                  Среднее по правительству: 5%<br>Целевое значение: &ge;51%',
    data: [{ title: 'Лояльность', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['e21ac8c8-8657-4853-870f-89b93e78813a']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value < -10 ? 'red' : value < 51 ? 'yellow' : 'green';
    }
  },
/*
  {
    id: 'w6',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    valuetype: 'burnout',
    description:
      'Определение выраженности и распространенности синдрома выгорания среди сотрудников. \
                  Тестирование проводится для определения ресурсности состояния, способности сотрудника проявлять эмпатию, управлять своими эмоциями.<br><br> \
                  Среднее по правительству: 35<br>Целевое значение: &lt;20',
    data: [{ title: 'Уровень выгорания', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['beee95e3-5fc9-45ad-a89b-992eeb2e3d59']
    },
    getClassName: (data: any) => {
      const value = Number(data[0].value);
      return value < 30 ? 'green' : value < 50 ? 'yellow' : 'red';
    }
  },
*/
  {
    id: 'w6',
    type: 'simple',
    backgroundColor: '#fff',
    color: 'var(--main-black)',
    valueFontSize: '40px',
    valueLineHeight: '48px',
    width: '201px',
    height: '111.33px',
    title: '',
    description:
      'Показатель, характеризующий долю участников, успешно завершивших обучение, относительно общего числа сотрудников.<br><br> \
                  Среднее по правительству: 52%<br>Целевое значение: &gt;89%',
    data: [{ title: 'Обученность', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: ['fa50d790-adc1-42d9-8211-a85b4025d26d']
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return value === undefined ? '' : value < 40 ? 'red' : value <= 70 ? 'yellow' : 'green';
    }
  }
];

export const dynamicEmpSkillsChart: IWidget[] = [
  {
    id: 'wLine',
    type: 'chart.line',
    title: 'Динамика навыков',
    data: {
      main: {
        labels: [],
        datasets: [
          {
            label: '',
            data: [],
            fill: false,
            borderColor: '#B9D9EB',
            tension: 0.1
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: []
    }
  }
];

export const dynamicSkillsChartRadar: IWidget[] = [
  {
    id: 'wRD',
    type: 'chart.radar',
    title: 'Динамика уровня развития компетенций',
    data: {
      // sidebarWidget: {
      // id: 'w0',
      // type: 'simple',
      // title: 'Соответствие должности',
      // // subTitle: 'по «мягким» навыкам',
      // widgetTitleFontSize: '18px',
      // widgetTitleLineHeight: '18px',
      // data: [{ title: 'по «мягким» навыкам', data_type: 'department.employee_actual_count', value: null }],
      // meta: {
      //   assessment_type: 'person',
      //   assessments: ['15cc83fe-0da5-4daa-b28b-67f84c5a4f10']
      // },
      // getClassName: (data: any) => {
      //   const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      //   return getClass('threeSixty', value);
      // }
      // },
      main: {
        labels: [],
        datasets: [
          // {
          //   label: '',
          //   data: [null, null, null, null, null, null],
          //   backgroundColor: 'rgba(248, 123, 87, 0.5)'
          // }
          // {
          //   label: 'Целевой балл',
          //   data: [0, 0, 0, 0, 0, 0],
          //   fill: false,
          //   borderColor: '#007bc0',
          //   borderWidth: 3,
          //   datalabels: {
          //     display: false, // включаем дата лейблы
          //     color: '#000',
          //     font: {
          //       size: 12
          //     }
          //   }
          // }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: [],
      assessments_additional: []
    },
    settings: {
      plugins: {
        legend: {
          display: false
        },
        datalabels: {
          display: false
        }
      },
      scales: {
        r: {
          pointLabels: {
            font: {
              size: 16
            }
          },
          suggestedMax: 2,
          suggestedMin: 0
        }
      }
    }
  }
];

export const departmentLoyaltyChart: IWidget[] = [
  {
    id: 'w0',
    type: 'simple',
    title: '',
    w: 1,
    data: [{ title: 'Кол-во участников опроса', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: []
    }
  },
  {
    id: 'w1',
    type: 'simple',
    title: '',
    w: 1,
    data: [{ title: 'Лояльность к организации', data_type: 'department.loyalty', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: []
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return getClass('loyalty', value);
    }
  },
  {
    id: 'w2',
    type: 'simple',
    title: '',
    w: 1,
    data: [{ title: 'Критики', data_type: 'department.critics', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: []
    }
  },
  {
    id: 'w3',
    type: 'simple',
    title: '',
    w: 1,
    data: [{ title: 'Нейтральные', data_type: 'department.neutral', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: []
    }
  },
  {
    id: 'w4',
    type: 'simple',
    title: '',
    w: 1,
    data: [{ title: 'Сторонники', data_type: 'department.loyalty', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: []
    }
  },
  {
    id: 'cH1',
    x: 0,
    y: 1,
    w: 5,
    h: 5.2,
    type: 'chart.bar',
    // question: '',
    // questionDesc: '',
    settings: {
      scales: {
        y: {
          display: true,
          ticks: {
            display: true,
            autoSkip: false,
            font: {
              size: 16
            }
          },
          grid: {
            drawTicks: true,
            display: true
          },
          border: {
            display: true
          }
        },
        // right: {
        //   position: 'left',
        //   beginAtZero: true,
        //   // suggestedMax: '87',
        //   ticks: {
        //     // count: 6,
        //     callback: (value, index, ticks) => {
        //       console.log(value);

        //       return value * 100 + '%';
        //     }
        //   }
        // },
        x: {
          display: true,
          grid: {
            display: true
          }
        }
      },
      plugins: {
        datalabels: {
          display: false
        },
        legend: {
          display: false,
          labels: {
            font: {
              size: 20
            }
          }
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const value = context.formattedValue || '';
              const str = numberPlural(value, 'ответ', 'ответа', 'ответов');
              return `${value} ${str}`;
            },
            title: (context: any) => {
              let label = context[0].label || '';
              return `Оценка «${label}»`;
            }
          }
        }
      }
    },

    data: {
      main: {
        labels: [],
        datasets: [
          {
            data: [],
            backgroundColor: 'rgba(185, 217, 235, 0.7)',
            barPercentage: 0.8,
            categoryPercentage: 0.8,
            datalabels: {
              color: 'var(--main-black)',
              font: {
                size: 16,
                weight: 700
              }
            }
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: [CHART_TABS[0]]
    }
  },
  {
    id: 'w5',
    type: 'simple',
    w: 1,

    title: '',
    data: [{ title: 'Кол-во участников опроса', data_type: 'department.employee_actual_count', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: []
    }
  },
  {
    id: 'w6',
    type: 'simple',
    w: 1,
    title: '',
    data: [{ title: 'Лояльность к организации', data_type: 'department.loyalty', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: []
    },
    getClassName: (data: any) => {
      const value = data[0].value ? Number(data[0].value.slice(0, -1)) : undefined;
      return getClass('loyalty', value);
    }
  },
  {
    id: 'w7',
    type: 'simple',
    w: 1,
    title: '',
    data: [{ title: 'Критики', data_type: 'department.critics', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: []
    }
  },
  {
    id: 'w8',
    type: 'simple',
    w: 1,
    title: '',
    data: [{ title: 'Нейтральные', data_type: 'department.neutral', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: []
    }
  },
  {
    id: 'w9',
    type: 'simple',
    w: 1,
    title: '',
    data: [{ title: 'Сторонники', data_type: 'department.loyalty', value: null }],
    meta: {
      assessment_type: 'person',
      assessments: []
    }
  },
  {
    id: 'cH2',
    w: 5,
    type: 'chart.bar',
    settings: {
      scales: {
        y: {
          display: false,
          ticks: {
            display: true,
            autoSkip: false,
            font: {
              size: 16
            }
          },
          grid: {
            drawTicks: true,
            display: true
          },
          border: {
            display: true
          }
        },
        x: {
          display: true,
          grid: {
            display: true
          }
        }
      },
      plugins: {
        datalabels: {
          display: false
        },
        legend: {
          display: false,
          labels: {
            font: {
              size: 20
            }
          }
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const value = context.formattedValue || '';
              const str = numberPlural(value, 'ответ', 'ответа', 'ответов');
              return `${value} ${str}`;
            },
            title: (context: any) => {
              let label = context[0].label || '';
              return `Оценка «${label}»`;
            }
          }
        }
      }
    },
    data: {
      main: {
        labels: [],
        datasets: [
          {
            data: [],
            backgroundColor: '#B9D9EB',
            barPercentage: 0.8,
            categoryPercentage: 0.8,
            datalabels: {
              color: 'var(--main-black)',
              font: {
                size: 16,
                weight: 700
              }
            }
          }
        ]
      }
    },
    meta: {
      assessment_type: 'person',
      assessments: [CHART_TABS[0]]
    }
  }
];

export const reportComparisonWidget: IWidget[] = [
  {
    id: 'wComparison',
    type: 'composed',
    title: '',
    width: '1000px',
    height: '100%',
    data: {
      tabs: [
        {
          name: 'Вовлеченность',
          widget: {
            type: 'chart.horizontal_bar',
            sort: 'desc',
            height: '350',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [],
                    backgroundColor: '#B9D9EB',
                    barPercentage: 0.8,
                    categoryPercentage: 0.8,
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: [CHART_TABS[0]]
            }
          }
        },
        {
          name: 'Лояльность, %',
          widget: {
            type: 'chart.horizontal_bar',
            sort: 'desc',
            height: '350',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [],
                    backgroundColor: '#B9D9EB',
                    barPercentage: 0.8,
                    categoryPercentage: 0.8,
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: [CHART_TABS[1]]
            }
          }
        },
        {
          name: 'Укомплектованность, %',
          widget: {
            type: 'chart.horizontal_bar',
            height: '350',
            sort: 'desc',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [],
                    backgroundColor: '#B9D9EB',
                    barPercentage: 0.8,
                    categoryPercentage: 0.8,
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: [CHART_TABS[2]]
            }
          }
        },
        {
          name: 'Текучесть, %',
          widget: {
            type: 'chart.horizontal_bar',
            sort: 'desc',
            height: '350',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [],
                    backgroundColor: '#B9D9EB',
                    barPercentage: 0.8,
                    categoryPercentage: 0.8,
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: [CHART_TABS[3]]
            }
          }
        },
        {
          name: 'Компетентность',
          widget: {
            type: 'chart.horizontal_bar',
            sort: 'desc',
            height: '350',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [],
                    backgroundColor: '#B9D9EB',
                    barPercentage: 0.8,
                    categoryPercentage: 0.8,
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: [CHART_TABS[4]]
            }
          }
        },
        {
          name: 'Уровень выгорания',
          widget: {
            type: 'chart.horizontal_bar',
            sort: 'desc',
            height: '350',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [],
                    backgroundColor: '#B9D9EB',
                    barPercentage: 0.8,
                    categoryPercentage: 0.8,
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: [CHART_TABS[5]]
            }
          }
        },
        {
          name: 'Обученность, %',
          widget: {
            type: 'chart.horizontal_bar',
            sort: 'desc',
            height: '350',
            data: {
              main: {
                labels: [],
                datasets: [
                  {
                    data: [],
                    backgroundColor: '#B9D9EB',
                    barPercentage: 0.8,
                    categoryPercentage: 0.8,
                    datalabels: {
                      color: 'var(--main-black)',
                      font: {
                        size: 16,
                        weight: 700
                      }
                    }
                  }
                ]
              }
            },
            meta: {
              assessment_type: 'person',
              assessments: [CHART_TABS[6]]
            }
          }
        },

      ]
    },
    nodatatext: 'Для отображения данных выберите минимум 2 органа власти в фильтре справа и нажмите «Применить»',
    additionalOptions: [
      { label: 'Минимальное по выбранным организациям', value: 'item-1' },
      { label: 'Минимальное по Правительству', value: 'item-2' },
      { label: 'Максимальное по выбранным организациям', value: 'item-3' },
      { label: 'Максимальное по Правительству', value: 'item-4' },
      { label: 'Среднее по выбранным организациям', value: 'item-5' },
      { label: 'Среднее по Правительству', value: 'item-6' }
    ],
    onOptionChange(checked: boolean, value: string, label: string) {
      let xVal = getxval(value, selectedChartTabIndex);
      let bcolor = getbcolor(value);
      let position = getPosition(value);
      if (value === 'item-2') {
        checked ? emitter.emit('addAnnotation', { annotationId: value, label, xValue: xVal, bcolor: bcolor, position: position }) : emitter.emit('removeAnnotation', { annotationId: value });
      } else if (value === 'item-4') {
        checked ? emitter.emit('addAnnotation', { annotationId: value, label, xValue: xVal, bcolor: bcolor, position: position }) : emitter.emit('removeAnnotation', { annotationId: value });
      } else if (value === 'item-6') {
        checked ? emitter.emit('addAnnotation', { annotationId: value, label, xValue: xVal, bcolor: bcolor, position: position }) : emitter.emit('removeAnnotation', { annotationId: value });
      } else {
        if (!checked) {
          emitter.emit('removeAnnotation', { annotationId: value });
          return;
        }
        const orgs = localStorage.getItem('selectedOrgs')?.split(',');
        // const filteredDepGov = store
        //   .getState()
        //   .government.deputyGovernor.filter((dep) => store.getState().government.filterDeputies.includes(dep.profile_id))
        //   .map((el) => el._organizations)
        //   .flat();
        // const filters: string[] = store.getState().government.filters.concat(filteredDepGov);

        const indicator = CHART_TABS[selectedChartTabIndex];
        const property: any = CHART_DATA[value];
        apiService.request({ name: 'getStatsByOrganizationAndIndicators', pathParams: { organizations: orgs, indicators: [indicator] } }).then((resp: any) => {
          const aggr = resp.data?.aggregate[indicator] || {};
          const v = aggr[property] ?? null;
          emitter.emit('addAnnotation', { annotationId: value, label, xValue: v, bcolor: bcolor, position: position });
        });
      }
    }
  }
];
