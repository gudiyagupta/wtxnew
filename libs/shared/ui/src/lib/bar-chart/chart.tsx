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

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const BarChart = (props: any) => {
  const monthlyData = props?.data || [];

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

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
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

  return <Bar data={chartData} options={chartOptions} height={300} />;
};

export default BarChart;
