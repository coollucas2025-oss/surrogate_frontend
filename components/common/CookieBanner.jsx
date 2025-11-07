"use client";

import { useState, useEffect } from 'react';
import { setCookie, hasCookie } from 'cookies-next';

const CookieBanner = () => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if the user has already accepted cookies
    const hasConsent = hasCookie('cookie-consent');
    if (!hasConsent) {
      setShowBanner(true);
    }
  }, []);

  const acceptCookies = () => {
    // Set cookie with 1 year expiry
    setCookie('cookie-consent', 'true', { maxAge: 60 * 60 * 24 * 365 });
    setShowBanner(false);
  };

  const declineCookies = () => {
    // Set cookie to remember user declined
    setCookie('cookie-consent', 'false', { maxAge: 60 * 60 * 24 * 365 });
    setShowBanner(false);
  };

  if (!showBanner) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-white shadow-lg border-t border-gray-200">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 bg-red-100 p-2 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500">
                <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5 4 4 4 0 0 1-2-7 4 4 0 0 1 4-4 10 10 0 0 0-7-3z"></path>
                <path d="M4.9 15a10 10 0 0 0 4.1 4.1"></path>
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">Cookie Settings</h3>
              <p className="text-sm text-gray-600 mt-1">
                We use cookies to ensure that your experience while sharing our website is smooth, with that said we promise we do not share your personal data to any 3rd party.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
            aria-label="Decline cookies"
              onClick={declineCookies}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              DECLINE
            </button>
            <button
            aria-label="Accept cookies"
              onClick={acceptCookies}
              className="px-6 py-2 bg-rose-500 text-white rounded-md hover:bg-red-600 transition-colors"
            >
              ACCEPT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;
