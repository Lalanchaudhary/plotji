import React, { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { fetchAllLeads, updateLeadStatus, deleteLead } from "@/lib/leadService";
import { Trash2, Inbox, Phone, Mail, Clock, RefreshCw } from "lucide-react";

const STATUS_COLORS = {
  new: "bg-amber-100 text-amber-800 border-amber-300",
  contacted: "bg-blue-100 text-blue-800 border-blue-300",
  closed: "bg-slate-100 text-slate-700 border-slate-300",
};

export default function AdminEnquiries() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const all = await fetchAllLeads();
      if (filter === "all") {
        setItems(all);
      } else {
        setItems(all.filter((item) => (item.status || "new").toLowerCase() === filter.toLowerCase()));
      }
    } catch (e) {
      console.error("Failed to load leads", e);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();

    const handleNewLead = () => {
      load();
    };
    window.addEventListener("plotji_new_lead", handleNewLead);
    return () => window.removeEventListener("plotji_new_lead", handleNewLead);
  }, [load]);

  const handleStatusChange = async (e, status) => {
    try {
      await updateLeadStatus(e.id, status);
      toast.success(`Marked as ${status}`);
      load();
    } catch (err) {
      toast.error("Update failed");
    }
  };

  const handleRemove = async (e) => {
    if (!window.confirm(`Delete enquiry from ${e.name}?`)) return;
    try {
      await deleteLead(e.id);
      toast.success("Enquiry deleted");
      load();
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  return (
    <div data-testid="admin-enquiries-page" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0D233A]">
            Enquiries & Leads Hub
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            Real-time recorded customer leads from Buy, Sell, Rent, Loans and Consulting forms.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={load}
            disabled={loading}
            className="h-10 border-[#DED7CE] text-xs font-semibold"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>

          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger
              data-testid="admin-enquiries-filter-select"
              className="w-40 h-10 rounded-lg bg-white border-[#DED7CE] text-xs font-semibold"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="new">New leads</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        {!loading && items.length === 0 && (
          <div
            className="rounded-2xl border border-[#E8E3DC] bg-white p-12 text-center text-sm text-[#64748B] flex flex-col items-center shadow-xs"
            data-testid="admin-enquiries-empty"
          >
            <Inbox className="h-10 w-10 mb-3 text-[#94A3B8]" />
            <p className="font-bold text-[#0D233A]">No enquiries found</p>
            <p className="text-xs text-[#94A3B8] mt-1">
              {filter !== "all" ? `No leads with status "${filter}".` : "Submissions will appear here in real-time."}
            </p>
          </div>
        )}

        {items.map((e) => (
          <div
            key={e.id}
            className="rounded-2xl border border-[#E8E3DC] bg-white p-5 sm:p-6 shadow-xs hover:shadow-md transition-all space-y-4"
            data-testid={`admin-enquiry-${e.id}`}
          >
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-heading text-base font-bold text-[#0D233A]">
                    {e.name}
                  </p>
                  <Badge variant="outline" className={STATUS_COLORS[e.status || "new"]}>
                    {(e.status || "new").toUpperCase()}
                  </Badge>
                  <Badge variant="outline" className="text-[11px] text-[#0D3B66] bg-[#EDF3F8] border-[#CADCE9]">
                    {e.category}
                  </Badge>
                  {e.budget && (
                    <Badge variant="outline" className="text-[11px] text-[#FF7A00] bg-[#FFF3EB] border-[#FFE0CC]">
                      {e.budget}
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
                  {e.phone && (
                    <a
                      href={`tel:${e.phone}`}
                      className="flex items-center gap-1 text-[#0D233A] font-semibold hover:text-[#FF7A00]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#FF7A00]" />
                      {e.phone}
                    </a>
                  )}
                  {e.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" />
                      {e.email}
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-[#94A3B8]">
                    <Clock className="h-3.5 w-3.5" />
                    {e.created_at}
                  </span>
                </div>

                {e.message && (
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE6E0] text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {e.message}
                  </div>
                )}

                {e.source_page && (
                  <p className="text-[11px] text-[#94A3B8]">
                    Submitted via: <span className="font-mono text-[#64748B]">{e.source_page}</span>
                  </p>
                )}
              </div>

              {/* Status Switcher & Call Button */}
              <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0">
                {e.phone && (
                  <a
                    href={`tel:${e.phone}`}
                    className="inline-flex items-center gap-1.5 bg-[#FFF3EB] hover:bg-[#FFE0CC] text-[#FF7A00] font-bold text-xs h-9 px-3.5 rounded-lg border border-[#FFE0CC] transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                )}

                <Select
                  value={e.status || "new"}
                  onValueChange={(v) => handleStatusChange(e, v)}
                >
                  <SelectTrigger
                    data-testid={`admin-enquiry-status-${e.id}`}
                    className="w-32 h-9 rounded-lg border-[#DED7CE] text-xs font-semibold bg-white"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemove(e)}
                  data-testid={`admin-enquiry-delete-${e.id}`}
                  className="h-9 w-9 text-[#B42318] hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
