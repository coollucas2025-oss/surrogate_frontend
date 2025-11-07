"use client";

import { Menu, MenuButton, MenuItem, MenuItems, Switch, Transition } from "@headlessui/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaRegBell } from "react-icons/fa";
import { IoMdInformationCircleOutline } from "react-icons/io";
import { LuSettings } from "react-icons/lu";
import { MdLogout } from "react-icons/md";
import { useAuth } from "@/app/authProvider";
import { cn } from "@/lib/utils";
import {
  useNotifications,
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead
} from "@/api";
import useProfileToggle from "@/hooks/useProfileToggle";
import useMembership from "@/hooks/state/useMembership";
import { useState, useEffect } from "react";

interface BlockedUser {
  id: number;
}

interface User {
  id?: number;
  avatar?: string;
  isHidden?: boolean;
  role?: string;
  blockedUsers?: BlockedUser[];
}

export default function DashboardMenu() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { isPremium } = useMembership();
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const { isUpdating, toggleProfile } = useProfileToggle();

  // Force tooltip visibility when clicked
  useEffect(() => {
    const tooltipElement = document.querySelector('[data-tooltip-id="hind-profile"]');
    if (tooltipElement && isTooltipVisible) {
      tooltipElement.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    } else if (tooltipElement && !isTooltipVisible) {
      tooltipElement.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
    }
  }, [isTooltipVisible]);

  const {
    data: notifications = [],
    isLoading: notificationsLoading,
    refetch: refetchNotifications
  } = useNotifications();

  const markAllAsRead = useMarkAllNotificationsAsRead();
  const markAsRead = useMarkNotificationAsRead();

  // Filter out notifications from blocked users
  const filteredNotifications = notifications.filter(notification => {
    // For message notifications, check if sender is blocked
    if (notification.type === 'NEW_MESSAGE' && notification.metadata?.fromUserId) {
      const isFromBlockedUser = user?.blockedUsers?.some(
        blockedUser => blockedUser.id === notification.metadata.fromUserId
      );
      return !isFromBlockedUser;
    }
    // For favorite notifications, check if favoriter is blocked
    if (notification.type === 'NEW_FAVORITE' && notification.metadata?.fromUserId) {
      const isFromBlockedUser = user?.blockedUsers?.some(
        blockedUser => blockedUser.id === notification.metadata.fromUserId
      );
      return !isFromBlockedUser;
    }
    return true;
  });

  const unreadCount = filteredNotifications?.filter(n => !n.isRead).length;

  const handleMarkAllAsRead = async (e) => {
    e.preventDefault();
    try {
      await markAllAsRead.mutateAsync();
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  const handleNotificationClick = async (notification) => {
    try {
      // Mark notification as read
      await markAsRead.mutateAsync(notification.id);

      // Always use the base paths for navigation
      let navigationPath = '/dashboard';

      // Handle different notification types
      if (notification.type === 'NEW_MESSAGE') {
        navigationPath = '/dashboard/messages';
      } else if (notification.type === 'NEW_FAVORITE') {
        navigationPath = '/dashboard/favorites?tab=followers';
      } else if (['SUBSCRIPTION_EXPIRING', 'SUBSCRIPTION_RENEWED', 'PAYMENT_SUCCESS', 'PAYMENT_FAILED'].includes(notification.type)) {
        navigationPath = '/dashboard/account-setting';
      } else if (notification.metadata?.actionLink) {
        navigationPath = notification.metadata.actionLink;
      }

      // Prefetch and navigate
      await router.prefetch(navigationPath);
      router.push(navigationPath);
    } catch (error) {
      console.error('Failed to handle notification click:', error);
    }
  };

  if (!user) return null;

  return (
    <>
      <div className="hidden lg:flex items-center gap-6">
        <div className="relative">
          <Menu>
            <MenuButton className="h-5 w-5 grid place-items-center text-dark-teal font-sat">
              {unreadCount > 0 && (
                <div className="h-2 w-2 font-sat rounded-full bg-coral-red absolute top-0 right-[4px]" />
              )}
              <FaRegBell size={22} />
            </MenuButton>
            <MenuItems
              anchor="bottom end"
              className="w-[344px] bg-white z-20 ui-shadow mt-8 rounded-md"
            >
              <div className="flex items-center justify-between bg-ui-gray-100 p-3">
                <h6 className="text-base font-sat font-bold">Notifications</h6>
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  disabled={markAllAsRead.isPending || filteredNotifications.length === 0 || !unreadCount}
                  className={cn(
                    "text-xs hover:text-coral-red transition-colors duration-400 font-sat",
                    (markAllAsRead.isPending || filteredNotifications.length === 0 || !unreadCount) &&
                    "opacity-50 cursor-not-allowed"
                  )}
                >
                  {markAllAsRead.isPending ? "Processing..." : "Mark all as read"}
                </button>
              </div>
              <div className="h-[431px] overflow-y-auto">
                {notificationsLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-ui-gray-400 font-sat">Loading notifications...</p>
                  </div>
                ) : filteredNotifications.length > 0 ? (
                  filteredNotifications.map((notification) => (
                    <MenuItem key={`notification-${notification.id}`}>
                      <div
                        onClick={() => handleNotificationClick(notification)}
                        onMouseEnter={() => {
                          const link = notification.metadata?.actionLink || (
                            notification.type === 'NEW_MESSAGE' ? '/dashboard/messages' :
                              notification.type === 'NEW_FAVORITE' ? '/dashboard/favorites' : null
                          );
                          if (link) router.prefetch(link);
                        }}
                        className={cn(
                          "flex items-center p-3 gap-2 font-sat cursor-pointer hover:bg-stone-100 transition-all duration-300",
                          !notification.isRead && "bg-blue-50"
                        )}
                      >
                        <div className="h-11 w-11 rounded-md bg-gray-100">
                          {notification.metadata?.fromUserId && (
                            <Image
                              height={44}
                              width={44}
                              src={`/api/users/${notification.metadata.fromUserId}/avatar`}
                              alt="Notification sender"
                              className="h-11 w-11 rounded-md object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1 font-sat">
                          <h6 className="text-base font-sat">{notification.title || notification.type}</h6>
                          <p className="text-xs text-ui-gray-400 font-sat">
                            {notification.content}
                          </p>
                          <p className="text-xs text-ui-gray-400 mt-1 font-sat">
                            {new Date(notification.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {!notification.isRead && (
                          <div className="h-2 w-2 rounded-full bg-coral-red ml-auto font-sat" />
                        )}
                      </div>
                    </MenuItem>
                  ))
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-ui-gray-400 font-sat">No notifications yet</p>
                  </div>
                )}
              </div>
            </MenuItems>
          </Menu>
        </div>
        <Menu as="div" className="relative inline-block text-left">
          <MenuButton className="relative">
            <div className="h-11 w-11 rounded-full bg-slate-100">
              <Image
                height={44}
                width={44}
                src={user?.avatar || "/images/avatar.png"}
                alt="User avatar"
                className="h-11 w-11 rounded-full object-cover"
                priority
              />
            </div>
          </MenuButton>

          <MenuItems
            anchor="bottom end"
            className="absolute right-0 mt-6 w-[253px] bg-white z-20 py-3 px-2 ui-shadow rounded-xl drop-shadow-md space-y-3"
          >
            {user.role === "PARENT" && (
              <MenuItem>
                <div className="text-lg flex items-center font-sat gap-2 py-2 px-3 hover:bg-stone-100 transition-all duration-400 rounded-md">
                  <Switch
                    checked={user?.isHidden}
                    onChange={toggleProfile}
                    disabled={!isPremium && isUpdating}
                    className={cn(
                      "group inline-flex h-5 w-9 items-center font-sat rounded-full bg-gray-200 transition data-[checked]:bg-coral-red",
                      isUpdating && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <span className="size-4 translate-x-[2px] font-sat rounded-full bg-white transition group-data-[checked]:translate-x-[18px]" />
                  </Switch>
                  <span className="shrink-0 font-sat">Hide my Profile</span>
                  <IoMdInformationCircleOutline
                    className="text-ui-gray-400 cursor-pointer font-sat"
                    data-tooltip-id="hind-profile"
                    data-tooltip-persistent={isTooltipVisible ? "true" : "false"}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsTooltipVisible(!isTooltipVisible);
                    }}
                  />
                </div>
              </MenuItem>
            )}

            <MenuItem>
              <Link
                className="text-lg flex items-center font-sat gap-2 py-2 px-3 hover:bg-stone-100 transition-all duration-400 rounded-md"
                href="/dashboard/account-setting"
              >
                <LuSettings /> Account Settings
              </Link>
            </MenuItem>
            <MenuItem>
              <button
                type="button"
                onClick={logout}
                className="text-lg flex items-center font-sat gap-2 py-2 px-3 hover:bg-stone-100 transition-all duration-400 rounded-md w-full"
              >
                <MdLogout /> Log Out
              </button>
            </MenuItem>
          </MenuItems>
        </Menu>
      </div >
    </>
  );
}