import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ANALYTICS_CONFIG } from '@/config/analytics';

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
  }
}

export function usePageTracking() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('config', ANALYTICS_CONFIG.GOOGLE_ANALYTICS_ID, {
        page_path: pathname,
        page_title: document.title,
        page_location: window.location.href,
      });
    }
  }, [pathname]);
}
