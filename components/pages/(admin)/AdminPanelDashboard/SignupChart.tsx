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
import { getUserSignupData } from "@/api/admin";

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

type TimeframeType = "all" | "daily" | "weekly" | "monthly" | "yearly";
type UserTypeType = "all" | "surrogate" | "parent" | "agency";

interface DataPoint {
  label: string;
  count: number;
  timestamp: number;
}

export default function SignupChart() {
  const [timeframe, setTimeframe] = useState<TimeframeType>("monthly");
  const [userType, setUserType] = useState<UserTypeType>("all");
  const [chartData, setChartData] = useState<DataPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getUserSignupData(timeframe, userType);
        if (response.success) {
          setChartData(response.data);
        } else {
          setError("Failed to load signup data");
        }
      } catch (error) {
        console.error("Error fetching signup data:", error);
        setError("Failed to load signup data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [timeframe, userType]);

  const data: ChartData<"line"> = {
    labels: chartData.map((item) => item.label),
    datasets: [
      {
        label: "New Signups",
        data: chartData.map((item) => item.count),
        borderColor: "rgb(16, 185, 129)",
        backgroundColor: "rgba(16, 185, 129, 0.2)",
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
        text: getUserChartTitle(),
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
        displayColors: false,
        callbacks: {
          label: (context) => `New signups: ${context.parsed.y}`,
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
          text: "Number of Signups",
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

  function getUserChartTitle() {
    const userTypeLabel = getUserTypeLabel();
    return `${userTypeLabel} Signups (${
      timeframe === "all" ? "All Time" : timeframe.charAt(0).toUpperCase() + timeframe.slice(1)
    } View)`;
  }

  function getUserTypeLabel() {
    switch (userType) {
      case "surrogate":
        return "Surrogate";
      case "parent":
        return "Parent";
      case "agency":
        return "Agency";
      case "all":
      default:
        return "User";
    }
  }

  function getXAxisTitle() {
    switch (timeframe) {
      case "all":
        return "Year";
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
    const userTypeLabel = getUserTypeLabel().toLowerCase();
    const descriptions = {
      all: `Showing ${userTypeLabel} sign-ups aggregated by year across all time`,
      daily: `Showing ${userTypeLabel} sign-ups in 3-hour intervals over the last 24 hours`,
      weekly: `Showing ${userTypeLabel} sign-ups for each day over the last 7 days`,
      monthly: `Showing ${userTypeLabel} sign-ups for each day over the last 30 days`,
      yearly: `Showing ${userTypeLabel} sign-ups for each month over the last year`,
    };

    return descriptions[timeframe];
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mt-6 border border-gray-100">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <h2 className="text-xl font-semibold text-gray-800">User Signup Trends</h2>
          <div className="flex flex-wrap gap-2">
            <UserTypeButton
              active={userType === "all"}
              onClick={() => setUserType("all")}
              label="All Users"
            />
            <UserTypeButton
              active={userType === "surrogate"}
              onClick={() => setUserType("surrogate")}
              label="Surrogates"
            />
            <UserTypeButton
              active={userType === "parent"}
              onClick={() => setUserType("parent")}
              label="Parents"
            />
            <UserTypeButton
              active={userType === "agency"}
              onClick={() => setUserType("agency")}
              label="Agencies"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <TimeframeButton
            active={timeframe === "all"}
            onClick={() => setTimeframe("all")}
            label="All"
          />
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

      {error && (
        <div className="bg-red/15 border-l-4 border-red text-red p-4 rounded-md mb-6" role="alert">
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
              <div className="w-12 h-12 rounded-full border-4 border-t-blue-500 border-b-blue-700 border-l-blue-600 border-r-blue-600 animate-spin"></div>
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
              <p className="mt-2 text-gray-500 text-lg">No signup data available</p>
              <p className="mt-1 text-gray-400 text-sm">Try selecting a different time period</p>
            </div>
          </div>
        ) : null}

        <Line data={data} options={options} />
      </div>

      <div className="mt-4 text-sm text-gray-500 flex items-center">
        <svg className="h-4 w-4 mr-2 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
            clipRule="evenodd"
          />
        </svg>
        {getTimeframeDescription()}
      </div>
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

interface UserTypeButtonProps {
  active: boolean;
  onClick: () => void;
  label: string;
}

function UserTypeButton({ active, onClick, label }: UserTypeButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-md transition-all duration-200 font-medium ${
        active
          ? "bg-emerald-600 text-white shadow-md"
          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
      }`}
      aria-label={`ui-filter-${label.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {label}
    </button>
  );
}
