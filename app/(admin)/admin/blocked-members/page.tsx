import React from 'react'
import BlockedMembersScreen from '@/components/pages/(admin)/BlockedMembers/BlockedMembersScreen'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Blocked Members | FindSurrogate',
  description: 'Manage blocked users on FindSurrogate platform.',
}

interface BlockedMembersPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

const BlockedMembersPage: React.FC<BlockedMembersPageProps> = async ({ searchParams }) => {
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
    country: convertValue(params.country) || '',
    role: convertValue(params.role) || '',
  }

  return (
    <div className="">
      <BlockedMembersScreen filters={filters} />
    </div>
  )
}

export default BlockedMembersPage 