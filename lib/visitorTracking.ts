import { trackVisitor } from "@/api/admin";

// Simple in-memory cache to avoid tracking the same page multiple times in a session
const visitedPaths = new Set<string>();

/**
 * Track a page visit
 * @param path The path of the page being visited
 */
export const trackPageVisit = async (path: string) => {
  // Skip tracking for API routes and admin routes
  if (path.startsWith("/api/") || path.startsWith("/admin/")) {
    return;
  }

  // Avoid tracking the same path multiple times in a session
  const sessionKey = `${path}`;
  if (visitedPaths.has(sessionKey)) {
    return;
  }

  visitedPaths.add(sessionKey);

  try {
    // Get country and city information if available
    // In a real implementation, you might use a geolocation service
    // For now, we'll just pass the path
    await trackVisitor(path);
  } catch (error) {
    // Fail silently - we don't want tracking errors to affect the user experience
    console.error("Error tracking page visit:", error);
  }
};

/**
 * Initialize visitor tracking
 * This should be called once at the app level
 */
export const initVisitorTracking = () => {
  if (typeof window !== "undefined") {
    // Track initial page load
    trackPageVisit(window.location.pathname);

    // Track navigation changes
    const handleRouteChange = (url: string) => {
      const path = new URL(url, window.location.origin).pathname;
      trackPageVisit(path);
    };

    // For Next.js App Router
    if ("navigation" in window) {
      const nav = window.navigation as any;
      nav.addEventListener("navigate", (event: any) => {
        if (event.destination.url) {
          const url = new URL(event.destination.url);
          handleRouteChange(url.pathname);
        }
      });
    }

    // Fallback for browsers without Navigation API
    window.addEventListener("popstate", () => {
      trackPageVisit(window.location.pathname);
    });
  }
};
