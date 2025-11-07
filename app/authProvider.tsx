"use client";

import React, { createContext, useContext, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { api } from "@/utils/api";
import useMembership from "@/hooks/state/useMembership";
import { useQueryClient } from "@tanstack/react-query";
import { useUser, USER_QUERY_KEY, updateUserProfile, User, ProfileUpdateData, useRefreshUserData } from "@/api";

// Storage key for admin session
const ADMIN_STORAGE_KEY = "findsurrogate_admin_session";

// Create Auth Context
interface AuthContextType {
  user: User | undefined;
  loading: boolean;
  login: (credentials: any) => Promise<any>;
  register: (userData: any) => Promise<any>;
  logout: () => Promise<void>;
  updateProfile: (profileData: ProfileUpdateData) => Promise<any>;
  refreshUser: () => Promise<User | null>;
  isAuthenticated: boolean;
  // Admin specific methods
  loginAdmin: (credentials: { email: string; password: string }) => Promise<any>;
  logoutAdmin: () => Promise<void>;
  isAdminAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Protected routes that require authentication
const protectedRoutes = ["/dashboard", "/messages", "/settings", "/profile", "/register/steps"];

/**
 * AuthProvider component
 * Provides authentication state and methods to the app
 */
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const setSubscription = useMembership((state) => state.setSubscription);
  const refreshUserData = useRefreshUserData();
  const [admin, setAdmin] = React.useState<User | null>(null);

  // Load admin from localStorage on mount
  useEffect(() => {
    const loadAdminSession = () => {
      try {
        if (typeof window !== 'undefined') {
          const storedAdmin = localStorage.getItem(ADMIN_STORAGE_KEY);
          if (storedAdmin) {
            setAdmin(JSON.parse(storedAdmin));
          }
        }
      } catch (error) {
        console.error("Error loading admin session:", error);
        setAdmin(null);
      }
    };

    loadAdminSession();
  }, []);

  // Use the React Query hook for user data
  const {
    data: user,
    isLoading: loading,
    isError,
    error
  } = useUser({
    onSuccess: (userData) => {
      // Handle subscription data when user is fetched
      if (userData?.subscription) {
        setSubscription(userData.subscription);
      }

      if (userData?.role === "SURROGATE") {
        setSubscription({
          isVerified: userData.isVerified,
        });
      }
    }
  });

  // Check authentication and redirect if needed
  useEffect(() => {
    const checkAuth = async () => {
      // If loading, wait for query to complete
      if (loading) return;

      const isAdminRoute = pathname?.startsWith('/admin') || pathname === '/login-admin';

      // Handle admin routes
      if (isAdminRoute) {
        // Allow access to login page
        if (pathname === "/login-admin") {
          // If already logged in as admin, redirect to dashboard
          if (admin) {
            router.replace("/admin/dashboard");
          }
          return;
        }

        // For all other admin routes, check authentication
        if (!admin) {
          router.replace("/login-admin");
        }
        return;
      }

      // If we have an error (like 401), user is not authenticated
      if (isError) {
        // If on protected route but not authenticated, redirect to login
        if (protectedRoutes.some((route) => pathname.startsWith(route))) {
          router.push("/login");
        }
        return;
      }

      // If we have user data
      if (user) {
        
        // If on login page but already authenticated, redirect to dashboard
        if (pathname === "/login" || pathname === "/register") {
          router.replace("/dashboard");
        }

        if (!user.role) {
          router.replace("/register/steps/role");
        } else {
          if (!user.completeness || user.completeness < 60) {
            router.replace("/register/steps");
          } else if (pathname.startsWith("/register/steps")) {
            router.replace("/dashboard");
          } else if (pathname.startsWith("/login-success")) {
            router.replace("/dashboard");
          }
        }
      } else {
        // If on protected route but not authenticated, redirect to login
        if (protectedRoutes.some((route) => pathname.startsWith(route))) {
          router.replace("/login");
        }
      }
      // Handle subscription data when user is fetched
      if (user?.subscription) {
        setSubscription(user.subscription);
      }

      if (user?.role === "SURROGATE") {
        setSubscription({
          isVerified: user.isVerified,
        });
      }
    };

    checkAuth();
  }, [pathname, router, user, admin, loading, isError, setSubscription]);

  // Login method
  const login = async (credentials: any) => {
    try {
      const response = await api.auth.login(credentials);

      // Invalidate and refetch user data after login
      await queryClient.invalidateQueries({ queryKey: [USER_QUERY_KEY] });

      return response.data;
    } catch (error) {
      console.error("Login error:", error);
      // Extract user-friendly error message from API response
      if (error.response?.data?.message) {
        // Pass the exact error message from the backend
        throw new Error(error.response.data.message);
      } else if (error.response?.data?.errors && error.response.data.errors.length > 0) {
        // Handle validation errors array from backend
        throw new Error(error.response.data.errors[0].msg || "Invalid credentials");
      } else {
        throw new Error("Invalid email or password. Please try again.");
      }
    }
  };

  // Register method
  const register = async (userData: any) => {
    try {
      const response = await api.auth.register(userData);

      // Invalidate and refetch user data after registration
      await queryClient.invalidateQueries({ queryKey: [USER_QUERY_KEY] });

      return response.data;
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    }
  };

  // Logout method
  const logout = async () => {
    try {
      await api.auth.logout();

      // Reset the user data in cache after logout
      queryClient.setQueryData([USER_QUERY_KEY], null);
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
      // Even if the API call fails, clear the user state
      queryClient.setQueryData([USER_QUERY_KEY], null);
      router.push("/login");
    }
  };

  // Update user profile - this now uses our shared updateUserProfile function
  const updateProfile = async (profileData: ProfileUpdateData) => {
    try {
      // Use the shared updateUserProfile function
      const result = await updateUserProfile(profileData);

      // Update already happens in the useUpdateProfile hook,
      // but we're doing it here as well for components that use this directly
      queryClient.setQueryData<User>([USER_QUERY_KEY], (oldData: User | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          ...result.profile
        };
      });

      return result;
    } catch (error) {
      console.error("Profile update error:", error);
      throw error;
    }
  };

  // Refresh user method
  const refreshUser = async () => {
    try {
      const userData = await refreshUserData();

      // Update subscription data if available
      if (userData?.subscription) {
        setSubscription(userData.subscription);
      }

      if (userData?.role === "SURROGATE") {
        setSubscription({
          isVerified: userData.isVerified,
        });
      }

      return userData;
    } catch (error) {
      console.error("Error refreshing user data:", error);
      return null;
    }
  };

  // Admin Login method
  const loginAdmin = async (credentials: { email: string; password: string }) => {
    try {
      const response = await api.auth.adminLogin(credentials);
      
      // Verify user is an admin
      if (response.data.user && response.data.user.role === "ADMIN") {
        const adminUser = response.data.user;
        
        // Store admin session in localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(adminUser));
        }
        
        setAdmin(adminUser);
        return response.data;
      } else {
        throw new Error("Not an admin account");
      }
    } catch (error) {
      console.error("Admin login error:", error);
      setAdmin(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem(ADMIN_STORAGE_KEY);
      }
      throw error;
    }
  };

  // Admin Logout method
  const logoutAdmin = async () => {
    try {
      await api.auth.logout();
    } catch (error) {
      console.error("Admin logout error:", error);
    } finally {
      // Always clear admin state regardless of API response
      setAdmin(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem(ADMIN_STORAGE_KEY);
      }
      router.push("/login-admin");
    }
  };

  // Context value
  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    refreshUser,
    isAuthenticated: !!user,
    // Admin-specific props
    loginAdmin,
    logoutAdmin,
    isAdminAuthenticated: !!admin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// Admin auth hooks (to maintain compatibility with existing code)
export const useAdminAuth = useAuth;

export default AuthProvider;
