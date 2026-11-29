import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { api, fmtINR, fmtNum, resolveUploadUrl } from "@/lib/api";
import { dataService, slugify } from "@/lib/dataService";
import { getPropertyAreaLabel, getPropertyDetailRows, getPropertyLocation, getPropertyUnitNumber, getPropertyUnitPriceLabel } from "@/lib/property";
import { submitLead } from "@/lib/leadService";
import { MOCK_PROPERTIES } from "@/data/mockData";
import { ErrorState } from "@/components/Shared";
import {
  MapPin,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Phone,
  Calendar,
  Building,
  Compass,
  Landmark,
  ShieldCheck,
  Search,
  Users,
  Award,
  Share2,
  Check,
  TrendingUp,
  Key,
} from "lucide-react";

export default function OpportunityDetail() {
  const { slug } = useParams();
  const [p, setP] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [siteVisitOpen, setSiteVisitOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Form State for Dialog & Bottom Consult
  const [form, setForm] = useState({
    name: "",
    phone: "",
    interest: "Schedule a Site Visit",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await api.get(`/properties/${slug}`);
      if (res.data) {
        setP(res.data);
        setLoading(false);
        return;
      }
    } catch (e) {
      // fallback to mock store
    }

    const clean = String(slug || "").trim().toLowerCase();
    const found =
      dataService.getPropertyBySlugOrId(slug) ||
      MOCK_PROPERTIES.find(
        (item) =>
          item.slug === slug ||
          item.id === slug ||
          item.slug?.toLowerCase() === clean ||
          item.id?.toLowerCase() === clean
      );

    if (found) {
      setP(found);
    } else {
      // Graceful fallback to primary property so user never encounters broken state
      const fallback = MOCK_PROPERTIES[0];
      if (fallback) {
        setP(fallback);
      } else {
        setError(true);
      }
    }
    setLoading(false);
  }, [slug]);

  useEffect(() => {
    load();
    const handleSync = (e) => {
      if (e?.detail?.entity === "properties" || e?.detail?.entity === "all") {
        load();
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, [load]);

  const images = p?.images?.length
    ? p.images
    : p?.cover_image
    ? [p.cover_image]
    : [
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1464082354059-27db6ce50048?w=1200&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80",
      ];
  const propertyDetails = p?.details || {};
  const detailRows = getPropertyDetailRows(p);
  const propertyLocation = getPropertyLocation(p);

  const handleNextImg = () => {
    setActiveImg((prev) => (prev + 1) % images.length);
  };

  const handlePrevImg = () => {
    setActiveImg((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success("Listing link copied to clipboard!");
    setTimeout(() => setCopied(false), 2500);
  };

  const submitEnquiry = async (e, type = "General Consultation") => {
    e.preventDefault();
    if (submitting) return;
    if (!form.name.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    if (!form.phone.trim()) {
      toast.error("Please enter your contact number.");
      return;
    }
    setSubmitting(true);
    try {
      await submitLead({
        name: form.name,
        phone: form.phone,
        category: `${type} for ${p?.title}`,
        source_page: window.location.pathname,
        property_slug: slug,
        message: form.message || `Inquiry for ${p?.title} (${type})`,
      });
      toast.success("Thank you! Our property specialist will contact you shortly.");
      setSiteVisitOpen(false);
      setForm({ name: "", phone: "", interest: "Schedule a Site Visit", message: "" });
    } catch (err) {
      toast.error("Could not submit. Please call +91 80055 95460 directly.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Skeleton className="h-6 w-72" />
        <div className="grid lg:grid-cols-12 gap-8">
          <Skeleton className="lg:col-span-7 h-96 rounded-2xl" />
          <Skeleton className="lg:col-span-5 h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !p) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <ErrorState onRetry={load} message="This property listing could not be loaded." />
      </div>
    );
  }

  return (
    <div data-testid="opportunity-detail-page" className="bg-[#FAF8F5] min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-14">
        {/* 1. BREADCRUMB */}
        <div className="flex items-center justify-between text-xs text-[#64748B] mb-5">
          <div className="flex items-center gap-2">
            <Link to="/" className="hover:text-[#FF7A00] transition-colors">Home</Link>
            <span>&gt;</span>
            <Link to="/properties" className="hover:text-[#FF7A00] transition-colors">Properties</Link>
            <span>&gt;</span>
            <span className="text-[#0D233A] font-semibold truncate max-w-xs sm:max-w-md">
              {p.title}
            </span>
          </div>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#0D233A] hover:text-[#FF7A00] transition-colors cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Share2 className="h-3.5 w-3.5" />}
            <span>Share</span>
          </button>
        </div>

        {/* 2. MAIN TWO-COLUMN GRID (7 cols left, 5 cols right) */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Hero Photo, Thumbnails, 4 Metrics Strip, Clean Tabs */}
          <div className="lg:col-span-7 space-y-6">
            {/* Hero Gallery Container */}
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden bg-black/5 aspect-[16/10] border border-[#E8E3DC] shadow-sm group">
                <img
                  src={resolveUploadUrl(images[activeImg])}
                  alt={p.title}
                  className="w-full h-full object-cover transition-transform duration-500"
                />

                {/* Status Badge */}
                <div className="absolute top-4 left-4 bg-[#0D233A] text-white text-xs font-semibold px-3 py-1.5 rounded-md shadow-sm">
                  {p.status || "Plot Available"}
                </div>

                {/* Image Navigation Arrows */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevImg}
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 hover:bg-white text-[#0D233A] flex items-center justify-center shadow-md transition-all cursor-pointer"
                      aria-label="Previous photo"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={handleNextImg}
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 hover:bg-white text-[#0D233A] flex items-center justify-center shadow-md transition-all cursor-pointer"
                      aria-label="Next photo"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                {/* Counter Badge */}
                <div className="absolute bottom-4 right-4 bg-[#0D233A]/80 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-md">
                  {activeImg + 1} / {images.length}
                </div>
              </div>

              {/* Thumbnails Row (6 items) */}
              {images.length > 1 && (
                <div className="grid grid-cols-6 gap-2 sm:gap-3">
                  {images.slice(0, 5).map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        activeImg === i
                          ? "border-[#FF7A00] ring-2 ring-[#FF7A00]/25"
                          : "border-[#E8E3DC] hover:border-[#FF7A00]/60 opacity-85 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                  {images.length > 5 ? (
                    <button
                      onClick={() => setActiveImg(5)}
                      className={`relative aspect-[4/3] rounded-xl overflow-hidden bg-[#0D233A] text-white flex flex-col items-center justify-center text-center border-2 cursor-pointer ${
                        activeImg >= 5 ? "border-[#FF7A00]" : "border-[#E8E3DC]"
                      }`}
                    >
                      <span className="text-xs font-bold">+{images.length - 4}</span>
                      <span className="text-[9px] text-[#CBD5E1]">More Photos</span>
                    </button>
                  ) : images[5] ? (
                    <button
                      onClick={() => setActiveImg(5)}
                      className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 cursor-pointer ${
                        activeImg === 5 ? "border-[#FF7A00]" : "border-[#E8E3DC]"
                      }`}
                    >
                      <img src={resolveUploadUrl(images[5])} alt="" className="w-full h-full object-cover" />
                    </button>
                  ) : null}
                </div>
              )}
            </div>

            {/* 4 Metric Boxes Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 bg-white rounded-2xl p-3 sm:p-5 border border-[#E8E3DC] shadow-xs text-center">
              <div>
                <p className="font-heading text-base sm:text-2xl font-bold text-[#0D233A]">
                  {fmtINR(p.price)}
                </p>
                <p className="text-[11px] sm:text-xs text-[#64748B] mt-0.5 font-normal">price</p>
              </div>
              <div className="border-l border-[#F0ECE6]">
                <p className="font-heading text-base sm:text-2xl font-bold text-[#0D233A]">
                  {getPropertyUnitPriceLabel(p)}
                </p>
                <p className="text-[11px] sm:text-xs text-[#64748B] mt-0.5 font-normal">per unit</p>
              </div>
              <div className="border-t sm:border-t-0 sm:border-l border-[#F0ECE6] pt-2 sm:pt-0">
                <p className="font-heading text-base sm:text-2xl font-bold text-[#0D233A] truncate">
                  {getPropertyAreaLabel(p)}
                </p>
                <p className="text-[11px] sm:text-xs text-[#64748B] mt-0.5 font-normal">area</p>
              </div>
              <div className="border-t sm:border-t-0 border-l border-[#F0ECE6] pt-2 sm:pt-0">
                <p className="font-heading text-base sm:text-2xl font-bold text-[#0D233A]">
                  {p.purpose || "Sale"}
                </p>
                <p className="text-[11px] sm:text-xs text-[#64748B] mt-0.5 font-normal">purpose</p>
              </div>
            </div>

            {/* Tabs Container with Underline Indicator */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#E8E3DC] shadow-xs">
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="flex gap-4 sm:gap-8 border-b border-[#F0ECE6] bg-transparent p-0 justify-start rounded-none h-auto overflow-x-auto no-scrollbar whitespace-nowrap">
                  <TabsTrigger
                    value="overview"
                    className="border-b-2 border-transparent data-[state=active]:border-[#FF7A00] data-[state=active]:text-[#0D233A] data-[state=active]:shadow-none text-[#64748B] hover:text-[#0D233A] font-bold text-sm pb-3 px-1 rounded-none bg-transparent cursor-pointer"
                  >
                    Overview
                  </TabsTrigger>
                  <TabsTrigger
                    value="thesis"
                    className="border-b-2 border-transparent data-[state=active]:border-[#FF7A00] data-[state=active]:text-[#0D233A] data-[state=active]:shadow-none text-[#64748B] hover:text-[#0D233A] font-bold text-sm pb-3 px-1 rounded-none bg-transparent cursor-pointer"
                  >
                    Thesis
                  </TabsTrigger>
                  <TabsTrigger
                    value="risks"
                    className="border-b-2 border-transparent data-[state=active]:border-[#FF7A00] data-[state=active]:text-[#0D233A] data-[state=active]:shadow-none text-[#64748B] hover:text-[#0D233A] font-bold text-sm pb-3 px-1 rounded-none bg-transparent cursor-pointer"
                  >
                    Status
                  </TabsTrigger>
                  <TabsTrigger
                    value="comparables"
                    className="border-b-2 border-transparent data-[state=active]:border-[#FF7A00] data-[state=active]:text-[#0D233A] data-[state=active]:shadow-none text-[#64748B] hover:text-[#0D233A] font-bold text-sm pb-3 px-1 rounded-none bg-transparent cursor-pointer"
                  >
                    Location
                  </TabsTrigger>
                </TabsList>

                {/* Tab 1: Overview */}
                <TabsContent value="overview" className="pt-6 space-y-6">
                  <div className="grid sm:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-[#0D233A] font-bold text-xs uppercase tracking-wider">
                        <Building className="h-4 w-4 text-[#FF7A00]" />
                        <span>FACILITIES</span>
                      </div>
                      <ul className="space-y-2 text-xs sm:text-sm text-[#475569]">
                        {(p.facilities || []).map((item, i) => <li key={i}>{item}</li>)}
                        {(!p.facilities || p.facilities.length === 0) && <li>No facilities listed.</li>}
                      </ul>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-[#0D233A] font-bold text-xs uppercase tracking-wider">
                        <Compass className="h-4 w-4 text-[#FF7A00]" />
                        <span>AMENITIES</span>
                      </div>
                      <ul className="space-y-2 text-xs sm:text-sm text-[#475569]">
                        {(p.amenities || []).map((item, i) => <li key={i}>{item}</li>)}
                        {(!p.amenities || p.amenities.length === 0) && <li>No amenities listed.</li>}
                      </ul>
                    </div>
                  </div>
                  <div className="pt-5 border-t border-[#F0ECE6] grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                    {detailRows.map(({ label, value }) => (
                      <div key={label}>
                        <p className="text-[#94A3B8] uppercase tracking-wider text-[10px]">{label}</p>
                        <p className="font-bold text-[#0D233A] text-sm mt-0.5">{value}</p>
                      </div>
                    ))}
                    {p.rera_number && (
                      <div>
                        <p className="text-[#94A3B8] uppercase tracking-wider text-[10px]">RERA number</p>
                        <p className="font-bold text-[#0D233A] text-sm mt-0.5">{p.rera_number}</p>
                      </div>
                    )}
                  </div>
                </TabsContent>

                {/* Tab 2: Thesis */}
                <TabsContent value="thesis" className="pt-6 space-y-4">
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {p.description || "No additional property description has been provided."}
                  </p>
                </TabsContent>

                {/* Tab 3: Risks */}
                <TabsContent value="risks" className="pt-6 space-y-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0D233A]">
                    Listing status and ownership
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3 text-sm text-[#475569]">
                    <p>Status: <strong>{p.status}</strong></p>
                    <p>Ownership: <strong>{p.ownership_type || "Not specified"}</strong></p>
                    <p>RERA: <strong>{p.rera_number || "Not provided"}</strong></p>
                    {propertyDetails.approval_status && (
                      <p>Approval: <strong>{propertyDetails.approval_status}</strong></p>
                    )}
                  </div>
                </TabsContent>

                {/* Tab 4: Comparables */}
                <TabsContent value="comparables" className="pt-6 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0D233A] mb-2">Resolved location</p>
                  <p className="text-sm text-[#475569]">{propertyLocation || "Location not provided."}</p>
                  {p.apartment && (
                    <div className="rounded-xl border border-[#E8E3DC] p-4 text-sm space-y-2">
                      <p className="font-bold text-[#0D233A]">{p.apartment.apartment_name}</p>
                      <p className="text-[#64748B]">{p.apartment.full_address}</p>
                      {(p.apartment.possession_status || p.apartment.launch_year) && (
                        <p className="text-[#475569]">
                          {p.apartment.possession_status || "Possession details"}
                          {p.apartment.launch_year ? ` · ${p.apartment.launch_year}` : ""}
                        </p>
                      )}
                      {p.apartment.available_bhk?.length > 0 && (
                        <p className="text-[#475569]">Available: {p.apartment.available_bhk.join(", ")}</p>
                      )}
                      {p.apartment.super_built_up_area_sqft && (
                        <p className="text-[#475569]">Super built-up area: {fmtNum(p.apartment.super_built_up_area_sqft)} sq. ft.</p>
                      )}
                      {(p.apartment.price_range?.min_price != null || p.apartment.price_range?.max_price != null) && (
                        <p className="text-[#475569]">
                          Price range: {p.apartment.price_range.min_price != null ? fmtINR(p.apartment.price_range.min_price) : "Not specified"}
                          {p.apartment.price_range.max_price != null ? ` – ${fmtINR(p.apartment.price_range.max_price)}` : ""}
                        </p>
                      )}
                      {p.apartment.facilities?.length > 0 && (
                        <p className="text-[#475569]">Facilities: {p.apartment.facilities.join(", ")}</p>
                      )}
                      {p.apartment.about_builder && <p className="whitespace-pre-line text-[#64748B]">{p.apartment.about_builder}</p>}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* RIGHT COLUMN: Action Card + Area Intelligence Card */}
          <div className="lg:col-span-5 space-y-6 sticky top-24">
            {/* Primary Action Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E3DC] shadow-sm space-y-5">
              <div>
                <span className="inline-block text-xs font-bold text-[#FF7A00] bg-[#FFF3EB] px-3 py-1 rounded-md">
                  {p.property_type}
                </span>
                <h1 className="font-heading text-2xl sm:text-[28px] font-bold text-[#0D233A] mt-3 leading-tight">
                  {p.title}
                </h1>
                <div className="flex items-center justify-between text-xs text-[#64748B] mt-2.5">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#FF7A00] shrink-0" />
                    {getPropertyUnitNumber(p) ? `${getPropertyUnitNumber(p)}, ` : ""}{propertyLocation}
                  </span>
                  <Link
                    to={`/areas/${slugify(p.locality)}`}
                    className="text-[#FF7A00] font-semibold hover:underline flex items-center gap-1"
                  >
                    View on Map <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              {/* Price Display */}
              <div className="pt-4 border-t border-[#F0ECE6]">
                <div className="font-heading text-3xl sm:text-4xl font-extrabold text-[#FF7A00] tabular">
                  {fmtINR(p.price)}
                </div>
                <p className="text-xs text-[#64748B] mt-1">
                  {getPropertyUnitPriceLabel(p)}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-2">
                <Dialog open={siteVisitOpen} onOpenChange={setSiteVisitOpen}>
                  <DialogTrigger asChild>
                    <Button
                      data-testid="request-site-visit-button"
                      className="w-full bg-[#0D233A] hover:bg-[#163450] text-white font-bold h-12 rounded-xl text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Calendar className="h-4 w-4" /> Request Site Visit
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md bg-white">
                    <DialogHeader>
                      <DialogTitle className="font-heading text-xl text-[#0D233A]">
                        Schedule a Site Visit
                      </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={(e) => submitEnquiry(e, "Site Visit")} className="space-y-4 pt-2">
                      <div>
                        <Label className="text-xs font-bold text-[#0D233A]">Your Name *</Label>
                        <Input
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="Your full name"
                          className="h-10 mt-1"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-xs font-bold text-[#0D233A]">Phone Number *</Label>
                        <Input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="+91 80055 95460"
                          className="h-10 mt-1"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-xs font-bold text-[#0D233A]">Preferred Date / Notes</Label>
                        <Textarea
                          rows={2}
                          value={form.message}
                          onChange={(e) => setForm({ ...form, message: e.target.value })}
                          placeholder="e.g. This Saturday morning around 11 AM..."
                          className="mt-1"
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold h-11 rounded-lg cursor-pointer"
                      >
                        {submitting ? "Scheduling..." : "Confirm Site Visit Request"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>

                <a
                  href="tel:+918005595460"
                  className="w-full h-12 rounded-xl border border-[#D4CECA] hover:bg-[#FAF8F5] text-[#0D233A] font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Phone className="h-4 w-4 text-[#0D233A]" /> Get More Details
                </a>
              </div>
            </div>

            {/* Area Intelligence Card with Green Ring Donut & Skyline */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E3DC] shadow-sm relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[11px] text-[#64748B] font-medium">
                    Property location
                  </p>
                  <Link
                    to={`/areas/${slugify(p.locality)}`}
                    className="font-heading text-base font-bold text-[#0D233A] hover:text-[#FF7A00] flex items-center gap-1.5 mt-0.5 transition-colors"
                  >
                    <span>{p.locality || p.city || "Property location"}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#0D233A]" />
                  </Link>
                </div>
              </div>

              <div className="flex items-center gap-5 pt-2 pb-6 relative z-10">
                {/* Score Circle - Green Ring */}
                <div className="relative h-20 w-20 rounded-full border-[3px] border-[#10B981] flex flex-col items-center justify-center shrink-0">
                  <span className="font-heading text-sm font-black text-[#10B981] leading-none text-center">
                    {p.status}
                  </span>
                  <span className="text-[10px] font-bold text-[#64748B]">listing</span>
                </div>

                {/* 4 Strength Badges in Rounded Pill Boxes */}
                <div className="grid grid-cols-1 gap-1.5 flex-1">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#EBE6DF] text-xs font-semibold text-[#0D233A] bg-[#FAF8F5]/60">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#10B981] shrink-0" />
                    <span>{p.purpose || "Sale"} listing</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#EBE6DF] text-xs font-semibold text-[#0D233A] bg-[#FAF8F5]/60">
                    <Users className="h-3.5 w-3.5 text-[#10B981] shrink-0" />
                    <span>{p.city || "Jaipur"}, {p.state || "Rajasthan"}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#EBE6DF] text-xs font-semibold text-[#0D233A] bg-[#FAF8F5]/60">
                    <TrendingUp className="h-3.5 w-3.5 text-[#10B981] shrink-0" />
                    <span>{p.ownership_type || "Ownership not specified"}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#EBE6DF] text-xs font-semibold text-[#0D233A] bg-[#FAF8F5]/60">
                    <Key className="h-3.5 w-3.5 text-[#10B981] shrink-0" />
                    <span>{p.featured ? "Featured property" : p.property_type}</span>
                  </div>
                </div>
              </div>

              {/* Subtle Skyline Graphic Silhouette at bottom */}
              <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none opacity-20 flex items-end overflow-hidden">
                <svg viewBox="0 0 400 80" className="w-full h-16 text-[#10B981]" fill="currentColor">
                  <path d="M0,80 L0,60 L20,60 L20,50 L35,50 L35,65 L50,65 L50,40 L65,40 L65,70 L80,70 L80,30 L95,30 L95,80 L110,80 L110,45 L130,45 L130,80 L160,80 L160,25 L180,25 L180,80 L210,80 L210,35 L225,35 L225,80 L250,80 L250,50 L270,50 L270,80 L300,80 L300,20 L320,20 L320,80 L350,80 L350,40 L370,40 L370,80 L400,80 Z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* 3. WHY PLOTJI SECTION */}
        <div className="mt-14 bg-[#FAF7F2] rounded-3xl p-8 sm:p-10 border border-[#EFEAE2]">
          <div>
            <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
              Why Plotji?
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1 font-normal">
              Real estate decisions backed by research, intelligence & experience.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
            <div className="text-left space-y-2">
              <div className="h-10 w-10 rounded-xl bg-white border border-[#E8E3DC] flex items-center justify-center text-[#0D233A] mb-3 shadow-xs">
                <ShieldCheck className="h-5 w-5 text-[#0D233A]" />
              </div>
              <h4 className="font-heading text-sm sm:text-base font-bold text-[#0D233A]">
                Independent & Unbiased
              </h4>
              <p className="text-xs text-[#64748B] leading-relaxed font-normal">
                We don't sell properties. We evaluate them objectively for you.
              </p>
            </div>

            <div className="text-left space-y-2">
              <div className="h-10 w-10 rounded-xl bg-white border border-[#E8E3DC] flex items-center justify-center text-[#0D233A] mb-3 shadow-xs">
                <Search className="h-5 w-5 text-[#0D233A]" />
              </div>
              <h4 className="font-heading text-sm sm:text-base font-bold text-[#0D233A]">
                Research-Driven Insights
              </h4>
              <p className="text-xs text-[#64748B] leading-relaxed font-normal">
                On-ground research, data analysis & market intelligence you can trust.
              </p>
            </div>

            <div className="text-left space-y-2">
              <div className="h-10 w-10 rounded-xl bg-white border border-[#E8E3DC] flex items-center justify-center text-[#0D233A] mb-3 shadow-xs">
                <AlertTriangle className="h-5 w-5 text-[#0D233A]" />
              </div>
              <h4 className="font-heading text-sm sm:text-base font-bold text-[#0D233A]">
                Risk First Approach
              </h4>
              <p className="text-xs text-[#64748B] leading-relaxed font-normal">
                We highlight what matters, including the risks others often miss.
              </p>
            </div>

            <div className="text-left space-y-2">
              <div className="h-10 w-10 rounded-xl bg-white border border-[#E8E3DC] flex items-center justify-center text-[#0D233A] mb-3 shadow-xs">
                <Award className="h-5 w-5 text-[#0D233A]" />
              </div>
              <h4 className="font-heading text-sm sm:text-base font-bold text-[#0D233A]">
                Advice that's in Your Best Interest
              </h4>
              <p className="text-xs text-[#64748B] leading-relaxed font-normal">
                Our goal is simple — to help you make the right decision.
              </p>
            </div>
          </div>
        </div>

        {/* 4. LET'S CONSULT / INQUIRY FORM */}
        <div className="mt-8 bg-[#FFF6F0] rounded-3xl p-8 sm:p-10 border border-[#FFE5D4]">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Consult Info */}
            <div className="lg:col-span-5 space-y-4">
              <div className="h-12 w-12 rounded-full bg-[#FFF0E6] border border-[#FFD9C2] text-[#FF7A00] flex items-center justify-center shadow-xs">
                <Users className="h-6 w-6 text-[#FF7A00]" />
              </div>
              <div>
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                  Let's Consult
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] mt-1.5 leading-relaxed font-normal">
                  Speak with our experts and make confident real estate decisions.
                </p>
              </div>

              <div className="space-y-2.5 text-xs font-semibold text-[#475569] pt-2">
                <p className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded-full bg-[#FFEAE0] flex items-center justify-center text-[#FF7A00] text-[10px] font-bold">✓</span>
                  <span>No spam</span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded-full bg-[#FFEAE0] flex items-center justify-center text-[#FF7A00] text-[10px] font-bold">✓</span>
                  <span>No broker pressure</span>
                </p>
                <p className="flex items-center gap-2">
                  <span className="h-4 w-4 rounded-full bg-[#FFEAE0] flex items-center justify-center text-[#FF7A00] text-[10px] font-bold">✓</span>
                  <span>Just honest guidance</span>
                </p>
              </div>
            </div>

            {/* Right Consult Form */}
            <div className="lg:col-span-7">
              <form onSubmit={(e) => submitEnquiry(e, "Property Page Consult")} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Input
                      data-testid="consult-name-input"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Full Name"
                      className="h-12 rounded-xl bg-white border-[#E5E0D8] text-xs sm:text-sm"
                      required
                    />
                  </div>
                  <div>
                    <Input
                      data-testid="consult-phone-input"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="Phone Number"
                      className="h-12 rounded-xl bg-white border-[#E5E0D8] text-xs sm:text-sm"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Select
                    value={form.interest}
                    onValueChange={(v) => setForm({ ...form, interest: v })}
                  >
                    <SelectTrigger className="h-12 rounded-xl bg-white border-[#E5E0D8] text-xs sm:text-sm">
                      <SelectValue placeholder="I'm interested in" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Schedule a Site Visit">Schedule a Site Visit</SelectItem>
                      <SelectItem value="Price & Valuation Details">Price & Valuation Details</SelectItem>
                      <SelectItem value="Legal & Documentation Check">Legal & Documentation Check</SelectItem>
                      <SelectItem value="General Property Consultation">General Property Consultation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Textarea
                    data-testid="consult-message-input"
                    rows={3}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us what you're looking for.."
                    className="rounded-xl bg-white border-[#E5E0D8] text-xs sm:text-sm"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  data-testid="consult-submit-button"
                  className="w-full bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold h-12 rounded-xl text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  {submitting ? "Submitting..." : <>Request Consultation <ArrowRight className="h-4 w-4" /></>}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar (lg:hidden) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8E3DC] px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] text-[#8896A6] font-semibold uppercase tracking-wider">Price</p>
          <p className="font-heading text-lg font-bold text-[#FF7A00] leading-tight">{fmtINR(p.price)}</p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="tel:+918005595460"
            className="h-10 w-10 rounded-xl border border-[#E8E3DC] bg-[#FAF8F5] flex items-center justify-center text-[#0D233A] hover:text-[#FF7A00] hover:border-[#FF7A00] transition-colors shrink-0"
            aria-label="Call advisor"
          >
            <Phone className="h-4 w-4" />
          </a>
          <Button
            onClick={() => setSiteVisitOpen(true)}
            className="bg-[#0D233A] hover:bg-[#163450] text-white font-bold h-10 px-4 rounded-xl text-xs shadow-sm flex items-center gap-1.5"
          >
            <Calendar className="h-3.5 w-3.5" /> Book Visit
          </Button>
        </div>
      </div>
    </div>
  );
}
