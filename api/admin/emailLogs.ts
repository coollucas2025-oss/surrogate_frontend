import { api } from '@/utils/api';

/**
 * Get all email logs with pagination and filtering
 * @param {Object} params - Query parameters
 * @returns {Promise} - API response
 */
export const getAllEmailLogs = async (params: any = {}) => {
  try {
    const queryParams = new URLSearchParams();
    
    // Add pagination parameters
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    
    // Add filter parameters
    if (params.status) queryParams.append('status', params.status);
    if (params.recipient) queryParams.append('recipient', params.recipient);
    if (params.subject) queryParams.append('subject', params.subject);
    if (params.from) queryParams.append('from', params.from);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);
    
    const url = `/admin/email-logs?${queryParams.toString()}`;
    const response = await api.request.get(url, {});
    return response.data;
  } catch (error) {
    console.error('Error fetching email logs:', error);
    throw error;
  }
};

/**
 * Get email log by ID
 * @param {number} id - Email log ID
 * @returns {Promise} - API response
 */
export const getEmailLogById = async (id: number) => {
  try {
    const response = await api.request.get(`/admin/email-logs/${id}`, {});
    return response.data;
  } catch (error) {
    console.error('Error fetching email log:', error);
    throw error;
  }
};

/**
 * Get email statistics
 * @returns {Promise} - API response
 */
export const getEmailStats = async () => {
  try {
    const response = await api.request.get('/admin/email-logs/stats/overview', {});
    return response.data;
  } catch (error) {
    console.error('Error fetching email statistics:', error);
    throw error;
  }
};

/**
 * Delete email log by ID
 * @param {number} id - Email log ID
 * @returns {Promise} - API response
 */
export const deleteEmailLog = async (id: number) => {
  try {
    const response = await api.request.delete(`/admin/email-logs/${id}`, {});
    return response.data;
  } catch (error) {
    console.error('Error deleting email log:', error);
    throw error;
  }
};

/**
 * Bulk delete email logs by IDs
 * @param {number[]} ids - Array of email log IDs
 * @returns {Promise} - API response
 */
export const bulkDeleteEmailLogs = async (ids: number[]) => {
  try {
    const response = await api.request.delete('/admin/email-logs/bulk-delete-email-logs', {
      data: { ids }
    });
    return response.data;
  } catch (error) {
    console.error('Error bulk deleting email logs:', error);
    throw error;
  }
}; 