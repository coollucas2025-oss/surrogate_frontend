import { apiClient } from '@/utils/api';

export const freeTrialApi = {
  /**
   * Submit a free trial request
   * @param data The free trial data
   */
  submitFreeTrial: async (data: {
    postType: string;
    link: string;
    platform?: string;
  }) => {
    return apiClient.post('/free-trial', data);
  },

  /**
   * Get the free trial configuration
   */
  getFreeTrialConfig: async () => {
    return apiClient.get('/free-trial/config');
  },

  /**
   * Get the user's free trial status
   */
  getFreeTrialStatus: async () => {
    return apiClient.get('/free-trial/status');
  },

  /**
   * Check if user is eligible for free trial
   * Returns true if user has free membership and hasn't applied for trial
   */
  checkEligibility: async () => {
    return apiClient.get('/free-trial/eligibility');
  },
}; 