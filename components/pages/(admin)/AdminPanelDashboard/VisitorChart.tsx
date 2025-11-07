"use client";

import { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
  ChartData,
  Filler,
} from "chart.js";
import { getVisitorStats } from "@/api/admin";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

type TimeframeType = "daily" | "weekly" | "monthly" | "yearly";

interface DataPoint {
  label: string;
  visitors: number;
  pageViews: number;
  timestamp: number;
}

export default function VisitorChart() {
  const [timeframe, setTimeframe] = useState<TimeframeType>("monthly");
  const [chartData, setChartData] = useState<DataPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    uniqueVisitors: 0,
    totalPageViews: 0,
    popularPages: [] as { path: string; count: number }[],
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getVisitorStats(timeframe);
        if (response.success) {
          // Transform data to include both visitors and page views
          const transformedData = response.data.visitorData.map((item) => ({
            label: item.label,
            visitors: Math.round(item.uniqueVisitors || 0),
            pageViews: item.count,
            timestamp: item.timestamp,
          }));

          setChartData(transformedData);
          setStats(response.data.stats);
        } else {
          setError("Failed to load visitor data");
        }
      } catch (error) {
        console.error("Error fetching visitor data:", error);
        setError("Failed to load visitor data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [timeframe]);

  const data: ChartData<"line"> = {
    labels: chartData.map((item) => item.label),
    datasets: [
      {
        label: "Unique Visitors",
        data: chartData.map((item) => item.visitors),

        borderColor: "rgb(79, 70, 229)", // Indigo
        backgroundColor: "rgba(79, 70, 229, 0.1)",
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "rgb(79, 70, 229)",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: "rgb(79, 70, 229)",
        pointHoverBorderColor: "white",
        pointHoverBorderWidth: 2,
      },
      {
        label: "Page Views",
        data: chartData.map((item) => item.pageViews),
        borderColor: "rgb(16, 185, 129)", // Emerald
        backgroundColor: "rgba(16, 185, 129, 0.1)",
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "rgb(16, 185, 129)",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: "rgb(16, 185, 129)",
        pointHoverBorderColor: "white",
        pointHoverBorderWidth: 2,
      },
    ],
  };

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
        align: "end",
        labels: {
          boxWidth: 12,
          usePointStyle: true,
          pointStyle: "circle",
          padding: 20,
          font: {
            size: 14,
            weight: 500,
          },
        },
      },
      title: {
        display: true,
        text: getChartTitle(),
        font: {
          size: 16,
          weight: "bold",
        },
        padding: {
          bottom: 20,
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.75)",
        padding: 12,
        titleFont: {
          size: 14,
          weight: "bold",
        },
        bodyFont: {
          size: 13,
        },
        cornerRadius: 6,
        displayColors: true,
        callbacks: {
          label: (context) => {
            const label = context.dataset.label || "";
            const value = context.parsed.y;
            return `${label}: ${value}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        border: {
          display: false,
        },
        grid: {
          color: "rgba(0, 0, 0, 0.05)",
        },
        ticks: {
          padding: 10,
          precision: 0,
          font: {
            size: 12,
          },
        },
        title: {
          display: true,
          text: "Count",
          font: {
            size: 14,
            weight: "bold",
          },
          padding: {
            bottom: 10,
          },
        },
      },
      x: {
        border: {
          display: false,
        },
        grid: {
          display: false,
        },
        ticks: {
          padding: 10,
          font: {
            size: 12,
          },
          maxRotation: timeframe === "monthly" ? 45 : 0,
        },
        title: {
          display: true,
          text: getXAxisTitle(),
          font: {
            size: 14,
            weight: "bold",
          },
          padding: {
            top: 10,
          },
        },
      },
    },
    elements: {
      line: {
        borderJoinStyle: "round",
      },
    },
    interaction: {
      intersect: false,
      mode: "index",
    },
    animation: {
      duration: 1000,
    },
  };

  function getChartTitle() {
    return `Website Visitors & Page Views (${
      timeframe.charAt(0).toUpperCase() + timeframe.slice(1)
    } View)`;
  }

  function getXAxisTitle() {
    switch (timeframe) {
      case "daily":
        return "Time (3-hour intervals)";
      case "weekly":
        return "Day of Week";
      case "monthly":
        return "Day";
      case "yearly":
        return "Month";
      default:
        return "";
    }
  }

  function getTimeframeDescription() {
    const descriptions = {
      daily: "Showing visitor traffic in 3-hour intervals over the last 24 hours",
      weekly: "Showing visitor traffic for each day over the last 7 days",
      monthly: "Showing visitor traffic for each day over the last 30 days",
      yearly: "Showing visitor traffic for each month over the last year",
    };

    return descriptions[timeframe];
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mt-6 border border-gray-100">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <h2 className="text-xl font-semibold text-gray-800">Website Visitor Trends</h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <span className="text-sm text-gray-500">Unique Visitors:</span>
              <span className="font-semibold text-indigo-600">
                {stats.uniqueVisitors.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-sm text-gray-500">Total Page Views:</span>
              <span className="font-semibold text-emerald-600">
                {stats.totalPageViews.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <TimeframeButton
            active={timeframe === "daily"}
            onClick={() => setTimeframe("daily")}
            label="Daily"
          />
          <TimeframeButton
            active={timeframe === "weekly"}
            onClick={() => setTimeframe("weekly")}
            label="Weekly"
          />
          <TimeframeButton
            active={timeframe === "monthly"}
            onClick={() => setTimeframe("monthly")}
            label="Monthly"
          />
          <TimeframeButton
            active={timeframe === "yearly"}
            onClick={() => setTimeframe("yearly")}
            label="Yearly"
          />
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 mb-4">
        <div className="flex items-center">
          <span className="inline-block w-3 h-3 bg-emerald-500 rounded-full mr-2"></span>

          <span className="text-sm font-medium">Page Views</span>
        </div>
        <div className="flex items-center">
          <span className="inline-block w-3 h-3 bg-indigo-500 rounded-full mr-2"></span>
          <span className="text-sm font-medium">Unique Visitors</span>
        </div>
      </div>

      {error && (
        <div
          className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-md mb-6"
          role="alert"
        >
          <div className="flex items-center">
            <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <span className="font-medium">Error!</span>
            <span className="ml-2">{error}</span>
          </div>
        </div>
      )}

      <div className="h-[400px] relative bg-gray-50 rounded-lg overflow-hidden">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-80 z-10">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full border-4 border-t-indigo-500 border-b-indigo-700 border-l-indigo-600 border-r-indigo-600 animate-spin"></div>
              <p className="mt-3 text-gray-600 font-medium">Loading data...</p>
            </div>
          </div>
        ) : chartData.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="mt-2 text-gray-500 text-lg">No visitor data available</p>
              <p className="mt-1 text-gray-400 text-sm">Try selecting a different time period</p>
            </div>
          </div>
        ) : null}

        <Line data={data} options={options} />
      </div>

      <div className="mt-4 text-sm text-gray-500 flex items-center">
        <svg className="h-4 w-4 mr-2 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
            clipRule="evenodd"
          />
        </svg>
        {getTimeframeDescription()}
      </div>

      {stats.popularPages.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Most Visited Pages</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.popularPages.map((page, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-6">
                {" "}
                <h3 className="text-lg font-medium text-gray-500">{page.path !== '/' ?  page.path.slice(1) : 'Homepage'}</h3>
                <span className="text-3xl font-bold mt-2">{page.count} views</span>
                {/* </div> */}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface TimeframeButtonProps {
  active: boolean;
  onClick: () => void;
  label: string;
}

function TimeframeButton({ active, onClick, label }: TimeframeButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-md transition-all duration-200 font-medium ${
        active
          ? "bg-emerald-600 text-white shadow-md"
          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
      }`}
      aria-label={`ui-filter-${label.toLowerCase()}`}
    >
      {label}
    </button>
  );
}
