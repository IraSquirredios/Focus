import { emitter } from '@/bus';
import type { ChartData, ChartOptions, ChartType } from 'chart.js/auto';
import Chart from 'chart.js/auto';
import annotationPlugin from 'chartjs-plugin-annotation';
import { useEffect, useRef, useState } from 'react';

interface Props {
  type: ChartType;
  data: ChartData;
  options: ChartOptions;
}

Chart.register(annotationPlugin);

const ChartComp = (props: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<any>(null);
  const [annotations, setAnnotations] = useState<any[]>([]);

  useEffect(() => {
    if (!canvasRef.current) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const options = { ...props.options };
    if (annotations.length && !Object.keys(props.options.plugins?.annotation?.annotations || {}).length) {
      // @ts-ignore
      options.plugins.annotation = { annotations: {} };
      annotations.forEach((a: any) => {
        // @ts-ignore
        options.plugins.annotation.annotations[a.id] = a;
      });
    }

    chartRef.current = new Chart(ctx, {
      type: props.type,
      data: { ...props.data },
      options
    });
  }, [props.type, props.data, props.options]);

  useEffect(() => {
    const addAnnotation = ({ annotationId, xValue, label, bcolor, position }: any) => {
      if (!bcolor) bcolor = 'rgba(248, 124, 86, 1)';
      if (!position) position = 'end';
      if (!chartRef.current || !annotationId) return;
      const newAnnotation = {
        type: 'line',
        xMin: xValue,
        xMax: xValue,
        borderColor: bcolor,
        borderWidth: 2,
        label: {
          content: label + ': ' + xValue,
          display: true,
          position: position,
          z: 1000,
          backgroundColor: '#fff',
          color: '#000',
          drawTime: 'afterDraw'
        }
      };
      setAnnotations((current) => [...current, { ...newAnnotation, id: annotationId }]);
      chartRef.current.options.plugins.annotation.annotations[annotationId] = newAnnotation;
      if (chartRef.current && document.body.contains(chartRef.current.canvas)) {
        chartRef.current.update();
      }
    };

    const removeAnnotation = ({ annotationId }: any) => {
      setAnnotations((current) => current.filter((a) => a.id !== annotationId));
      if (!chartRef.current || !annotationId) return;
      delete chartRef.current.options.plugins.annotation.annotations[annotationId];
      if (chartRef.current && document.body.contains(chartRef.current.canvas)) {
        chartRef.current.update();
      }
    };

    emitter.on('addAnnotation', addAnnotation);
    emitter.on('removeAnnotation', removeAnnotation);

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
      emitter.off('addAnnotation', addAnnotation);
      emitter.off('removeAnnotation', removeAnnotation);
    };
  }, []);

  return <canvas ref={canvasRef}></canvas>;
};

export default ChartComp;
