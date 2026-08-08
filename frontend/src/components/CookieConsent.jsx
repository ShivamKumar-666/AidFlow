import React, { useState, useEffect } from 'react';

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if the user has already consented
    const consent = localStorage.getItem('aidflow_cookie_consent');
    if (!consent) {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('aidflow_cookie_consent', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full bg-gray-900 text-white z-[9999] shadow-2xl transform transition-transform duration-500 ease-in-out">
      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-sm">
          <p className="font-semibold text-indigo-400 mb-1">We value your privacy</p>
          <p className="text-gray-300">
            AidFlow uses strictly necessary cookies to keep your session secure and ensure the platform functions correctly. By clicking "Accept", you consent to our use of these essential cookies.
          </p>
        </div>
        <div className="flex-shrink-0 flex gap-3">
          <button
            onClick={handleAccept}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-lg transition-colors whitespace-nowrap"
          >
            Accept Cookies
          </button>
        </div>
      </div>
    </div>
  );
}
