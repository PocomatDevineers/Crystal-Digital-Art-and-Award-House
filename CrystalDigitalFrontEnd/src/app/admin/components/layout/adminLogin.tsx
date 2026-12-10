import React, { useState } from "react";
import { AlertCircle, CheckCircle, Eye, Lock, Mail } from "lucide-react";
import { API_BASE } from "../../utils/api";
import { useToast } from "../../../components/ui/toast";

// Login screen: POSTs email/password to /admin/admin-login. The tokens come back
// as httpOnly cookies (credentials: "include"); nothing is stored in the browser
// by JavaScript.
export function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const toast = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [mode, setMode] = useState<"login" | "forgot">("login");

  // "Forgot password" only asks for the email. The backend answers with the same
  // message whether or not the address belongs to an account, so the screen must
  // not imply the account was found either.
  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: username }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.status) {
        setNotice(
          data.message ||
            "If that email belongs to an account, we have sent a reset link."
        );
      } else {
        setError(data?.message || "Something went wrong. Please try again.");
      }
    } catch {
      setError("Unable to reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/admin-login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: username, password }),
      });
      const data = await res.json();
      if (data.status && res.ok) {
        toast.success("Signed in successfully");
        onLogin();
      } else {
        setError(data.message || "Invalid credentials. Please check your email and password.");
      }
    } catch {
      setError("Unable to reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 50%, #1D4ED8 100%)" }}
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10" style={{ background: "#D4AF37", filter: "blur(80px)", transform: "translate(30%, -30%)" }} />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-10" style={{ background: "#60A5FA", filter: "blur(60px)", transform: "translate(-30%, 30%)" }} />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 shadow-xl" style={{ background: "linear-gradient(135deg, #D4AF37, #B8960C)" }}>
            <Lock size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: "Poppins, sans-serif" }}>Admin Portal</h1>
          <p className="text-blue-200 text-sm">Crystal Digital Art & Award House</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <h2 className="text-lg font-bold text-gray-800 mb-1" style={{ fontFamily: "Poppins, sans-serif" }}>
            {mode === "forgot" ? "Reset password" : "Sign In"}
          </h2>
          <p className="text-gray-500 text-sm mb-6">
            {mode === "forgot"
              ? "Enter your account email and we'll send a reset link."
              : "Enter your credentials to access the dashboard."}
          </p>

          {error && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100 mb-5">
              <AlertCircle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {notice && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-green-50 border border-green-100 mb-5">
              <CheckCircle size={18} className="text-green-600 mt-0.5 flex-shrink-0" />
              <p className="text-green-700 text-sm">{notice}</p>
            </div>
          )}

          <form onSubmit={mode === "forgot" ? handleForgot : handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-gray-700">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter email"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                  required
                />
              </div>
            </div>

            {mode === "login" && (
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-gray-700">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-12 py-3 rounded-xl border border-gray-200 text-sm text-gray-800 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                    required
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                    <Eye size={16} />
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all hover:shadow-lg active:scale-95 disabled:opacity-70 mt-2"
              style={{ background: "linear-gradient(135deg, #2563EB, #1D4ED8)" }}
            >
              {loading
                ? mode === "forgot"
                  ? "Sending..."
                  : "Signing in..."
                : mode === "forgot"
                  ? "Send reset link"
                  : "Sign In"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "forgot" : "login");
              setError("");
              setNotice("");
              setPassword("");
            }}
            className="mt-4 w-full text-center text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            {mode === "login" ? "Forgot password?" : "Back to sign in"}
          </button>

          <div className="mt-5 p-3 rounded-xl bg-blue-50 border border-blue-100">
            <p className="text-xs text-blue-600 text-center font-medium">Authorized personnel only. All access is logged.</p>
          </div>
        </div>
      </div>
    </div>
  );
}