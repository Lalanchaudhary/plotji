import React, { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { dataService } from "@/lib/dataService";
import { MOCK_REVIEWS } from "@/data/mockData";
import { TextField, AreaField, F } from "@/pages/admin/adminUtils";
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  Quote,
  MapPin,
  Home,
  Building2,
  RefreshCw,
  Search,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";

const emptyForm = {
  name: "",
  role: "Home Buyer",
  role_type: "buyer",
  location: "Jaipur",
  quote: "",
  rating: 5,
  avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
  featured: true,
  published: true,
};

const SAMPLE_AVATARS = [
  { label: "Woman 1 (Professional)", url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80" },
  { label: "Man 1 (Investor)", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80" },
  { label: "Man 2 (Young Buyer)", url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80" },
  { label: "Woman 2 (Plot Buyer)", url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80" },
  { label: "Man 3 (Corporate)", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" },
  { label: "Woman 3 (NRI Buyer)", url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80" },
];

const getInitials = (name) => {
  if (!name) return "TP";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function AdminReviews() {
  const isEmp = dataService.isEmployee();
  const [items, setItems] = useState(MOCK_REVIEWS);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/reviews", {
        params: { include_unpublished: true },
      });
      if (res.data && res.data.length > 0) {
        setItems(res.data);
      } else {
        setItems(dataService.getReviews({ include_unpublished: true }));
      }
    } catch (e) {
      setItems(dataService.getReviews({ include_unpublished: true }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const handleSync = (e) => {
      if (e?.detail?.entity === "reviews" || e?.detail?.entity === "all" || e?.detail?.entity === "approvals") {
        load();
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({
      name: r.name || "",
      role: r.role || "Home Buyer",
      role_type: r.role_type || "buyer",
      location: r.location || "Jaipur",
      quote: r.quote || "",
      rating: r.rating || 5,
      avatar: r.avatar || emptyForm.avatar,
      featured: !!r.featured,
      published: r.published !== false,
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) {
      toast.error("Client name is required");
      return;
    }
    if (!form.quote.trim()) {
      toast.error("Review comment/quote is required");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      role: form.role.trim() || "Home Buyer",
      role_type: form.role_type,
      location: form.location.trim() || "Jaipur",
      quote: form.quote.trim(),
      rating: Number(form.rating) || 5,
      avatar: form.avatar.trim() || emptyForm.avatar,
      featured: !!form.featured,
      published: isEmp ? false : !!form.published,
      approval_status: isEmp ? "pending" : (editing?.approval_status || "approved"),
    };

    try {
      if (editing) {
        await api.put(`/reviews/${editing.id}`, payload);
        dataService.updateReview(editing.id, payload);
        toast.success(isEmp ? "Review edits submitted for Admin approval!" : "Review updated live!");
      } else {
        await api.post("/reviews", payload);
        dataService.createReview(payload);
        toast.success(isEmp ? "New review submitted for Admin approval!" : "New review created live!");
      }
      setOpen(false);
      load();
    } catch (e) {
      if (editing) {
        dataService.updateReview(editing.id, payload);
        toast.success(isEmp ? "Review edits submitted for Admin approval!" : "Review saved live!");
      } else {
        dataService.createReview(payload);
        toast.success(isEmp ? "New review submitted for Admin approval!" : "Review saved live!");
      }
      setOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (id, field) => {
    if (isEmp && field === "published") {
      toast.error("Employee cannot toggle live publishing. Admin approval is required.");
      return;
    }
    try {
      await api.patch(`/reviews/${id}/toggle`, null, { params: { field } });
      dataService.toggleReview(id, field);
      load();
      toast.success(`Updated ${field}`);
    } catch (e) {
      dataService.toggleReview(id, field);
      load();
    }
  };

  const remove = async (id, name) => {
    if (!window.confirm(`Delete review from "${name}"?`)) return;
    try {
      await api.delete(`/reviews/${id}`);
      dataService.deleteReview(id);
      toast.success("Review deleted");
      load();
    } catch (e) {
      dataService.deleteReview(id);
      toast.success("Review deleted");
      load();
    }
  };

  // Filter items
  const filtered = items.filter((r) => {
    const matchesSearch =
      search === "" ||
      r.name?.toLowerCase().includes(search.toLowerCase()) ||
      r.role?.toLowerCase().includes(search.toLowerCase()) ||
      r.location?.toLowerCase().includes(search.toLowerCase()) ||
      r.quote?.toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      roleFilter === "all" ||
      r.role_type === roleFilter ||
      r.role?.toLowerCase().includes(roleFilter.toLowerCase());

    return matchesSearch && matchesRole;
  });

  const avgRating =
    items.length > 0
      ? (
          items.reduce((acc, curr) => acc + (curr.rating || 5), 0) /
          items.length
        ).toFixed(1)
      : "5.0";

  return (
    <div data-testid="admin-reviews-page" className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0D233A]">
            Client Reviews & Testimonials
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            Manage real buyer and investor testimonials displayed in the "Real Stories. Real Confidence" section.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={load}
            disabled={loading}
            className="text-xs gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Button
            onClick={openCreate}
            size="sm"
            className="bg-[#FF7A00] hover:bg-[#E56E00] text-white text-xs gap-1.5 shadow-xs"
          >
            <Plus className="h-4 w-4" /> Add Review
          </Button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E3DC] shadow-2xs">
          <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
            Total Reviews
          </p>
          <p className="text-2xl font-black text-[#0D233A] mt-1">
            {items.length}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[#E8E3DC] shadow-2xs">
          <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
            Average Rating
          </p>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-2xl font-black text-[#FF7A00]">{avgRating}</span>
            <div className="flex text-[#FF7A00]">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-[#FF7A00] text-[#FF7A00]" />
              ))}
            </div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[#E8E3DC] shadow-2xs">
          <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
            Live on Website
          </p>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {items.filter((r) => r.published !== false).length}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[#E8E3DC] shadow-2xs">
          <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider">
            Featured
          </p>
          <p className="text-2xl font-black text-[#0D3B66] mt-1">
            {items.filter((r) => r.featured).length}
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E3DC] flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search by client name, location, quote..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-[#E2D8CC] rounded-xl focus:outline-none focus:border-[#FF7A00] bg-[#FAF8F5]"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-full sm:w-44 text-xs h-9 bg-[#FAF8F5] border-[#E2D8CC]">
              <SelectValue placeholder="Filter Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="buyer">Home / Plot Buyers</SelectItem>
              <SelectItem value="investor">Investors</SelectItem>
              <SelectItem value="tenant">Tenants & Rentals</SelectItem>
              <SelectItem value="owner">Property Owners</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Grid of Reviews */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((r) => {
          const isPending = r.approval_status === "pending";
          const isRejected = r.approval_status === "rejected";

          return (
            <div
              key={r.id}
              className="bg-white rounded-[24px] border border-[#E8E3DC] border-b-4 border-b-[#FF7600] p-6 shadow-xs flex flex-col justify-between relative group hover:shadow-md transition-all"
            >
              {/* Top row */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="h-11 w-11 rounded-full bg-[#FF7600] text-white flex items-center justify-center shadow-2xs select-none shrink-0 overflow-hidden">
                      <span className="font-serif text-[40px] font-black leading-none translate-y-[24%] inline-block">
                        “
                      </span>
                    </div>
                    {isPending ? (
                      <Badge className="bg-amber-100 text-amber-900 border-amber-300 font-semibold text-[10px] whitespace-nowrap">
                        Pending Approval
                      </Badge>
                    ) : isRejected ? (
                      <Badge className="bg-rose-100 text-rose-800 border-rose-300 font-semibold text-[10px] whitespace-nowrap" title={r.review_notes || ""}>
                        Rejected
                      </Badge>
                    ) : null}
                  </div>

                  <div className="flex text-[#FF7600] gap-0.5">
                    {[...Array(r.rating || 5)].map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-[#FF7600] text-[#FF7600]"
                      />
                    ))}
                  </div>
                </div>

                {/* Quote */}
                <p className="text-xs sm:text-[13px] text-[#334155] leading-relaxed italic line-clamp-4 mb-4">
                  "{r.quote}"
                </p>
              </div>

              {/* Bottom row: Profile & Controls */}
              <div className="pt-4 border-t border-[#F0ECE6] space-y-3">
                <div className="flex items-center gap-3">
                  {r.avatar ? (
                    <img
                      src={r.avatar}
                      alt={r.name}
                      className="h-10 w-10 rounded-full object-cover ring-2 ring-[#FFD0B3]"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#0D233A] to-[#1E3A5F] text-[#FF7600] font-heading font-bold text-xs tracking-wider flex items-center justify-center ring-2 ring-[#FFD0B3] shrink-0 select-none shadow-xs">
                      {getInitials(r.name)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-xs sm:text-sm text-[#0D233A] truncate">
                      {r.name}
                    </h4>
                    <div className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
                      {r.role_type === "investor" || r.role?.toLowerCase().includes("investor") ? (
                        <Building2 className="h-3 w-3 text-[#FF7600] shrink-0" />
                      ) : (
                        <Home className="h-3 w-3 text-[#FF7600] shrink-0" />
                      )}
                      <span className="truncate">{r.role}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-[#8899A6]">
                      <MapPin className="h-2.5 w-2.5 text-[#FF7600] shrink-0" />
                      <span className="truncate">{r.location}</span>
                    </div>
                  </div>
                </div>

                {/* Actions & Toggles */}
                <div className="flex items-center justify-between pt-2 border-t border-[#F8F5F0] text-xs">
                  <div className="flex items-center gap-3">
                    <label className={`flex items-center gap-1.5 text-[11px] text-[#64748B] ${isEmp ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}>
                      <Switch
                        checked={r.published !== false && !isPending && !isRejected}
                        disabled={isEmp}
                        onCheckedChange={() => toggle(r.id, "published")}
                      />
                      <span>{r.published !== false && !isPending && !isRejected ? "Live" : "Draft"}</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-[11px] text-[#64748B] cursor-pointer">
                      <Switch
                        checked={!!r.featured}
                        onCheckedChange={() => toggle(r.id, "featured")}
                      />
                      <span>Featured</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-1">
                    {!isEmp && isPending && (
                      <Button
                        size="sm"
                        onClick={() => {
                          dataService.approveItem("reviews", r.id);
                          load();
                          toast.success(`Approved review from ${r.name}!`);
                        }}
                        className="h-7 px-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold rounded-md mr-1"
                        title="Directly Approve Live"
                      >
                        Approve
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-[#0D233A] hover:bg-[#FAF8F5]"
                      onClick={() => openEdit(r)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => remove(r.id, r.name)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white rounded-2xl border border-[#E8E3DC] p-12 text-center">
          <Quote className="h-10 w-10 text-[#CBD5E1] mx-auto mb-3" />
          <p className="text-sm font-bold text-[#0D233A]">No reviews found</p>
          <p className="text-xs text-[#64748B] mt-1">
            Try adjusting your search filters or click "Add Review" to create one.
          </p>
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-[#0D233A]">
              {editing
                ? `Edit Review: ${editing.name}`
                : isEmp
                ? "Submit Client Review for Admin Approval"
                : "Add New Client Review"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#64748B]">
              {isEmp
                ? "As Employee, your client review submission will be reviewed by Admin before publishing."
                : "Fill in the client's information, feedback quote, and presentation details."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <F label="Client Full Name *">
                <TextField
                  value={form.name}
                  onChange={(v) => setForm({ ...form, name: v })}
                  placeholder="e.g. Neha Sharma"
                />
              </F>

              <F label="Client Role / Designation *">
                <TextField
                  value={form.role}
                  onChange={(v) => setForm({ ...form, role: v })}
                  placeholder="e.g. Home Buyer, Real Estate Investor"
                />
              </F>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <F label="Locality & City *">
                <TextField
                  value={form.location}
                  onChange={(v) => setForm({ ...form, location: v })}
                  placeholder="e.g. Vaishali Nagar, Jaipur"
                />
              </F>

              <F label="Role Category">
                <Select
                  value={form.role_type}
                  onValueChange={(v) => setForm({ ...form, role_type: v })}
                >
                  <SelectTrigger className="text-xs h-9 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="buyer">Home / Plot Buyer</SelectItem>
                    <SelectItem value="investor">Real Estate Investor</SelectItem>
                    <SelectItem value="nri">NRI Investor</SelectItem>
                    <SelectItem value="owner">Property Owner</SelectItem>
                    <SelectItem value="tenant">Tenant</SelectItem>
                  </SelectContent>
                </Select>
              </F>

              <F label="Star Rating (1 - 5)">
                <Select
                  value={String(form.rating)}
                  onValueChange={(v) => setForm({ ...form, rating: Number(v) })}
                >
                  <SelectTrigger className="text-xs h-9 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">⭐⭐⭐⭐⭐ (5 Stars)</SelectItem>
                    <SelectItem value="4">⭐⭐⭐⭐ (4 Stars)</SelectItem>
                    <SelectItem value="3">⭐⭐⭐ (3 Stars)</SelectItem>
                  </SelectContent>
                </Select>
              </F>
            </div>

            <F label="Review / Feedback Quote *">
              <AreaField
                rows={4}
                value={form.quote}
                onChange={(v) => setForm({ ...form, quote: v })}
                placeholder="Tolani Properties helped me find the perfect home in Vaishali Nagar..."
              />
            </F>

            <div>
              <F label="Avatar Image URL">
                <TextField
                  value={form.avatar}
                  onChange={(v) => setForm({ ...form, avatar: v })}
                  placeholder="https://..."
                />
              </F>
              <div className="flex items-center gap-2 mt-2 overflow-x-auto pb-1">
                <span className="text-[10px] text-[#64748B] shrink-0">Quick presets:</span>
                {SAMPLE_AVATARS.map((s, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setForm({ ...form, avatar: s.url })}
                    className={`h-7 px-2 text-[10px] rounded-lg border transition-all flex items-center gap-1.5 shrink-0 ${
                      form.avatar === s.url
                        ? "bg-[#FF7A00] text-white border-[#FF7A00]"
                        : "bg-white text-[#64748B] border-[#E2D8CC] hover:border-[#FF7A00]"
                    }`}
                  >
                    <img src={s.url} alt="" className="h-4 w-4 rounded-full object-cover" />
                    {s.label.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Preview Card */}
            <div className="bg-[#FAF8F5] p-4 rounded-2xl border border-[#E8E3DC]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF7600] mb-2.5">
                Live Card Preview
              </p>
              <div className="bg-white rounded-[22px] border border-[#EFE9E1] border-b-4 border-b-[#FF7600] p-5 shadow-xs max-w-sm mx-auto">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-full bg-[#FF7600] text-white flex items-center justify-center shadow-2xs select-none shrink-0 overflow-hidden">
                    <span className="font-serif text-[36px] font-black leading-none translate-y-[24%] inline-block">
                      “
                    </span>
                  </div>
                  <div className="flex text-[#FF7600] gap-0.5">
                    {[...Array(form.rating || 5)].map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-[#FF7600] text-[#FF7600]" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-[#334155] leading-relaxed italic mb-3">
                  "{form.quote || "Your review text will appear here..."}"
                </p>
                <div className="flex items-center gap-2.5 pt-3 border-t border-[#F0ECE6]">
                  {form.avatar ? (
                    <img
                      src={form.avatar}
                      alt=""
                      className="h-8 w-8 rounded-full object-cover ring-1 ring-[#FFD0B3]"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#0D233A] to-[#1E3A5F] text-[#FF7600] font-heading font-bold text-[11px] tracking-wider flex items-center justify-center ring-1 ring-[#FFD0B3] shrink-0 select-none">
                      {getInitials(form.name || "Client Name")}
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-xs text-[#0D233A] leading-tight">
                      {form.name || "Client Name"}
                    </p>
                    <p className="text-[10px] text-[#64748B]">
                      {form.role || "Home Buyer"} · {form.location || "Jaipur"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 pt-2">
              <label className={`flex items-center gap-2 text-xs font-semibold text-[#0D233A] ${isEmp ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}>
                <Switch
                  checked={isEmp ? false : form.published}
                  disabled={isEmp}
                  onCheckedChange={(v) => setForm({ ...form, published: v })}
                />
                <span>{isEmp ? "Published (Requires Admin Approval)" : "Published (Visible on site)"}</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#0D233A] cursor-pointer">
                <Switch
                  checked={form.featured}
                  onCheckedChange={(v) => setForm({ ...form, featured: v })}
                />
                <span>Featured</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#E8E3DC]">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              disabled={saving}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={save}
              disabled={saving}
              size="sm"
              className="bg-[#FF7A00] hover:bg-[#E56E00] text-white text-xs gap-1.5"
            >
              {saving
                ? "Saving..."
                : isEmp
                ? "Submit for Admin Approval"
                : editing
                ? "Save Changes"
                : "Create Review"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
