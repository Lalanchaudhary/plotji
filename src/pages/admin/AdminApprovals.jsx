import React, { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { dataService } from "@/lib/dataService";
import { fmtINR } from "@/lib/api";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  Building2,
  MapPin,
  TrainFront,
  FileText,
  MessageSquareQuote,
  Eye,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

export default function AdminApprovals() {
  const [data, setData] = useState(() => dataService.getPendingApprovals());
  const [activeTab, setActiveTab] = useState("all");
  const [previewItem, setPreviewItem] = useState(null);
  const [rejectingItem, setRejectingItem] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [previewImages, setPreviewImages] = useState([]);

  const loadPending = useCallback(async () => {
    const local = dataService.getPendingApprovals();
    try {
      const response = await api.get("/properties", {
        params: { include_unpublished: true, approval_status: "pending" },
      });
      const serverProperties = (Array.isArray(response.data) ? response.data : [])
        .filter((property) => property.approval_status === "pending")
        .map((property) => ({ ...property, entityType: "properties", entityLabel: "Property Listing" }));
      const merged = new Map(local.properties.map((property) => [property.id, property]));
      serverProperties.forEach((property) => merged.set(property.id, property));
      const properties = Array.from(merged.values());
      const all = [...properties, ...local.areas, ...local.infrastructure, ...local.research, ...local.reviews];
      setData({
        ...local,
        properties,
        all,
        total: all.length,
      });
    } catch (error) {
      setData(local);
    }
  }, []);

  useEffect(() => {
    loadPending();
    const handleSync = (e) => {
      if (e?.detail?.entity === "approvals" || e?.detail?.entity === "all") {
        loadPending();
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, [loadPending]);

  useEffect(() => {
    let cancelled = false;
    const objectUrls = [];
    const images = previewItem?.images || [];
    if (!images.length) {
      setPreviewImages([]);
      return undefined;
    }
    Promise.all(images.map((image) => api.get(image, { responseType: "blob" })))
      .then((responses) => {
        if (cancelled) return;
        const urls = responses.map((response) => URL.createObjectURL(response.data));
        objectUrls.push(...urls);
        setPreviewImages(urls);
      })
      .catch(() => {
        if (!cancelled) setPreviewImages([]);
      });
    return () => {
      cancelled = true;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewItem]);

  const handleApprove = async (item) => {
    if (!window.confirm(`Approve and publish "${item.title || item.name}" to the live website?`)) return;
    setActionLoading(true);
    try {
      if (item.entityType === "properties") {
        await api.patch(`/properties/${item.id}/approval`, { approval_status: "approved" });
      }
      const res = dataService.approveItem(item.entityType, item.id);
      if (res) {
        toast.success(`Approved! "${item.title || item.name}" is now live on the website.`);
        loadPending();
        if (previewItem?.id === item.id) setPreviewItem(null);
      } else {
        toast.error("Approval action failed.");
      }
    } catch (e) {
      toast.error(e.response?.data?.detail || "Error approving item.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectingItem) return;
    setActionLoading(true);
    try {
      if (rejectingItem.entityType === "properties") {
        await api.patch(`/properties/${rejectingItem.id}/approval`, {
          approval_status: "rejected",
          review_notes: rejectReason,
        });
      }
      dataService.rejectItem(rejectingItem.entityType, rejectingItem.id, rejectReason);
      toast.info(`Rejected "${rejectingItem.title || rejectingItem.name}". It will remain unpublished.`);
      setRejectingItem(null);
      setRejectReason("");
      loadPending();
      if (previewItem?.id === rejectingItem.id) setPreviewItem(null);
    } catch (e) {
      toast.error(e.response?.data?.detail || "Error rejecting item.");
    } finally {
      setActionLoading(false);
    }
  };

  // Filter items according to active tab
  let displayList = [];
  if (activeTab === "all") displayList = data.all;
  else if (activeTab === "properties") displayList = data.properties;
  else if (activeTab === "areas") displayList = data.areas;
  else if (activeTab === "infrastructure") displayList = data.infrastructure;
  else if (activeTab === "research") displayList = data.research;
  else if (activeTab === "reviews") displayList = data.reviews;
  const needsApartmentLink = (item) => item.property_type === "Flat"
    && item.details?.building_type === "High Rise"
    && !item.details?.apartment_id;

  const getEntityIcon = (type) => {
    switch (type) {
      case "properties":
        return <Building2 className="h-4 w-4 text-[#FF7A00]" />;
      case "areas":
        return <MapPin className="h-4 w-4 text-emerald-600" />;
      case "infrastructure":
        return <TrainFront className="h-4 w-4 text-blue-600" />;
      case "research":
        return <FileText className="h-4 w-4 text-purple-600" />;
      case "reviews":
        return <MessageSquareQuote className="h-4 w-4 text-amber-600" />;
      default:
        return <Building2 className="h-4 w-4 text-slate-500" />;
    }
  };

  return (
    <div data-testid="admin-approvals-page" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-bold text-[#0D233A]">
              Content Approvals & Moderation
            </h1>
            <span className="bg-amber-100 text-amber-800 border border-amber-300 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {data.total} Pending Review
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            Only items approved by an Admin here are published live on the public website.
          </p>
        </div>
      </div>

      {/* Overview Metric Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <button
          onClick={() => setActiveTab("all")}
          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
            activeTab === "all"
              ? "bg-[#0D233A] text-white border-[#0D233A] shadow-sm"
              : "bg-white text-slate-700 border-[#E8E3DC] hover:border-slate-300"
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider opacity-80">All Pending</div>
          <div className="font-heading text-xl font-bold mt-1">{data.total}</div>
        </button>

        <button
          onClick={() => setActiveTab("properties")}
          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
            activeTab === "properties"
              ? "bg-[#FF7A00] text-white border-[#FF7A00] shadow-sm"
              : "bg-white text-slate-700 border-[#E8E3DC] hover:border-slate-300"
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider opacity-80">Properties</div>
          <div className="font-heading text-xl font-bold mt-1">{data.properties.length}</div>
        </button>

        <button
          onClick={() => setActiveTab("areas")}
          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
            activeTab === "areas"
              ? "bg-[#0D3B66] text-white border-[#0D3B66] shadow-sm"
              : "bg-white text-slate-700 border-[#E8E3DC] hover:border-slate-300"
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider opacity-80">Areas</div>
          <div className="font-heading text-xl font-bold mt-1">{data.areas.length}</div>
        </button>

        <button
          onClick={() => setActiveTab("infrastructure")}
          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
            activeTab === "infrastructure"
              ? "bg-[#0D3B66] text-white border-[#0D3B66] shadow-sm"
              : "bg-white text-slate-700 border-[#E8E3DC] hover:border-slate-300"
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider opacity-80">Infrastructure</div>
          <div className="font-heading text-xl font-bold mt-1">{data.infrastructure.length}</div>
        </button>

        <button
          onClick={() => setActiveTab("research")}
          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
            activeTab === "research"
              ? "bg-[#0D3B66] text-white border-[#0D3B66] shadow-sm"
              : "bg-white text-slate-700 border-[#E8E3DC] hover:border-slate-300"
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider opacity-80">Research</div>
          <div className="font-heading text-xl font-bold mt-1">{data.research.length}</div>
        </button>

        <button
          onClick={() => setActiveTab("reviews")}
          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
            activeTab === "reviews"
              ? "bg-[#0D3B66] text-white border-[#0D3B66] shadow-sm"
              : "bg-white text-slate-700 border-[#E8E3DC] hover:border-slate-300"
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider opacity-80">Reviews</div>
          <div className="font-heading text-xl font-bold mt-1">{data.reviews.length}</div>
        </button>
      </div>

      {/* Main List */}
      <div className="rounded-2xl border border-[#E8E3DC] bg-white overflow-hidden shadow-2xs">
        {displayList.length === 0 ? (
          <div className="p-12 text-center">
            <div className="h-12 w-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="font-heading text-lg font-bold text-[#0D233A]">
              All Caught Up!
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              There are no pending submissions from employees waiting for approval in this category.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#FAF8F5] border-b border-[#E8E3DC]">
                <tr>
                  <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-left">Entity & Details</th>
                  <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-left">Category</th>
                  <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-left">Submitted By</th>
                  <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-center">Status</th>
                  <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-right">Review Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayList.map((item) => (
                  <tr key={`${item.entityType}-${item.id}`} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 shrink-0 mt-0.5">
                          {getEntityIcon(item.entityType)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[#0D233A] truncate max-w-md">
                            {item.title || item.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {item.locality || item.location || item.tagline || item.quote || item.category || "New Entry"}
                            {item.price ? ` · ${fmtINR(item.price)}` : ""}
                          </p>
                          {item.broker_submission?.apartment_name_pending && (
                            <p className="mt-1 text-xs font-semibold text-amber-700">
                              Apartment to create: {item.broker_submission.apartment_name_pending}
                            </p>
                          )}
                          {needsApartmentLink(item) && (
                            <a className="mt-1 inline-block text-xs font-semibold text-[#D96800] underline" href="/admin/properties">
                              Add apartment details and link before approval
                            </a>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <Badge variant="outline" className="text-xs bg-slate-50 font-medium">
                        {item.entityLabel}
                      </Badge>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5 font-medium text-[#0D233A]">
                        <UserCheck className="h-3.5 w-3.5 text-blue-600" />
                        <span>{item.broker_submission?.contact_name || item.submitted_by || "Employee"}</span>
                      </div>
                      {item.broker_submission?.contact_phone && (
                        <span className="block text-[11px] text-slate-500">{item.broker_submission.contact_phone}</span>
                      )}
                      {item.broker_submission?.contact_type && (
                        <span className="block text-[11px] text-slate-500">{item.broker_submission.contact_type}</span>
                      )}
                      <span className="text-[11px] text-slate-400">
                        {item.submitted_at
                          ? new Date(item.submitted_at).toLocaleDateString("en-IN", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Recently"}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                        <Clock className="h-3 w-3" />
                        Pending Approval
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="flex justify-end items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPreviewItem(item)}
                          className="h-8 text-xs font-semibold rounded-lg text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5 mr-1" />
                          Inspect
                        </Button>

                        <Button
                          size="sm"
                          disabled={actionLoading || needsApartmentLink(item)}
                          onClick={() => handleApprove(item)}
                          className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                          Approve & Publish
                        </Button>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setRejectingItem(item);
                            setRejectReason("");
                          }}
                          className="h-8 text-xs text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg"
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inspect / Quick Preview Modal */}
      {previewItem && (
        <Dialog open={!!previewItem} onOpenChange={() => setPreviewItem(null)}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-white rounded-2xl p-6">
            <DialogHeader>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                {getEntityIcon(previewItem.entityType)}
                <span>{previewItem.entityLabel} Inspection</span>
              </div>
              <DialogTitle className="font-heading text-xl text-[#0D233A] mt-1">
                {previewItem.title || previewItem.name}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Submitted by {previewItem.submitted_by || "Employee"} on{" "}
                {new Date(previewItem.submitted_at || previewItem.created_at).toLocaleString("en-IN")}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 text-xs mt-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              {previewItem.price && (
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="font-bold text-slate-600">Asking Price:</span>
                  <span className="font-bold text-[#0D233A]">{fmtINR(previewItem.price)}</span>
                </div>
              )}

              {previewItem.location && (
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="font-bold text-slate-600">Location:</span>
                  <span className="text-slate-800">{previewItem.location}</span>
                </div>
              )}

              {previewItem.property_type && (
                <div className="flex justify-between py-1 border-b border-slate-200">
                  <span className="font-bold text-slate-600">Property Type:</span>
                  <span className="text-slate-800">{previewItem.property_type}</span>
                </div>
              )}

              {previewItem.property_type && previewItem.details && Object.keys(previewItem.details).length > 0 && (
                <div className="border-b border-slate-200 py-2">
                  <p className="mb-2 font-bold text-slate-700">{previewItem.property_type} details</p>
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-lg border border-slate-200 bg-white p-3">
                    {Object.entries(previewItem.details)
                      .filter(([key, value]) => key !== "apartment_id" && value !== null && value !== "" && value !== undefined)
                      .map(([key, value]) => (
                        <div key={key} className="min-w-0">
                          <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{key.replace(/_/g, " ")}</dt>
                          <dd className="break-words font-medium text-slate-800">{Array.isArray(value) ? value.join(", ") : String(value)}</dd>
                        </div>
                      ))}
                  </dl>
                </div>
              )}

              {previewItem.quote && (
                <div className="py-1 border-b border-slate-200">
                  <span className="font-bold text-slate-600 block mb-1">Review Quote:</span>
                  <p className="text-slate-800 italic bg-white p-2.5 rounded-lg border border-slate-200">
                    "{previewItem.quote}"
                  </p>
                </div>
              )}

              {previewItem.description && (
                <div className="py-1 border-b border-slate-200">
                  <span className="font-bold text-slate-600 block mb-1">Description:</span>
                  <p className="text-slate-700 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200">
                    {previewItem.description}
                  </p>
                </div>
              )}

              {previewItem.broker_submission && (
                <div className="space-y-2 border-b border-slate-200 py-2">
                  <p className="font-bold text-slate-700">Private submission contact</p>
                  {previewItem.broker_submission.contact_name && <p>{previewItem.broker_submission.contact_name}</p>}
                  <p>{previewItem.broker_submission.contact_type}</p>
                  <p>{previewItem.broker_submission.contact_phone}</p>
                </div>
              )}

              {previewItem.broker_submission?.apartment_name_pending && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">
                  <p className="font-bold">Apartment to create: {previewItem.broker_submission.apartment_name_pending}</p>
                  <p className="mt-1">Add the apartment's full address and coordinates in Properties, then link it before approval.</p>
                  <a className="mt-2 inline-block font-semibold underline" href="/admin/properties">Open property management</a>
                </div>
              )}

              {previewImages.length > 0 && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {previewImages.map((image, index) => (
                    <img key={`${image}-${index}`} src={image} alt={`Submitted property ${index + 1}`} className="h-28 w-full rounded-lg object-cover" />
                  ))}
                </div>
              )}

              {previewItem.executive_summary && (
                <div className="py-1 border-b border-slate-200">
                  <span className="font-bold text-slate-600 block mb-1">Executive Summary:</span>
                  <p className="text-slate-700 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200">
                    {previewItem.executive_summary}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
              <Button
                variant="outline"
                onClick={() => setPreviewItem(null)}
                className="text-xs"
              >
                Close Preview
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setRejectingItem(previewItem);
                }}
                className="text-xs text-red-600 hover:bg-red-50"
              >
                Reject
              </Button>
              <Button
                disabled={actionLoading || needsApartmentLink(previewItem)}
                onClick={() => handleApprove(previewItem)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                Approve & Publish Live
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Rejection Modal */}
      {rejectingItem && (
        <Dialog open={!!rejectingItem} onOpenChange={() => setRejectingItem(null)}>
          <DialogContent className="max-w-md bg-white rounded-2xl p-6">
            <DialogHeader>
              <DialogTitle className="font-heading text-lg text-red-600 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Reject Submission
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Reject "{rejectingItem.title || rejectingItem.name}". The item will remain unpublished.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Feedback / Reason for Rejection (Optional)
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Price needs verification with registry records, or images need higher resolution..."
                rows={3}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#FF7A00]"
              />
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <Button variant="outline" size="sm" onClick={() => setRejectingItem(null)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmReject}
                className="bg-red-600 hover:bg-red-700 text-white font-bold"
              >
                Confirm Rejection
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
