import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Wrench,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Search,
  Filter,
  RefreshCw,
  Edit3,
  Sliders,
  Sparkles,
  Power,
  Globe,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { pageStatusService } from "@/lib/pageStatusService";

export default function AdminPageStatus() {
  const [pages, setPages] = useState(() => pageStatusService.getAllPages());
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState("all"); // 'all' | 'live' | 'under_development'
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Edit custom notice modal
  const [editingPage, setEditingPage] = useState(null);
  const [editNotice, setEditNotice] = useState("");

  const refreshPages = () => {
    setPages(pageStatusService.getAllPages());
  };

  useEffect(() => {
    refreshPages();
    window.addEventListener("plotji_page_status_updated", refreshPages);
    return () =>
      window.removeEventListener("plotji_page_status_updated", refreshPages);
  }, []);

  const handleToggle = (pageId) => {
    const newStatus = pageStatusService.togglePageStatus(pageId);
    refreshPages();
    const p = pages.find((item) => item.id === pageId);
    if (newStatus === "under_development") {
      toast.warning(`'${p?.name || pageId}' is now set to Under Development`);
    } else {
      toast.success(`'${p?.name || pageId}' is now Live on site`);
    }
  };

  const handleSetAllLive = () => {
    if (
      !window.confirm(
        "Make all pages Live on the website? Any under-development screens will be deactivated."
      )
    )
      return;
    pageStatusService.resetAllToLive();
    refreshPages();
    toast.success("All website pages are now Live!");
  };

  const openEditNoticeModal = (page) => {
    setEditingPage(page);
    setEditNotice(page.customMessage || "");
  };

  const handleSaveNotice = () => {
    if (!editingPage) return;
    pageStatusService.setPageStatus(
      editingPage.id,
      editingPage.status,
      editNotice.trim()
    );
    refreshPages();
    toast.success(`Custom notice saved for '${editingPage.name}'`);
    setEditingPage(null);
  };

  const inDevCount = pages.filter((p) => p.status === "under_development").length;
  const liveCount = pages.filter((p) => p.status === "live").length;

  // Filtered pages
  const filteredPages = pages.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.path.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filterTab === "all" ||
      (filterTab === "live" && p.status === "live") ||
      (filterTab === "under_development" && p.status === "under_development");

    const matchesCategory =
      categoryFilter === "all" || p.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const categories = [
    "all",
    ...Array.from(new Set(pages.map((p) => p.category))),
  ];

  return (
    <div data-testid="admin-page-status-manager" className="space-y-6">
      {/* Top Banner / Headline */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1 rounded-lg bg-[#FF7A00]/10 text-[#FF7A00]">
              <Wrench className="h-5 w-5" />
            </span>
            <h1 className="font-heading text-2xl font-bold text-[#0D233A]">
              Page Visibility & Development Status
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Set any section or page of PlotJi to "Under Development" whenever you want to update it or keep it hidden from visitors.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {inDevCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleSetAllLive}
              className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-xs font-bold h-10"
            >
              <CheckCircle2 className="h-4 w-4 mr-1.5" />
              Make All Live
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={refreshPages}
            className="border-[#DED7CE] text-xs font-semibold h-10"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1" /> Refresh
          </Button>
        </div>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#E8E3DC] shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Total Managed Pages
            </p>
            <p className="font-heading text-3xl font-extrabold text-[#0D233A] mt-1">
              {pages.length}
            </p>
            <p className="text-[11px] text-[#94A3B8] mt-0.5">Across core, forms & tools</p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
            <Globe className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#E8E3DC] shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Live for Visitors
            </p>
            <p className="font-heading text-3xl font-extrabold text-emerald-600 mt-1">
              {liveCount}
            </p>
            <p className="text-[11px] text-[#94A3B8] mt-0.5">Active and fully visible</p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
        </div>

        <div
          className={`rounded-2xl p-5 border shadow-xs flex items-center justify-between transition-colors ${
            inDevCount > 0
              ? "bg-[#FFF9F5] border-[#FFD8BD]"
              : "bg-white border-[#E8E3DC]"
          }`}
        >
          <div>
            <p
              className={`text-xs font-bold uppercase tracking-wider ${
                inDevCount > 0 ? "text-[#FF7A00]" : "text-[#64748B]"
              }`}
            >
              Under Development
            </p>
            <p
              className={`font-heading text-3xl font-extrabold mt-1 ${
                inDevCount > 0 ? "text-[#FF7A00]" : "text-[#0D233A]"
              }`}
            >
              {inDevCount}
            </p>
            <p className="text-[11px] text-[#94A3B8] mt-0.5">
              {inDevCount > 0
                ? "Visitors see branded Coming Soon"
                : "No pages hidden"}
            </p>
          </div>
          <div
            className={`h-12 w-12 rounded-xl flex items-center justify-center ${
              inDevCount > 0
                ? "bg-[#FFF1E5] text-[#FF7A00] border border-[#FFD8BD]"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <Wrench className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#E8E3DC] shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-full md:w-auto">
          <button
            onClick={() => setFilterTab("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterTab === "all"
                ? "bg-white text-[#0D233A] shadow-xs"
                : "text-slate-600 hover:text-[#0D233A]"
            }`}
          >
            All Pages ({pages.length})
          </button>
          <button
            onClick={() => setFilterTab("live")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterTab === "live"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-emerald-700"
            }`}
          >
            Live ({liveCount})
          </button>
          <button
            onClick={() => setFilterTab("under_development")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterTab === "under_development"
                ? "bg-[#FF7A00] text-white shadow-xs"
                : "text-slate-600 hover:text-[#FF7A00]"
            }`}
          >
            Under Development ({inDevCount})
          </button>
        </div>

        {/* Category Pills & Search */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-1 overflow-x-auto max-w-xs sm:max-w-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                  categoryFilter === cat
                    ? "bg-[#0D233A] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat === "all" ? "All Categories" : cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-60">
            <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search page or path..."
              className="h-9 pl-9 text-xs rounded-xl bg-slate-50 border-[#E8E3DC]"
            />
          </div>
        </div>
      </div>

      {/* Pages Table */}
      <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-xs overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#FAF8F5] border-b border-[#E8E3DC]">
            <tr className="text-left text-xs font-bold text-[#64748B] uppercase tracking-wider">
              <th className="px-5 py-3.5">Page Name & Route</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Visitor Experience</th>
              <th className="px-4 py-3.5">Toggle Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0ECE6]">
            {filteredPages.map((p) => {
              const isDev = p.status === "under_development";
              return (
                <tr
                  key={p.id}
                  className={`transition-colors ${
                    isDev ? "bg-[#FFFBF7]/80 hover:bg-[#FFF8F0]" : "hover:bg-[#FAF8F5]/60"
                  }`}
                >
                  {/* Name & Route */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isDev
                            ? "bg-[#FFF1E5] text-[#FF7A00] border border-[#FFD8BD]"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {isDev ? (
                          <Wrench className="h-4.5 w-4.5" />
                        ) : (
                          <Globe className="h-4.5 w-4.5" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-[#0D233A] text-sm">
                            {p.name}
                          </p>
                          {isDev && (
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-[#FFF1E5] text-[#FF7A00] border border-[#FFD8BD]">
                              In Dev
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">
                          {p.path}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-4 py-4">
                    <Badge
                      variant="outline"
                      className="bg-slate-50 text-slate-700 border-slate-200 text-xs font-medium"
                    >
                      {p.category}
                    </Badge>
                  </td>

                  {/* Visitor Experience Status */}
                  <td className="px-4 py-4">
                    {isDev ? (
                      <div>
                        <div className="flex items-center gap-1.5 text-[#FF7A00]">
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                          <span className="text-xs font-bold">
                            Under Development Screen
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                          {p.customMessage
                            ? `Custom: "${p.customMessage}"`
                            : "Shows default PlotJi Coming Soon message"}
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-emerald-700">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span className="text-xs font-bold">Live & Fully Accessible</span>
                      </div>
                    )}
                  </td>

                  {/* Toggle Switch */}
                  <td className="px-4 py-4">
                    <button
                      onClick={() => handleToggle(p.id)}
                      className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isDev ? "bg-[#FF7A00]" : "bg-emerald-500"
                      }`}
                      title={isDev ? "Click to make Live" : "Click to mark Under Development"}
                    >
                      <span
                        className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out flex items-center justify-center ${
                          isDev ? "translate-x-7" : "translate-x-0"
                        }`}
                      >
                        {isDev ? (
                          <Wrench className="h-3 w-3 text-[#FF7A00]" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        )}
                      </span>
                    </button>
                    <span className="text-[11px] text-slate-500 ml-2 font-medium">
                      {isDev ? "In Dev" : "Live"}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditNoticeModal(p)}
                        className="h-8 px-2.5 text-xs text-slate-600 hover:text-[#0D233A] hover:bg-slate-100"
                        title="Customize message for visitors"
                      >
                        <Edit3 className="h-3.5 w-3.5 mr-1 text-[#FF7A00]" />
                        Notice
                      </Button>

                      <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2.5 text-xs text-slate-600 hover:text-[#FF7A00] hover:bg-slate-100"
                      >
                        <Link to={p.path} target="_blank">
                          <Eye className="h-3.5 w-3.5 mr-1" />
                          Preview
                        </Link>
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {filteredPages.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-slate-500">
                  <p className="font-semibold text-sm">No pages matched your search.</p>
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => {
                      setSearch("");
                      setFilterTab("all");
                      setCategoryFilter("all");
                    }}
                    className="text-xs text-[#FF7A00] mt-1"
                  >
                    Clear filters
                  </Button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Custom Notice Dialog */}
      <Dialog open={!!editingPage} onOpenChange={(open) => !open && setEditingPage(null)}>
        <DialogContent className="sm:max-w-md bg-white rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold text-[#0D233A] flex items-center gap-2">
              <Edit3 className="h-4 w-4 text-[#FF7A00]" />
              Custom Notice for {editingPage?.name}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs font-bold text-[#0D233A]">Page Route</Label>
              <p className="text-xs text-slate-500 font-mono mt-0.5">{editingPage?.path}</p>
            </div>

            <div>
              <Label className="text-xs font-bold text-[#0D233A]">
                Custom Message for Visitors (Optional)
              </Label>
              <Textarea
                rows={4}
                value={editNotice}
                onChange={(e) => setEditNotice(e.target.value)}
                placeholder="e.g. We are currently curating brand new 2026 JDA approved listings for this section. Please WhatsApp our team for immediate details..."
                className="mt-1.5 text-xs rounded-xl border-[#D8D2C9] bg-white"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                If left blank, the standard PlotJi Coming Soon message will be displayed.
              </p>
            </div>
          </div>

          <DialogFooter className="flex flex-row items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditingPage(null)}
              className="rounded-xl border-[#D8D2C9] text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSaveNotice}
              className="bg-[#FF7A00] hover:bg-[#E56E00] text-white rounded-xl text-xs font-bold"
            >
              Save Notice
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
