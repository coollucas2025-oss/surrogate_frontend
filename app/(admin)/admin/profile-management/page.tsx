import React from 'react'
import ProfileManagementScreen from '@/components/pages/(admin)/ProfileManagement/ProfileManagementScreen'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Profile Management | FindSurrogate',
  description: 'Manage profile of surrogates, parents, and agencies on FindSurrogate platform.',
}

interface ProfileManagementPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

const ProfileManagementPage: React.FC<ProfileManagementPageProps> = async ({ searchParams }) => {
  // Await the searchParams Promise in Next.js
  const params = await searchParams

  // Convert search params to filters format for component
  const convertValue = (value: string | string[] | undefined) => {
    if (Array.isArray(value)) return value[0];
    return value;
  };

  const filters = {
    page: convertValue(params.page) || '1',
    pageSize: convertValue(params.pageSize) || '10', 
    query: convertValue(params.query) || '',
    tab: convertValue(params.tab) || 'UNVERIFIED',
    country: convertValue(params.country) || '',
  }

  return (
    <div className="">
      <ProfileManagementScreen filters={filters} />
    </div>
  )
}

export default ProfileManagementPage
