import React from 'react'
import { Metadata } from 'next'
import EliteManagementScreen from '@/components/pages/(admin)/EliteManagement/EliteManagementScreen'

export const metadata: Metadata = {
  title: 'Elite Management | FindSurrogate',
  description: 'Manage Elite Members on FindSurrogate platform.',
}

const EliteManagementPage = () => {
  return (
    <div><EliteManagementScreen /></div>
  )
}

export default EliteManagementPage
