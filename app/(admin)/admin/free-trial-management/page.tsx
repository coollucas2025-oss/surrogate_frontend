import React from 'react'
import { Metadata } from 'next'
import FreeTrialScreen from '@/components/pages/(admin)/FreeTrialManagement/FreeTrialScreen'
export const metadata: Metadata = {
  title: 'Free Trial Management | FindSurrogate',
  description: 'Manage Free Trial Requests on FindSurrogate platform.',
}

const FreeTrialManagementPage = () => {
  return (
    <div><FreeTrialScreen /></div>
  )
}

export default FreeTrialManagementPage
