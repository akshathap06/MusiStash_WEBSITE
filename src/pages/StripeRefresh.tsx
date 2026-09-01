import React, { useEffect, useState } from 'react';

const StripeRefresh = () => {
  const [showManual, setShowManual] = useState(false);

  useEffect(() => {
    // Try to redirect to the app immediately
    try {
      window.location.href = 'musistash://stripe-refresh';
    } catch (e) {
      console.error('Deep link error:', e);
    }

    // Fallback: create invisible link and click it
    const fallbackTimeout = setTimeout(() => {
      const link = document.createElement('a');
      link.href = 'musistash://stripe-refresh';
      link.click();
    }, 500);

    // If still on page after 3 seconds, show manual button
    const manualTimeout = setTimeout(() => {
      if (document.visibilityState === 'visible') {
        setShowManual(true);
      }
    }, 3000);

    return () => {
      clearTimeout(fallbackTimeout);
      clearTimeout(manualTimeout);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a2e] to-[#16213e] flex items-center justify-center text-white">
      <div className="text-center p-10 max-w-md">
        {/* Refresh Icon */}
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
          <svg className="w-10 h-10 stroke-white stroke-[2.5] fill-none" viewBox="0 0 24 24">
            <path d="M23 4v6h-6" />
            <path d="M1 20v-6h6" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
        </div>
        
        <h1 className="text-2xl font-semibold mb-3">Session Expired</h1>
        <p className="text-gray-400 mb-8 leading-relaxed">
          Your Stripe verification session has expired. Please return to the MusiStash app to get a new verification link.
        </p>

        {!showManual ? (
          <p className="text-sm text-gray-500">
            <span className="inline-block w-5 h-5 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin align-middle" />
            Redirecting to MusiStash...
          </p>
        ) : (
          <div>
            <a
              href="musistash://stripe-refresh"
              className="inline-block bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-3.5 rounded-xl font-semibold shadow-lg shadow-blue-500/30 hover:translate-y-[-2px] hover:shadow-blue-500/40 transition-all"
            >
              Open MusiStash
            </a>
            <p className="text-sm text-gray-500 mt-4">
              If the app doesn't open, please open MusiStash manually and tap "Complete Verification" again.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StripeRefresh;






