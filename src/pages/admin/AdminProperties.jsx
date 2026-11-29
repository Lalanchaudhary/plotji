import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { api, fmtINR, resolveUploadUrl } from "@/lib/api";
import { dataService, slugify } from "@/lib/dataService";
import { TextField, F, AreaField } from "@/pages/admin/adminUtils";
import GoogleMapLocationPicker from "@/components/admin/GoogleMapLocationPicker";
import ImageUploadField from "@/components/admin/ImageUploadField";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Pencil, Trash2, ExternalLink, Search, Building2, Check, Waves, Dumbbell, Car, Landmark, MapPin } from "lucide-react";

const PROPERTY_TYPES = ["Plot", "Flat", "Villa", "Commercial"];
const APARTMENT_BHK_OPTIONS = ["1 BHK", "2 BHK", "3 BHK", "4+ BHK"];
const APARTMENT_FACILITIES = ["Swimming Pool", "Gym", "Separate Parking", "Club House"];
const APARTMENT_FACILITY_ICONS = {
  "Swimming Pool": Waves,
  Gym: Dumbbell,
  "Separate Parking": Car,
  "Club House": Landmark,
};
const APARTMENT_DEFAULTS = {
  apartment_name: "", full_address: "", latitude: "", longitude: "", status: "Active",
  images: [], image_metadata: [], possession_status: "", launch_year: "", available_bhk: [],
  super_built_up_area_sqft: "", min_price: "", max_price: "", facilities: [], about_builder: "",
};

const formatIndianPriceInput = (value) => {
  if (value === "" || value === null || value === undefined) return "";
  const digits = String(value).replace(/[^\d]/g, "");
  return digits ? Number(digits).toLocaleString("en-IN") : "";
};

const parseIndianPriceInput = (value) => {
  const digits = String(value ?? "").replace(/[^\d]/g, "");
  return digits ? Number(digits) : null;
};

export default function AdminProperties() {
  const navigate = useNavigate();
  const isEmp = dataService.isEmployee();
  const [items, setItems] = useState([]);
  const [areas, setAreas] = useState([]);
  const [apartments, setApartments] = useState([]);
  const [apartmentSearch, setApartmentSearch] = useState("");
  const [apartmentsOpen, setApartmentsOpen] = useState(false);
  const [apartmentEditorOpen, setApartmentEditorOpen] = useState(false);
  const [editingApartment, setEditingApartment] = useState(null);
  const [apartmentForm, setApartmentForm] = useState(APARTMENT_DEFAULTS);
  const [removedApartmentImages, setRemovedApartmentImages] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [areaFilter, setAreaFilter] = useState("all");

  const load = useCallback(async () => {
    try {
      const [p, a, apt] = await Promise.all([
        api.get("/properties", { params: { include_unpublished: true } }),
        api.get("/areas", { params: { include_unpublished: true } }),
        api.get("/apartments", { params: { active_only: false } }),
      ]);
      setItems(p.data && p.data.length > 0 ? p.data : dataService.getProperties({ include_unpublished: true }));
      setAreas(a.data && a.data.length > 0 ? a.data : dataService.getAreas({ include_unpublished: true }));
      setApartments(Array.isArray(apt.data) ? apt.data : []);
    } catch (e) {
      setItems(dataService.getProperties({ include_unpublished: true }));
      setAreas(dataService.getAreas({ include_unpublished: true }));
      setApartments([]);
    }
  }, []);

  useEffect(() => {
    load();
    const handleSync = (e) => {
      if (e?.detail?.entity === "properties" || e?.detail?.entity === "all" || e?.detail?.entity === "approvals") {
        load();
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, [load]);

  const openCreate = () => navigate("/admin/properties/new");

  const openEdit = (p) => {
    navigate(`/admin/properties/${p.id}/edit`);
  };

  const toggle = async (p, field) => {
    if (isEmp && field === "published") {
      toast.error("Employee cannot toggle live publishing. Admin approval is required.");
      return;
    }
    try {
      await api.patch(`/properties/${p.id}/toggle`, null, { params: { field } });
      dataService.toggleProperty(p.id, field);
      load();
      toast.success(`Updated ${field} status`);
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not update property status.");
    }
  };

  const approve = async (p) => {
    try {
      await api.patch(`/properties/${p.id}/approval`, { approval_status: "approved" });
      dataService.approveItem("properties", p.id);
      toast.success(`Approved "${p.title}"`);
      load();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not approve the property.");
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Permanently delete property "${p.title}"?`)) return;
    try {
      await api.delete(`/properties/${p.id}`);
      dataService.deleteProperty(p.id);
      toast.success("Property deleted");
      load();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not delete the property.");
    }
  };

  const openApartmentCreate = () => {
    setEditingApartment(null);
    setApartmentForm({ ...APARTMENT_DEFAULTS });
    setRemovedApartmentImages([]);
    setApartmentEditorOpen(true);
  };
  const openApartmentEdit = (apartment) => {
    setEditingApartment(apartment);
    setApartmentForm({
      apartment_name: apartment.apartment_name,
      full_address: apartment.full_address,
      latitude: apartment.latitude,
      longitude: apartment.longitude,
      status: apartment.status,
      images: apartment.images || [],
      image_metadata: apartment.image_metadata || [],
      possession_status: apartment.possession_status || "",
      launch_year: apartment.launch_year ?? "",
      available_bhk: apartment.available_bhk || [],
      super_built_up_area_sqft: apartment.super_built_up_area_sqft ?? "",
      min_price: formatIndianPriceInput(apartment.price_range?.min_price),
      max_price: formatIndianPriceInput(apartment.price_range?.max_price),
      facilities: apartment.facilities || [],
      about_builder: apartment.about_builder || "",
    });
    setRemovedApartmentImages([]);
    setApartmentEditorOpen(true);
  };
  const saveApartment = async () => {
    if (!apartmentForm.apartment_name.trim() || !apartmentForm.full_address.trim()) {
      toast.error("Apartment name and full address are required");
      return;
    }
    if (apartmentForm.latitude === "" || apartmentForm.longitude === "") {
      toast.error("Select the apartment location on the map before saving.");
      return;
    }
    const payload = {
      ...apartmentForm,
      latitude: Number(apartmentForm.latitude),
      longitude: Number(apartmentForm.longitude),
      launch_year: apartmentForm.launch_year === "" ? null : Number(apartmentForm.launch_year),
      super_built_up_area_sqft: apartmentForm.super_built_up_area_sqft === "" ? null : Number(apartmentForm.super_built_up_area_sqft),
      possession_status: apartmentForm.possession_status || null,
      price_range: apartmentForm.min_price || apartmentForm.max_price ? {
        min_price: parseIndianPriceInput(apartmentForm.min_price),
        max_price: parseIndianPriceInput(apartmentForm.max_price),
      } : null,
    };
    if (
      payload.price_range?.min_price !== null && payload.price_range?.min_price !== undefined &&
      payload.price_range?.max_price !== null && payload.price_range?.max_price !== undefined &&
      payload.price_range.max_price < payload.price_range.min_price
    ) {
      toast.error("Maximum price cannot be less than minimum price.");
      return;
    }
    try {
      const response = editingApartment
        ? await api.put(`/apartments/${editingApartment.id}`, payload)
        : await api.post("/apartments", payload);
      const apartment = response.data;
      for (const url of removedApartmentImages) {
        try { await api.delete("/uploads", { params: { url } }); } catch { /* Referenced images are retained safely. */ }
      }
      setApartments((current) => [
        apartment,
        ...current.filter((item) => item.id !== apartment.id),
      ]);
      setApartmentEditorOpen(false);
      toast.success(editingApartment ? "Apartment updated" : "Apartment added");
      load();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not save the apartment.");
    }
  };
  const toggleApartment = async (apartment) => {
    const status = apartment.status === "Active" ? "Inactive" : "Active";
    try {
      await api.patch(`/apartments/${apartment.id}/status`, { status });
      setApartments((current) => current.map((item) =>
        item.id === apartment.id ? { ...item, status } : item
      ));
      toast.success(`Apartment ${status.toLowerCase()}`);
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not change apartment status.");
    }
  };
  const removeApartment = async (apartment) => {
    if (!window.confirm(`Delete apartment "${apartment.apartment_name}"?`)) return;
    try {
      await api.delete(`/apartments/${apartment.id}`);
      setApartments((current) => current.filter((item) => item.id !== apartment.id));
      toast.success("Apartment deleted");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not delete the apartment.");
    }
  };

  // Filtering
  const filteredItems = items.filter((p) => {
    if (search) {
      const q = search.toLowerCase();
      const matchTitle = (p.title || "").toLowerCase().includes(q);
      const matchLoc = `${p.address || p.apartment?.full_address || ""} ${p.locality || ""}`.toLowerCase().includes(q);
      const matchPlot = Object.values(p.details || {}).some((value) => String(value).toLowerCase().includes(q));
      if (!matchTitle && !matchLoc && !matchPlot) return false;
    }
    if (typeFilter !== "all") {
      if ((p.property_type || "").toLowerCase() !== typeFilter.toLowerCase()) return false;
    }
    if (areaFilter !== "all") {
      const area = areas.find((entry) => entry.slug === areaFilter);
      if (area && (p.locality || "").toLowerCase() !== (area.name || "").toLowerCase()) return false;
    }
    return true;
  });

  return (
    <div data-testid="admin-properties-page" className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0D233A]">
            Properties & Verified Listings
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage Plot, Flat, Villa, and Commercial listings with reusable apartment locations.
          </p>
        </div>
        <div className="flex gap-2">
          {!isEmp && (
            <Button variant="outline" onClick={() => setApartmentsOpen(true)}>
              <Building2 className="h-4 w-4 mr-1.5" /> Manage Apartments
            </Button>
          )}
          <Button
            onClick={openCreate}
            data-testid="admin-property-add-button"
            className="bg-[#FF7A00] hover:bg-[#e56e00] text-white shadow-sm font-semibold cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-1.5" /> Add New Property
          </Button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#E8E3DC] rounded-2xl p-4 flex flex-col md:flex-row gap-3 shadow-2xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, plot number, scheme, or locality..."
            className="pl-10 h-10 rounded-xl bg-slate-50 border-slate-200"
          />
        </div>

        <div className="flex items-center gap-3">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-44 h-10 rounded-xl bg-slate-50 border-slate-200 text-xs font-medium">
              <SelectValue placeholder="All Property Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Property Types</SelectItem>
              {PROPERTY_TYPES.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={areaFilter} onValueChange={setAreaFilter}>
            <SelectTrigger className="w-44 h-10 rounded-xl bg-slate-50 border-slate-200 text-xs font-medium">
              <SelectValue placeholder="All Jaipur Areas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Jaipur Areas</SelectItem>
              {areas.map((a) => (
                <SelectItem key={a.slug} value={a.slug}>{a.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {(search || typeFilter !== "all" || areaFilter !== "all") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setSearch(""); setTypeFilter("all"); setAreaFilter("all"); }}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#E8E3DC] bg-white overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF8F5] border-b border-[#E8E3DC]">
              <tr>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-left">Property Details</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-left">Type / Legal</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-right">Asking Price</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-right">Score</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-center">Workflow</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-center">Featured</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-center">Published</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-400">
                    No properties match the selected criteria.
                  </td>
                </tr>
              ) : (
                filteredItems.map((p) => {
                  const targetSlug = p.slug || slugify(p.title) || p.id;
                  const isPending = p.approval_status === "pending";
                  const isRejected = p.approval_status === "rejected";
                  const propertyDetails = p.details || {};

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors" data-testid={`admin-property-row-${targetSlug}`}>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {p.images && p.images[0] ? (
                            <img
                              src={resolveUploadUrl(p.images[0])}
                              alt=""
                              className="h-11 w-11 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-100"
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                          ) : (
                            <div className="h-11 w-11 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 text-slate-400 font-bold text-xs">
                              PJ
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-[#0D233A] truncate max-w-sm">{p.title}</p>
                            <p className="text-xs text-slate-500 truncate">
                              {propertyDetails.plot_number || propertyDetails.flat_number || propertyDetails.villa_number || propertyDetails.unit_number || ""}
                              {(p.locality || p.apartment?.apartment_name) ? ` • ${p.locality || p.apartment?.apartment_name}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        <Badge variant="outline" className="text-xs bg-slate-50 font-medium">
                          {p.property_type}
                        </Badge>
                        {p.approval_status && (
                          <p className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[180px]">{p.approval_status}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right tabular font-bold text-[#0D233A]">
                        {fmtINR(p.price)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Badge className="bg-[#0D233A] text-white hover:bg-[#0D233A] tabular font-bold">
                          {p.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {isPending ? (
                          <Badge className="bg-amber-100 text-amber-900 border-amber-300 font-semibold text-[11px] whitespace-nowrap">
                            Pending Approval
                          </Badge>
                        ) : isRejected ? (
                          <Badge className="bg-rose-100 text-rose-800 border-rose-300 font-semibold text-[11px] whitespace-nowrap" title={p.review_notes || ""}>
                            Rejected
                          </Badge>
                        ) : (
                          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold text-[11px] whitespace-nowrap">
                            Live / Approved
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <Switch
                          checked={!!p.featured}
                          onCheckedChange={() => toggle(p, "featured")}
                          data-testid={`admin-property-featured-${targetSlug}`}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <Switch
                          checked={p.published !== false && !isPending && !isRejected}
                          disabled={isEmp}
                          onCheckedChange={() => toggle(p, "published")}
                          data-testid={`admin-property-published-${targetSlug}`}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex justify-end items-center gap-1.5">
                          {!isEmp && isPending && (
                            <Button
                              size="sm"
                              onClick={() => approve(p)}
                              className="h-8 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg"
                              title="Directly Approve & Publish Live"
                            >
                              Approve
                            </Button>
                          )}
                          <a
                            href={`/opportunities/${targetSlug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-[#FF7A00]/10 text-slate-600 hover:text-[#FF7A00] transition-colors"
                            title="View Live Listing on Public Site"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(p)}
                            className="h-8 w-8 rounded-lg text-slate-600 hover:text-[#0D233A] hover:bg-slate-100"
                            data-testid={`admin-property-edit-${targetSlug}`}
                            title="Edit Listing"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(p)}
                            className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                            data-testid={`admin-property-delete-${targetSlug}`}
                            title="Delete Listing"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={apartmentsOpen} onOpenChange={setApartmentsOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto bg-white">
          <DialogHeader>
            <DialogTitle>Manage apartments</DialogTitle>
            <DialogDescription>Apartment records can be reused by multiple Flat listings.</DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Input value={apartmentSearch} onChange={(event) => setApartmentSearch(event.target.value)} placeholder="Search by apartment name" />
            <Button onClick={openApartmentCreate}><Plus className="h-4 w-4 mr-1" /> Add apartment</Button>
          </div>
          <div className="divide-y rounded-lg border">
            {apartments.filter((item) => item.apartment_name.toLowerCase().includes(apartmentSearch.toLowerCase())).map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="font-semibold">{item.apartment_name} <Badge variant="outline">{item.status}</Badge></p>
                  <p className="text-sm text-slate-500 truncate">{item.full_address}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button size="sm" variant="outline" onClick={() => openApartmentEdit(item)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="sm" variant="outline" onClick={() => toggleApartment(item)}>{item.status === "Active" ? "Deactivate" : "Activate"}</Button>
                  {!isEmp && <Button size="sm" variant="ghost" onClick={() => removeApartment(item)}><Trash2 className="h-4 w-4 text-red-600" /></Button>}
                </div>
              </div>
            ))}
            {apartments.length === 0 && <p className="p-6 text-center text-sm text-slate-500">No apartments have been added.</p>}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={apartmentEditorOpen} onOpenChange={setApartmentEditorOpen}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto border-0 bg-[#F4F7FB] p-0 shadow-2xl">
          <DialogHeader className="rounded-t-lg bg-gradient-to-r from-[#0D233A] via-[#12395A] to-[#15506A] px-6 py-5 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF7A00] text-white shadow-lg shadow-orange-900/20"><Building2 className="h-5 w-5" /></div>
              <div>
                <DialogTitle className="text-xl font-bold text-white">{editingApartment ? "Edit apartment" : "Add apartment"}</DialogTitle>
                <p className="mt-1 text-xs text-blue-100">Apartment profile · Shared by every linked flat</p>
              </div>
            </div>
            <DialogDescription className="mt-3 text-sm text-blue-100">Complete the essentials, then add optional details to make this building profile useful to buyers.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 px-5 py-5 sm:px-6">
            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
              <h3 className="flex items-center gap-3 text-sm font-bold text-[#0D233A]"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0D233A] text-xs font-extrabold text-white">01</span>Basic Apartment Information<span className="ml-auto rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Required</span></h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Apartment Name *" value={apartmentForm.apartment_name} onChange={(value) => setApartmentForm((current) => ({ ...current, apartment_name: value }))} />
                <F label="Status *">
                  <Select value={apartmentForm.status} onValueChange={(value) => setApartmentForm((current) => ({ ...current, status: value }))}>
                    <SelectTrigger className="h-10 rounded-lg"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="Active">Active</SelectItem><SelectItem value="Inactive">Inactive</SelectItem></SelectContent>
                  </Select>
                </F>
                <TextField label="Full Address *" value={apartmentForm.full_address} onChange={(value) => setApartmentForm((current) => ({ ...current, full_address: value }))} span={2} />
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
              <h3 className="flex items-center gap-3 text-sm font-bold text-[#0D233A]"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-100 text-xs font-extrabold text-[#E96C00]">02</span>Possession &amp; Availability<span className="ml-auto rounded-full bg-orange-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D56500]">Optional</span></h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <F label="Possession Status (Optional)">
                  <Select value={apartmentForm.possession_status || "unspecified"} onValueChange={(value) => setApartmentForm((current) => ({
                    ...current,
                    possession_status: value === "unspecified" ? "" : value,
                    launch_year: value === "Under Construction" || value === "New Launch" ? current.launch_year : "",
                  }))}>
                    <SelectTrigger className="h-10 rounded-lg"><SelectValue placeholder="Select possession status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unspecified">Not specified</SelectItem>
                      <SelectItem value="Ready to Move">Ready to Move</SelectItem>
                      <SelectItem value="Under Construction">Under Construction</SelectItem>
                      <SelectItem value="New Launch">New Launch</SelectItem>
                    </SelectContent>
                  </Select>
                </F>
                {(apartmentForm.possession_status === "Under Construction" || apartmentForm.possession_status === "New Launch") && (
                  <TextField label="Expected Launch Year / Possession Year (Optional)" type="number" value={apartmentForm.launch_year} onChange={(value) => setApartmentForm((current) => ({ ...current, launch_year: value }))} placeholder="e.g. 2027" />
                )}
                <F label="Available BHK · select all that apply" span={2}>
                  <div className="flex flex-wrap gap-2">
                    {APARTMENT_BHK_OPTIONS.map((option) => {
                      const selected = apartmentForm.available_bhk.includes(option);
                      return <Button key={option} type="button" variant="outline" aria-pressed={selected} className={`h-10 rounded-xl px-4 font-semibold transition-all ${selected ? "border-[#FF7A00] bg-[#FF7A00] text-white shadow-md shadow-orange-200 hover:bg-[#E96C00] hover:text-white" : "border-slate-200 bg-slate-50 text-slate-600 hover:border-orange-300 hover:bg-orange-50 hover:text-[#D56500]"}`} onClick={() => setApartmentForm((current) => ({
                        ...current,
                        available_bhk: selected ? current.available_bhk.filter((value) => value !== option) : [...current.available_bhk, option],
                      }))}>{selected && <Check className="mr-1.5 h-4 w-4" />}{option}</Button>;
                    })}
                  </div>
                </F>
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
              <h3 className="flex items-center gap-3 text-sm font-bold text-[#0D233A]"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-xs font-extrabold text-blue-700">03</span>Area &amp; Pricing<span className="ml-auto rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">Optional</span></h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Super Built-up Area (Sq. Ft.) (Optional)" type="number" value={apartmentForm.super_built_up_area_sqft} onChange={(value) => setApartmentForm((current) => ({ ...current, super_built_up_area_sqft: value }))} placeholder="Enter area" />
                <div className="hidden sm:block" />
                <F label="Minimum Price (Optional)">
                  <div className="flex h-10 items-center rounded-lg border px-3 focus-within:ring-2 focus-within:ring-ring"><span className="mr-2 text-sm text-slate-500">₹</span><Input inputMode="numeric" value={apartmentForm.min_price} onChange={(event) => setApartmentForm((current) => ({ ...current, min_price: formatIndianPriceInput(event.target.value) }))} className="h-9 border-0 p-0 shadow-none focus-visible:ring-0" placeholder="e.g. 50,00,000" /></div>
                  {apartmentForm.min_price && <p className="text-xs text-slate-500">{fmtINR(parseIndianPriceInput(apartmentForm.min_price))}</p>}
                </F>
                <F label="Maximum Price (Optional)">
                  <div className="flex h-10 items-center rounded-lg border px-3 focus-within:ring-2 focus-within:ring-ring"><span className="mr-2 text-sm text-slate-500">₹</span><Input inputMode="numeric" value={apartmentForm.max_price} onChange={(event) => setApartmentForm((current) => ({ ...current, max_price: formatIndianPriceInput(event.target.value) }))} className="h-9 border-0 p-0 shadow-none focus-visible:ring-0" placeholder="e.g. 1,25,00,000" /></div>
                  {apartmentForm.max_price && <p className="text-xs text-slate-500">{fmtINR(parseIndianPriceInput(apartmentForm.max_price))}</p>}
                </F>
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
              <h3 className="flex items-center gap-3 text-sm font-bold text-[#0D233A]"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-xs font-extrabold text-emerald-700">04</span>Facilities<span className="ml-auto rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">Optional</span></h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {APARTMENT_FACILITIES.map((facility) => {
                  const selected = apartmentForm.facilities.includes(facility);
                  const FacilityIcon = APARTMENT_FACILITY_ICONS[facility];
                  return <label key={facility} className={`group flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-sm transition-all ${selected ? "border-emerald-300 bg-emerald-50/70 shadow-sm" : "border-slate-200 bg-white hover:border-emerald-200 hover:bg-emerald-50/30"}`}>
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${selected ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500 group-hover:bg-emerald-100 group-hover:text-emerald-700"}`}><FacilityIcon className="h-5 w-5" /></span>
                    <span className="flex-1 font-semibold text-[#24384C]">{facility}</span>
                    <Checkbox checked={selected} onCheckedChange={(checked) => setApartmentForm((current) => ({
                      ...current,
                      facilities: checked ? [...current.facilities, facility] : current.facilities.filter((item) => item !== facility),
                    }))} />
                  </label>;
                })}
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
              <h3 className="flex items-center gap-3 text-sm font-bold text-[#0D233A]"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-xs font-extrabold text-violet-700">05</span>About Builder<span className="ml-auto rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-700">Optional</span></h3>
              <AreaField label="Builder / Developer Information (Optional)" value={apartmentForm.about_builder} onChange={(value) => setApartmentForm((current) => ({ ...current, about_builder: value }))} placeholder="Background or description" rows={4} />
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
              <h3 className="flex items-center gap-3 text-sm font-bold text-[#0D233A]"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-xs font-extrabold text-rose-700">06</span><MapPin className="h-4 w-4 text-[#FF7A00]" />Google Maps Location<span className="ml-auto rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-700">Required</span></h3>
              <GoogleMapLocationPicker
                latitude={apartmentForm.latitude}
                longitude={apartmentForm.longitude}
                heightClass="h-[280px]"
                label="Search apartment address or nearby place"
                onChange={({ latitude, longitude, address }) => setApartmentForm((current) => ({
                  ...current,
                  latitude,
                  longitude,
                  full_address: address || current.full_address,
                }))}
              />
              <p className="text-xs text-slate-500">Coordinates are saved from the selected map location.</p>
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
              <h3 className="flex items-center gap-3 text-sm font-bold text-[#0D233A]"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-xs font-extrabold text-slate-600">+</span>Apartment Photos &amp; Gallery<span className="ml-auto rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Optional</span></h3>
              <ImageUploadField category="apartments" images={(apartmentForm.images || []).map((url) =>
                (apartmentForm.image_metadata || []).find((item) => item.url === url) || url
              )} onChange={(next) => {
                const urls = next.map((item) => typeof item === "string" ? item : item.url);
                const removed = (apartmentForm.images || []).filter((url) => !urls.includes(url));
                setRemovedApartmentImages((current) => [...new Set([...current, ...removed])]);
                setApartmentForm((current) => ({
                  ...current,
                  images: urls,
                  image_metadata: next.filter((item) => typeof item !== "string"),
                }));
              }} />
            </section>
          </div>
          <div className="sticky bottom-0 -mx-5 flex justify-between gap-3 border-t border-slate-200 bg-white/95 px-5 py-4 backdrop-blur sm:-mx-6 sm:px-6">
            <p className="hidden self-center text-xs text-slate-500 sm:block">Shared building details update across linked flats.</p>
            <div className="ml-auto flex gap-2">
              <Button variant="outline" className="rounded-xl border-slate-300 px-5" onClick={() => setApartmentEditorOpen(false)}>Cancel</Button>
              <Button className="rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#E95F00] px-6 font-bold text-white shadow-lg shadow-orange-200 transition hover:brightness-105" onClick={saveApartment}>{editingApartment ? "Save Changes" : <><Plus className="mr-2 h-4 w-4" />Create Apartment</>}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
