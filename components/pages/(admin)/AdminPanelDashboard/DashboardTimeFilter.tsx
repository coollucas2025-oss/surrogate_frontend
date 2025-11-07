'use client'
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'

interface DashboardTimeFilterProps {
  startDate?: string
  endDate?: string
  baseUrl: string
}

const DashboardTimeFilter: React.FC<DashboardTimeFilterProps> = ({
  startDate: initialStartDate,
  endDate: initialEndDate,
  baseUrl,
}) => {
  const router = useRouter()
  
  // Convert string dates to the format required by input[type="date"]
  const formatDateForInput = (dateString?: string) => {
    if (!dateString) return ''
    try {
      const date = new Date(dateString)
      return format(date, 'yyyy-MM-dd')
    } catch (error) {
      return ''
    }
  }

  // Set defaults - 30 days ago to today if no dates provided
  const defaultStartDate = initialStartDate ? formatDateForInput(initialStartDate) : 
    formatDateForInput(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
  const defaultEndDate = initialEndDate ? formatDateForInput(initialEndDate) : 
    formatDateForInput(new Date().toISOString())

  const [startDate, setStartDate] = useState(defaultStartDate)
  const [endDate, setEndDate] = useState(defaultEndDate)
  const [isFiltersChanged, setIsFiltersChanged] = useState(false)

  useEffect(() => {
    // Reset the change flag when component receives new props
    setStartDate(defaultStartDate)
    setEndDate(defaultEndDate)
    setIsFiltersChanged(false)
  }, [initialStartDate, initialEndDate])

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStartDate(e.target.value)
    setIsFiltersChanged(true)
  }

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEndDate(e.target.value)
    setIsFiltersChanged(true)
  }

  const handleApplyFilters = () => {
    if (!startDate || !endDate) {
      return // Don't apply if dates are missing
    }

    // Navigate to the URL with date parameters
    const url = `${baseUrl}/startDate-${startDate}/endDate-${endDate}`
    router.push(url)
  }

  const handleResetFilters = () => {
    // Reset to default dates (last 30 days)
    const defaultStart = formatDateForInput(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
    const defaultEnd = formatDateForInput(new Date().toISOString())
    
    setStartDate(defaultStart)
    setEndDate(defaultEnd)
    
    // Navigate to base URL
    router.push(baseUrl)
  }

  return (
    <div className='flex flex-col md:flex-row justify-between mb-6 gap-4 bg-white p-4 rounded-lg shadow-sm'>
      <div className='text-lg font-medium'>Date Range Filter</div>
      <div className='flex flex-wrap gap-4 items-end'>
        <div className='flex flex-col gap-1'>
          <label htmlFor='startDate' className='text-sm text-gray-600'>Start Date</label>
          <input
            id='startDate'
            type='date'
            value={startDate}
            onChange={handleStartDateChange}
            max={endDate}
            className='border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
          />
        </div>
        
        <div className='flex flex-col gap-1'>
          <label htmlFor='endDate' className='text-sm text-gray-600'>End Date</label>
          <input
            id='endDate'
            type='date'
            value={endDate}
            onChange={handleEndDateChange}
            min={startDate}
            className='border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
          />
        </div>
        
        <div className='flex gap-2'>
          <button
            onClick={handleApplyFilters}
            disabled={!isFiltersChanged}
            className={`px-4 py-2 rounded-md ${
              isFiltersChanged
                ? 'bg-primary text-white hover:bg-primary/80'
                : 'bg-primary/50 text-white cursor-not-allowed'
            } transition-colors`}
            aria-label="ui-apply-filters"
          >
            Apply
          </button>
          
          <button
            onClick={handleResetFilters}
            className='px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors'
            aria-label="ui-reset-filters"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}

export default DashboardTimeFilter
