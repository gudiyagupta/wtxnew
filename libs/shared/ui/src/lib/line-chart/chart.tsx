import { Line } from 'react-chartjs-2';
const labels = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'Auguest',
  'September',
  'October',
  'November',
  'December',
];

const Linechart = (props: any) => {
  const monthlyData = props.data;
  const chartData = {
    labels: labels,
    datasets: [
      {
        label: 'Orders per Month',
        data: monthlyData,
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
      },
    ],
  };

  const chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
  };

  return (
    <>
      <Line data={chartData} options={chartOptions} />
    </>
  );
};

export default Linechart;
