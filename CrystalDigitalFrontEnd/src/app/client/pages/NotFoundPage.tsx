import { useEffect } from "react";
import { Link } from "react-router-dom";
import { applyPageMeta } from "../utils/seo";

export function NotFoundPage() {
  useEffect(() => {
    applyPageMeta({
      title: "Page Not Found | Crystal Digital Art & Award House",
      description: "The page you requested could not be found.",
      noindex: true,
    });
  }, []);

  return (
    <div
      className="min-h-[70vh] flex items-center justify-center px-6 text-center"
      style={{ paddingTop: "100px", paddingBottom: "60px", background: "#F8FAFC" }}
    >
      <div className="max-w-lg">
        <p
          className="text-6xl font-bold mb-3"
          style={{ color: "#2563EB", fontFamily: "Poppins, sans-serif" }}
        >
          404
        </p>
        <h1
          className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Page not found
        </h1>
        <p className="text-gray-500 text-sm sm:text-base leading-relaxed mb-7">
          The page you’re looking for doesn’t exist or may have been moved.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="px-6 py-3 rounded-xl font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #2563EB, #1D4ED8)", fontFamily: "Poppins, sans-serif" }}
          >
            Go Home
          </Link>
          <Link
            to="/contact"
            className="px-6 py-3 rounded-xl font-semibold text-blue-600 border border-blue-200 hover:bg-blue-50 transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
