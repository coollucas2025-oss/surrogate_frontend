'use client'

import React, { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { updatePlan } from '@/api/admin'
import Button from '@/components/ui/button'

interface MembershipPlan {
  id: number
  name: string
  description: string
  role: string
  level: string
  price: number
  durationDays: number
  priceId: string
  unit?: string
}

interface PlanEditModalProps {
  plan: MembershipPlan
  onClose: () => void
  onSuccess: () => void
}

const PlanEditModal: React.FC<PlanEditModalProps> = ({ 
  plan, 
  onClose,
  onSuccess
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    level: 'PREMIUM',
    price: 0,
    durationDays: 30,
    priceId: '',
    unit: ''
  })
  
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (plan) {
      setFormData({
        name: plan.name,
        description: plan.description,
        level: plan.level,
        price: plan.price,
        durationDays: plan.durationDays,
        priceId: plan.priceId || '',
        unit: plan.unit || ''
      })
    }
  }, [plan])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    
    if (name === 'price') {
      const numericValue = parseFloat(value) || 0
      setFormData({
        ...formData,
        [name]: numericValue
      })
    } else if (name === 'durationDays') {
      const numericValue = parseInt(value) || 0
      setFormData({
        ...formData,
        [name]: numericValue
      })
    } else {
      setFormData({
        ...formData,
        [name]: value
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await updatePlan(plan.id, formData)
      toast.success('Membership plan updated successfully')
      onSuccess()
    } catch (error: any) {
      console.error('Error updating plan:', error)
      toast.error(error.response?.data?.message || 'Failed to update membership plan')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-6">
            Edit Membership Plan
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Plan Name */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Plan Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border border-gray-300 rounded-md"
                  placeholder="e.g. Monthly Plan"
                />
              </div>

              {/* Plan Level */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Level
                </label>
                <select
                  name="level"
                  value={formData.level}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="PREMIUM">PREMIUM</option>
                  <option value="ELITE">ELITE</option>
                </select>
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Price ($)
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  placeholder="e.g. 99.99"
                />
              </div>

              {/* Duration Days */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Duration (days)
                </label>
                <select
                  name="durationDays"
                  value={formData.durationDays}
                  onChange={handleChange}
                  required
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value={30}>Monthly (30 days)</option>
                  <option value={90}>Quarterly (90 days)</option>
                  <option value={365}>Yearly (365 days)</option>
                </select>
              </div>
            </div>

            {/* Unit - Full width */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Display Unit
              </label>
              <input
                type="text"
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="e.g. /Month, /Quarter, /Year"
              />
              <p className="text-xs text-gray-500 mt-1">
                Custom unit to display to users (e.g. /Mon, /Qtr, /Yr). If left empty, an abbreviation will be auto-generated from the plan name.
              </p>
            </div>

            {/* Stripe Price ID - Full width */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Stripe Price ID
              </label>
              <input
                type="text"
                name="priceId"
                value={formData.priceId}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="e.g. price_1OZChREK1uKkOktfz1NO8iLP"
              />
              <p className="text-xs text-gray-500 mt-1">
                The Stripe Price ID associated with this plan. Update this if you need to change the Stripe price reference.
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={3}
                className="w-full p-2 border border-gray-300 rounded-md"
                placeholder="e.g. Billed Monthly, Cancel any time"
              />
            </div>

            {/* Info note */}
            <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> Changes will only be applied to the database. 
                Make sure the Stripe Price ID is valid and matches your Stripe dashboard.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                onClick={onClose}
                variant="ghost"
                disabled={isLoading}
                className=""
                aria-label="ui-cancel-plan-edit"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isLoading}
                className=""
                aria-label="ui-update-membership-plan"
              >
                {isLoading ? 'Updating...' : 'Update Plan'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PlanEditModal 