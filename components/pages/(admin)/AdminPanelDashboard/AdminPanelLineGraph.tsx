'use client'
import React from 'react'
// import { Line } from 'react-chartjs-2'
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Title,
//   Tooltip,
//   Legend,
// } from 'chart.js'

// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Title,
//   Tooltip,
//   Legend
// )

interface AdminPanelLineGraphProps {
  data: {
    date: string
    count: number
  }[]
}

const AdminPanelLineGraph = ({ data }: AdminPanelLineGraphProps) => {
  const chartData = {
    labels: data.map((item) => item.date),
    datasets: [
      {
        label: 'Sessions',
        data: data.map((item) => item.count),
        borderColor: '#4CC3D0',
        backgroundColor: 'rgba(76, 195, 208, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#4CC3D0',
        pointBorderColor: '#fff',
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: {
          size: 14,
        },
        bodyFont: {
          size: 13,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          font: {
            size: 12,
          },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 11,
          },
          maxRotation: 45,
          minRotation: 45,
        },
      },
    },
  }

  return (
    <div className='bg-white shadow-md rounded-lg p-6 mt-6 overflow-hidden'>
      <h2 className='text-lg font-semibold mb-4'>Sessions Overview</h2>
      <div className='h-[700px]'>
        {/* <Line data={chartData} options={options} /> */}
      </div>
      <div className='mt-4 flex gap-2 overflow-x-auto pb-2'>
        {/* {data.map((item, index) => (
          <div
            key={index}
            className='flex flex-col items-center min-w-[80px] p-2 rounded-md bg-gray-50'
          >
            <span className='text-sm font-medium'>{item.count}</span>
            <span className='text-xs text-gray-500'>{item.date}</span>
          </div>
        ))} */}
      </div>
    </div>
  )
}

export default AdminPanelLineGraph