// 'use client'
import React from 'react'
import UsersManagementScreen from '@/components/pages/(admin)/UsersManagement/UsersManagementScreen'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Users Management | FindSurrogate',
  description: 'Manage surrogates, parents, agencies, and agency-represented users on FindSurrogate platform.',
}

interface UsersManagementPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

const UsersManagementPage: React.FC<UsersManagementPageProps> = async ({ searchParams }) => {
  // Await the searchParams Promise in Next.js 15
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
    role: convertValue(params.role) || 'SURROGATE',
    membership: convertValue(params.membership) || '',
    country: convertValue(params.country) || '',
    verified: convertValue(params.verified) || '',
    roleType: convertValue(params.roleType) || '',
    surrogacyType: convertValue(params.surrogacyType) || '',
    sortField: convertValue(params.sortField) || '',
    sortOrder: convertValue(params.sortOrder) || '',
  }

  return (
    <div className="">
      <UsersManagementScreen filters={filters} />
    </div>
  )
}

export default UsersManagementPage