import { apiClient } from '@/utils/api';

interface GetUsersParams {
  role?: string;
  page?: number | string;
  limit?: number | string;
  query?: string;
  membership?: string;
  country?: string;
  verified?: string;
  roleType?: string;
  surrogacyType?: string;
  sortField?: string;
  sortOrder?: string;
}

/**
 * Get users by role with pagination and filtering
 */
export const getUsers = async (params: GetUsersParams = {}) => {
  try {
    console.log('Calling users endpoint with params:', params);
    
    // Use the same endpoint for all roles
    const response = await apiClient.get('/admin/users', { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error;
  }
};

/**
 * Get a single user by ID with their complete profile
 */
export const getUserById = async (userId) => {
  try {
    const response = await apiClient.get(`/admin/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching user with ID ${userId}:`, error);
    throw error;
  }
};

/**
 * Update user data
 */
export const updateUser = async (userId, userData) => {
  try {
    const response = await apiClient.put(`/admin/users/${userId}`, userData);
    return response.data;
  } catch (error) {
    console.error(`Error updating user with ID ${userId}:`, error);
    throw error;
  }
};

/**
 * Delete a user
 */
export const deleteUser = async (userId) => {
  try {
    const response = await apiClient.delete(`/admin/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting user with ID ${userId}:`, error);
    throw error;
  }
};

/**
 * Bulk delete users
 */
export const bulkDeleteUsers = async (userIds) => {
  try {
    const response = await apiClient.post('/admin/users/bulk-delete', { userIds });
    return response.data;
  } catch (error) {
    console.error('Error bulk deleting users:', error);
    throw error;
  }
};

/**
 * Send password reset links to multiple users
 */
export const bulkSendPasswordReset = async (emails) => {
  try {
    const response = await apiClient.post('/admin/users/bulk-password-reset', { emails });
    return response.data;
  } catch (error) {
    console.error('Error sending bulk password reset:', error);
    throw error;
  }
};

/**
 * Send messages to multiple users
 */
export const bulkSendMessages = async (userIds, senderId, message) => {
  try {
    const response = await apiClient.post('/admin/users/bulk-send-messages', { 
      userIds, 
      senderId, 
      message 
    });
    return response.data;
  } catch (error) {
    console.error('Error sending bulk messages:', error);
    throw error;
  }
};

/**
 * Update user membership
 */
export const updateUserMembership = async (userId, membershipData) => {
  try {
    const response = await apiClient.put(`/admin/users/${userId}/membership`, membershipData);
    return response.data;
  } catch (error) {
    console.error(`Error updating membership for user ${userId}:`, error);
    throw error;
  }
};

/**
 * Verify a surrogate
 */
export const verifySurrogate = async (userId, isVerified) => {
  try {
    const response = await apiClient.put(`/admin/users/${userId}/verify`, { isVerified });
    return response.data;
  } catch (error) {
    console.error(`Error updating verification status for user ${userId}:`, error);
    throw error;
  }
};

/**
 * Verify/unverify a user's email address
 */
export const verifyUserEmail = async (userId, isVerified) => {
  try {
    const response = await apiClient.put(`/admin/users/${userId}/verify-email`, { isVerified });
    return response.data;
  } catch (error) {
    console.error(`Error updating email verification status for user ${userId}:`, error);
    throw error;
  }
};

/**
 * Block/unblock a user
 */
export const toggleUserBlock = async (userId, isBlocked) => {
  try {
    const response = await apiClient.put(`/admin/users/${userId}/block`, { isBlocked });
    return response.data;
  } catch (error) {
    console.error(`Error toggling block status for user ${userId}:`, error);
    throw error;
  }
};

/**
 * Get user's chat partners for admin viewing
 */
export const getUserChatPartners = async (userId) => {
  try {
    const response = await apiClient.get(`/admin/users/${userId}/chat-partners`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching chat partners for user ${userId}:`, error);
    throw error;
  }
};

/**
 * Get chat history between two users for admin viewing
 */
export const getUserChatHistory = async (userId, partnerId) => {
  try {
    const response = await apiClient.get(`/admin/users/${userId}/chat-history/${partnerId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching chat history between users ${userId} and ${partnerId}:`, error);
    throw error;
  }
};

// Membership plan management
export const getPlans = async (role?: string) => {
  const url = role ? `/admin/plans?role=${role}` : '/admin/plans';
  return apiClient.get(url);
};

export const getPlanById = async (id: number) => {
  return apiClient.get(`/admin/plans/${id}`);
};

export const updatePlan = async (id: number, planData: any) => {
  return apiClient.put(`/admin/plans/${id}`, planData);
};

export const deletePlan = async (id: number) => {
  return apiClient.delete(`/admin/plans/${id}`);
};

// Profile management API calls
/**
 * Get unverified surrogate profiles
 */
export const getUnverifiedProfiles = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/profiles/unverified', { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching unverified profiles:", error);
    throw error;
  }
};

/**
 * Get phantom profiles (users without complete profile information)
 */
export const getPhantomProfiles = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/profiles/phantom', { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching phantom profiles:", error);
    throw error;
  }
};

/**
 * Get blocked profiles
 */
export const getBlockedProfiles = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/profiles/blocked', { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching blocked profiles:", error);
    throw error;
  }
};

/**
 * Resend verification email to a user
 */
export const resendVerificationEmail = async (userId) => {
  try {
    const response = await apiClient.post(`/admin/profiles/${userId}/resend-verification`);
    return response.data;
  } catch (error) {
    console.error(`Error resending verification email to user ${userId}:`, error);
    throw error;
  }
};

/**
 * Resend profile completion email to a user
 */
export const resendProfileCompletionEmail = async (userId) => {
  try {
    const response = await apiClient.post(`/admin/profiles/${userId}/resend-completion`);
    return response.data;
  } catch (error) {
    console.error(`Error resending profile completion email to user ${userId}:`, error);
    throw error;
  }
};

/**
 * Bulk resend verification emails
 */
export const bulkResendVerificationEmail = async (userIds) => {
  try {
    const response = await apiClient.post('/admin/profiles/bulk-resend-verification', { userIds });
    return response.data;
  } catch (error) {
    console.error('Error sending bulk verification emails:', error);
    throw error;
  }
};

/**
 * Bulk resend profile completion emails
 */
export const bulkResendProfileCompletionEmail = async (userIds) => {
  try {
    const response = await apiClient.post('/admin/profiles/bulk-resend-completion', { userIds });
    return response.data;
  } catch (error) {
    console.error('Error sending bulk profile completion emails:', error);
    throw error;
  }
};

/**
 * Bulk verify user emails
 */
export const bulkVerifyUserEmails = async (userIds) => {
  try {
    const response = await apiClient.post('/admin/profiles/bulk-verify-emails', { userIds });
    return response.data;
  } catch (error) {
    console.error('Error verifying user emails in bulk:', error);
    throw error;
  }
};

// Report management API calls
/**
 * Get open reports
 */
export const getOpenReports = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/reports/open', { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching open reports:", error);
    throw error;
  }
};

/**
 * Get archived reports
 */
export const getArchivedReports = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/reports/archived', { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching archived reports:", error);
    throw error;
  }
};

/**
 * Archive a report
 */
export const archiveReport = async (reportId) => {
  try {
    const response = await apiClient.put(`/admin/reports/${reportId}/archive`);
    return response.data;
  } catch (error) {
    console.error(`Error archiving report ${reportId}:`, error);
    throw error;
  }
};

/**
 * Reopen an archived report
 */
export const reopenReport = async (reportId) => {
  try {
    const response = await apiClient.put(`/admin/reports/${reportId}/reopen`);
    return response.data;
  } catch (error) {
    console.error(`Error reopening report ${reportId}:`, error);
    throw error;
  }
};

/**
 * Block a reported user and archive the report
 */
export const blockReportedUser = async (reportId) => {
  try {
    const response = await apiClient.put(`/admin/reports/${reportId}/block-user`);
    return response.data;
  } catch (error) {
    console.error(`Error blocking user from report ${reportId}:`, error);
    throw error;
  }
};

/**
 * Delete a report permanently
 */
export const deleteReport = async (reportId) => {
  try {
    const response = await apiClient.delete(`/admin/reports/${reportId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting report ${reportId}:`, error);
    throw error;
  }
};

// Gallery management API calls
/**
 * Get user's gallery for admin viewing
 */
export const getUserGallery = async (userId) => {
  try {
    const response = await apiClient.get(`/admin/users/${userId}/gallery`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching gallery for user ${userId}:`, error);
    throw error;
  }
};

/**
 * Upload files to user's gallery (admin only)
 */
export const uploadUserGallery = async (userId, files) => {
  try {
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append('files', file as File);
    });

    const response = await apiClient.post(`/admin/users/${userId}/gallery`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error(`Error uploading gallery for user ${userId}:`, error);
    throw error;
  }
};

/**
 * Delete file from user's gallery (admin only)
 */
export const deleteUserGalleryFile = async (userId, fileId) => {
  try {
    const response = await apiClient.delete(`/admin/users/${userId}/gallery/${fileId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting gallery file ${fileId} for user ${userId}:`, error);
    throw error;
  }
};

// Elite plan management
export const getEliteConfig = async () => {
  try {
    const response = await apiClient.get('/admin/elite-config');
    return response.data;
  } catch (error) {
    console.error("Error fetching Elite configuration:", error);
    throw error;
  }
};

export const updateEliteConfig = async (configData: {
  isVisible?: boolean;
  isOpen?: boolean;
  totalSlots?: number;
  price?: number;
}) => {
  try {
    const response = await apiClient.put('/admin/elite-config', configData);
    return response.data;
  } catch (error) {
    console.error("Error updating Elite configuration:", error);
    throw error;
  }
};

// Elite waitlist management
export const getEliteWaitlist = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/elite-waitlist', { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching Elite waitlist:", error);
    throw error;
  }
};

export const deleteEliteWaitlistEntry = async (entryId: number) => {
  try {
    const response = await apiClient.delete(`/admin/elite-waitlist/${entryId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting waitlist entry ${entryId}:`, error);
    throw error;
  }
};

export const notifyEliteWaitlistEntry = async (entryId: number) => {
  try {
    const response = await apiClient.post(`/admin/elite-waitlist/${entryId}/notify`);
    return response.data;
  } catch (error) {
    console.error(`Error notifying waitlist entry ${entryId}:`, error);
    throw error;
  }
};

/**
 * Get dashboard statistics
 */
export const getDashboardStats = async () => {
  try {
    const response = await apiClient.get('/admin/dashboard/stats');
    return response.data;
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
};

/**
 * Get user signup data for charts
 */
export const getUserSignupData = async (timeframe = 'daily', userType = 'all') => {
  try {
    const response = await apiClient.get(`/admin/dashboard/signups?timeframe=${timeframe}&userType=${userType}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching signup data:', error);
    throw error;
  }
};

/**
 * Get user login data for charts
 */
export const getUserLoginData = async (timeframe = 'daily', userType = 'all') => {
  try {
    const response = await apiClient.get(`/admin/dashboard/logins?timeframe=${timeframe}&userType=${userType}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching login data:', error);
    throw error;
  }
};

/**
 * Get visitor statistics for charts
 */
export const getVisitorStats = async (timeframe = 'daily') => {
  try {
    const response = await apiClient.get(`/admin/dashboard/visitors?timeframe=${timeframe}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching visitor statistics:', error);
    throw error;
  }
};

/**
 * Track visitor statistics
 */
export const trackVisitor = async (path: string, country?: string, city?: string) => {
  try {
    const response = await apiClient.post('/admin/track-visitor', { path, country, city });
    return response.data;
  } catch (error) {
    console.error('Error tracking visitor:', error);
    // Fail silently - don't throw error to avoid disrupting user experience
    return { success: false };
  }
};

// Admin user management functions
export const getAdminUsers = async (params = {}) => {
  try {
    const response = await apiClient.get('/admin/admin-users', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching admin users:', error);
    throw error;
  }
};

export const createAdminUser = async (adminData: { email: string; password: string }) => {
  try {
    const response = await apiClient.post('/admin/admin-users', adminData);
    return response.data;
  } catch (error) {
    console.error('Error creating admin user:', error);
    throw error;
  }
};

export const deleteAdminUser = async (adminId: number) => {
  try {
    const response = await apiClient.delete(`/admin/admin-users/${adminId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting admin user:', error);
    throw error;
  }
};

export const changeAdminPassword = async (data: { currentPassword: string; newPassword: string; adminId?: number }) => {
  try {
    const response = await apiClient.post('/admin/change-password', data);
    return response.data;
  } catch (error) {
    console.error('Error changing admin password:', error);
    throw error;
  }
};

/**
 * Get authorized admin email from backend environment variables
 */
export const getAuthorizedAdminEmail = async () => {
  try {
    const response = await apiClient.get('/admin/authorized-admin-email');
    return response.data;
  } catch (error) {
    console.error('Error getting authorized admin email:', error);
    throw error;
  }
};

 