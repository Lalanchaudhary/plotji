import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { dataService, slugify } from "@/lib/dataService";
import GoogleMapLocationPicker from "@/components/admin/GoogleMapLocationPicker";
import ImageUploadField from "@/components/admin/ImageUploadField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AreaField, F, TextField, linesToArray, arrayToLines } from "@/pages/admin/adminUtils";

const PROPERTY_TYPES = ["Plot", "Flat", "Villa", "Commercial"];
const DETAIL_FIELDS = {
  Plot: [["plot_number", "Plot number"], ["length_ft", "Length (ft)", "number"], ["width_ft", "Width (ft)", "number"], ["dimensions", "Legacy dimensions"], ["facing", "Facing"], ["road_width_ft", "Road width (ft)", "number"], ["patta_type", "Patta type"], ["plot_status", "Land use"], ["features", "Features (one per line)", "textarea"]],
  Flat: [["building_type", "Building type"], ["low_rise_floors", "Low-rise floors"], ["bhk_label", "BHK option"], ["flat_number", "Flat number"], ["bhk", "BHK", "number"], ["floor_number", "Floor number", "number"], ["total_floors", "Total floors", "number"], ["bathrooms", "Bathrooms", "number"], ["balconies", "Balconies", "number"], ["furnishing_status", "Furnishing status"], ["parking", "Parking"]],
  Villa: [["villa_name", "Villa name"], ["villa_number", "Villa number"], ["plot_number", "Plot number"], ["bhk_label", "BHK"], ["bhk", "Bedroom count", "number"], ["floor_configuration", "Floors"], ["length_ft", "Length (ft)", "number"], ["width_ft", "Width (ft)", "number"], ["dimensions", "Legacy dimensions"], ["patta_type", "Patta type"], ["plot_area", "Plot area", "number"], ["built_up_area", "Built-up area", "number"], ["bedrooms", "Bedrooms", "number"], ["bathrooms", "Bathrooms", "number"], ["floors", "Floors count", "number"], ["furnishing_status", "Furnishing status"], ["facing", "Facing"], ["parking", "Parking"]],
  Commercial: [["commercial_type", "Commercial type"], ["unit_number", "Unit number"], ["floor_number", "Floor number", "number"], ["carpet_area", "Carpet area", "number"], ["built_up_area", "Built-up area", "number"], ["frontage", "Frontage", "number"], ["washrooms", "Washrooms", "number"], ["furnishing_status", "Furnishing status"], ["parking", "Parking"]],
};
const EMPTY_DETAILS = { Plot: {}, Flat: { apartment_id: "", building_type: "High Rise" }, Villa: {}, Commercial: {} };
const EMPTY_FORM = {
  title: "", property_type: "Plot", purpose: "Sale", description: "", price: "", price_per_unit: "",
  area: "", area_unit: "sqft", address: "", locality: "", city: "Jaipur", state: "Rajasthan", pincode: "",
  latitude: "", longitude: "", images: "", cover_image: "", rera_number: "", ownership_type: "",
  facilities: "", amenities: "", status: "Draft", featured: false, published: false, details: {}, plot_id: "", villa_id: "",
};

function formFromProperty(property) {
  return {
    ...EMPTY_FORM,
    ...property,
    price: property.price ?? "",
    price_per_unit: property.price_per_unit ?? "",
    area: property.area ?? "",
    address: property.address || property.apartment?.full_address || "",
    latitude: property.latitude ?? "",
    longitude: property.longitude ?? "",
    images: arrayToLines(property.images),
    facilities: arrayToLines(property.facilities),
    amenities: arrayToLines(property.amenities),
    details: { ...(property.details || {}), ...(Array.isArray(property.details?.features) ? { features: arrayToLines(property.details.features) } : {}) },
  };
}

export default function AdminPropertyForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEmp = dataService.isEmployee();
  const isEditing = Boolean(id);
  const [form, setForm] = useState(EMPTY_FORM);
  const [existing, setExisting] = useState(null);
  const [apartments, setApartments] = useState([]);
  const [plotRecords, setPlotRecords] = useState([]);
  const [villaRecords, setVillaRecords] = useState([]);
  const [apartmentSearch, setApartmentSearch] = useState("");
  const [apartmentDialog, setApartmentDialog] = useState(false);
  const [apartmentSaving, setApartmentSaving] = useState(false);
  const [newApartment, setNewApartment] = useState({ apartment_name: "", full_address: "", latitude: "", longitude: "", status: "Active" });
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [imageItems, setImageItems] = useState([]);
  const [removedImageUrls, setRemovedImageUrls] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [plots, villas] = await Promise.allSettled([
        api.get("/plots"),
        api.get("/villas"),
      ]);
      if (active && plots.status === "fulfilled" && Array.isArray(plots.value.data)) setPlotRecords(plots.value.data);
      if (active && villas.status === "fulfilled" && Array.isArray(villas.value.data)) setVillaRecords(villas.value.data);
      try {
        const apartmentResponse = await api.get("/apartments", { params: { active_only: false } });
        if (active && Array.isArray(apartmentResponse.data)) setApartments(apartmentResponse.data);
      } catch {
        try {
          const apartmentResponse = await api.get("/apartments/active");
          if (active && Array.isArray(apartmentResponse.data)) setApartments(apartmentResponse.data);
        } catch { /* Flat editing can still retain its resolved apartment below. */ }
      }
      if (!isEditing) return;
      try {
        const response = await api.get(`/properties/${id}`);
        if (!active) return;
        setExisting(response.data);
        setForm(formFromProperty(response.data));
        if (response.data.plot) setPlotRecords((current) => current.some((record) => record.id === response.data.plot.id) ? current : [response.data.plot, ...current]);
        if (response.data.villa) setVillaRecords((current) => current.some((record) => record.id === response.data.villa.id) ? current : [response.data.villa, ...current]);
        const imageMetadata = new Map((response.data.image_metadata || []).map((image) => [image.url, image]));
        setImageItems((response.data.images || []).map((url) => imageMetadata.get(url) || url));
        if (response.data.apartment) {
          setApartments((current) => current.some((apartment) => apartment.id === response.data.apartment.id)
            ? current
            : [response.data.apartment, ...current]);
        }
      } catch (error) {
        if (active) toast.error(error.response?.data?.detail || "Could not load this property.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [id, isEditing, isEmp]);

  const selectedApartment = apartments.find((apartment) => apartment.id === form.details.apartment_id);
  const selectedPlot = plotRecords.find((record) => record.id === form.plot_id);
  const selectedVilla = villaRecords.find((record) => record.id === form.villa_id);
  const isLinkedFlat = form.property_type === "Flat" && form.details.building_type !== "Low Rise";
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));
  const setDetail = (key, value) => setForm((current) => ({ ...current, details: { ...current.details, [key]: value } }));
  const linkPlot = (id) => {
    const plot = plotRecords.find((record) => record.id === id);
    if (!plot) {
      setForm((current) => ({ ...current, plot_id: "" }));
      return;
    }
    setForm((current) => ({
      ...current,
      plot_id: id,
      villa_id: "",
      purpose: plot.purpose || current.purpose,
      price: plot.price_amount ?? current.price,
      price_per_unit: plot.area ? (plot.price_amount || 0) / plot.area : current.price_per_unit,
      area: plot.area ?? current.area,
      area_unit: plot.area_unit || current.area_unit,
      address: plot.full_address || current.address,
      latitude: plot.latitude ?? current.latitude,
      longitude: plot.longitude ?? current.longitude,
      details: {
        plot_number: plot.plot_number || "",
        dimensions: plot.dimensions || "",
        length_ft: plot.length_ft ?? "",
        width_ft: plot.width_ft ?? "",
        road_width_ft: plot.road_width_ft ?? "",
        patta_type: plot.patta_type || "",
        plot_status: plot.plot_status || "",
        facing: plot.facing || "",
        features: arrayToLines(plot.features || []),
      },
    }));
  };
  const linkVilla = (id) => {
    const villa = villaRecords.find((record) => record.id === id);
    if (!villa) {
      setForm((current) => ({ ...current, villa_id: "" }));
      return;
    }
    setForm((current) => ({
      ...current,
      villa_id: id,
      plot_id: "",
      purpose: villa.purpose || current.purpose,
      price: villa.price_amount ?? current.price,
      price_per_unit: villa.area ? (villa.price_amount || 0) / villa.area : current.price_per_unit,
      area: villa.area ?? current.area,
      area_unit: villa.area_unit || current.area_unit,
      address: villa.full_address || current.address,
      latitude: villa.latitude ?? current.latitude,
      longitude: villa.longitude ?? current.longitude,
      details: {
        plot_number: villa.plot_number || "",
        bhk_label: villa.bhk_label || "",
        bhk: villa.bhk ?? "",
        floor_configuration: villa.floor_configuration || "",
        dimensions: villa.dimensions || "",
        length_ft: villa.length_ft ?? "",
        width_ft: villa.width_ft ?? "",
        patta_type: villa.patta_type || "",
        furnishing_status: villa.furnishing_status || "",
      },
    }));
  };
  const updateCoordinates = ({ latitude, longitude, address }) => setForm((current) => ({
    ...current,
    latitude,
    longitude,
    ...(address && current.property_type !== "Flat" ? { address } : {}),
  }));

  const createApartment = async () => {
    if (!newApartment.apartment_name.trim() || !newApartment.full_address.trim()) {
      toast.error("Apartment name and full address are required");
      return;
    }
    if (newApartment.latitude === "" || newApartment.longitude === "") {
      toast.error("Select the apartment location on the map before saving.");
      return;
    }
    setApartmentSaving(true);
    try {
      const response = await api.post("/apartments", {
        ...newApartment,
        latitude: Number(newApartment.latitude),
        longitude: Number(newApartment.longitude),
      });
      setApartments((current) => [response.data, ...current.filter((item) => item.id !== response.data.id)]);
      setDetail("apartment_id", response.data.id);
      setApartmentDialog(false);
      setNewApartment({ apartment_name: "", full_address: "", latitude: "", longitude: "", status: "Active" });
      toast.success("Apartment added");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Could not save the apartment.");
    } finally {
      setApartmentSaving(false);
    }
  };

  const save = async () => {
    if (!form.title.trim()) { toast.error("Title is required"); return; }
    if (isLinkedFlat && !form.details.apartment_id) { toast.error("Select an apartment for this flat"); return; }
    if (!isLinkedFlat && (form.latitude === "" || form.longitude === "")) {
      toast.error("Select the property location on the map before saving.");
      return;
    }
    setSaving(true);
    const details = {};
    for (const [key] of DETAIL_FIELDS[form.property_type]) {
      const value = form.details[key];
      if (key === "features") {
        details[key] = linesToArray(value);
      } else if (value !== "" && value !== null && value !== undefined) details[key] = value;
    }
    if (isLinkedFlat) details.apartment_id = form.details.apartment_id;
    const payload = {
      title: form.title,
      slug: existing?.slug || slugify(form.title),
      property_type: form.property_type,
      purpose: form.purpose,
      description: form.description,
      price: form.price === "" ? null : Number(form.price),
      price_per_unit: form.price_per_unit === "" ? null : Number(form.price_per_unit),
      area: form.area === "" ? null : Number(form.area),
      area_unit: form.area_unit,
      address: isLinkedFlat ? "" : form.address,
      locality: form.locality,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
      latitude: isLinkedFlat ? null : Number(form.latitude),
      longitude: isLinkedFlat ? null : Number(form.longitude),
      images: imageItems.map((image) => typeof image === "string" ? image : image.url),
      image_metadata: imageItems.filter((image) => typeof image !== "string"),
      cover_image: imageItems.some((image) => (typeof image === "string" ? image : image.url) === form.cover_image)
        ? form.cover_image
        : (typeof imageItems[0] === "string" ? imageItems[0] : imageItems[0]?.url) || "",
      rera_number: form.rera_number,
      ownership_type: form.ownership_type,
      facilities: linesToArray(form.facilities),
      amenities: linesToArray(form.amenities),
      details,
      status: form.status,
      featured: form.featured,
      published: isEmp ? false : form.published,
      approval_status: isEmp ? "pending" : (existing?.approval_status || "approved"),
      plot_id: form.plot_id || null,
      villa_id: form.villa_id || null,
    };
    try {
      if (isEditing) {
        await api.put(`/properties/${id}`, payload);
        dataService.updateProperty(id, payload);
        toast.success(isEmp ? "Listing edits submitted for Admin approval!" : "Property updated live!");
      } else {
        const response = await api.post("/properties", payload);
        dataService.createProperty({ ...payload, id: response.data.id, slug: response.data.slug });
        toast.success(isEmp ? "New listing submitted for Admin approval!" : "Property saved successfully!");
      }
      for (const url of removedImageUrls) {
        try { await api.delete("/uploads", { params: { url } }); } catch { /* Referenced files are retained safely. */ }
      }
      navigate("/admin/properties");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Could not save the property.");
    } finally {
      setSaving(false);
    }
  };

  const detailFields = useMemo(() => DETAIL_FIELDS[form.property_type] || [], [form.property_type]);

  if (loading) return <div className="flex min-h-64 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-[#FF7A00]" /></div>;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Button asChild variant="ghost" className="mb-2 -ml-3 text-slate-600"><Link to="/admin/properties"><ArrowLeft className="mr-2 h-4 w-4" />Back to Properties</Link></Button>
          <h1 className="font-heading text-2xl font-bold text-[#0D233A] sm:text-3xl">{isEditing ? "Edit Property" : "Add Property"}</h1>
          <p className="mt-1 text-sm text-slate-500">{isEmp ? "Your changes will be sent for administrator approval." : "Add listing details and select its exact location."}</p>
        </div>
        {existing?.approval_status && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">{existing.approval_status}</span>}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="mb-4 text-lg font-bold text-[#0D233A]">Basic Information</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Title *" value={form.title} onChange={set("title")} span={2} testId="admin-property-title-input" />
          <F label="Property type *"><Select value={form.property_type} onValueChange={(value) => setForm((current) => ({ ...current, property_type: value, plot_id: "", villa_id: "", details: { ...(EMPTY_DETAILS[value] || {}) } }))}><SelectTrigger className="h-10"><SelectValue /></SelectTrigger><SelectContent>{PROPERTY_TYPES.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}</SelectContent></Select></F>
          <F label="Purpose"><Select value={form.purpose} onValueChange={set("purpose")}><SelectTrigger className="h-10"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Sale">Sale</SelectItem><SelectItem value="Rent">Rent</SelectItem></SelectContent></Select></F>
          <TextField label="Price (₹)" type="number" value={form.price} onChange={set("price")} testId="admin-property-price-input" />
          <TextField label="Price per unit (₹)" type="number" value={form.price_per_unit} onChange={set("price_per_unit")} />
          <TextField label="Area" type="number" value={form.area} onChange={set("area")} />
          <F label="Area unit"><Select value={form.area_unit} onValueChange={set("area_unit")}><SelectTrigger className="h-10"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="sqft">sqft</SelectItem><SelectItem value="sqyd">sqyd</SelectItem><SelectItem value="sqm">sqm</SelectItem></SelectContent></Select></F>
          <AreaField label="Description" value={form.description} onChange={set("description")} rows={3} />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="mb-4 text-lg font-bold text-[#0D233A]">Property Type and Details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {form.property_type === "Plot" && !isEmp && (
            <F label="Link approved Plot record (optional)" span={2}>
              <Select value={form.plot_id || "none"} onValueChange={(value) => linkPlot(value === "none" ? "" : value)}>
                <SelectTrigger className="h-10"><SelectValue placeholder="Select a saved Plot record" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No linked Plot record</SelectItem>
                  {plotRecords.map((plot) => <SelectItem key={plot.id} value={plot.id}>Plot {plot.plot_number || plot.id.slice(-6)} · {plot.area} {plot.area_unit} · {plot.full_address}</SelectItem>)}
                </SelectContent>
              </Select>
              {selectedPlot && <p className="mt-1 text-xs text-emerald-700">Linked to Plot record {selectedPlot.id}. Listing values are filled from the separate Plot collection.</p>}
            </F>
          )}
          {form.property_type === "Villa" && !isEmp && (
            <F label="Link approved Villa record (optional)" span={2}>
              <Select value={form.villa_id || "none"} onValueChange={(value) => linkVilla(value === "none" ? "" : value)}>
                <SelectTrigger className="h-10"><SelectValue placeholder="Select a saved Villa record" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No linked Villa record</SelectItem>
                  {villaRecords.map((villa) => <SelectItem key={villa.id} value={villa.id}>{villa.bhk_label || "Villa"} · {villa.area} {villa.area_unit} · {villa.full_address}</SelectItem>)}
                </SelectContent>
              </Select>
              {selectedVilla && <p className="mt-1 text-xs text-emerald-700">Linked to Villa record {selectedVilla.id}. Listing values are filled from the separate Villa collection.</p>}
            </F>
          )}
          {isLinkedFlat && (
            <F label="Apartment *">
              {!isEmp && <Button type="button" variant="outline" className="mb-2 min-h-10" onClick={() => setApartmentDialog(true)}>Add apartment</Button>}
              <Input value={apartmentSearch} onChange={(event) => setApartmentSearch(event.target.value)} placeholder="Search apartments by name" className="mb-2 h-10" />
              <Select value={form.details.apartment_id || ""} onValueChange={(value) => setDetail("apartment_id", value)}>
                <SelectTrigger className="h-10"><SelectValue placeholder="Choose an active apartment" /></SelectTrigger>
                <SelectContent>{apartments.filter((apartment) => (apartment.status === "Active" && apartment.apartment_name.toLowerCase().includes(apartmentSearch.toLowerCase())) || apartment.id === form.details.apartment_id).map((apartment) => <SelectItem key={apartment.id} value={apartment.id} disabled={apartment.status !== "Active" && apartment.id !== form.details.apartment_id}>{apartment.apartment_name} — {apartment.full_address}{apartment.status !== "Active" ? " (Inactive; existing link)" : ""}</SelectItem>)}</SelectContent>
              </Select>
              {selectedApartment && <p className="mt-2 text-xs text-slate-600">Flat location comes from the linked apartment. Edit its map pin in Manage Apartments.</p>}
            </F>
          )}
          {form.property_type === "Flat" && form.details.building_type === "Low Rise" && <p className="sm:col-span-2 text-sm text-slate-600">Low-rise flats use their listing location and do not require an apartment record.</p>}
          {detailFields.filter(([key]) => !(form.property_type === "Flat" && key === "apartment_id")).map(([key, label, type]) => {
            if (form.property_type === "Flat" && key === "building_type") return <F key={key} label={label}><Select value={form.details[key] || "High Rise"} onValueChange={(value) => setForm((current) => ({ ...current, details: { ...current.details, building_type: value, ...(value === "Low Rise" ? { apartment_id: "" } : {}) } }))}><SelectTrigger className="h-10"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="High Rise">High Rise</SelectItem><SelectItem value="Low Rise">Low Rise</SelectItem></SelectContent></Select></F>;
            if (form.property_type === "Flat" && key === "low_rise_floors") return <F key={key} label={label}><Select value={form.details[key] || "none"} onValueChange={(value) => setDetail(key, value === "none" ? "" : value)}><SelectTrigger className="h-10"><SelectValue placeholder="Select floors" /></SelectTrigger><SelectContent><SelectItem value="none">Not specified</SelectItem>{["G+1", "G+2", "G+3", "G+4", "G+5", "Other"].map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></F>;
            if (key === "features") return <AreaField key={key} label={label} value={form.details[key] || ""} onChange={(value) => setDetail(key, value)} rows={2} />;
            if (form.property_type === "Commercial" && key === "commercial_type") return <F key={key} label={label}><Select value={form.details[key] || "Office"} onValueChange={(value) => setDetail(key, value)}><SelectTrigger className="h-10"><SelectValue /></SelectTrigger><SelectContent>{["Office", "Shop", "Showroom", "Warehouse", "Godown", "Industrial Space", "Other"].map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></F>;
            return <TextField key={key} label={label} type={type || "text"} value={form.details[key] ?? ""} onChange={(value) => setDetail(key, value)} />;
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="mb-1 text-lg font-bold text-[#0D233A]">Address and Location</h2>
        <p className="mb-4 text-sm text-slate-500">{isLinkedFlat ? "The apartment record controls this flat’s shared address and map coordinates." : "Search for a place, use your current location, or click and drag the pin."}</p>
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          {!isLinkedFlat && <TextField label="Address" value={form.address} onChange={set("address")} span={2} />}
          <TextField label="Locality" value={form.locality} onChange={set("locality")} />
          <TextField label="Pincode" value={form.pincode} onChange={set("pincode")} />
          <TextField label="City" value={form.city} onChange={set("city")} />
          <TextField label="State" value={form.state} onChange={set("state")} />
        </div>
        {isLinkedFlat ? (
          selectedApartment ? <GoogleMapLocationPicker latitude={selectedApartment.latitude} longitude={selectedApartment.longitude} onChange={() => {}} readOnly label="Apartment map location" /> : <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Choose an apartment to view its shared map location.</p>
        ) : (
          <GoogleMapLocationPicker latitude={form.latitude} longitude={form.longitude} onChange={updateCoordinates} />
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="mb-4 text-lg font-bold text-[#0D233A]">Images, Facilities and Amenities</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><ImageUploadField images={imageItems} onChange={(next) => {
            const nextUrls = new Set(next.map((image) => typeof image === "string" ? image : image.url));
            const removed = imageItems.map((image) => typeof image === "string" ? image : image.url).filter((url) => !nextUrls.has(url));
            setRemovedImageUrls((current) => [...new Set([...current, ...removed])]);
            setImageItems(next);
          }} /></div>
          <TextField label="Cover image URL (optional)" value={form.cover_image} onChange={set("cover_image")} />
          <AreaField label="Facilities (optional, one per line)" value={form.facilities} onChange={set("facilities")} rows={3} />
          <AreaField label="Amenities (optional, one per line)" value={form.amenities} onChange={set("amenities")} rows={3} />
          <TextField label="RERA number" value={form.rera_number} onChange={set("rera_number")} />
          <TextField label="Ownership type" value={form.ownership_type} onChange={set("ownership_type")} />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="mb-4 text-lg font-bold text-[#0D233A]">Status and Publishing</h2>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <F label="Listing status"><Select value={form.status} onValueChange={set("status")}><SelectTrigger className="h-10 sm:w-64"><SelectValue /></SelectTrigger><SelectContent>{["Available", "Sold", "Reserved", "Draft"].map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></F>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-semibold"><Switch checked={form.featured} onCheckedChange={set("featured")} />Featured</label>
            <label className={`flex items-center gap-2 text-sm font-semibold ${isEmp ? "opacity-60" : ""}`}><Switch checked={isEmp ? false : form.published} disabled={isEmp} onCheckedChange={set("published")} />{isEmp ? "Publish after admin approval" : "Published"}</label>
          </div>
        </div>
      </section>

      <div className="sticky bottom-0 z-10 flex flex-col-reverse gap-3 border-t bg-[#FAF8F5]/95 py-4 backdrop-blur sm:flex-row sm:justify-end">
        <Button asChild variant="outline" className="min-h-11"><Link to="/admin/properties">Cancel</Link></Button>
        <Button onClick={save} disabled={saving} className="min-h-11 bg-[#0D233A] text-white hover:bg-[#16385a]" data-testid="admin-property-save-button">
          {saving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving…</> : <><Save className="mr-2 h-4 w-4" />{isEmp ? "Submit for Admin Approval" : isEditing ? "Save Changes" : "Save Property"}</>}
        </Button>
      </div>

      <Dialog open={apartmentDialog} onOpenChange={setApartmentDialog}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto bg-white">
          <DialogHeader>
            <DialogTitle>Add Apartment</DialogTitle>
            <DialogDescription>Create one reusable apartment location for this and other flats.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <TextField label="Apartment name *" value={newApartment.apartment_name} onChange={(value) => setNewApartment((current) => ({ ...current, apartment_name: value }))} />
            <TextField label="Full address *" value={newApartment.full_address} onChange={(value) => setNewApartment((current) => ({ ...current, full_address: value }))} />
            <GoogleMapLocationPicker
              latitude={newApartment.latitude}
              longitude={newApartment.longitude}
              heightClass="h-[280px]"
              label="Search apartment address or nearby place"
              onChange={({ latitude, longitude, address }) => setNewApartment((current) => ({ ...current, latitude, longitude, full_address: address || current.full_address }))}
            />
          </div>
          <div className="flex flex-col-reverse justify-end gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => setApartmentDialog(false)}>Cancel</Button>
            <Button onClick={createApartment} disabled={apartmentSaving} className="bg-[#0D233A] text-white">{apartmentSaving ? "Saving…" : "Add Apartment"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
