'use client'

import React, { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { getPlans } from '@/api/admin'
import Button from '@/components/ui/button'
import MembershipPlansTable from './MembershipPlansTable'
import { PricePlanCard } from '@/components/pages/memberships/ui/price-plan-card'
import ElitePlanCard from '@/components/pages/memberships/ui/elite-plan-card'

interface MembershipPlan {
  id: number
  name: string
  description: string
  role: string
  level: string
  price: number
  durationDays: number
  priceId: string
}

const MembershipPlansManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'PARENT' | 'AGENCY'>('PARENT')
  const [plans, setPlans] = useState<MembershipPlan[]>([])
  const [filteredPlans, setFilteredPlans] = useState<MembershipPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [previewMode, setPreviewMode] = useState(false)
  const [elitePlan, setElitePlan] = useState<MembershipPlan | null>(null)

  // Fetch plans data
  const fetchPlans = async () => {
    try {
      setLoading(true)
      const response = await getPlans()
      if (response.data?.data) {
        setPlans(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching plans:', error)
      toast.error('Failed to fetch membership plans')
    } finally {
      setLoading(false)
    }
  }

  // Filter plans based on active tab
  useEffect(() => {
    if (plans.length > 0) {
      const filtered = plans.filter(plan => plan.role === activeTab)
      setFilteredPlans(filtered)
      
      // Find Elite plan for preview if in AGENCY tab
      if (activeTab === 'AGENCY') {
        const elite = plans.find(plan => plan.role === 'AGENCY' && plan.level === 'ELITE')
        setElitePlan(elite || null)
      } else {
        setElitePlan(null)
      }
    }
  }, [plans, activeTab])

  // Initial data fetch
  useEffect(() => {
    fetchPlans()
  }, [])

  return (
    <div className="px-4 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-cab">Membership Plans Management</h1>
          <p className="text-gray-600">Manage the membership plans available to users</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 mt-4 md:mt-0">
          <Button
            variant="primary"
            onClick={() => setPreviewMode(!previewMode)}
            className="whitespace-nowrap"
            aria-label={previewMode ? "ui-switch-to-table-view" : "ui-switch-to-preview"}
          >
            {previewMode ? 'Switch to Table View' : 'Switch to Preview'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <button 
          className={`py-2 px-4 font-medium ${activeTab === 'PARENT' ? 'text-blue border-b-2 border-blue' : 'text-gray-500'}`}
          onClick={() => setActiveTab('PARENT')}
          aria-label="ui-show-parent-plans"
        >
          Parent Plans
        </button>
        <button 
          className={`py-2 px-4 font-medium ${activeTab === 'AGENCY' ? 'text-blue border-b-2 border-blue' : 'text-gray-500'}`}
          onClick={() => setActiveTab('AGENCY')}
          aria-label="ui-show-agency-plans"
        >
          Agency Plans
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="text-center py-12">
          <p className='font-sat text-lg font-medium'>Loading membership plans...</p>
        </div>
      ) : (
        <>
          {previewMode ? (
            <div className="mb-10">
              <h3 className="text-xl font-semibold mb-6">Preview Mode (User View)</h3>
              
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8 mb-8">
                {filteredPlans
                  .filter(plan => plan.level !== 'ELITE')
                  .map((plan) => (
                    <div key={plan.id} className="max-w-md mx-auto w-full">
                      <PricePlanCard data={plan} previewMode />
                    </div>
                  ))}
              </div>
              
              {/* Elite Plan (Agency only) */}
              {activeTab === 'AGENCY' && elitePlan && (
                <div className="max-w-xl mx-auto">
                  <ElitePlanCard data={elitePlan} eliteConfig={null} previewMode />
                </div>
              )}
            </div>
          ) : (
            <MembershipPlansTable 
              plans={filteredPlans} 
              onRefresh={fetchPlans} 
            />
          )}
        </>
      )}
    </div>
  )
}

export default MembershipPlansManagement 