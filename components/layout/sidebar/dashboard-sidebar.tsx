"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  agencyNavigation,
  agencyNavigationPremium,
  agencyNavigationElite,
  parentNavigation,
  // parentNavigationPremium,
  surrogateNavigation,
} from "@/data/dashboard-navigation";
import { cn } from "@/lib/utils";
import Button from "@/components/ui/button";
import SideProfileInfo from "@/components/pages/(dashboard)/dashboard/side-profile-info";
import useToggle from "@/hooks/state/useToggle";
import { useAuth } from "@/app/authProvider";
import { useMediaQuery } from "usehooks-ts";

export default function DashboardSidebar() {
  const { user, loading, logout } = useAuth();
  const { toggleDashboardSidebar } = useToggle();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const path = usePathname();

  const isActiveRoute = (itemPath) => {
    if (path === itemPath) return true;

    if (path.startsWith(`${itemPath}/`)) {
      const afterSlash = path.slice(itemPath.length + 1);
      return /^\d+$/.test(afterSlash);
    }

    return false;
  };

  const navigation = () => {
    // If user is not loaded yet, return empty array
    if (!user) return [];

    try {
      // Helper function to determine subscription plan
      const getSubscriptionPlan = () => {
        // Log the entire user object structure for debugging

        // Function to recursively search for plan information in nested objects
        const findPlanInObject = (obj, path = "") => {
          // Skip if not an object or null
          if (!obj || typeof obj !== 'object') return null;

          // Check for common plan property names
          const planPropertyNames = ['level', 'plan', 'type', 'subscriptionPlan', 'planType', 'planLevel'];

          for (const prop of planPropertyNames) {
            if (obj[prop] !== undefined && obj[prop] !== null) {
              return obj[prop];
            }
          }

          // Don't recurse into arrays or certain objects to avoid circular references
          if (Array.isArray(obj) || obj instanceof Date || obj instanceof RegExp) {
            return null;
          }

          // Recursively check nested objects
          for (const key in obj) {
            if (key === 'password' || key === 'token' || key === 'tokens') continue; // Skip sensitive fields

            const nestedValue = findPlanInObject(obj[key], `${path}.${key}`);
            if (nestedValue) return nestedValue;
          }

          return null;
        };

        // SPECIFICALLY CHECK FOR plan.level as mentioned in feedback
        if (user.plan && user.plan.level) {
          return user.plan.level;
        }

        // Check for plan information in all possible locations
        let planValue = null;

        // Direct properties
        if (user.subscriptionPlan) {
          planValue = user.subscriptionPlan;
        }

        // Check subscription object
        if (!planValue && user.subscription) {
          if (typeof user.subscription === 'string') {
            planValue = user.subscription;
          } else if (user.subscription.level) {
            planValue = user.subscription.level;
          } else if (user.subscription.plan) {
            planValue = user.subscription.plan;
          } else if (user.subscription.type) {
            planValue = user.subscription.type;
          }
        }

        // Check plan object
        if (!planValue && user.plan) {
          if (typeof user.plan === 'string') {
            planValue = user.plan;
          } else if (user.plan.level) {
            planValue = user.plan.level;
          } else if (user.plan.type) {
            planValue = user.plan.type;
          }
        }

        // Check membership object
        if (!planValue && user.membership) {
          if (typeof user.membership === 'string') {
            planValue = user.membership;
          } else if (user.membership.level) {
            planValue = user.membership.level;
          } else if (user.membership.plan) {
            planValue = user.membership.plan;
          } else if (user.membership.type) {
            planValue = user.membership.type;
          }
        }

        // If we still don't have a plan value, try recursive search
        if (!planValue) {
          planValue = findPlanInObject(user, "user");
        }

        // If we still don't have a plan value, check any other properties that might contain it
        if (!planValue) {
          if (user.planType) planValue = user.planType;
          if (user.planLevel) planValue = user.planLevel;
          if (user.subscriptionLevel) planValue = user.subscriptionLevel;
          if (user.subscriptionType) planValue = user.subscriptionType;
        }


        // Convert to uppercase for case-insensitive comparison
        return typeof planValue === 'string' ? planValue.toUpperCase() :
          planValue ? String(planValue).toUpperCase() : "";
      };

      const subscriptionPlan = getSubscriptionPlan();

      // Check for user role and subscription plan
      if (user.role === "PARENT") {
        // For parents, check if they have a premium plan
        // const isPremium = subscriptionPlan === "PREMIUM";
        return parentNavigation;
        // return isPremium ? parentNavigationPremium : parentNavigation;
      }
      else if (user.role === "AGENCY") {
        // For agencies, check if they have premium or elite plan
        if (subscriptionPlan === "PREMIUM") {
          return agencyNavigationPremium;
        } else if (subscriptionPlan === "ELITE") {
          return agencyNavigationElite;
        } else {
          return agencyNavigation;
        }
      }
      else if (user.role === "SURROGATE") {
        return surrogateNavigation;
      }
    } catch (error) {
      console.error("Error determining navigation:", error);

      // Fallback to basic navigation based on role only
      const fallbackMap = {
        PARENT: parentNavigation,
        SURROGATE: surrogateNavigation,
        AGENCY: agencyNavigation,
      };

      return fallbackMap[user.role] || [];
    }

    // Default case - return empty array if role doesn't match
    return [];
  };

  const handleLinkClick = () => {
    if (isMobile) {
      toggleDashboardSidebar();
    }
  };

  const handleCloseClick = () => {
    if (typeof toggleDashboardSidebar === 'function') {
      toggleDashboardSidebar();
    }
  };

  if (loading) return <>Loading...</>;

  const containerClasses = cn(
    "bg-white rounded-md flex flex-col h-screen min-h-screen md::min-h-[85vh] md::h-[85vh] xl:min-h-[84vh] xl:h-[84vh] 2xl:h-[88vh] 2xl:min-h-[88vh] z-20 md:fixed top-[90px] w-[280px] border border-solid ",
    " drop-shadow-lg rounded-[8px] bg-white shadow-sm justify-between py-2 xl:py-0 2xl:py-0 px-3",
    // Hide scrollbar but keep scroll functionality
    "overflow-y-auto scrollbar-hide",
    "[&::-webkit-scrollbar]:hidden",
    "[-ms-overflow-style:none]",
    "[scrollbar-width:none]"
  );

  const navigationClasses = cn(
    "mb-1 llg:mb-6 xl:mb-0",
    // Hide scrollbar but keep scroll functionality for navigation
    "overflow-y-auto scrollbar-hide",
    "[&::-webkit-scrollbar]:hidden",
    "[-ms-overflow-style:none]",
    "[scrollbar-width:none]"
  );

  return (
    <div className={containerClasses}>
      {/* Close button for mobile view */}
      {isMobile && (
        <button
          type="button"
          onClick={handleCloseClick}
          className="absolute right-2 top-2 w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-md z-50"
        >
          <span className="h-[2px] bg-dark-teal w-5 absolute rotate-45" />
          <span className="h-[2px] bg-dark-teal w-5 absolute -rotate-45" />
        </button>
      )}

      <div>
        {/* Profile info */}
        <div className="pb-5 mt-3">
          <SideProfileInfo />
        </div>

        {/* Navigation - scrollable without visible scrollbar */}
        <nav className={navigationClasses}>
          <ul className="space-y-2 xl:space-y-2 2xl:space-y-3">
            {navigation()?.map((item, i) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={handleLinkClick}
                  className={cn(
                    "flex items-center gap-2 text-lg font-normal leading-[150%] py-[9.5px] font-sat px-4 text-dark-teal rounded-[6px] hover:bg-coral-red hover:text-white transition-all duration-400 group",
                    {
                      "bg-coral-red text-white": isActiveRoute(item.href),
                    }
                  )}
                >
                  <Image
                    height={20}
                    width={20}
                    src={item.iconUrl}
                    alt="icon"
                    className={cn(
                      "group-hover:invert group-hover:brightness-0 transition-all duration-400",
                      {
                        "invert brightness-0": isActiveRoute(item.href),
                      }
                    )}
                  />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Logout button */}
      <div className="pb-4 pt-4">
        <Button
          className="w-full flex items-center justify-center font-normal gap-2 font-sat group"
          variant="gray-outline"
          onClick={logout}
        >
          <Image
            height={20}
            width={20}
            src="/images/icons/icon-27.svg"
            alt="icon"
            className="group-hover:invert group-hover:brightness-0 transition-all duration-400"
          />
          Log Out
        </Button>
      </div>
    </div>
  );
}