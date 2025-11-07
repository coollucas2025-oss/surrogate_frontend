import React from 'react'
import ReportsScreen from '@/components/pages/(admin)/Reports/ReportsScreen'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Archived Reports | FindSurrogate',
  description: 'View archived reports on FindSurrogate platform.',
}

interface ReportsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

const ArchivedReportsPage: React.FC<ReportsPageProps> = async ({ searchParams }) => {
  // Await the searchParams Promise in Next.js
  const params = await searchParams

  // Convert search params to filters format for component
  const convertValue = (value: string | string[] | undefined) => {
    if (Array.isArray(value)) return value[0];
    return value;
  };

  const filters = {
    page: convertValue(params.page) || '1',
    limit: convertValue(params.limit) || '10',
    query: convertValue(params.query) || '',
  };

  return <ReportsScreen activeTab="ARCHIVED" filters={filters} />
}

export default ArchivedReportsPage 