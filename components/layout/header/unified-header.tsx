"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/app/authProvider";
import DashboardMenu from "./ui/dashboard-menu";
import PageLink from "@/components/ui/page-link";
import { usePathname } from "next/navigation";
import useToggle from "@/hooks/state/useToggle";
import { Menu, MenuButton, MenuItems, MenuItem } from "@headlessui/react";
import { useRouter } from "next/navigation";
import { useNotifications, useMarkAllNotificationsAsRead, useMarkNotificationAsRead } from "@/api";
import { IoIosArrowDown, IoIosNotificationsOutline } from "react-icons/io";

// Define TypeScript interfaces for navigation items
interface SubMenuItem {
  label: string;
  href: string;
  className?: string;
}

interface BaseNavItem {
  label: string;
}

interface NavItemWithSubmenu extends BaseNavItem {
  submenu: SubMenuItem[];
  href?: never;
}

interface NavItemWithHref extends BaseNavItem {
  href: string;
  submenu?: never;
}

// Define the union type for navigation items
type NavItem = NavItemWithSubmenu | NavItemWithHref;

export default function UnifiedHeader() {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const { toggleDashboardSidebar } = useToggle();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showHeader, setShowHeader] = useState(true);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  // Notification hooks
  const {
    data: notifications = [],
    isLoading: notificationsLoading,
    refetch: refetchNotifications,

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

  // Determine user role or visitor status
  const userRole = user?.role || "VISITOR";

  // Get role-specific main navigation items
  const getNavItems = (): NavItem[] => {
    // Default items visible to all
    const baseItems: NavItem[] = [
      {
        label: "Resources",
        submenu: [
          { label: "Blog", href: "/blog" },
          { label: "FAQ", href: "/faqs" },
          { label: "Contact", href: "/contact" },
          { label: "About", href: "/about" }
        ]
      }
    ];

    // Role-specific navigation
    switch (userRole) {
      case "VISITOR":
        return [
          {
            label: "For Parents",
            submenu: [
              { label: "Become a Parent", href: "/for-parents" },
              { label: "Find a Surrogate", href: "/surrogates" },
              { label: "Find an Agency", href: "/agencies" }
            ]
          },
          {
            label: "Surrogates",
            submenu: [
              { label: "Become a Surrogate", href: "/for-surrogates" },
              { label: "Find Intended Parents", href: "/parents" },
              { label: "Find an Agency", href: "/agencies" }
            ]
          },
          {
            label: "Agencies",
            submenu: [
              { label: "Let's collaborate", href: "/for-agencies" },
              { label: "Recruit Potential Surrogates\u00A0", href: "/surrogates", className: "whitespace-nowrap" },
              { label: "Reach Intended Parents", href: "/parents" }
            ]
          },
          ...baseItems,
        ];
      case "PARENT":
        return [
          {
            label: "Surrogates",
            href: "/surrogates",
          },
          {
            label: "Agencies",
            href: "/agencies",
          },
          ...baseItems,
        ];
      case "SURROGATE":
        return [
          {
            label: "Intended Parents",
            href: "/parents",
          },
          {
            label: "Agencies",
            href: "/agencies",
          },
          ...baseItems,
        ];
      case "AGENCY":
        return [
          {
            label: "Surrogates",
            href: "/surrogates",
          },
          {
            label: "Intended Parents",
            href: "/parents",
          },
          ...baseItems,
        ];
      default:
        return baseItems;
    }
  };

  // Type guard function to check if an item has a submenu
  const hasSubmenu = (item: NavItem): item is NavItemWithSubmenu => {
    return 'submenu' in item && Array.isArray(item.submenu);
  };
  const handleScroll = () => {
    const currentScrollY = window.scrollY;

    if (!ticking.current) {
      window.requestAnimationFrame(() => {
        if (currentScrollY <= 120) {
          setShowHeader(true);
          setIsScrolled(false);
        } else {
          setIsScrolled(true);
          if (currentScrollY > lastScrollY.current) {
            setShowHeader(false);
          } else {
            setShowHeader(true);
          }
        }

        lastScrollY.current = currentScrollY;
        ticking.current = false;
      });

      ticking.current = true;
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Mobile menu component
  const MobileMenu = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    if (!isOpen) return null;

    const navItems = getNavItems();

    return (
      <div className="lg:hidden fixed inset-0 bg-white z-50 overflow-y-auto">
        <div className="container py-6">
          <div className="flex justify-between items-center mb-8">
            <Link href={isAuthenticated ? "/dashboard" : "/"} onClick={onClose}>
              <Image
                height={52}
                width={190}
                src="/images/findsurrogate-logo.webp"
                alt="logo"
                className="h-auto w-full"
                quality={100}
              />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center"
            >
              <span className="h-[2px] bg-dark-teal w-5 absolute rotate-45" />
              <span className="h-[2px] bg-dark-teal w-5 absolute -rotate-45" />
            </button>
          </div>

          <nav>
            <ul className="space-y-4">
              {navItems.map((item, index) => (
                <li key={`mobile-nav-${index}`} className="border-b border-gray-100 pb-3">
                  {!hasSubmenu(item) ? (
                    <Link href={item.href} onClick={onClose} className="block py-2 font-medium">
                      {item.label}
                    </Link>
                  ) : (
                    <div className="space-y-2">
                      <div className="font-medium py-2">{item.label}</div>
                      <ul className="pl-4 space-y-2">
                        {item.submenu.map((subItem, subIndex) => (
                          <li key={`mobile-subnav-${index}-${subIndex}`}>
                            <Link href={subItem.href} onClick={onClose} className="block py-1">
                              {subItem.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {!isAuthenticated && (
            <div className="mt-8 space-y-4">
              <Link href="/login" onClick={onClose} className="block w-full py-3 text-center border border-dark-teal text-dark-teal rounded-md">
                Login
              </Link>
              <Link href="/register" onClick={onClose} className="block w-full py-3 text-center bg-dark-teal text-white rounded-md">
                REGISTER FOR FREE
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <header
        className={cn(
          "top-0 left-0 fixed w-full z-40 h-[70px] md:h-[85px] flex items-center bg-white transition-all duration-500 ease-in-out",
          isDashboardRoute
            ? "fixed translate-y-0" // always visible on dashboard
            : `${isScrolled ? "" : "bg-white"} ${showHeader ? "translate-y-0" : "-translate-y-full"}`
        )}
      >
        <div className="container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-10 flex-1">
              {/* logo start */}
              <Link href={isAuthenticated ? "/dashboard" : "/"} className="max-w-[180px] w-full">
                <Image
                  height={52}
                  width={190}
                  src="/images/findsurrogate-logo.webp"
                  alt="logo"
                  className="h-auto w-full max-w-[190px]"
                  quality={100}
                />
              </Link>

              {/* Desktop navigation */}
              <nav className="hidden lg:block">
                <ul className="flex items-center gap-8">
                  {getNavItems().map((item, i) =>
                    hasSubmenu(item) ? (
                      <li key={`nav-${i}`} className="relative group font-sat">
                        <button className="flex gap-[5px] font-sat text-[#002D40] group-hover:text-coral-red font-medium leading-[150%] transition-all duration-500 text-base">
                          {item.label}
                          <IoIosArrowDown className="self-end mb-[2px] group-hover:rotate-180 transition-all  duration-500 group-hover:text-coral-red" />
                        </button>
                        <ul className="absolute z-40 bg-white ui-shadow-2 min-w-[190px] max-w-[400px] w-fit rounded-lg top-6 invisible opacity-0 group-hover:visible group-hover:opacity-100 group-hover:top-10 transition-all duration-500 overflow-hidden">
                          {item.submenu.map((subItem, j) => (
                            <li key={`subnav-${i}-${j}`}>
                              <Link
                                href={subItem.href}
                                className={cn(
                                  "text-[#002D40] font-medium leading-[150%] py-[10px] px-3 block hover:bg-dark-teal hover:text-white transition-all duration-300",
                                  subItem.className || ""
                                )}
                              >
                                {subItem.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ) : (
                      <li key={`nav-${i}`}>
                        <Link
                          href={item.href}
                          className={cn(
                            "text-[#002D40] text-base hover:text-coral-red font-sat font-medium leading-[150%] transition-all duration-500",
                            pathname === item.href ? "text-coral-red font-bold" : ""
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    )
                  )}
                </ul>
              </nav>
            </div>

            {/* Right side - login/register or dashboard menu */}
            {!isAuthenticated ? (
              <div className="hidden lg:flex items-center gap-8">
                <Link href="/login" className="text-[#002D40] font-sat text-base font-medium hover:text-coral-red transition-all duration-500">Login</Link>
                <PageLink href="/register" variant="primary">
                  REGISTER FOR FREE
                </PageLink>
              </div>
            ) : (
              <DashboardMenu />
            )}

            {/* Mobile menu toggle */}
            <div className="lg:hidden flex items-center gap-3 ">
              {isAuthenticated && (
                <div className="relative">
                  <Menu>
                    <MenuButton className="h-8 w-8 grid place-items-center text-dark-teal">
                      {unreadCount > 0 && (
                        <div className="h-2 w-2 rounded-full bg-coral-red absolute top-0 right-[4px]" />
                      )}
                      <IoIosNotificationsOutline size={25} />
                    </MenuButton>
                    <MenuItems
                      anchor="bottom end"
                      className=" absolute right-0 mt-5 w-full max-w-[90vw]  sm:w-[344px] bg-white z-20 ui-shadow rounded-md"
                    >
                      <div className="flex items-center justify-between bg-ui-gray-100 p-3">
                        <h6 className="text-base font-sat">Notifications</h6>
                        <button
                          type="button"
                          onClick={handleMarkAllAsRead}
                          disabled={markAllAsRead.isPending || filteredNotifications.length === 0 || !unreadCount}
                          className={cn(
                            "text-xs hover:text-coral-red font-sat font-medium transition-colors duration-300",
                            (markAllAsRead.isPending || filteredNotifications.length === 0 || !unreadCount) &&
                            "opacity-50 cursor-not-allowed"
                          )}
                        >
                          {markAllAsRead.isPending ? "Processing..." : "Mark all as read"}
                        </button>
                      </div>
                      <div className="h-[431px] overflow-y-auto">
                        {notificationsLoading ? (
                          <div className="flex items-center justify-center h-full font-sat">
                            <p className="text-ui-gray-400 font-sat">Loading notifications...</p>
                          </div>
                        ) : filteredNotifications.length > 0 ? (
                          filteredNotifications.map((notification) => (
                            <MenuItem key={`mobile-notification-${notification.id}`}>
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
                                <div className="h-11 w-11 rounded-md bg-gray-100  font-sat">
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
                                <div className="flex-1">
                                  <h6 className="text-base font-sat">{notification.title || notification.type}</h6>
                                  <p className="text-xs text-ui-gray-400 font-sat">
                                    {notification.content}
                                  </p>
                                  <p className="text-xs text-ui-gray-400 mt-1 font-sat">
                                    {new Date(notification.createdAt).toLocaleString()}
                                  </p>
                                </div>
                                {!notification.isRead && (
                                  <div className="h-2 w-2 rounded-full bg-coral-red ml-auto" />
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
              )}
              <button
                type="button"
                onClick={() => {
                  if (isAuthenticated) {
                    toggleDashboardSidebar();
                  } else {
                    setIsMenuOpen(true);
                  }
                }}
                className="w-5 h-4 flex flex-col justify-between items-end"
                aria-label={isAuthenticated ? "Toggle dashboard menu" : "Toggle navigation menu"}
              >
                <span className="h-[2px] bg-dark-teal w-full" />
                <span className="h-[2px] bg-dark-teal w-[17px]" />
                <span className="h-[2px] bg-dark-teal w-[13px]" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu - only shown for non-authenticated users */}
      {!isAuthenticated && <MobileMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />}
    </>
  );
} 