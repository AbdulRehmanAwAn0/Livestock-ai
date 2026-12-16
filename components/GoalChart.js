"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip);

export default function GoalChart({ goalCounts }) {
  const milk = goalCounts?.milk || 0;
  const breeding = goalCounts?.breeding || 0;
  const weight = goalCounts?.weight || 0;
  const hasData = milk + breeding + weight > 0;

  if (!hasData) {
    return (
      <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-stone-200 bg-stone-50/70 p-4 text-center text-sm text-stone-500">
        No scan data yet to display the chart.
      </div>
    );
  }

  const data = {
    labels: ["Increase Milk", "Breeding", "Weight Gain"],
    datasets: [
      {
        label: "Scans",
        data: [milk, breeding, weight],
        backgroundColor: ["#047857", "#0d9488", "#d97706"],
        borderRadius: 8,
        maxBarThickness: 48,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1, precision: 0 },
      },
    },
  };

  return (
    <div className="h-56 w-full">
      <Bar data={data} options={options} />
    </div>
  );
}
