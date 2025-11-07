import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import { toast } from "sonner";

// Define standard API error interface
export interface ApiError extends Error {
  status?: number;
  data?: any;
  response?: { data: any; status: number };
}

// Create base API client with consistent configuration
const baseURL = process.env.NEXT_PUBLIC_API_URL || "";

export interface ExtendedAxiosInstance extends AxiosInstance {
  uploadFormData?: (url: string, formData: FormData) => Promise<any>;
}

export const createApiClient = (config: AxiosRequestConfig = {}): ExtendedAxiosInstance => {
  const client = axios.create({
    baseURL,
    withCredentials: true, // Important for cookies
    headers: {
      "Content-Type": "application/json",
    },
    ...config,
  }) as ExtendedAxiosInstance;

  // Add response interceptor for standardized error handling
  client.interceptors.response.use(
    (response) => response,
    (error) => {
      // Create standardized error object
      const apiError = new Error(
        error.response?.data?.message || error.message || "An unexpected error occurred"
      ) as ApiError;

      apiError.status = error.response?.status;
      apiError.data = error.response?.data;
      apiError.response = error.response;

      // Handle auth errors
      if (error.response?.status === 401) {
        // Could dispatch an event for unauthorized access
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("auth:unauthorized"));
        }
      }

      return Promise.reject(apiError);
    }
  );

  return client;
};

// Create the default API client instance
export const apiClient = createApiClient();

// Create a FormData client to handle file uploads
export const formDataClient = createApiClient({
  headers: {
    // Let the browser set the content type with boundary for multipart/form-data
    "Content-Type": undefined,
  },
});

// Add convenience methods for form data
apiClient.uploadFormData = (url: string, formData: FormData): Promise<any> => {
  return formDataClient.post(url, formData);
};

// Standardized API request layer
export const api = {
  // Auth endpoints
  auth: {
    me: () => apiClient.get("/auth/me"),
    login: (credentials) => apiClient.post("/auth/login", credentials),
    adminLogin: (credentials) => apiClient.post("/auth/admin/login", credentials),
    register: (userData) => apiClient.post("/auth/register", userData),
    logout: () => apiClient.post("/auth/logout"),
    sendVerificationEmail: (data) => apiClient.post("/auth/send-verification-email", data),
  },

  // User profile endpoints
  users: {
    getMe: () => apiClient.get("/users/me"),
    verify: () => apiClient.post("/users/me/verification"),
    getVerificationStatus: () => apiClient.get("/users/me/verification-status"),
    changePassword: (data) => apiClient.post("/users/me/change-password", data),
    updateProfile: (profileData) => apiClient.put("/users/me/profile", profileData),
    uploadPhoto: (formData) => apiClient.uploadFormData("/users/me/photo", formData),
    toggleFavorite: (data) => apiClient.post("/users/me/favorites", data),
    deleteFavorite: (data) => apiClient.delete("/users/me/favorites", { data }),
    deleteAccount: () => apiClient.delete("/users/me"),
    toggleBlockedUser: (blockUserId) => apiClient.post(`/users/me/blocked`, { blockUserId }),
    reportUser: (reportData) => apiClient.post(`/users/report`, reportData),
  },

  // Subscription endpoints 
  subscription: {
    get: () => apiClient.get("/users/me/subscription"),
    create: (data) => apiClient.post("/subscriptions/create-checkout-session", data),
    cancel: (data) => apiClient.post("/subscriptions/cancel", data),
  },

  // Surrogate endpoints
  surrogates: {
    get: (params) => apiClient.get("/surrogates", { params }),
  },

  // Notification endpoints
  notifications: {
    getAll: () => apiClient.get("/notifications"),
    getPaginated: (page = 1, limit = 20) =>
      apiClient.get("/notifications", { params: { page, limit } }),
    markAsRead: (id) => apiClient.post(`/notifications/${id}/read`),
    markAllAsRead: () => apiClient.post("/notifications/read-all"),
  },

  // Elite plan endpoints
  elite: {
    getConfig: (planId) => apiClient.get(`/plans/elite-config/${planId}`),
    joinWaitlist: (data) => apiClient.post('/plans/elite-waitlist', data),
  },

  // Generic request methods for custom endpoints
  request: {
    get: (url, config) => apiClient.get(url, config),
    post: (url, data, config) => apiClient.post(url, data, config),
    put: (url, data, config) => apiClient.put(url, data, config),
    delete: (url, config) => apiClient.delete(url, config),
    patch: (url, data, config) => apiClient.patch(url, data, config),
  },
};

// SWR fetcher functions for data fetching compatibility
export const fetcher = (url) => apiClient.get(url);
export const fetcherPost = (url, data) => apiClient.post(url, data);

// For backward compatibility with code that expects Axios responses
export function ensureData<T>(response: any): T {
  // If already extracted, return as is
  if (response && typeof response === 'object' && !response.hasOwnProperty('data')) {
    return response as T;
  }

  // If it's an Axios response, extract data
  if (response && typeof response === 'object' && response.hasOwnProperty('data')) {
    return response.data as T;
  }

  // Return as is if we can't determine the type
  return response as T;
}
