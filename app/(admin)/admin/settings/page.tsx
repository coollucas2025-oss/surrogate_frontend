"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminSettingsScreen from "@/components/pages/(admin)/AdminSettings/AdminSettingsScreen";
import { getAuthorizedAdminEmail } from "@/api/admin";

const Settings = () => {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuthorization = async () => {
      try {
        // Get admin email from localStorage
        const getAdminEmail = () => {
          if (typeof window !== 'undefined') {
            try {
              const storedAdmin = localStorage.getItem('findsurrogate_admin_session');
              if (storedAdmin) {
                const adminData = JSON.parse(storedAdmin);
                return adminData.email;
              }
            } catch (error) {
              console.error("Error getting admin email:", error);
            }
          }
          return null;
        };

        const adminEmail = getAdminEmail();
        
        if (!adminEmail) {
          // No admin session, redirect to login
          router.push('/login-admin');
          return;
        }

        // Get authorized admin email from backend
        const response = await getAuthorizedAdminEmail();
        const authorizedEmail = response.authorizedEmail;

        // Check if current admin is authorized
        const authorized = adminEmail === authorizedEmail;
        setIsAuthorized(authorized);

        if (!authorized) {
          // Not authorized, redirect to dashboard
          router.push('/admin/dashboard');
          return;
        }
      } catch (error) {
        console.error("Error checking authorization:", error);
        // On error, redirect to dashboard for safety
        router.push('/admin/dashboard');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthorization();
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (isAuthorized === false) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Access denied. Redirecting...</div>
      </div>
    );
  }

  if (isAuthorized === true) {
    return (
      <div>
        <AdminSettingsScreen />
      </div>
    );
  }

  return null;
};

export default Settings;
