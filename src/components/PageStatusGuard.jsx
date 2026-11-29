import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { pageStatusService } from "@/lib/pageStatusService";
import UnderDevelopmentPage from "@/components/UnderDevelopmentPage";
import { Wrench, Eye, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const PageStatusGuard = ({ pageId, children, customTitle }) => {
  const location = useLocation();

  // Version counter to trigger re-render on broadcast event or storage change
  const [, setSyncVersion] = useState(0);

  // Admin toggle to view either the live content or the visitor under-development screen
  const [adminBypassView, setAdminBypassView] = useState(false);

  useEffect(() => {
    const handleSync = () => setSyncVersion((v) => v + 1);
    window.addEventListener("plotji_page_status_updated", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("plotji_page_status_updated", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // When location changes, reset adminBypassView so each page starts fresh
  useEffect(() => {
    setAdminBypassView(false);
  }, [location.pathname]);

  const isAdmin =
    typeof window !== "undefined" &&
    (sessionStorage.getItem("plotji_admin_auth") === "true" ||
      localStorage.getItem("plotji_admin_auth") === "true");

  // Always compute directly from service for the current pageId so stale state never bleeds between routes
  const isUnderDev = Boolean(pageId && pageStatusService.isUnderDevelopment(pageId));

  const handleMakeLiveNow = () => {
    pageStatusService.setPageStatus(pageId, "live");
    setSyncVersion((v) => v + 1);
    toast.success(`Page '${pageId}' is now live for all visitors!`);
  };

  // If page is live, render normal children
  if (!isUnderDev) {
    return <>{children}</>;
  }

  // If page is under development and visitor is not admin, show UnderDevelopmentPage
  if (!isAdmin) {
    return <UnderDevelopmentPage pageId={pageId} customTitle={customTitle} />;
  }

  // If admin is viewing, provide preview toggle banner
  return (
    <div className="relative">
      {/* Sticky Admin Preview Bar */}
      <div className="sticky top-16 md:top-20 z-40 bg-[#0D233A] text-white border-b-2 border-[#FF7A00] px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded bg-[#FF7A00] text-white">
            <Wrench className="h-3.5 w-3.5" />
          </span>
          <span className="font-bold text-[#FF7A00] uppercase tracking-wider">
            Admin Preview:
          </span>
          <span className="text-slate-200">
            This section ({pageId}) is currently <strong>Under Development</strong> for regular visitors.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAdminBypassView(!adminBypassView)}
            className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="h-3 w-3 text-[#FF7A00]" />
            <span>{adminBypassView ? "Preview Visitor View" : "View Actual Content"}</span>
          </button>

          <button
            onClick={handleMakeLiveNow}
            className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors flex items-center gap-1 cursor-pointer"
          >
            <CheckCircle2 className="h-3 w-3" />
            <span>Make Live</span>
          </button>

          <Link
            to="/admin/page-status"
            className="px-2.5 py-1 rounded bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold transition-colors cursor-pointer"
          >
            Manage Status &rarr;
          </Link>
        </div>
      </div>

      {adminBypassView ? (
        <>{children}</>
      ) : (
        <UnderDevelopmentPage pageId={pageId} customTitle={customTitle} />
      )}
    </div>
  );
};

export default PageStatusGuard;
