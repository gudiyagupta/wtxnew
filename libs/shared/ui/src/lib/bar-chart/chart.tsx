'use client';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import './chart.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const defaultLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const BarChart = (props: any) => {
  const monthlyData = props?.data || [];
  // Callers that bucket by something other than calendar months (day ranges,
  // weekdays, …) can pass their own labels; everyone else keeps Jan–Dec.
  const labels = props?.labels?.length ? props.labels : defaultLabels;

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Orders per Month',
        data: monthlyData,
        backgroundColor: 'rgb(19, 48, 73)',
        borderColor: 'rgb(19, 48, 73)',
        borderWidth: 0,
        borderRadius: {
          topLeft: 6,
          topRight: 6,
        },
        barPercentage: 0.7,
        categoryPercentage: 0.7,
      },
    ],
  };

  const chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    // Bars grow upward sequentially — each bar delayed by 50ms × its index
    // Chart.js v4: per-property delay lives in `animations` (plural), not `animation`
    animation: {
      duration: 0, // disable the global fallback so only our custom runs
    },
    animations: {
      y: {
        from: (ctx: any) => {
          // start each bar's top from the zero baseline (bottom of chart)
          const chart = ctx.chart;
          const { scales } = chart;
          return scales.y ? scales.y.getPixelForValue(0) : chart.height;
        },
        duration: 600,
        easing: 'easeOutQuart',
        delay: (ctx: any) => ctx.dataIndex * 50,
      },
      x: { duration: 0 },
      // Fade each bar in alongside the grow
      opacity: {
        from: 0,
        duration: 400,
        easing: 'easeOutQuart',
        delay: (ctx: any) => ctx.dataIndex * 50,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#333',
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 5,
          color: '#333',
        },
        grid: {
          display: false,
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  return (
    <div className="bar-chart-reveal">
      <Bar data={chartData} options={chartOptions} height={300} />
    </div>
  );
};

export default BarChart;
