// components\AdminPanel\AdminPanelSidebar.tsx
"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaBlog,
  FaTimes,
  FaDollarSign,
  FaUserSlash,
  FaFlag,
  FaUser,
  FaComments,
  FaEnvelope,
} from "react-icons/fa";
import { RiTeamFill } from "react-icons/ri";
import { MdDashboard } from "react-icons/md";
import { IoSettingsOutline, IoSettingsSharp } from "react-icons/io5";
import { IoLogOutOutline } from "react-icons/io5";
import { useAuth } from "@/app/authProvider";
import { usePathname } from "next/navigation";
import { ImProfile } from "react-icons/im";
import { getAuthorizedAdminEmail } from "@/api/admin";

interface AdminPanelSidebarProps {
  onClose?: () => void;
}

const AdminPanelSidebar = ({ onClose }: AdminPanelSidebarProps) => {
  const pathname = usePathname();
  const { logoutAdmin } = useAuth();
  const [authorizedEmail, setAuthorizedEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Get admin email from localStorage since it's not exposed in the context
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
  console.log("adminEmail===========================>", adminEmail);

  // Fetch authorized admin email from backend
  useEffect(() => {
    const fetchAuthorizedEmail = async () => {
      try {
        const response = await getAuthorizedAdminEmail();
        console.log("Backend response:", response);
        setAuthorizedEmail(response.authorizedEmail);
      } catch (error) {
        console.error("Error fetching authorized admin email:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAuthorizedEmail();
  }, []);

  // Check if current user should see settings
  const shouldShowSettings = () => {
    if (!adminEmail || !authorizedEmail || isLoading) return false;
    console.log("inside shouldShowSettings===========================>", adminEmail);
    console.log("authorizedEmail===========================>", authorizedEmail);
    
    return adminEmail === authorizedEmail;
  };

  const adminItems = [
    {
      text: "Dashboard",
      icon: <MdDashboard size={20} />,
      activeIcon: <MdDashboard size={20} />,
      link: "/admin/dashboard",
    },
    {
      text: "Blogs Management",
      icon: <FaBlog size={20} />,
      activeIcon: <FaBlog size={20} />,
      link: "/admin/blogs-management",
    },
    {
      text: "Users Management",
      icon: <RiTeamFill size={20} />,
      activeIcon: <RiTeamFill size={20} />,
      link: "/admin/users-management",
    },
    {
      text: "Email Management",
      icon: <FaEnvelope size={20} />,
      activeIcon: <FaEnvelope size={20} />,
      link: "/admin/email-management",
    },
    {
      text: "Inactive Members",
      icon: <ImProfile size={20} />,
      activeIcon: <ImProfile size={20} />,
      link: "/admin/profile-management",
    },
    {
      text: "Elite Management",
      icon: <FaUser size={20} />,
      activeIcon: <FaUser size={20} />,
      link: "/admin/elite-management",
    },
    {
      text: "Free Trial Management",
      icon: <FaDollarSign size={20} />,
      activeIcon: <FaDollarSign size={20} />,
      link: "/admin/free-trial-management",
    },
    {
      text: "Blocked Members",
      icon: <FaUserSlash size={20} />,
      activeIcon: <FaUserSlash size={20} />,
      link: "/admin/blocked-members",
    },
    {
      text: "Reports",
      icon: <FaFlag size={20} />,
      activeIcon: <FaFlag size={20} />,
      link: "/admin/reports/open",
    },
    {
      text: "Membership Plans",
      icon: <FaDollarSign size={20} />,
      activeIcon: <FaDollarSign size={20} />,
      link: "/admin/membership-plans",
    },
  ];

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } catch (error) {
      console.log(error);
    }
  };

  const menuItems = adminItems;

  const handleActiveClick = () => {
    if (onClose) onClose(); // Close sidebar on mobile when clicking a link
  };

  // Check if a menu item is active based on whether the current path includes the item's link
  const isActive = (itemLink: string) => {
    return pathname?.includes(itemLink);
  };

  // Check if reports section is active
  const isReportsActive = () => {
    return pathname?.includes("/admin/reports");
  };

  return (
    <div className="h-screen w-80 bg-black text-white flex flex-col justify-between">
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Logo and close button on mobile */}
        <div className="flex items-center justify-between mt-8 mb-6 px-6 flex-shrink-0">
          <Link href="/" className="flex-shrink-0">
            <Image
              height={52}
              width={190}
              src="/images/findsurrogate-logo.webp"
              alt="logo"
              className="h-auto w-full"
            />
          </Link>
          {onClose && (
            <button
              onClick={onClose}
              className="text-white lg:hidden hover:text-gray-300"
              aria-label="Close sidebar"
            >
              <FaTimes size={24} />
            </button>
          )}
        </div>

        {/* Navigation Links - Scrollable */}
        <nav className="flex flex-col space-y-2 pr-5 overflow-y-auto flex-1">
          {menuItems.map((item, index) => (
            <Link
              href={item.link}
              key={index}
              onClick={handleActiveClick}
              className={`flex gap-2 items-center space-x-3 text-[16px] p-2 rounded-r-full pl-6 ${
                isActive(item.link) || (item.text === "Reports" && isReportsActive()) 
                  ? "bg-white text-primary" 
                  : "text-white"
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.text}</span>
            </Link>
          ))}
        </nav>
      </div>

      {/* Settings Button - Only show for authorized admins */}
      {shouldShowSettings() && (
        <div className="mb-8 pr-5 flex-shrink-0">
          <Link
            href="/admin/settings"
            onClick={handleActiveClick}
            className={`flex gap-2 items-center space-x-3 text-[16px] p-2 rounded-r-full pl-6 ${
              isActive("/admin/settings") ? "bg-white text-primary" : "text-white"
            }`}
          >
            {isActive("/admin/settings") ? (
              <IoSettingsSharp size={20} />
            ) : (
              <IoSettingsOutline size={20} />
            )}
            <span>Settings</span>
          </Link>
        </div>
      )}
      
      <div className="mb-8 pr-5 flex-shrink-0">
        <button
          onClick={handleLogout}
          className="flex items-center space-x-3 pl-6 mb-4 mt-5 text-[16px]"
         aria-label="ui-logout"
       >
          <IoLogOutOutline size={20} />
          <span className="pl-2">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default AdminPanelSidebar;
