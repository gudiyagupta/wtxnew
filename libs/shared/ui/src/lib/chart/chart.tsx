'use client';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import './chart.css';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface DoughnutChartProps {
  data?: any;
  width?: number;
  height?: number;
  total?: number;
}

const STATUS_ORDER = [
  'ON_HOLD',
  'PAYMENT_INITIATED',
  'OPEN',
  'READY_FOR_PICKUP_SELLER',
  'DELIVERED',
  'IN_TRANSIT',
];

const STATUS_COLOR_MAP: Record<string, string> = {
  ON_HOLD: '#0b2a45',
  PAYMENT_INITIATED: '#143d5f',
  OPEN: '#1e5887',
  READY_FOR_PICKUP_SELLER: '#2a75aa',
  DELIVERED: '#57a3d9',
  IN_TRANSIT: '#9fcbf4',
};

const FALLBACK_COLORS = ['#0b2a45', '#143d5f', '#1e5887', '#2a75aa', '#57a3d9', '#83c1e8', '#aacdea'];

const FRIENDLY_LABEL_MAP: Record<string, string> = {
  ON_HOLD: 'On Hold',
  PAYMENT_INITIATED: 'Payment Initiated',
  OPEN: 'Open',
  READY_FOR_PICKUP_SELLER: 'Ready for Pickup Seller',
  DELIVERED: 'Delivered',
  IN_TRANSIT: 'In Transit',
};

const formatLabel = (label?: string) => {
  if (!label) {
    return 'Unknown';
  }
  const normalized = label.replace(/\s+/g, '_').toUpperCase();
  if (FRIENDLY_LABEL_MAP[normalized]) {
    return FRIENDLY_LABEL_MAP[normalized];
  }
  return normalized
    .split('_')
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(' ');
};

const getColorForStatus = (label: string | undefined, index: number) => {
  if (!label) {
    return FALLBACK_COLORS[index % FALLBACK_COLORS.length];
  }
  const normalized = label.replace(/\s+/g, '_').toUpperCase();
  return STATUS_COLOR_MAP[normalized] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
};

const sortEntries = (entries: Array<{ label?: string; value: number }>) =>
  [...entries].sort((a, b) => {
    const getIndex = (label?: string) => {
      if (!label) {
        return Number.MAX_SAFE_INTEGER;
      }
      const normalized = label.replace(/\s+/g, '_').toUpperCase();
      const orderIndex = STATUS_ORDER.indexOf(normalized);
      return orderIndex === -1 ? Number.MAX_SAFE_INTEGER : orderIndex;
    };
    return getIndex(a.label) - getIndex(b.label);
  });

const DoughnutChart = (props: DoughnutChartProps) => {
  const labels: string[] = props?.data?.labels ?? [];
  const dataSet: number[] = props?.data?.dataSet ?? [];

  const entries = labels.map((label, index) => ({
    label,
    value: Number(dataSet[index]) || 0,
  }));

  const hasChartData = entries.length > 0 && entries.some((entry) => entry.value > 0);
  if (!entries.length) {
    return (
      <section className="doughnut-chart">
        <div className="doughnut-chart__empty">No data available</div>
      </section>
    );
  }

  const sortedEntries = sortEntries(entries);
  const chartData = {
    labels: sortedEntries.map((entry) => formatLabel(entry.label)),
    datasets: [
      {
        data: sortedEntries.map((entry) => entry.value),
        backgroundColor: sortedEntries.map((entry, index) => getColorForStatus(entry.label, index)),
        borderColor: '#fff',
        borderWidth: 4,
        hoverOffset: 6,
      },
    ],
  };

  const chartOptions = {
    maintainAspectRatio: false,
    cutout: '72%',
    // Sweep in clockwise from nothing, subtle scale from 0.94 → 1
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 700,
      easing: 'easeOutQuart' as const,
    },
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
    },
  };

  return (
    <section className="doughnut-chart">
      {/* blur-reveal wrapper: fades+unblurs as the sweep runs */}
      <div className="doughnut-chart__canvas doughnut-chart-reveal">
        <Doughnut data={chartData} options={chartOptions} />
      </div>
      {hasChartData && (
        <div className="doughnut-chart__legend doughnut-legend-reveal">
          {sortedEntries.map((entry, index) => (
            <div
              className="doughnut-chart__legend-item doughnut-legend-item-reveal"
              key={`${entry.label}-${index}`}
              style={{ animationDelay: `${300 + index * 60}ms` }}
            >
              <span
                className="doughnut-chart__legend-dot"
                style={{ backgroundColor: getColorForStatus(entry.label, index) }}
              />
              <span className="doughnut-chart__legend-label">{formatLabel(entry.label)}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default DoughnutChart;

