"use client";
// app\auth\layout.tsx
import AdminPanelSidebar from "@/components/pages/(admin)/AdminPanelSidebar";
import NextTopLoader from "nextjs-toploader";
import React, { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { FaUserCircle } from "react-icons/fa";
import { IoNotificationsSharp } from "react-icons/io5";
import { FaBars } from "react-icons/fa";
import { useAuth } from "@/app/authProvider";
import { useRouter } from "next/navigation";


export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const { isAdminAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAdminAuthenticated) {
      router.replace("/login-admin");
    }
  }, [loading, isAdminAuthenticated, router]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (!isAdminAuthenticated) {
    return null;
  }

  return (
    <>
      <Toaster position="top-right" reverseOrder={true} />
      <NextTopLoader color="#1AA6B7" />

      <div className="flex h-screen relative">
        <>
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        {/* Sidebar: hidden on mobile, shown with toggle */}
        <div className={`fixed inset-y-0 left-0 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 transition duration-200 ease-in-out z-30 lg:z-0 lg:flex-none lg:w-80`}>
          <AdminPanelSidebar onClose={() => setSidebarOpen(false)} />
        </div>
        
        </>
        
        <div className="flex-1 flex flex-col h-full w-full overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 shadow-sm bg-white flex-shrink-0">
            <div className="flex items-center">
              <button 
              aria-label="Toggle sidebar"
                className="lg:hidden mr-3 text-gray-700 hover:text-black"
                onClick={toggleSidebar}
              >
                <FaBars size={24} />
              </button>
              <h1 className="text-xl font-bold">Admin Dashboard</h1>
            </div>
            <div className="flex items-center space-x-6">
              <button 
              aria-label="Notifications"
              className="relative hover:opacity-80">
                <IoNotificationsSharp size={24} className="text-gray-700" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  3
                </span>
              </button>
              <button 
              aria-label="Profile"
              className="flex items-center space-x-2 hover:opacity-80">
                <FaUserCircle size={24} className="text-gray-700" />
                <span className="text-sm font-medium text-gray-700 hidden sm:inline">Admin</span>
              </button>
            </div>
          </div>
          
          {/* Scrollable content area */}
          <div className="flex-1 w-full overflow-y-auto bg-background p-2 sm:p-4 md:p-6 custom-scrollbar">
            {/* Main content */}
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
