import React, { useState, useEffect } from "react";
import { Routes, Route, NavLink, Link } from "react-router-dom";
import { Toaster, toast } from "sonner";
import {
  LayoutDashboard,
  MapPin,
  Building2,
  TrainFront,
  FileText,
  Inbox,
  ExternalLink,
  RefreshCw,
  Sparkles,
  MessageSquareQuote,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  UserCheck,
  Clock,
  CheckSquare,
  Wrench,
} from "lucide-react";
import { api } from "@/lib/api";
import { dataService } from "@/lib/dataService";
import { getLocalLeads } from "@/lib/leadService";
import { pageStatusService } from "@/lib/pageStatusService";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminAreas from "@/pages/admin/AdminAreas";
import AdminProperties from "@/pages/admin/AdminProperties";
import AdminPropertyForm from "@/pages/admin/AdminPropertyForm";
import AdminInfrastructure from "@/pages/admin/AdminInfrastructure";
import AdminResearch from "@/pages/admin/AdminResearch";
import AdminEnquiries from "@/pages/admin/AdminEnquiries";
import AdminReviews from "@/pages/admin/AdminReviews";
import AdminApprovals from "@/pages/admin/AdminApprovals";
import AdminPageStatus from "@/pages/admin/AdminPageStatus";
import AdminLogin from "@/pages/admin/AdminLogin";

export default function AdminLayout() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return (
      sessionStorage.getItem("plotji_admin_auth") === "true" ||
      localStorage.getItem("plotji_admin_auth") === "true"
    );
  });
  const [role, setRole] = useState(() => dataService.getCurrentRole());
  const [reseeding, setReseeding] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [newLeadsCount, setNewLeadsCount] = useState(0);
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState(0);
  const [inDevPagesCount, setInDevPagesCount] = useState(() =>
    pageStatusService.getUnderDevelopmentCount()
  );

  // Update lead and approval badge counts in real time
  const updateBadges = () => {
    try {
      const leads = getLocalLeads();
      const count = leads.filter(
        (l) => (l.status || "new").toLowerCase() === "new"
      ).length;
      setNewLeadsCount(count);

      const pending = dataService.getPendingApprovals();
      setPendingApprovalsCount(pending.total);

      setInDevPagesCount(pageStatusService.getUnderDevelopmentCount());

      setRole(dataService.getCurrentRole());
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      updateBadges();
      const onSyncEvent = () => updateBadges();
      window.addEventListener("plotji_new_lead", onSyncEvent);
      window.addEventListener("plotji_data_updated", onSyncEvent);
      window.addEventListener("plotji_page_status_updated", onSyncEvent);
      return () => {
        window.removeEventListener("plotji_new_lead", onSyncEvent);
        window.removeEventListener("plotji_data_updated", onSyncEvent);
        window.removeEventListener("plotji_page_status_updated", onSyncEvent);
      };
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out of the admin panel?")) {
      sessionStorage.removeItem("plotji_auth_token");
      sessionStorage.removeItem("plotji_admin_auth");
      sessionStorage.removeItem("plotji_admin_role");
      localStorage.removeItem("plotji_auth_token");
      localStorage.removeItem("plotji_admin_auth");
      localStorage.removeItem("plotji_admin_role");
      setIsAuthenticated(false);
      toast.info("Logged out of management portal");
    }
  };

  const handleReseed = async () => {
    if (
      !window.confirm(
        "Reset & populate store with all 11 verified Jaipur properties, areas, infrastructure & sample leads?"
      )
    )
      return;
    setReseeding(true);
    try {
      await api.post("/reseed");
      dataService.reseedAll();
      toast.success("Database successfully loaded with all 11 properties & catalysts!");
      setTimeout(() => {
        window.location.reload();
      }, 800);
    } catch (e) {
      dataService.reseedAll();
      toast.success("Store reset and reseeded with verified properties!");
      setTimeout(() => {
        window.location.reload();
      }, 800);
    } finally {
      setReseeding(false);
    }
  };

  // Password Gate
  if (!isAuthenticated) {
    return (
      <>
        <Toaster position="top-right" richColors />
        <AdminLogin
          onLoginSuccess={(detectedRole) => {
            setIsAuthenticated(true);
            setRole(detectedRole || dataService.getCurrentRole());
          }}
        />
      </>
    );
  }

  // Build navigation items based on current role
  const navLinks = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    ...(role === "admin"
      ? [
          {
            to: "/admin/approvals",
            label: "Approvals",
            icon: ShieldCheck,
            badge: pendingApprovalsCount > 0 ? `${pendingApprovalsCount} pending` : null,
            badgeColor: "bg-[#FF7A00]",
          },
        ]
      : []),
    { to: "/admin/properties", label: "Properties & Plots", icon: Building2 },
    {
      to: "/admin/enquiries",
      label: "Enquiries & Leads",
      icon: Inbox,
      badge: newLeadsCount > 0 ? `${newLeadsCount} new` : null,
      badgeColor: "bg-red-500",
    },
    { to: "/admin/reviews", label: "Client Reviews", icon: MessageSquareQuote },
    { to: "/admin/areas", label: "Jaipur Areas", icon: MapPin },
    { to: "/admin/infrastructure", label: "Infrastructure", icon: TrainFront },
    { to: "/admin/research", label: "Research & Reports", icon: FileText },
    {
      to: "/admin/page-status",
      label: "Page Status",
      icon: Wrench,
      badge: inDevPagesCount > 0 ? `${inDevPagesCount} in dev` : null,
      badgeColor: "bg-[#FF7A00]",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col md:flex-row" data-testid="admin-layout">
      <Toaster position="top-right" richColors />

      {/* Mobile Top Header */}
      <div className="md:hidden bg-[#0A1927] text-white px-4 py-3 flex items-center justify-between border-b border-[#162D42]">
        <div className="flex items-center gap-2.5">
          <div className="bg-white rounded-lg p-1.5 shadow-xs">
            <img
              src="/plotji-logo.png"
              alt="PlotJi"
              className="h-6 w-auto object-contain"
            />
          </div>
          <div>
            <span className="font-heading font-bold text-white text-sm block">
              PlotJi Admin
            </span>
            <span className="text-[10px] text-[#FF7A00] font-semibold uppercase tracking-wider block">
              {role === "admin" ? "Admin Authority" : "Employee Portal"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="p-2 text-white/80 hover:text-white rounded-lg hover:bg-white/10"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="md:hidden bg-[#0A1927] border-b border-[#162D42] text-white p-4 space-y-2">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={() => setMobileNavOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-[#FF7A00] text-white shadow-sm"
                    : "text-[#94A3B8] hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <div className="flex items-center gap-3">
                <l.icon className="h-4 w-4 shrink-0" />
                <span>{l.label}</span>
              </div>
              {l.badge && (
                <span className={`${l.badgeColor || "bg-red-500"} text-white text-[10px] font-bold px-2 py-0.5 rounded-full`}>
                  {l.badge}
                </span>
              )}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-white/10 flex items-center justify-between">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-xs text-red-400 hover:text-red-300 py-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Log Out ({role})</span>
            </button>
            <Link
              to="/"
              target="_blank"
              className="text-xs text-[#94A3B8] hover:text-white flex items-center gap-1"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Live Website</span>
            </Link>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 bg-[#0A1927] text-white flex-col border-r border-[#162D42]">
        <div className="h-20 flex items-center px-6 border-b border-white/10">
          <Link to="/" className="flex items-center gap-3">
            <div className="bg-white rounded-xl px-2.5 py-1.5 shadow-sm">
              <img
                src="/plotji-logo.png"
                alt="PlotJi"
                className="h-7 w-auto object-contain"
              />
            </div>
            <div>
              <span className="font-heading font-bold text-white text-base tracking-tight block">
                PlotJi Admin
              </span>
              <span className="text-[10px] text-[#FF7A00] uppercase font-bold tracking-wider block">
                {role === "admin" ? "Super Admin" : "Employee Mode"}
              </span>
            </div>
          </Link>
        </div>

        {/* Role Indicator Card */}
        <div className="mx-3 mt-4 p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {role === "admin" ? (
              <div className="h-7 w-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="h-4 w-4" />
              </div>
            ) : (
              <div className="h-7 w-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <UserCheck className="h-4 w-4" />
              </div>
            )}
            <div>
              <p className="text-xs font-bold text-white leading-none">
                {role === "admin" ? "Administrator" : "Employee ID"}
              </p>
              <p className="text-[10px] text-slate-400 mt-1 leading-none">
                {role === "admin" ? "Approval Authority" : "Requires Approval"}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-4 space-y-1 px-3">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              data-testid={`admin-nav-${l.label.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-[#FF7A00] text-white shadow-sm"
                    : "text-[#94A3B8] hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <div className="flex items-center gap-3">
                <l.icon className="h-4 w-4 shrink-0" />
                <span>{l.label}</span>
              </div>
              {l.badge && (
                <span className={`${l.badgeColor || "bg-red-500"} text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-xs`}>
                  {l.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Reseed, Live Preview & Logout Box */}
        <div className="p-4 border-t border-white/10 space-y-2">
          {role === "admin" && (
            <button
              onClick={handleReseed}
              disabled={reseeding}
              className="w-full flex items-center justify-start gap-2 text-xs font-bold text-white bg-white/10 hover:bg-[#FF7A00] rounded-xl p-2.5 transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${reseeding ? "animate-spin" : ""}`} />
              <span>{reseeding ? "Reseeding..." : "Reseed 11 Properties"}</span>
            </button>
          )}

          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-start gap-2 text-xs text-[#94A3B8] hover:text-white px-2 py-1.5 transition-colors"
            data-testid="admin-view-site-link"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>View Live Website</span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-start gap-2 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl px-2 py-2 transition-colors cursor-pointer"
            data-testid="admin-logout-btn"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out ({role})</span>
          </button>
        </div>
      </aside>

      {/* Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Admin Topbar */}
        <header className="h-16 bg-white border-b border-[#E8E3DC] px-4 md:px-8 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#0D233A] hidden sm:inline">
                System Operational · Jaipur Real Estate Intelligence
              </span>
              <span className="text-xs font-semibold text-[#0D233A] sm:hidden">
                PlotJi Portal
              </span>
            </div>

            {/* Role Chip */}
            {role === "admin" ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                <ShieldCheck className="h-3 w-3 text-emerald-600" />
                Super Admin
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                <UserCheck className="h-3 w-3 text-amber-600" />
                Employee Mode (Approval Required)
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            {role === "admin" && pendingApprovalsCount > 0 && (
              <Link
                to="/admin/approvals"
                className="text-xs font-bold text-[#FF7A00] bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg border border-orange-200 flex items-center gap-1.5 transition-colors"
              >
                <Clock className="h-3.5 w-3.5 text-[#FF7A00]" />
                <span>{pendingApprovalsCount} to Approve</span>
              </Link>
            )}

            <Link
              to="/opportunities"
              target="_blank"
              className="text-xs font-bold text-slate-700 hover:text-[#FF7A00] flex items-center gap-1"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FF7A00]" />
              <span className="hidden sm:inline">Live Catalog &rarr;</span>
            </Link>

            <div className="h-4 w-[1px] bg-slate-200 hidden sm:block" />

            <button
              onClick={handleLogout}
              className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 transition-colors py-1 px-2 rounded-lg hover:bg-slate-100 cursor-pointer"
              title="End session"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
            <Routes>
              <Route index element={<AdminDashboard />} />
              <Route path="approvals" element={<AdminApprovals />} />
              <Route path="properties/new" element={<AdminPropertyForm />} />
              <Route path="properties/:id/edit" element={<AdminPropertyForm />} />
              <Route path="properties" element={<AdminProperties />} />
              <Route path="enquiries" element={<AdminEnquiries />} />
              <Route path="reviews" element={<AdminReviews />} />
              <Route path="areas" element={<AdminAreas />} />
              <Route path="infrastructure" element={<AdminInfrastructure />} />
              <Route path="research" element={<AdminResearch />} />
              <Route path="page-status" element={<AdminPageStatus />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}
