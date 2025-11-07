'use client'

import React, { useState } from 'react'
import { FaEdit, FaTrash } from 'react-icons/fa'
import { useRouter } from 'next/navigation'
import ConfirmationModal from '@/components/Modals/ConfirmationModal'
import { deletePlan } from '@/api/admin'
import { toast } from 'sonner'
import PlanEditModal from './PlanEditModal'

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

interface MembershipPlansTableProps {
  plans: MembershipPlan[]
  onRefresh: () => void
}

const MembershipPlansTable: React.FC<MembershipPlansTableProps> = ({ plans, onRefresh }) => {
  const [planToDelete, setPlanToDelete] = useState<number | null>(null)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null)

  const handleDeleteClick = (planId: number) => {
    setPlanToDelete(planId)
    setIsDeleteModalOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!planToDelete) return
    
    try {
      await deletePlan(planToDelete)
      toast.success("Membership plan deleted successfully")
      setIsDeleteModalOpen(false)
      setPlanToDelete(null)
      onRefresh()
    } catch (error: any) {
      console.error("Error deleting plan:", error)
      toast.error(error.response?.data?.message || "Failed to delete membership plan")
    }
  }

  const handleEditClick = (plan: MembershipPlan) => {
    setSelectedPlan(plan)
    setIsEditModalOpen(true)
  }

  const formatDuration = (days: number) => {
    if (days <= 31) return 'Monthly'
    if (days <= 93) return 'Quarterly'
    return 'Yearly'
  }

  // Display card view for small screens
  const renderCardView = () => {
    return (
      <div className="grid grid-cols-1 gap-4 sm:hidden">
        {plans.map((plan) => (
          <div key={plan.id} className="bg-white p-4 rounded-md shadow border border-gray-100">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-bold text-lg">{plan.name}</h3>
                <p className="text-sm text-gray-600">{plan.role} - {plan.level}</p>
              </div>
              <div className="flex space-x-2">
                <button 
                  onClick={() => handleEditClick(plan)}
                  className="p-1 bg-blue50 text-blue rounded-md"
                  aria-label="ui-edit-membership-plan"
                >
                  <FaEdit />
                </button>
                <button 
                  onClick={() => handleDeleteClick(plan.id)}
                  className="p-1 bg-red-100 text-red-600 rounded-md"
                  aria-label="ui-delete-membership-plan"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
            
            <div className="space-y-2 text-sm mb-3">
              <div>
                <span className="font-medium">Price:</span> ${plan.price}
              </div>
              <div>
                <span className="font-medium">Duration:</span> {formatDuration(plan.durationDays)} ({plan.durationDays} days)
              </div>
              <div>
                <span className="font-medium">Description:</span> {plan.description}
              </div>
              <div className="text-xs text-gray-500">
                <span className="font-medium">Stripe Price ID:</span> 
                <span className="font-mono bg-gray-100 px-1 py-0.5 rounded ml-1">
                  {plan.priceId || 'N/A'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Table view for larger screens
  const renderTableView = () => {
    return (
      <div className='hidden sm:block bg-white shadow-md rounded-md'>
        <div className='overflow-x-auto'>
          <table className='w-full text-left border-collapse'>
            <thead className='bg-background text-black'>
              <tr>
                <th className='px-4 py-4'>Name</th>
                <th className='px-4 py-4'>Role</th>
                <th className='px-4 py-4'>Level</th>
                <th className='px-4 py-4'>Price</th>
                <th className='px-4 py-4'>Duration</th>
                <th className='px-4 py-4'>Stripe Price ID</th>
                <th className='px-4 py-4'>Description</th>
                <th className='px-4 py-4'>Actions</th>
              </tr>
            </thead>
            <tbody>
              {plans.length > 0 ? (
                plans.map((plan) => (
                  <tr key={plan.id} className='border-b border-lineColor'>
                    <td className='px-4 py-5 font-medium'>{plan.name}</td>
                    <td className='px-4 py-5'>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        plan.role === 'PARENT' ? 'bg-blue50 text-blue' : 'bg-green50 text-green'
                      }`}>
                        {plan.role}
                      </span>
                    </td>
                    <td className='px-4 py-5'>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        plan.level === 'PREMIUM' ? 'bg-green50 text-green' : 'bg-blue50 text-blue'
                      }`}>
                        {plan.level}
                      </span>
                    </td>
                    <td className='px-4 py-5'>${plan.price}</td>
                    <td className='px-4 py-5'>{formatDuration(plan.durationDays)}</td>
                    <td className='px-4 py-5'>
                      <span className="text-xs text-gray-600 font-mono bg-gray-100 px-2 py-1 rounded max-w-[150px] truncate block">
                        {plan.priceId || 'N/A'}
                      </span>
                    </td>
                    <td className='px-4 py-5 max-w-[200px] truncate'>{plan.description}</td>
                    <td className='px-4 py-5'>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleEditClick(plan)}
                          className="p-1.5 bg-blue50 text-blue rounded-md"
                          aria-label="ui-edit-membership-plan"
                        >
                          <FaEdit />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className='py-4 text-center'>
                    No plans found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  return (
    <>
      {renderCardView()}
      {renderTableView()}
      
      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <ConfirmationModal
          title='Delete Membership Plan'
          description='Are you sure you want to delete this membership plan? This action cannot be undone. Note that plans with active subscriptions cannot be deleted.'
          confirmButtonText='Delete'
          cancelButtonText='Cancel'
          loadingText='Deleting...'
          onConfirm={handleConfirmDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      )}

      {/* Edit Plan Modal */}
      {isEditModalOpen && selectedPlan && (
        <PlanEditModal
          plan={selectedPlan}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedPlan(null);
          }}
          onSuccess={() => {
            setIsEditModalOpen(false);
            setSelectedPlan(null);
            onRefresh();
          }}
        />
      )}
    </>
  )
}

export default MembershipPlansTable 