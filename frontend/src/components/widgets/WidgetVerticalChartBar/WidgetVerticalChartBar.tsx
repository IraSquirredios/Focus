// import Chart from '@/components/Chart/Chart';
// import WidgetTitle from '@/components/widgets/components/WidgetTitle/WidgetTitle';
// import type { IWidget } from '@/types';
// import type { ChartData, ChartOptions } from 'chart.js/auto';
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend, plugins, scales } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend, ChartDataLabels, plugins, scales);

export default (props: any) => {
  const options = {
    scales: {
      y: {
        ticks: {
          display: false
        },
        grid: {
          drawTicks: false
        },
        border: {
          display: false
        }
      },
      x: {
        ticks: {
          color: 'var(--main-black)'
        },
        grid: {
          display: false
        }
      }
    },
    plugins: {
      legend: {
        display: false
      }
    }
  };

  return (
    <div>
      <Bar data={props.data} options={options} style={{ backgroundColor: '#F6F7FA', border: 'none' }}></Bar>
    </div>
  );
};
