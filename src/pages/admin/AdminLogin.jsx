import React, { useState } from "react";
import { Lock, Eye, EyeOff, ShieldCheck, UserCheck, ArrowRight, Sparkles, Building2, BadgeAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { dataService } from "@/lib/dataService";
import { api } from "@/lib/api";

export default function AdminLogin({ onLoginSuccess }) {
  const [activeTab, setActiveTab] = useState("admin"); // 'admin' | 'employee'
  const [password, setPassword] = useState("");
  const [employeeId, setEmployeeId] = useState("EMP-PLOTJI");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!password.trim()) {
      toast.error("Please enter the passphrase");
      return;
    }

    setLoading(true);
    setError(false);

    const username = activeTab === "admin" ? "admin" : (employeeId.trim().toLowerCase() || "staff");

    try {
      const res = await api.post("/auth/login", {
        username,
        password: password.trim(),
      });

      const { access_token, role } = res.data;
      dataService.setCurrentRole(role);
      sessionStorage.setItem("plotji_auth_token", access_token);
      localStorage.setItem("plotji_auth_token", access_token);
      sessionStorage.setItem("plotji_admin_auth", "true");
      localStorage.setItem("plotji_admin_auth", "true");
      sessionStorage.setItem("plotji_admin_role", role);
      localStorage.setItem("plotji_admin_role", role);
      localStorage.setItem("plotji_admin_auth_time", new Date().toISOString());

      if (role === "admin") {
        toast.success("Welcome, Administrator! Full management & approval authority granted.");
      } else {
        toast.success(`Logged in as Staff (${employeeId || "Staff"}). Changes will be queued for Admin approval.`);
      }

      if (onLoginSuccess) onLoginSuccess(role);
    } catch (err) {
      setError(true);
      const detail = err.response?.data?.detail;
      if (err.response?.status === 429) {
        toast.error(detail || "Too many login attempts. Please wait 60 seconds.");
      } else if (err.response?.status === 401) {
        toast.error(detail || "Invalid credentials. Access denied.");
      } else if (!err.response) {
        toast.error("Unable to connect to authentication server. Please ensure the backend is running.");
      } else {
        toast.error(detail || "Authentication error. Access denied.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07131F] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden selection:bg-[#FF7A00] selection:text-white">
      {/* Ambient background decoration */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-[#FF7A00]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-[#0D3B66]/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none opacity-40" />

      {/* Main card */}
      <div className="relative w-full max-w-md">
        <div className="bg-[#0D233A]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl text-white">
          
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center mb-5">
              <div className="bg-white rounded-2xl p-2.5 shadow-md flex items-center justify-center">
                <img
                  src="/plotji-logo.png"
                  alt="PlotJi"
                  className="h-9 w-auto object-contain"
                />
              </div>
            </div>

            <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-white">
              PlotJi Command Center
            </h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-1.5 leading-relaxed">
              Jaipur Real Estate Intelligence · Staff & Executive Portal
            </p>
          </div>

          {/* Role Tab Selector */}
          <div className="grid grid-cols-2 p-1 bg-white/5 rounded-2xl border border-white/10 mb-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab("admin");
                setError(false);
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "admin"
                  ? "bg-[#FF7A00] text-white shadow-sm"
                  : "text-[#94A3B8] hover:text-white hover:bg-white/5"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Admin ID</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("employee");
                setError(false);
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "employee"
                  ? "bg-[#0D3B66] text-white shadow-sm border border-white/15"
                  : "text-[#94A3B8] hover:text-white hover:bg-white/5"
              }`}
            >
              <UserCheck className="h-4 w-4" />
              <span>Employee ID</span>
            </button>
          </div>

          {/* Role Description Notice */}
          <div className="mb-5 p-3 rounded-xl bg-white/5 border border-white/10 text-xs">
            {activeTab === "admin" ? (
              <p className="text-[#94A3B8] flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-[#FF7A00] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Admin Clearance:</strong> Full publishing rights, lead management, and approval queue authority.
                </span>
              </p>
            ) : (
              <p className="text-[#94A3B8] flex items-start gap-2">
                <BadgeAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Staff Clearance:</strong> Create & edit listings, area posts, and reviews. Submissions require Admin approval before going live.
                </span>
              </p>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTab === "employee" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                  Employee ID Code
                </label>
                <Input
                  type="text"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder="e.g. EMP-PLOTJI or Staff Code"
                  className="h-11 bg-white/5 border border-white/15 text-white placeholder:text-[#64748B] rounded-xl focus:border-[#FF7A00]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
                {activeTab === "admin" ? "Admin Master Passphrase" : "Employee Access Passphrase"}
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] pointer-events-none">
                  <Lock className="h-4 w-4" />
                </div>
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(false);
                  }}
                  autoFocus
                  placeholder={
                    activeTab === "admin"
                      ? "Enter Admin Passphrase"
                      : "Enter Employee Passphrase"
                  }
                  className={`pl-10 pr-11 h-12 bg-white/5 border text-white placeholder:text-[#64748B] rounded-xl focus:border-[#FF7A00] focus:ring-[#FF7A00]/20 transition-all ${
                    error ? "border-red-500 bg-red-500/10 text-red-200" : "border-white/15"
                  }`}
                  data-testid="admin-password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white transition-colors"
                  title={showPassword ? "Hide passphrase" : "Show passphrase"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {error && (
                <p className="text-xs text-red-400 mt-2 font-medium flex items-center gap-1">
                  <span>
                    {activeTab === "admin"
                      ? "Incorrect Admin credentials. Please verify your passphrase."
                      : "Incorrect Employee credentials. Please check your ID and passphrase."}
                  </span>
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={loading}
              className={`w-full h-12 font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 group text-sm cursor-pointer mt-2 ${
                activeTab === "admin"
                  ? "bg-[#FF7A00] hover:bg-[#e06c00] text-white"
                  : "bg-[#0D3B66] hover:bg-[#124b80] text-white border border-white/20"
              }`}
              data-testid="admin-login-submit"
            >
              {loading ? (
                <span className="inline-block animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <>
                  <span>
                    {activeTab === "admin" ? "Unlock as Admin" : "Sign In as Employee"}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </Button>
          </form>

          {/* Quick Tip / Security Note */}
          <div className="mt-7 pt-5 border-t border-white/10 text-center">
            <p className="text-[11px] text-[#64748B] flex items-center justify-center gap-1.5">
              <Sparkles className="h-3 w-3 text-[#FF7A00]" />
              Authorized PlotJi personnel only. Multi-role security active.
            </p>
          </div>
        </div>

        {/* Back to public website link */}
        <div className="text-center mt-6">
          <a
            href="/"
            className="text-xs text-[#94A3B8] hover:text-white transition-colors inline-flex items-center gap-1.5 font-medium"
          >
            &larr; Return to PlotJi Public Website
          </a>
        </div>
      </div>
    </div>
  );
}
