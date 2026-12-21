import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const CONSENT_KEY = "cd_cookie_consent";

type ConsentValue = "accepted" | "declined";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  function choose(value: ConsentValue) {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      // ignore storage errors; still hide the banner for this session
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 px-4 pb-4 sm:px-6"
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
    >
      <div
        className="max-w-5xl mx-auto rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-2xl"
        style={{
          background: "rgba(15, 23, 42, 0.97)",
          border: "1px solid rgba(255,255,255,0.12)",
          backdropFilter: "blur(8px)",
        }}
      >
        <p className="text-sm text-gray-200 leading-relaxed flex-1">
          We use essential cookies/storage to keep the site working (like admin login and preferences).
          We don’t use advertising cookies.{" "}
          <Link to="/privacy-policy" className="text-blue-300 underline underline-offset-2 hover:text-blue-200">
            Privacy Policy
          </Link>
        </p>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => choose("declined")}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-200 border border-white/20 hover:bg-white/10 transition-colors"
          >
            Decline
          </button>
          <button
            onClick={() => choose("accepted")}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.02]"
            style={{ background: "linear-gradient(135deg, #2563EB, #1D4ED8)" }}
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
