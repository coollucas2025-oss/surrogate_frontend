'use client'
import React from 'react'
import { 
  FaPhoneVolume, 
  FaUsers, 
  FaUserTie,
  FaBuilding,
  FaClipboardList,
  FaHandshake
} from 'react-icons/fa'

interface AdminPanelDataProps {
  stats: {
    totalSessions: number
    totalConnectedCalls: number
    totalAgents: number
    totalTeams: number
    totalMarketAppraisals: number
    totalListingAppointments: number
  }
}

export default function AdminPanelData({ stats }: AdminPanelDataProps) {
  const statCards = [
    {
      title: 'Total Sessions',
      value: stats.totalSessions,
      icon: FaPhoneVolume,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Connected Calls',
      value: stats.totalConnectedCalls,
      icon: FaUsers,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Total Agents',
      value: stats.totalAgents,
      icon: FaUserTie,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Active Teams',
      value: stats.totalTeams,
      icon: FaBuilding,
      color: 'bg-yellow-100 text-yellow-600',
    },
    {
      title: 'Market Appraisals',
      value: stats.totalMarketAppraisals,
      icon: FaClipboardList,
      color: 'bg-pink-100 text-pink-600',
    },
    {
      title: 'Listing Appointments',
      value: stats.totalListingAppointments,
      icon: FaHandshake,
      color: 'bg-indigo-100 text-indigo-600',
    },
  ]

  return (
    <div className='flex flex-col'>
      

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
        {statCards.map((card, index) => (
          <div key={index} className='bg-white shadow-md rounded-lg p-6'>
            <div className='flex items-center gap-4'>
              <div className={`p-4 rounded-full ${card.color}`}>
                <card.icon size={24} />
              </div>
              <div>
                <h4 className='font-bold text-lg'>
                  {card.value.toLocaleString()}
                </h4>
                <p className='text-gray-600'>{card.title}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}