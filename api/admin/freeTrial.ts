import { apiClient } from '@/utils/api';

export const adminFreeTrialApi = {
  /**
   * Get all free trial requests with filtering and pagination
   * @param page Page numberFailed to submit your free trial request

   * @param limit Items per page
   * @param params Additional search/filter parameters
   */
  getAllFreeTrials: async (page = 1, limit = 10, params = {}) => {
    const queryParams = {
      page: page.toString(),
      limit: limit.toString(),
      ...params
    };
    return apiClient.get('/admin/free-trials', { params: queryParams });
  },

  /**
   * Approve a free trial request
   * @param id Free trial request ID
   */
  approveFreeTrialRequest: async (id: number) => {
    return apiClient.put(`/admin/free-trials/${id}/approve`);
  },

  /**
   * Reject a free trial request
   * @param id Free trial request ID
   */
  rejectFreeTrialRequest: async (id: number) => {
    return apiClient.delete(`/admin/free-trials/${id}/reject`);
  },

  /**
   * Update free trial visibility setting
   * @param isVisible Whether the free trial option should be visible
   * @param promoCode Optional promo code for free trials
   */
  updateFreeTrialVisibility: async (isVisible: boolean, promoCode?: string) => {
    return apiClient.put('/admin/free-trials/visibility', { isVisible, promoCode });
  },

  /**
   * Get free trial visibility setting
   */
  getFreeTrialVisibility: async () => {
    return apiClient.get('/admin/free-trials/visibility');
  },
}; 