import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { submitLead } from "@/lib/leadService";
import { MOCK_REVIEWS } from "@/data/mockData";
import { TrackRecordColumn } from "@/components/TrackRecord";
import {
  ArrowRight,
  ArrowLeft,
  Phone,
  Building2,
  Home,
  Layers,
  Briefcase,
  MapPin,
  Check,
  CheckCircle2,
  Lock,
  Users,
  ShieldCheck,
  FileText,
  Star,
  Calendar,
  IndianRupee,
  Ruler,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  BarChart3,
  Sparkles,
  Camera,
  Upload,
  X,
  Compass,
  Car,
  Tag,
  Link as LinkIcon,
  UserCheck,
  Key,
  Clock,
} from "lucide-react";

/* ─── Static Data & Options ─────────────────────────── */

const ROLE_OPTIONS = [
  { id: "Owner", label: "Property Owner", desc: "I own this rental property" },
  { id: "Broker", label: "Real Estate Broker", desc: "I represent the property owner" },
  { id: "Builder", label: "Builder / Developer", desc: "Direct developer or society inventory" },
];

const PROPERTY_TYPES = [
  {
    id: "Apartment / Flat",
    label: "Apartment / Flat",
    icon: "/icons/property-types/apartment.png",
    desc: "1, 2, 3, 4+ BHK in societies",
  },
  {
    id: "Independent House / Villa",
    label: "Independent House / Villa",
    icon: "/icons/property-types/villa.png",
    desc: "Private bungalow or independent floor",
  },
  {
    id: "Studio / 1 RK / Room / PG",
    label: "Studio / 1 RK / Room / PG",
    icon: "/icons/property-types/plot.png",
    desc: "Single room or compact flat",
  },
  {
    id: "Commercial Space",
    label: "Commercial Space",
    icon: "/icons/property-types/commercial.png",
    desc: "Office, showroom or retail shop",
  },
  {
    id: "Penthouse / Duplex",
    label: "Penthouse / Duplex",
    icon: "/icons/property-types/farmhouse.png",
    desc: "Spacious luxury rental",
  },
];

const POPULAR_LOCALITIES = [
  "Jagatpura",
  "Vaishali Nagar",
  "Malviya Nagar",
  "Mansarovar",
  "Pratap Nagar",
  "Mahal Road",
  "C-Scheme",
  "Tonk Road",
  "Ajmer Road",
  "Bani Park",
  "Sirsi Road",
  "Other Area",
];

const SIZE_UNITS = ["sq.ft", "sq.yd", "sq.meter"];

const FURNISHING_OPTIONS = [
  { id: "Unfurnished", label: "Unfurnished", desc: "Basic fixtures, lights & fans" },
  { id: "Semi-Furnished", label: "Semi-Furnished", desc: "Wardrobes, modular kitchen, lights & fans" },
  { id: "Fully Furnished", label: "Fully Furnished", desc: "AC, sofa, TV, fridge, beds & appliances" },
];

const FLOOR_OPTIONS = [
  "Ground Floor",
  "1st Floor",
  "2nd Floor",
  "3rd Floor",
  "4th+ Floor",
  "Entire Building",
  "Independent Floor",
];

const AVAILABILITY_OPTIONS = [
  "Available Immediately",
  "Within 15 days",
  "Within 1 month",
  "After 1 month",
];

const DEPOSIT_OPTIONS = [
  "1 Month Rent",
  "2 Months Rent",
  "3 Months Rent",
  "Custom / Negotiable",
];

const NEGOTIATION_OPTIONS = [
  "Yes, open to negotiation",
  "Slightly negotiable",
  "Fixed / Non-negotiable",
];

const TENANT_OPTIONS = [
  "Family only",
  "Working Professionals",
  "Corporate / Company Lease",
  "Bachelor (Male)",
  "Bachelor (Female)",
  "Students",
  "Any genuine tenant",
];

const FOOD_OPTIONS = ["Vegetarian only", "No restriction / Open"];
const PETS_OPTIONS = ["Yes, pets allowed", "No pets", "Negotiable / Small pets only"];
const NOTICE_OPTIONS = ["1 Month", "2 Months", "3 Months", "Flexible"];
const LEASE_DURATION_OPTIONS = ["Less than 6 months", "11 Months (Standard)", "1–2 years", "Long term (2+ years)"];

const AMENITY_OPTIONS = [
  "Covered Car Parking",
  "Lift / Elevator",
  "24/7 Water Supply",
  "100% Power Backup",
  "Gated Security Guard",
  "CCTV Surveillance",
  "Private Balcony",
  "Modular Kitchen",
  "Gym / Clubhouse",
  "Park / Garden",
];

const CALL_TIME_OPTIONS = [
  "Prefer WhatsApp conversation",
  "Anytime (9 AM – 8 PM)",
  "Morning (9 AM – 12 PM)",
  "Afternoon (12 PM – 4 PM)",
  "Evening (4 PM – 8 PM)",
];

/* ── Type Specific Options (Matching Buy Section) ── */
const FLAT_BHK_OPTIONS = ["1 BHK", "2 BHK", "3 BHK", "4+ BHK", "Duplex / Penthouse"];
const FLAT_BUILDING_OPTIONS = [
  "Low Rise (G+2 / G+3)",
  "High Rise with Club Amenities",
  "High Rise without Amenities",
];
const FLAT_PARKING_OPTIONS = ["Covered Parking", "Open Parking", "No Parking"];

const VILLA_BHK_OPTIONS = ["2 BHK", "3 BHK", "4 BHK", "5+ BHK / Luxury Bungalow"];
const VILLA_FLOORS_OPTIONS = ["Single Storey (Ground)", "Duplex (G+1)", "Triplex (G+2)", "Independent Floor"];
const ROAD_WIDTH_OPTIONS = ["30 ft+", "40 ft+", "60 ft+", "100 ft+"];
const GATED_OPTIONS = ["Yes (Gated Colony)", "No (Open Layout)"];

const COMMERCIAL_TYPE_OPTIONS = [
  "Office Space",
  "Retail Shop",
  "Showroom",
  "Warehouse / Industrial",
  "Commercial Floor",
];
const COMMERCIAL_FLOOR_OPTIONS = [
  "Ground Floor",
  "Basement",
  "1st / 2nd Floor",
  "Entire Building",
];

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
};

/* ─── Currency Formatter Helper ───────────────────── */
const formatRentDisplay = (val) => {
  if (!val) return "";
  const num = Number(val);
  if (isNaN(num) || num <= 0) return "";
  if (num >= 100000) {
    return "₹ " + (num / 100000).toFixed(2) + " Lakh / month";
  }
  return "₹ " + num.toLocaleString("en-IN") + " / month";
};

/* ─── Main Component ──────────────────────────────── */
export default function RentOwnerForm() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  // Step 1 — Role & Property Details
  const [userRole, setUserRole] = useState("Owner");
  const [propertyType, setPropertyType] = useState("Apartment / Flat");
  const [locality, setLocality] = useState("Jagatpura");
  const [specificArea, setSpecificArea] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [mapLocation, setMapLocation] = useState("");
  const [size, setSize] = useState("");
  const [sizeUnit, setSizeUnit] = useState("sq.ft");
  const [expectedRent, setExpectedRent] = useState("");
  const [isOpenToValuation, setIsOpenToValuation] = useState(false);
  const [isRentNegotiable, setIsRentNegotiable] = useState("Slightly negotiable");
  const [furnishing, setFurnishing] = useState("Semi-Furnished");
  const [floor, setFloor] = useState("1st Floor");
  const [yearOfConstruction, setYearOfConstruction] = useState("");
  const [isVacantNow, setIsVacantNow] = useState("Yes");
  const todayDateStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const [availableDate, setAvailableDate] = useState(new Date().toISOString().split("T")[0]);

  // Step 1 — Property Specific Dynamic Fields
  // Flat
  const [flatBhk, setFlatBhk] = useState("2 BHK");
  const [flatFloor, setFlatFloor] = useState("2nd");
  const [totalFloors, setTotalFloors] = useState("8");
  const [buildingType, setBuildingType] = useState("High Rise with Club Amenities");
  const [parkingType, setParkingType] = useState("Covered Parking");

  // Villa / House
  const [villaBhk, setVillaBhk] = useState("3 BHK");
  const [villaFloors, setVillaFloors] = useState("Duplex (G+1)");
  const [villaRoadWidth, setVillaRoadWidth] = useState("40 ft+");
  const [villaGated, setVillaGated] = useState("Yes (Gated Colony)");

  // Commercial
  const [commercialType, setCommercialType] = useState("Office Space");
  const [commercialFloor, setCommercialFloor] = useState("Ground Floor");

  // Photos
  const [photosAvailable, setPhotosAvailable] = useState("No");
  const [uploadedPhotos, setUploadedPhotos] = useState([]);

  // Step 2 — Tenant Preferences & Amenities
  const [preferredTenants, setPreferredTenants] = useState(["Family only", "Working Professionals"]);
  const [unwantedTenantProfile, setUnwantedTenantProfile] = useState("");
  const [amenities, setAmenities] = useState(["Covered Car Parking", "Lift / Elevator", "24/7 Water Supply"]);
  const [extraNotes, setExtraNotes] = useState("");

  // Step 3 — Contact Details & Brokerage Confirmation
  const [contact, setContact] = useState({
    name: "",
    phone: "",
    email: "",
    preferredTime: "Prefer WhatsApp conversation",
  });
  const [agreedBrokerage, setAgreedBrokerage] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("");

  // Reviews sidebar auto-rotation
  const [reviews, setReviews] = useState(MOCK_REVIEWS);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);
  const [isReviewHovered, setIsReviewHovered] = useState(false);
  const [reviewDirection, setReviewDirection] = useState(1);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.getReviews();
        if (data && data.length > 0) {
          const sorted = [...data].sort((a, b) => (b.role_type === "owner" ? 1 : 0) - (a.role_type === "owner" ? 1 : 0));
          setReviews(sorted);
        }
      } catch (err) {
        setReviews(MOCK_REVIEWS);
      }
    })();
  }, []);

  useEffect(() => {
    if (isReviewHovered || !reviews || reviews.length <= 1) return;
    const interval = setInterval(() => {
      setReviewDirection(1);
      setActiveReviewIdx((prev) => (prev + 1) % reviews.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isReviewHovered, reviews]);

  // Photo upload handler
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const newPhotos = files.map((file) => ({
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2) + " MB",
      preview: URL.createObjectURL(file),
    }));
    setUploadedPhotos((prev) => [...prev, ...newPhotos].slice(0, 8));
    toast.success(files.length + " photo(s) selected");
  };

  const removePhoto = (index) => {
    setUploadedPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  // Toggle tenant preference
  const toggleTenantPreference = (t) => {
    if (preferredTenants.includes(t)) {
      if (preferredTenants.length > 1) {
        setPreferredTenants(preferredTenants.filter((item) => item !== t));
      }
    } else {
      setPreferredTenants([...preferredTenants, t]);
    }
  };

  // Toggle amenity
  const toggleAmenity = (a) => {
    if (amenities.includes(a)) {
      setAmenities(amenities.filter((item) => item !== a));
    } else {
      setAmenities([...amenities, a]);
    }
  };

  /* ─── Handlers ───────────────────────────────────── */
  const handleStep1Next = () => {
    if (!locality) {
      toast.error("Please select a locality.");
      return;
    }
    if (!propertyAddress.trim()) {
      toast.error("Please enter the property address.");
      return;
    }
    if (!expectedRent || Number(expectedRent) <= 0) {
      toast.error("Please enter your expected monthly rent.");
      return;
    }
    setStep(2);
    window.scrollTo({ top: 380, behavior: "smooth" });
  };

  const handleStep2Next = () => {
    if (preferredTenants.length === 0) {
      toast.error("Please select at least one tenant preference.");
      return;
    }
    setStep(3);
    window.scrollTo({ top: 380, behavior: "smooth" });
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!contact.name.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    if (!contact.phone.trim()) {
      toast.error("Please enter your mobile number.");
      return;
    }
    const phoneDigits = contact.phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      toast.error("Please enter a valid mobile number (at least 10 digits).");
      return;
    }
    if (!agreedBrokerage) {
      toast.error("Please confirm the 15 days brokerage terms to proceed.");
      return;
    }

    setSubmitting(true);
    const refCode = "PJ-OWN-" + Math.floor(100000 + Math.random() * 900000);
    setSubmittedRef(refCode);

    try {
      await submitLead({
        name: contact.name,
        phone: contact.phone,
        email: contact.email || "",
        category: "Rental Listing (" + userRole + "): " + propertyType + " in " + locality,
        budget: "₹ " + Number(expectedRent).toLocaleString("en-IN") + " / month",
        message: [
          "Role: " + userRole,
          "Property Type: " + propertyType,
          "Locality: " + locality + (specificArea ? " (" + specificArea + ")" : ""),
          "Full Address: " + propertyAddress,
          mapLocation ? "Google Map Link: " + mapLocation : null,
          size ? "Size: " + size + " " + sizeUnit : null,
          "Expected Rent: ₹ " + Number(expectedRent).toLocaleString("en-IN") + " / month",
          "Negotiable: " + isRentNegotiable,
          yearOfConstruction ? "Year of Construction: " + yearOfConstruction : null,
          "Furnishing: " + furnishing,
          "Vacancy: " + (isVacantNow === "Yes" ? "Vacant now" : "Available from " + availableDate),
          "Floor: " + floor,
          propertyType === "Apartment / Flat" ? "Flat Config: " + flatBhk + " on Floor " + (flatFloor || "N/A") + ", " + buildingType + ", " + parkingType : null,
          propertyType === "Independent House / Villa" ? "Villa Config: " + villaBhk + ", " + villaFloors + ", Road " + villaRoadWidth + ", Gated: " + villaGated : null,
          propertyType === "Commercial Space" ? "Commercial Config: " + commercialType + ", " + commercialFloor : null,
          "Photos: " + photosAvailable + (uploadedPhotos.length > 0 ? " (" + uploadedPhotos.length + " uploaded)" : ""),
          "Preferred Tenants: " + preferredTenants.join(", "),
          unwantedTenantProfile ? "Do Not Want: " + unwantedTenantProfile : null,
          "Amenities: " + (amenities.join(", ") || "None"),
          "Brokerage: 15 days brokerage confirmed (Zero upfront)",
          "Callback: " + contact.preferredTime,
          extraNotes ? "Notes: " + extraNotes : null,
          "Ref: " + refCode,
        ]
          .filter(Boolean)
          .map((s) => "[" + s + "]")
          .join(" "),
        source_page: "/rent/list",
      });

      toast.success("Property listing received! Our rental team will contact you shortly.");
      setStep(4);
      window.scrollTo({ top: 380, behavior: "smooth" });
    } catch (err) {
      toast.error("Could not submit online. Connecting to advisor...");
      setStep(4);
      window.scrollTo({ top: 380, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F5] text-[#1E293B] min-h-screen overflow-x-hidden">
      {/* ── 1. HERO SECTION (MATCHING SELL LISTING) ── */}
      <section className="py-6 sm:py-8 lg:py-10 bg-gradient-to-b from-[#FBF9F6] via-[#F8F5F0] to-[#FAF8F5]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
            {/* Left Column: Heading, Subtext, 3 Cards & Guarantee Bar */}
            <motion.div {...fadeUp} className="lg:col-span-8 space-y-6">
              {/* Eyebrow */}
              <div className="flex items-center gap-2">
                <span className="w-6 h-0.5 bg-[#FF7A00]" />
                <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
                  JAIPUR FOCUSED. CLIENT FIRST.
                </p>
              </div>

              {/* Main Headline */}
              <div className="space-y-3 sm:space-y-4">
                <h1 className="font-heading text-3xl sm:text-5xl lg:text-[3.65rem] font-bold text-[#0D233A] tracking-tight leading-tight flex flex-col gap-1.5 sm:gap-2.5">
                  <span>List your rental property.</span>
                  <span>
                    Get <span className="text-[#FF7A00]">quality tenants.</span>
                  </span>
                </h1>

                {/* Subtext */}
                <p className="text-base sm:text-lg text-[#556980] leading-relaxed font-normal max-w-2xl">
                  Tell us about your property in 2 minutes. We'll connect you with pre-screened, verified tenants across Jaipur with zero upfront payment and complete lease agreement support.
                </p>
              </div>

              {/* Single Unified Feature Card (Sleek Compact Size) */}
              <div className="bg-white rounded-2xl border border-[#EBE5DE] shadow-[0_2px_8px_rgba(13,35,58,0.04)] overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EBE5DE]">
                  {/* Item 1 */}
                  <div className="py-3 sm:py-3.5 px-3.5 sm:px-4 flex items-center gap-2.5 sm:gap-3 group hover:bg-[#FFFAF6] transition-colors duration-200">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF4EB] to-[#FFE8D6] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-2xs">
                      <Users className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        Pre-Screened Tenants
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        Background verified profiles.
                      </p>
                    </div>
                  </div>

                  {/* Item 2 */}
                  <div className="py-3 sm:py-3.5 px-3.5 sm:px-4 flex items-center gap-2.5 sm:gap-3 group hover:bg-[#FFFAF6] transition-colors duration-200">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF4EB] to-[#FFE8D6] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-2xs">
                      <FileText className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        Standard Lease
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        Registered & dispute-free contracts.
                      </p>
                    </div>
                  </div>

                  {/* Item 3 */}
                  <div className="py-3 sm:py-3.5 px-3.5 sm:px-4 flex items-center gap-2.5 sm:gap-3 group hover:bg-[#FFFAF6] transition-colors duration-200">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF4EB] to-[#FFE8D6] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-2xs">
                      <MapPin className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        Local Experts
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        On-ground support. <span className="font-semibold text-[#0D233A]">Since 2013.</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Guarantee Banner */}
              <div className="bg-white border border-[#C5BCAD] rounded-2xl py-3 px-4 sm:px-5 flex items-center gap-3 sm:gap-3.5 shadow-2xs">
                <div className="h-7 w-7 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-[#16A34A] flex items-center justify-center shrink-0 shadow-2xs">
                  <ShieldCheck className="h-4 w-4 stroke-[2.4]" />
                </div>
                <p className="text-xs sm:text-sm md:text-[14.5px] tracking-tight flex items-center flex-wrap gap-y-1">
                  <span className="font-bold text-[#0D233A]">Zero upfront payment.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">Pre-screened verified tenants.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">Complete legal & lease agreement support.</span>
                </p>
              </div>
            </motion.div>

            {/* Right Column: Track Record */}
            <div className="lg:col-span-4 lg:pl-8 xl:pl-10 lg:border-l lg:border-[#E8E3DC] self-center">
              <TrackRecordColumn />
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. PROGRESS STEPPER (MATCHING SELL LISTING) ── */}
      <section className="py-4 sm:py-5 border-y border-[#E8E2D9] bg-white shadow-[0_2px_10px_rgba(13,35,58,0.02)] sticky top-16 z-20">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-center justify-between sm:justify-center gap-2 sm:gap-6 md:gap-10 max-w-2xl mx-auto">
            {/* Step 1 */}
            <div
              onClick={() => {
                if (step > 1 && step < 4) setStep(1);
              }}
              className={"flex items-center gap-2.5 sm:gap-3.5 transition-all " + (step > 1 && step < 4 ? "cursor-pointer group" : "")}
            >
              <div
                className={"h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 " + (
                  step === 1
                    ? "bg-gradient-to-br from-[#FF7A00] to-[#E66E00] text-white shadow-md shadow-[#FF7A00]/25 ring-4 ring-[#FF7A00]/15 scale-105"
                    : step === 4
                    ? "bg-[#16A34A] text-white"
                    : step > 1
                    ? "bg-[#0D233A] text-white group-hover:bg-[#FF7A00] transition-colors"
                    : "bg-[#F1ECE6] text-[#8C9AA8]"
                )}
              >
                {step > 1 ? <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" /> : "1"}
              </div>
              <div className="text-left">
                <p
                  className={"text-[10px] sm:text-[11px] font-bold uppercase tracking-wider " + (
                    step === 1 ? "text-[#FF7A00]" : step === 4 ? "text-[#16A34A]" : step > 1 ? "text-[#0D233A]" : "text-[#94A3B8]"
                  )}
                >
                  Step 1
                </p>
                <p
                  className={"text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight transition-colors " + (
                    step === 1 ? "text-[#0D233A]" : step === 4 ? "text-[#16A34A]" : step > 1 ? "text-[#334155] group-hover:text-[#FF7A00]" : "text-[#94A3B8]"
                  )}
                >
                  Property Details
                </p>
              </div>
            </div>

            {/* Connecting Bar 1-2 */}
            <div
              className={"flex-1 max-w-[40px] sm:max-w-[70px] md:max-w-[90px] h-1 rounded-full transition-all duration-500 " + (
                step === 4 ? "bg-[#16A34A]" : step > 1 ? "bg-gradient-to-r from-[#FF7A00] to-[#0D233A]" : "bg-[#E8E2D9]"
              )}
            />

            {/* Step 2 */}
            <div
              onClick={() => {
                if (step > 2 && step < 4) setStep(2);
              }}
              className={"flex items-center gap-2.5 sm:gap-3.5 transition-all " + (step > 2 && step < 4 ? "cursor-pointer group" : "")}
            >
              <div
                className={"h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 " + (
                  step === 2
                    ? "bg-gradient-to-br from-[#FF7A00] to-[#E66E00] text-white shadow-md shadow-[#FF7A00]/25 ring-4 ring-[#FF7A00]/15 scale-105"
                    : step === 4
                    ? "bg-[#16A34A] text-white"
                    : step > 2
                    ? "bg-[#0D233A] text-white group-hover:bg-[#FF7A00] transition-colors"
                    : "bg-[#F1ECE6] text-[#8C9AA8]"
                )}
              >
                {step > 2 ? <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" /> : "2"}
              </div>
              <div className="text-left">
                <p
                  className={"text-[10px] sm:text-[11px] font-bold uppercase tracking-wider " + (
                    step === 2 ? "text-[#FF7A00]" : step === 4 ? "text-[#16A34A]" : step > 2 ? "text-[#0D233A]" : "text-[#94A3B8]"
                  )}
                >
                  Step 2
                </p>
                <p
                  className={"text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight transition-colors " + (
                    step === 2 ? "text-[#0D233A]" : step === 4 ? "text-[#16A34A]" : step > 2 ? "text-[#334155] group-hover:text-[#FF7A00]" : "text-[#94A3B8]"
                  )}
                >
                  Tenant & Lease
                </p>
              </div>
            </div>

            {/* Connecting Bar 2-3 */}
            <div
              className={"flex-1 max-w-[40px] sm:max-w-[70px] md:max-w-[90px] h-1 rounded-full transition-all duration-500 " + (
                step === 4 ? "bg-[#16A34A]" : step > 2 ? "bg-gradient-to-r from-[#FF7A00] to-[#0D233A]" : "bg-[#E8E2D9]"
              )}
            />

            {/* Step 3 */}
            <div className="flex items-center gap-2.5 sm:gap-3.5 transition-all">
              <div
                className={"h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 " + (
                  step === 3
                    ? "bg-gradient-to-br from-[#FF7A00] to-[#E66E00] text-white shadow-md shadow-[#FF7A00]/25 ring-4 ring-[#FF7A00]/15 scale-105"
                    : step === 4
                    ? "bg-[#16A34A] text-white shadow-md shadow-[#16A34A]/25 ring-4 ring-[#16A34A]/15 scale-105"
                    : "bg-[#F1ECE6] text-[#8C9AA8]"
                )}
              >
                {step === 4 ? <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" /> : "3"}
              </div>
              <div className="text-left">
                <p
                  className={"text-[10px] sm:text-[11px] font-bold uppercase tracking-wider " + (
                    step === 3 ? "text-[#FF7A00]" : step === 4 ? "text-[#16A34A]" : "text-[#94A3B8]"
                  )}
                >
                  Step 3
                </p>
                <p
                  className={"text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight transition-colors " + (
                    step === 3 ? "text-[#0D233A]" : step === 4 ? "text-[#16A34A]" : "text-[#94A3B8]"
                  )}
                >
                  Your Contact
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. MAIN FORM & SIDEBAR GRID ── */}
      <section className="pt-8 sm:pt-10 pb-16">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-12 gap-10">
            {/* LEFT: FORM STEPS */}
            <div className="lg:col-span-8">
              <AnimatePresence mode="wait">
                {/* ── STEP 1: PROPERTY DETAILS ── */}
                {step === 1 && (
                  <motion.div key="step1" {...fadeUp} className="space-y-8">
                    <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-7 sm:p-10 space-y-9">
                      {/* Header */}
                      <div className="border-b border-[#F0ECE6] pb-6">
                        <span className="text-xs font-bold uppercase tracking-widest text-[#FF7A00] block mb-1">
                          Step 1 of 3
                        </span>
                        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] tracking-tight">
                          Tell us about your rental property
                        </h2>
                        <p className="text-sm text-[#556980] mt-1.5 leading-relaxed">
                          Provide key details like location, configuration, rent, and photos for verified tenant matching.
                        </p>
                      </div>

                      {/* Q1: Your Role */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <UserCheck className="h-4 w-4 text-[#FF7A00]" /> Your Role <span className="text-[#FF7A00]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {ROLE_OPTIONS.map(({ id, label, desc }) => {
                            const active = userRole === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setUserRole(id)}
                                className={"text-left p-4 rounded-2xl border-2 transition-all cursor-pointer relative group " + (
                                  active
                                    ? "border-[#FF7A00] bg-[#FFF8F2] shadow-sm ring-1 ring-[#FF7A00]/20"
                                    : "border-[#E8E3DC] bg-[#FAF8F5] hover:border-[#D0C8BE] hover:bg-white"
                                )}
                              >
                                {active && (
                                  <div className="absolute top-3 right-3 h-5 w-5 rounded-full bg-[#FF7A00] flex items-center justify-center">
                                    <Check className="h-3 w-3 text-white stroke-[3]" />
                                  </div>
                                )}
                                <p className={"text-xs sm:text-sm font-bold " + (active ? "text-[#FF7A00]" : "text-[#0D233A]")}>
                                  {label}
                                </p>
                                <p className="text-[11px] text-[#64748B] mt-1 leading-snug">{desc}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Q2: Property Type (Single-Select Tiles with Images) */}
                      <div className="space-y-3 pt-2">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <Building2 className="h-4 w-4 text-[#FF7A00]" /> Property Type <span className="text-[#FF7A00]">*</span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                          {PROPERTY_TYPES.map(({ id, label, icon, desc }) => {
                            const active = propertyType === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setPropertyType(id)}
                                className={"relative text-left p-4 rounded-2xl border-2 transition-all flex flex-col justify-between cursor-pointer group min-h-[140px] " + (
                                  active
                                    ? "border-[#FF7A00] bg-[#FFF8F2] shadow-sm ring-1 ring-[#FF7A00]/20"
                                    : "border-[#E8E3DC] bg-[#FAF8F5] hover:border-[#FF7A00]/50 hover:bg-white"
                                )}
                              >
                                {active && (
                                  <div className="absolute top-2.5 right-2.5 h-5 w-5 rounded-full bg-[#FF7A00] flex items-center justify-center shadow-xs">
                                    <Check className="h-3 w-3 text-white stroke-[3]" />
                                  </div>
                                )}

                                <div className="h-10 w-10 rounded-xl bg-white border border-[#E8E3DC] p-1.5 flex items-center justify-center mb-2 shadow-2xs group-hover:scale-105 transition-transform">
                                  <img
                                    src={icon}
                                    alt={label}
                                    className={"w-full h-full object-contain " + (
                                      active
                                        ? "[filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)]"
                                        : "opacity-75"
                                    )}
                                  />
                                </div>

                                <div>
                                  <p className={"text-xs sm:text-[13px] font-bold leading-snug " + (active ? "text-[#FF7A00]" : "text-[#0D233A]")}>
                                    {label}
                                  </p>
                                  <p className="text-[10.5px] text-[#64748B] mt-0.5 leading-tight">{desc}</p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Q3: Locality Chips + Specific Area Input */}
                      <div className="space-y-3 pt-2">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-[#FF7A00]" /> Property Locality <span className="text-[#FF7A00]">*</span>
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {POPULAR_LOCALITIES.map((loc) => {
                            const active = locality === loc;
                            return (
                              <button
                                key={loc}
                                type="button"
                                onClick={() => setLocality(loc)}
                                className={"px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer flex items-center gap-1.5 " + (
                                  active
                                    ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                                    : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:border-[#D0C8BE] hover:bg-white"
                                )}
                              >
                                <MapPin className={"h-3.5 w-3.5 " + (active ? "text-[#FF7A00]" : "text-[#94A3B8]")} />
                                {loc}
                              </button>
                            );
                          })}
                        </div>

                        <div className="pt-1">
                          <Input
                            value={specificArea}
                            onChange={(e) => setSpecificArea(e.target.value)}
                            placeholder="Specific colony, scheme, or landmark (e.g. Model Town, near Apex Circle, near Metro...)"
                            className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-xs sm:text-sm h-11"
                          />
                        </div>
                      </div>

                      {/* Q4: Property Full Address & Google Map Link */}
                      <div className="space-y-4 pt-2">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                            <Home className="h-4 w-4 text-[#FF7A00]" /> Property Address <span className="text-[#FF7A00]">*</span>
                          </label>
                          <Input
                            value={propertyAddress}
                            onChange={(e) => setPropertyAddress(e.target.value)}
                            placeholder="Flat/House number, building/society name, street..."
                            className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-xs sm:text-sm h-12 focus-visible:ring-[#FF7A00]"
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-bold text-[#0D233A] flex items-center justify-between">
                            <span className="flex items-center gap-1.5">
                              <LinkIcon className="h-3.5 w-3.5 text-[#FF7A00]" /> Google Maps Location Link
                            </span>
                            <span className="text-xs text-[#94A3B8] font-normal">(Optional)</span>
                          </label>
                          <Input
                            value={mapLocation}
                            onChange={(e) => setMapLocation(e.target.value)}
                            placeholder="Paste Google Maps link (e.g. https://maps.app.goo.gl/...)"
                            className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-xs sm:text-sm h-11"
                          />
                        </div>
                      </div>
                      {/* Q5: Expected Monthly Rent with Live Formatter */}
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                            <IndianRupee className="h-4 w-4 text-[#FF7A00]" /> Expected Monthly Rent <span className="text-[#FF7A00]">*</span>
                          </label>
                          {expectedRent && Number(expectedRent) > 0 && (
                            <span className="text-xs font-bold text-[#FF7A00] bg-[#FFF4EB] border border-[#FFE0CC] px-3 py-1 rounded-full">
                              {formatRentDisplay(expectedRent)}
                            </span>
                          )}
                        </div>

                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#64748B]">₹</span>
                          <Input
                            type="number"
                            value={expectedRent}
                            onChange={(e) => setExpectedRent(e.target.value)}
                            placeholder="e.g. 22000"
                            className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-sm h-12 pl-8 focus-visible:ring-[#FF7A00]"
                            required
                          />
                        </div>

                        {/* Quick Suggestions */}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span className="text-xs text-[#8C9AA8] font-medium mr-1">Quick fill:</span>
                          {[12000, 18000, 25000, 35000, 50000].map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => setExpectedRent(String(amt))}
                              className="text-xs px-2.5 py-1 rounded-lg border border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:border-[#FF7A00] hover:text-[#FF7A00] font-medium transition-colors cursor-pointer"
                            >
                              ₹{amt.toLocaleString("en-IN")}
                            </button>
                          ))}
                        </div>

                        {/* Rent Negotiation */}
                        <div className="pt-2 space-y-2">
                          <label className="text-xs font-bold text-[#0D233A] block">
                            Is the rent negotiable?
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {NEGOTIATION_OPTIONS.map((opt) => {
                              const active = isRentNegotiable === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setIsRentNegotiable(opt)}
                                  className={"py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center " + (
                                    active
                                      ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:border-[#D0C8BE] hover:bg-white"
                                  )}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Open to valuation */}
                        <div className="pt-1">
                          <label className="flex items-center gap-2.5 text-xs text-[#556980] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isOpenToValuation}
                              onChange={(e) => setIsOpenToValuation(e.target.checked)}
                              className="rounded border-[#D4CECA] text-[#FF7A00] focus:ring-[#FF7A00] accent-[#FF7A00] h-4 w-4 cursor-pointer"
                            />
                            <span>Open to rental market valuation & advice from PlotJi specialists</span>
                          </label>
                        </div>
                      </div>

                      {/* Q7: Dynamic Property Specific Questions */}
                      {propertyType === "Apartment / Flat" && (
                        <div className="space-y-4 p-5 rounded-2xl bg-[#FFFBF7] border border-[#FFE8D6]">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                            Apartment / Flat Details
                          </p>

                          <div className="space-y-2">
                            <label className="text-xs font-bold text-[#0D233A] block">Bedrooms / Configuration</label>
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                              {FLAT_BHK_OPTIONS.map((bhk) => (
                                <button
                                  key={bhk}
                                  type="button"
                                  onClick={() => setFlatBhk(bhk)}
                                  className={"py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer " + (
                                    flatBhk === bhk
                                      ? "border-[#FF7A00] bg-white text-[#FF7A00] shadow-2xs"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:bg-white"
                                  )}
                                >
                                  {bhk}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#0D233A] block">Floor on</label>
                            <Input
                              value={flatFloor}
                              onChange={(e) => setFlatFloor(e.target.value)}
                              placeholder="e.g. 3rd Floor"
                              className="rounded-xl border-[#E8E3DC] bg-white text-xs h-10"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-xs font-bold text-[#0D233A] block">Building Structure</label>
                            <div className="grid sm:grid-cols-3 gap-2">
                              {FLAT_BUILDING_OPTIONS.map((bt) => (
                                <button
                                  key={bt}
                                  type="button"
                                  onClick={() => setBuildingType(bt)}
                                  className={"py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer " + (
                                    buildingType === bt
                                      ? "border-[#FF7A00] bg-white text-[#FF7A00] shadow-2xs"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:bg-white"
                                  )}
                                >
                                  {bt}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {propertyType === "Independent House / Villa" && (
                        <div className="space-y-4 p-5 rounded-2xl bg-[#FFFBF7] border border-[#FFE8D6]">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                            Villa / House Details
                          </p>

                          <div className="space-y-2">
                            <label className="text-xs font-bold text-[#0D233A] block">Bedrooms</label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {VILLA_BHK_OPTIONS.map((bhk) => (
                                <button
                                  key={bhk}
                                  type="button"
                                  onClick={() => setVillaBhk(bhk)}
                                  className={"py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer " + (
                                    villaBhk === bhk
                                      ? "border-[#FF7A00] bg-white text-[#FF7A00] shadow-2xs"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:bg-white"
                                  )}
                                >
                                  {bhk}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="text-xs font-bold text-[#0D233A] block">Floor Structure</label>
                            <div className="grid sm:grid-cols-4 gap-2">
                              {VILLA_FLOORS_OPTIONS.map((vf) => (
                                <button
                                  key={vf}
                                  type="button"
                                  onClick={() => setVillaFloors(vf)}
                                  className={"py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer " + (
                                    villaFloors === vf
                                      ? "border-[#FF7A00] bg-white text-[#FF7A00] shadow-2xs"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:bg-white"
                                  )}
                                >
                                  {vf}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-[#0D233A] block">Facing Road Width</label>
                              <div className="grid grid-cols-4 gap-1.5">
                                {ROAD_WIDTH_OPTIONS.map((rw) => (
                                  <button
                                    key={rw}
                                    type="button"
                                    onClick={() => setVillaRoadWidth(rw)}
                                    className={"py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer " + (
                                      villaRoadWidth === rw
                                        ? "border-[#FF7A00] bg-white text-[#FF7A00] shadow-2xs"
                                        : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980]"
                                    )}
                                  >
                                    {rw}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-[#0D233A] block">Gated Colony?</label>
                              <div className="grid grid-cols-2 gap-1.5">
                                {GATED_OPTIONS.map((go) => (
                                  <button
                                    key={go}
                                    type="button"
                                    onClick={() => setVillaGated(go)}
                                    className={"py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer " + (
                                      villaGated === go
                                        ? "border-[#FF7A00] bg-white text-[#FF7A00] shadow-2xs"
                                        : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980]"
                                    )}
                                  >
                                    {go}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {propertyType === "Commercial Space" && (
                        <div className="space-y-4 p-5 rounded-2xl bg-[#FFFBF7] border border-[#FFE8D6]">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                            Commercial Space Details
                          </p>

                          <div className="space-y-2">
                            <label className="text-xs font-bold text-[#0D233A] block">Commercial Category</label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                              {COMMERCIAL_TYPE_OPTIONS.map((ct) => (
                                <button
                                  key={ct}
                                  type="button"
                                  onClick={() => setCommercialType(ct)}
                                  className={"py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer " + (
                                    commercialType === ct
                                      ? "border-[#FF7A00] bg-white text-[#FF7A00] shadow-2xs"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:bg-white"
                                  )}
                                >
                                  {ct}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="text-xs font-bold text-[#0D233A] block">Floor Level</label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {COMMERCIAL_FLOOR_OPTIONS.map((cf) => (
                                <button
                                  key={cf}
                                  type="button"
                                  onClick={() => setCommercialFloor(cf)}
                                  className={"py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer " + (
                                    commercialFloor === cf
                                      ? "border-[#FF7A00] bg-white text-[#FF7A00] shadow-2xs"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:bg-white"
                                  )}
                                >
                                  {cf}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Q8: Furnishing Status */}
                      <div className="space-y-3 pt-2">
                        <label className="text-sm font-bold text-[#0D233A] block">
                          Furnishing Status <span className="text-[#FF7A00]">*</span>
                        </label>
                        <div className="grid sm:grid-cols-3 gap-3">
                          {FURNISHING_OPTIONS.map(({ id, label, desc }) => {
                            const active = furnishing === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setFurnishing(id)}
                                className={"text-left p-4 rounded-2xl border-2 transition-all cursor-pointer group " + (
                                  active
                                    ? "border-[#FF7A00] bg-[#FFF8F2] shadow-sm ring-1 ring-[#FF7A00]/20"
                                    : "border-[#E8E3DC] bg-[#FAF8F5] hover:border-[#D0C8BE] hover:bg-white"
                                )}
                              >
                                <p className={"text-xs sm:text-sm font-bold " + (active ? "text-[#FF7A00]" : "text-[#0D233A]")}>
                                  {active && <CheckCircle2 className="h-4 w-4 inline mr-1.5 text-[#FF7A00]" />}
                                  {label}
                                </p>
                                <p className="text-[11px] text-[#64748B] mt-1 leading-snug">{desc}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Year of Construction */}
                      <div className="space-y-2 pt-2">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-[#FF7A00]" /> Year of construction?
                        </label>
                        <Input
                          type="number"
                          value={yearOfConstruction}
                          onChange={(e) => setYearOfConstruction(e.target.value)}
                          placeholder="e.g. 2022 (Year built or approximate year)"
                          min="1950"
                          max="2035"
                          className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-sm h-12 focus-visible:ring-[#FF7A00]"
                        />
                      </div>

                      {/* Property Vacancy & Availability */}
                      <div className="space-y-3 pt-2">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <Home className="h-4 w-4 text-[#FF7A00]" /> Is property vacant now? <span className="text-[#FF7A00]">*</span>
                        </label>
                        <div className="grid grid-cols-2 gap-3 max-w-xs">
                          {["Yes", "No"].map((opt) => {
                            const active = isVacantNow === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setIsVacantNow(opt)}
                                className={"py-2.5 px-4 rounded-xl border-2 text-sm font-bold transition-all cursor-pointer text-center " + (
                                  active
                                    ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs"
                                    : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:bg-white"
                                )}
                              >
                                {active && <Check className="h-4 w-4 inline mr-1 text-[#FF7A00] stroke-[2.5]" />}
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {isVacantNow === "No" && (
                          <div className="space-y-2 pt-2">
                            <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                              <Calendar className="h-4 w-4 text-[#FF7A00]" /> When will the property be available? <span className="text-[#FF7A00]">*</span>
                            </label>
                            <div className="max-w-xs">
                              <Input
                                type="date"
                                value={availableDate}
                                min={todayDateStr}
                                onChange={(e) => {
                                  if (e.target.value && e.target.value < todayDateStr) {
                                    setAvailableDate(todayDateStr);
                                  } else {
                                    setAvailableDate(e.target.value);
                                  }
                                }}
                                className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-sm h-12 focus-visible:ring-[#FF7A00]"
                              />
                            </div>
                            <p className="text-xs text-[#64748B]">
                              Expected date when property will be ready for the new tenant.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Q10: Photo Availability & Interactive Uploader (Matching SellListing) */}
                      <div className="space-y-4 pt-2">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                            <Camera className="h-4 w-4 text-[#FF7A00]" /> Are photos of the property available?
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {["Yes, upload now", "Will share on WhatsApp", "Need PlotJi photoshoot"].map((opt) => {
                              const active = photosAvailable === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setPhotosAvailable(opt)}
                                  className={"py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center " + (
                                    active
                                      ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:bg-white"
                                  )}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {photosAvailable === "Yes, upload now" && (
                          <div className="space-y-3 p-5 rounded-2xl bg-[#FAF8F5] border-2 border-dashed border-[#FFE0CC]">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Upload className="h-4 w-4 text-[#FF7A00]" />
                                <span className="text-xs font-bold text-[#0D233A]">Upload Property Photos (Max 8)</span>
                              </div>
                              <span className="text-xs text-[#94A3B8]">{uploadedPhotos.length}/8 uploaded</span>
                            </div>

                            <label className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-[#E8E3DC] hover:border-[#FF7A00] bg-white cursor-pointer transition-colors group">
                              <Camera className="h-8 w-8 text-[#94A3B8] group-hover:text-[#FF7A00] transition-colors mb-2" />
                              <span className="text-xs font-bold text-[#0D233A] group-hover:text-[#FF7A00]">
                                Click or drag photos here to upload
                              </span>
                              <span className="text-[11px] text-[#94A3B8] mt-0.5">JPEG, PNG, WebP up to 10MB each</span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handlePhotoUpload}
                                className="hidden"
                              />
                            </label>

                            {uploadedPhotos.length > 0 && (
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                                {uploadedPhotos.map((photo, index) => (
                                  <div
                                    key={index}
                                    className="relative rounded-xl overflow-hidden border border-[#E8E3DC] aspect-video group bg-slate-100"
                                  >
                                    <img
                                      src={photo.preview}
                                      alt={photo.name}
                                      className="w-full h-full object-cover"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => removePhoto(index)}
                                      className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                                      aria-label="Remove photo"
                                    >
                                      <X className="h-3.5 w-3.5 stroke-[2.5]" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Navigation */}
                      <div className="pt-4 border-t border-[#F0ECE6] space-y-4">
                        <div className="flex items-center gap-2 text-xs text-[#64748B]">
                          <Lock className="h-4 w-4 text-[#16A34A] shrink-0" />
                          <span>100% private. Your property address is only shared with verified, screened tenants.</span>
                        </div>

                        <Button
                          type="button"
                          onClick={handleStep1Next}
                          className="w-full bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-base py-6 rounded-2xl shadow-md shadow-[#FF7A00]/25 group cursor-pointer"
                        >
                          Next: Tenant & Lease Terms
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* ── STEP 2: TENANT & LEASE TERMS ── */}
                {step === 2 && (
                  <motion.div key="step2" {...fadeUp} className="space-y-8">
                    <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-7 sm:p-10 space-y-9">
                      {/* Header */}
                      <div className="border-b border-[#F0ECE6] pb-6">
                        <span className="text-xs font-bold uppercase tracking-widest text-[#FF7A00] block mb-1">
                          Step 2 of 3
                        </span>
                        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] tracking-tight">
                          Tenant Preferences & Lease Terms
                        </h2>
                        <p className="text-sm text-[#556980] mt-1.5 leading-relaxed">
                          Define who you prefer to rent to and what amenities your property provides.
                        </p>
                      </div>

                      {/* Summary Banner of Step 1 */}
                      <div className="bg-[#FAF8F5] rounded-2xl p-4 sm:p-5 border border-[#E8E3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1.5 min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C9AA8]">
                            Property Summary
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FFE0CC] px-2.5 py-0.5 rounded-full">
                              {userRole}: {propertyType}
                            </span>
                            <span className="text-xs font-semibold bg-[#0D233A]/10 text-[#0D233A] border border-[#0D233A]/20 px-2.5 py-0.5 rounded-full">
                              {locality}
                            </span>
                            <span className="text-xs font-semibold bg-[#16A34A]/10 text-[#16A34A] border border-[#BBF7D0] px-2.5 py-0.5 rounded-full">
                              ₹{Number(expectedRent).toLocaleString("en-IN")}/mo
                            </span>
                            <span className="text-xs font-semibold bg-[#475569]/10 text-[#475569] border border-[#CBD5E1] px-2.5 py-0.5 rounded-full">
                              {furnishing}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setStep(1);
                            window.scrollTo({ top: 380, behavior: "smooth" });
                          }}
                          className="text-xs font-bold text-[#FF7A00] hover:underline shrink-0 self-start sm:self-center cursor-pointer"
                        >
                          Change
                        </button>
                      </div>

                      {/* Preferred Tenant Profile */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                            <Users className="h-4 w-4 text-[#FF7A00]" /> Preferred Tenant Profile <span className="text-[#FF7A00]">*</span>
                          </label>
                          <span className="text-xs text-[#94A3B8]">Select all that apply</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {TENANT_OPTIONS.map((t) => {
                            const active = preferredTenants.includes(t);
                            return (
                              <button
                                key={t}
                                type="button"
                                onClick={() => toggleTenantPreference(t)}
                                className={"px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer flex items-center gap-1.5 " + (
                                  active
                                    ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                                    : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:border-[#D0C8BE] hover:bg-white"
                                )}
                              >
                                {active && <Check className="h-3.5 w-3.5 text-[#FF7A00] stroke-[2.5]" />}
                                {t}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Any specific tenant profile you do not want? */}
                      <div className="space-y-2 pt-2">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <Users className="h-4 w-4 text-[#FF7A00]" /> Any specific tenant profile you do not want?
                        </label>
                        <Input
                          value={unwantedTenantProfile}
                          onChange={(e) => setUnwantedTenantProfile(e.target.value)}
                          placeholder="e.g. No bachelors, students, late-night shifts, etc."
                          className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-sm h-12 focus-visible:ring-[#FF7A00]"
                        />
                      </div>

                      {/* Q14: Amenities Available */}
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-[#0D233A] block">
                            Amenities Available at Property
                          </label>
                          <span className="text-xs text-[#94A3B8]">Select all that apply</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {AMENITY_OPTIONS.map((a) => {
                            const active = amenities.includes(a);
                            return (
                              <button
                                key={a}
                                type="button"
                                onClick={() => toggleAmenity(a)}
                                className={"px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer flex items-center gap-1.5 " + (
                                  active
                                    ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                                    : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:border-[#D0C8BE] hover:bg-white"
                                )}
                              >
                                {active ? (
                                  <Check className="h-3.5 w-3.5 text-[#FF7A00] stroke-[2.5]" />
                                ) : (
                                  <Sparkles className="h-3.5 w-3.5 text-[#94A3B8]" />
                                )}
                                {a}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Q15: Additional Notes */}
                      <div className="space-y-2 pt-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-[#0D233A]">
                            Additional notes about property or society rules <span className="font-normal text-[#94A3B8]">(Optional)</span>
                          </label>
                          <span className="text-xs text-[#94A3B8]">{extraNotes.length}/300</span>
                        </div>
                        <Textarea
                          value={extraNotes}
                          onChange={(e) => setExtraNotes(e.target.value.slice(0, 300))}
                          placeholder="e.g. Society maintenance included in rent, separate electricity meter, family preferred on 2nd floor..."
                          rows={3}
                          className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-xs sm:text-sm resize-none focus-visible:ring-[#FF7A00]"
                        />
                      </div>

                      {/* Navigation Buttons */}
                      <div className="pt-4 border-t border-[#F0ECE6] flex flex-col sm:flex-row gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setStep(1);
                            window.scrollTo({ top: 380, behavior: "smooth" });
                          }}
                          className="sm:w-36 border-[#E8E3DC] text-[#556980] hover:bg-[#FAF8F5] rounded-2xl py-6 cursor-pointer"
                        >
                          <ArrowLeft className="mr-2 h-4 w-4" /> Back
                        </Button>
                        <Button
                          type="button"
                          onClick={handleStep2Next}
                          className="flex-1 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-base py-6 rounded-2xl shadow-md shadow-[#FF7A00]/25 group cursor-pointer"
                        >
                          Next: Contact Details
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* ── STEP 3: CONTACT DETAILS ── */}
                {step === 3 && (
                  <motion.div key="step3" {...fadeUp} className="space-y-8">
                    <form onSubmit={handleFinalSubmit}>
                      <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-7 sm:p-10 space-y-8">
                        {/* Header */}
                        <div className="border-b border-[#F0ECE6] pb-6">
                          <span className="text-xs font-bold uppercase tracking-widest text-[#FF7A00] block mb-1">
                            Step 3 of 3
                          </span>
                          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] tracking-tight">
                            Almost done! How can we connect verified tenants?
                          </h2>
                          <p className="text-sm text-[#556980] mt-1.5 leading-relaxed">
                            Our rental specialist will review your property and share pre-screened tenant matches.
                          </p>
                        </div>

                        {/* Full Summary Box */}
                        <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-[#E8E3DC] space-y-3">
                          <p className="text-xs font-bold text-[#0D233A] uppercase tracking-wider">
                            Rental Listing Summary
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FFE0CC] px-2.5 py-0.5 rounded-full">
                              {userRole}: {propertyType}
                            </span>
                            <span className="text-xs font-semibold bg-[#0D233A]/10 text-[#0D233A] border border-[#0D233A]/20 px-2.5 py-0.5 rounded-full">
                              {locality}
                            </span>
                            <span className="text-xs font-semibold bg-[#16A34A]/10 text-[#16A34A] border border-[#BBF7D0] px-2.5 py-0.5 rounded-full">
                              ₹{Number(expectedRent).toLocaleString("en-IN")}/month
                            </span>
                            <span className="text-xs font-semibold bg-[#475569]/10 text-[#475569] border border-[#CBD5E1] px-2.5 py-0.5 rounded-full">
                              {furnishing}
                            </span>
                            <span className="text-xs font-semibold bg-[#0284C7]/10 text-[#0284C7] border border-[#BAE6FD] px-2.5 py-0.5 rounded-full">
                              {isVacantNow === "Yes" ? "Vacant Now" : "Avail from: " + availableDate}
                            </span>
                            <span className="text-xs font-semibold bg-[#8B5CF6]/10 text-[#7C3AED] border border-[#DDD6FE] px-2.5 py-0.5 rounded-full">
                              Tenants: {preferredTenants.join(", ")}
                            </span>
                          </div>
                        </div>

                        {/* Contact Inputs */}
                        <div className="space-y-5">
                          {/* Name */}
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-[#0D233A]">
                              Full Name <span className="text-[#FF7A00]">*</span>
                            </label>
                            <Input
                              value={contact.name}
                              onChange={(e) => setContact({ ...contact, name: e.target.value })}
                              placeholder="Your full name"
                              className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-sm h-12 focus-visible:ring-[#FF7A00]"
                              required
                            />
                          </div>

                          {/* Mobile */}
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-[#0D233A]">
                              Mobile Number (WhatsApp) <span className="text-[#FF7A00]">*</span>
                            </label>
                            <div className="relative">
                              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#64748B]">
                                +91
                              </span>
                              <Input
                                value={contact.phone}
                                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                                placeholder="98765 43210"
                                type="tel"
                                className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-sm h-12 pl-12 focus-visible:ring-[#FF7A00]"
                                required
                              />
                            </div>
                          </div>

                          {/* Email (Optional) */}
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-[#0D233A]">
                              Email Address <span className="font-normal text-[#94A3B8] text-xs">(Optional)</span>
                            </label>
                            <Input
                              value={contact.email}
                              onChange={(e) => setContact({ ...contact, email: e.target.value })}
                              placeholder="name@example.com"
                              type="email"
                              className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-sm h-12 focus-visible:ring-[#FF7A00]"
                            />
                          </div>

                          {/* Preferred Callback Time */}
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                              <Clock className="h-4 w-4 text-[#FF7A00]" /> Preferred Callback Time
                            </label>
                            <Select
                              value={contact.preferredTime}
                              onValueChange={(v) => setContact({ ...contact, preferredTime: v })}
                            >
                              <SelectTrigger className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] h-12 text-sm focus:ring-[#FF7A00]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {CALL_TIME_OPTIONS.map((t) => (
                                  <SelectItem key={t} value={t}>{t}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* 15 Days Brokerage Tick Box (Zero upfront payment) */}
                          <div className="pt-2">
                            <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFF8F2] border border-[#FFE0CC] cursor-pointer hover:border-[#FF7A00]/50 transition-colors select-none group">
                              <input
                                type="checkbox"
                                checked={agreedBrokerage}
                                onChange={(e) => setAgreedBrokerage(e.target.checked)}
                                className="mt-0.5 h-4 w-4 rounded text-[#FF7A00] focus:ring-[#FF7A00] border-[#D4CECA] accent-[#FF7A00] cursor-pointer"
                              />
                              <div className="text-xs sm:text-sm">
                                <span className="font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors">
                                  15 days brokerage (Zero upfront payment)
                                </span>
                                <span className="text-[#556980] block text-xs mt-0.5 leading-relaxed">
                                  Zero upfront payment. Standard 15 days brokerage applicable only upon final tenant placement and lease agreement execution.
                                </span>
                              </div>
                            </label>
                          </div>
                        </div>

                        {/* Privacy Reassurance */}
                        <div className="flex items-center gap-2 text-xs text-[#64748B] pt-1">
                          <Lock className="h-4 w-4 text-[#16A34A] shrink-0" />
                          <span>Direct reach to verified tenants. Zero spam. We never share your phone publicly.</span>
                        </div>

                        {/* Navigation Buttons */}
                        <div className="pt-4 border-t border-[#F0ECE6] flex flex-col sm:flex-row gap-3">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setStep(2);
                              window.scrollTo({ top: 380, behavior: "smooth" });
                            }}
                            className="sm:w-36 border-[#E8E3DC] text-[#556980] hover:bg-[#FAF8F5] rounded-2xl py-6 cursor-pointer"
                          >
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back
                          </Button>
                          <Button
                            type="submit"
                            disabled={submitting}
                            className="flex-1 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-base py-6 rounded-2xl shadow-md shadow-[#FF7A00]/25 group cursor-pointer"
                          >
                            {submitting ? "Listing Your Property..." : "List My Rental Property"}
                            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                          </Button>
                        </div>
                      </div>
                    </form>
                  </motion.div>
                )}

                {/* ── STEP 4: CELEBRATORY THANK YOU & ROADMAP ── */}
                {step === 4 && (
                  <motion.div key="step4" {...fadeUp} className="space-y-6">
                    <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-7 sm:p-12 text-center space-y-8">
                      {/* Animated Green Check Badge */}
                      <div className="relative inline-flex items-center justify-center">
                        <div className="absolute h-20 w-20 rounded-full bg-emerald-100 animate-ping opacity-75" />
                        <div className="relative h-20 w-20 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                          <Check className="h-10 w-10 text-white stroke-[2.8]" />
                        </div>
                      </div>

                      {/* Pill Tag */}
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] text-[#16A34A] text-xs font-bold uppercase tracking-wider mx-auto">
                        <Sparkles className="h-3.5 w-3.5" /> Rental Listing Received Successfully
                      </div>

                      {/* Personalized Heading */}
                      <div className="space-y-2 max-w-xl mx-auto">
                        <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0D233A] tracking-tight">
                          {contact.name ? ("Thank You, " + contact.name.split(" ")[0] + "!") : "Thank You!"} <br />
                          <span className="text-[#FF7A00]">Your Property is Listed!</span>
                        </h2>
                        <p className="text-sm sm:text-base text-[#556980] leading-relaxed">
                          Our rental specialist will review your property details, verify competitive market rates in <span className="font-semibold text-[#0D233A]">{locality}</span>, and start connecting you with pre-screened tenants — typically within 4 business hours.
                        </p>
                      </div>

                      {/* Reference Code Card */}
                      <div className="bg-[#FAF8F5] border border-[#E8E3DC] rounded-2xl p-4 sm:p-5 max-w-md mx-auto flex items-center justify-between gap-4">
                        <div className="text-left">
                          <p className="text-[11px] font-bold text-[#8C9AA8] uppercase tracking-wider">
                            Listing Reference ID
                          </p>
                          <p className="font-mono text-lg sm:text-xl font-extrabold text-[#0D233A] tracking-wider mt-0.5">
                            {submittedRef || "PJ-OWN-459201"}
                          </p>
                        </div>
                        <span className="text-[11px] font-bold text-[#16A34A] bg-[#F0FDF4] border border-[#BBF7D0] px-3 py-1 rounded-full shrink-0">
                          Active Listing
                        </span>
                      </div>

                      {/* Listing Summary Recap Card */}
                      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-[#E8E3DC] text-left max-w-xl mx-auto space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-[#E8E3DC]">
                          <h4 className="font-heading font-bold text-sm sm:text-base text-[#0D233A]">
                            Rental Listing Recap
                          </h4>
                          <span className="text-xs font-semibold text-[#FF7A00] bg-[#FFF4EB] border border-[#FFE0CC] px-2.5 py-0.5 rounded-full">
                            Verified
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
                          <div>
                            <p className="text-[#8C9AA8] font-medium text-[11px] uppercase tracking-wider">Property & Type</p>
                            <p className="font-bold text-[#0D233A] mt-0.5 truncate">{propertyType} ({userRole})</p>
                          </div>
                          <div>
                            <p className="text-[#8C9AA8] font-medium text-[11px] uppercase tracking-wider">Expected Rent</p>
                            <p className="font-bold text-[#16A34A] mt-0.5">₹{Number(expectedRent).toLocaleString("en-IN")}/mo</p>
                          </div>
                          <div>
                            <p className="text-[#8C9AA8] font-medium text-[11px] uppercase tracking-wider">Locality</p>
                            <p className="font-bold text-[#0D233A] mt-0.5 truncate">{locality}</p>
                          </div>
                          <div>
                            <p className="text-[#8C9AA8] font-medium text-[11px] uppercase tracking-wider">Furnishing & Status</p>
                            <p className="font-bold text-[#0D233A] mt-0.5 truncate">{furnishing} · {isVacantNow === "Yes" ? "Vacant Now" : "Avail: " + availableDate}</p>
                          </div>
                        </div>
                      </div>

                      {/* 3-Step "What Happens Next" Roadmap Cards */}
                      <div className="space-y-4 max-w-xl mx-auto text-left pt-2">
                        <p className="text-xs font-bold text-[#0D233A] uppercase tracking-wider text-center">
                          What happens next?
                        </p>

                        <div className="grid sm:grid-cols-3 gap-3">
                          <div className="bg-white border border-[#E8E3DC] rounded-2xl p-4 sm:p-4.5 space-y-2.5 shadow-2xs hover:shadow-xs transition-shadow">
                            <div className="h-8 w-8 rounded-xl bg-[#FFF3EB] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center font-heading font-black text-sm shadow-2xs">
                              1
                            </div>
                            <h4 className="font-heading font-bold text-sm sm:text-[15px] text-[#0D233A] leading-snug">
                              Listing Review
                            </h4>
                            <p className="text-xs sm:text-[12.5px] text-[#556980] leading-relaxed">
                              Our rental specialist verifies property specs and confirms competitive rent comps.
                            </p>
                          </div>

                          <div className="bg-white border border-[#E8E3DC] rounded-2xl p-4 sm:p-4.5 space-y-2.5 shadow-2xs hover:shadow-xs transition-shadow">
                            <div className="h-8 w-8 rounded-xl bg-[#FFF3EB] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center font-heading font-black text-sm shadow-2xs">
                              2
                            </div>
                            <h4 className="font-heading font-bold text-sm sm:text-[15px] text-[#0D233A] leading-snug">
                              Tenant Matching
                            </h4>
                            <p className="text-xs sm:text-[12.5px] text-[#556980] leading-relaxed">
                              We share your listing with pre-screened families and corporate working professionals.
                            </p>
                          </div>

                          <div className="bg-white border border-[#E8E3DC] rounded-2xl p-4 sm:p-4.5 space-y-2.5 shadow-2xs hover:shadow-xs transition-shadow">
                            <div className="h-8 w-8 rounded-xl bg-[#FFF3EB] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center font-heading font-black text-sm shadow-2xs">
                              3
                            </div>
                            <h4 className="font-heading font-bold text-sm sm:text-[15px] text-[#0D233A] leading-snug">
                              Visits & Lease
                            </h4>
                            <p className="text-xs sm:text-[12.5px] text-[#556980] leading-relaxed">
                              Free physical visits arranged with complete registered lease agreement drafting.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Trust Highlights */}
                      <div className="pt-2 flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-xs sm:text-[13px] text-[#64748B] border-t border-[#F0ECE6]">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
                          <span className="font-medium text-[#0D233A]">Pre-Screened Tenants</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Lock className="h-4.5 w-4.5 text-emerald-600" />
                          <span className="font-medium text-[#0D233A]">Zero Upfront Payment</span>
                        </div>
                      </div>

                      {/* Cross-Sell: Looking to sell property? */}
                      <div className="pt-2 max-w-xl mx-auto w-full">
                        <div className="bg-gradient-to-br from-[#FFF9F5] via-[#FFF5EC] to-[#FFEFE0] border-2 border-[#FED7AA] rounded-2xl p-5 sm:p-6 text-left shadow-sm">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1.5 min-w-0">
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FF7A00]/10 text-[#FF7A00] text-[11px] font-bold uppercase tracking-wider">
                                <Building2 className="h-3.5 w-3.5" /> Seller Services
                              </div>
                              <h4 className="font-heading text-base sm:text-lg font-bold text-[#0D233A] leading-snug">
                                Have property to sell? <span className="text-[#FF7A00]">List for free.</span>
                              </h4>
                              <p className="text-xs sm:text-[13px] text-[#556980] leading-relaxed">
                                Get connected with verified buyers across Jaipur with zero listing charges and transparent documentation support.
                              </p>
                            </div>
                            <div className="shrink-0">
                              <Link
                                to="/sell"
                                className="inline-flex items-center justify-center gap-2 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-sm h-11 px-5 rounded-xl shadow-md shadow-[#FF7A00]/20 hover:shadow-[#FF7A00]/30 transition-all cursor-pointer whitespace-nowrap"
                              >
                                Sell Property <ArrowRight className="h-4 w-4" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Start New Search / Edit Link */}
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setStep(1);
                            window.scrollTo({ top: 380, behavior: "smooth" });
                          }}
                          className="text-xs font-bold text-[#64748B] hover:text-[#FF7A00] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" /> Submit another listing or edit
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* RIGHT COLUMN: WHY LIST WITH PLOTJI? + TESTIMONIAL CAROUSEL */}
            <div className="lg:col-span-4 space-y-6">
              {/* Feature Box (Matching Sell Listing) */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E3DC] shadow-sm space-y-6">
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0D233A] tracking-tight">
                    Why list with <span className="text-[#FF7A00]">PlotJi</span>?
                  </h3>
                  <div className="w-10 h-1 bg-[#FF7A00] rounded-full mt-2.5" />
                </div>

                <div className="space-y-4">
                  {/* Point 1: Strong Tenant Network */}
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-[#FFF3EB] border border-[#FFE0CC] flex items-center justify-center p-1 sm:p-1.5 shadow-2xs shrink-0 overflow-hidden">
                      <img
                        src="/icons/broker-network.png"
                        alt="Strong Tenant Network"
                        className="w-full h-full object-contain scale-[1.25] [filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#0D233A] leading-snug">
                        Pre-Screened Tenants
                      </h4>
                      <p className="text-xs sm:text-[12.5px] text-[#556980] mt-0.5 leading-snug">
                        Verified professionals, families, and corporate executives.
                      </p>
                    </div>
                  </div>

                  {/* Fading Divider */}
                  <div className="h-px bg-gradient-to-r from-transparent via-[#E8E2D9] to-transparent" />

                  {/* Point 2: 100% Transparent Process */}
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-[#FFF3EB] border border-[#FFE0CC] flex items-center justify-center p-1 sm:p-1.5 shadow-2xs shrink-0 overflow-hidden">
                      <img
                        src="/icons/transparent-process.png"
                        alt="100% Transparent Process"
                        className="w-full h-full object-contain scale-[1.25] [filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#0D233A] leading-snug">
                        Zero Upfront Payment
                      </h4>
                      <p className="text-xs sm:text-[12.5px] text-[#556980] mt-0.5 leading-snug">
                        No listing fees or advance charges. Pay only upon agreement signing.
                      </p>
                    </div>
                  </div>

                  {/* Fading Divider */}
                  <div className="h-px bg-gradient-to-r from-transparent via-[#E8E2D9] to-transparent" />

                  {/* Point 3: End-to-End Support */}
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-[#FFF3EB] border border-[#FFE0CC] flex items-center justify-center p-1 sm:p-1.5 shadow-2xs shrink-0 overflow-hidden">
                      <img
                        src="/icons/end-to-end-support.png"
                        alt="End-to-End Support"
                        className="w-full h-full object-contain scale-[1.25] [filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#0D233A] leading-snug">
                        Lease Agreement Support
                      </h4>
                      <p className="text-xs sm:text-[12.5px] text-[#556980] mt-0.5 leading-snug">
                        Watertight registered lease agreement drafting & police verification assistance.
                      </p>
                    </div>
                  </div>

                  {/* Fading Divider */}
                  <div className="h-px bg-gradient-to-r from-transparent via-[#E8E2D9] to-transparent" />

                  {/* Point 4: 15+ Years Experience */}
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-[#FFF3EB] border border-[#FFE0CC] flex items-center justify-center p-1 sm:p-1.5 shadow-2xs shrink-0 overflow-hidden">
                      <img
                        src="/icons/experience.png"
                        alt="15+ Years Experience"
                        className="w-full h-full object-contain scale-[1.25] [filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#0D233A] leading-snug">
                        15+ Years Experience
                      </h4>
                      <p className="text-xs sm:text-[12.5px] text-[#556980] mt-0.5 leading-snug">
                        Deep on-ground Jaipur rental and micro-market intelligence.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Testimonial Box (Auto-Changing Carousel matching Sell Listing) */}
              <div
                onMouseEnter={() => setIsReviewHovered(true)}
                onMouseLeave={() => setIsReviewHovered(false)}
                className="bg-white rounded-3xl p-7 sm:p-8 border border-[#E8E3DC] shadow-sm space-y-6 hover:shadow-md transition-shadow relative overflow-hidden"
              >
                {/* Heading */}
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0D233A] tracking-tight">
                    What Property Owners Say
                  </h3>
                  <div className="w-10 h-1 bg-[#FF7A00] rounded-full mt-2.5" />
                </div>

                {/* Header Row: Rating + Verified Pill + Navigation Controls */}
                <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#F0ECE6]">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5 text-[#FF7A00]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-[#FF7A00] text-[#FF7A00]" />
                      ))}
                    </div>
                    <span className="text-xs sm:text-[13px] font-bold text-[#0D233A]">5.0</span>
                    <span className="text-[11px] font-bold text-[#16A34A] bg-[#F0FDF4] border border-[#BBF7D0] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                      <Check className="h-3 w-3 stroke-[2.5]" /> Verified Owner
                    </span>
                  </div>

                  {/* Prev / Next Arrows */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setReviewDirection(-1);
                        setActiveReviewIdx((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
                      }}
                      className="h-8 w-8 rounded-xl border border-[#E8E3DC] bg-[#FAF8F5] hover:bg-[#FF7A00] hover:text-white hover:border-[#FF7A00] text-[#0D233A] flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Previous Review"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReviewDirection(1);
                        setActiveReviewIdx((prev) => (prev + 1) % reviews.length);
                      }}
                      className="h-8 w-8 rounded-xl border border-[#E8E3DC] bg-[#FAF8F5] hover:bg-[#FF7A00] hover:text-white hover:border-[#FF7A00] text-[#0D233A] flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Next Review"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Animated Review Quote & Author */}
                <div className="relative overflow-hidden min-h-[210px] sm:min-h-[190px] flex flex-col justify-between">
                  <AnimatePresence mode="wait" custom={reviewDirection}>
                    {(() => {
                      const cur = reviews[activeReviewIdx] || reviews[0];
                      if (!cur) return null;
                      return (
                        <motion.div
                          key={cur.id || activeReviewIdx}
                          custom={reviewDirection}
                          initial={{ opacity: 0, x: reviewDirection > 0 ? 20 : -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: reviewDirection > 0 ? -20 : 20 }}
                          transition={{ duration: 0.35, ease: "easeInOut" }}
                          className="space-y-4"
                        >
                          <p className="text-[13px] sm:text-[13.5px] md:text-sm text-[#475569] leading-relaxed italic">
                            “{cur.quote}”
                          </p>

                          <div className="flex items-center gap-3.5 pt-3.5 border-t border-[#F0ECE6]">
                            {cur.avatar ? (
                              <img
                                src={cur.avatar}
                                alt={cur.name}
                                className="h-11 w-11 rounded-full object-cover ring-2 ring-[#FF7A00]/30 shrink-0 shadow-xs"
                              />
                            ) : (
                              <div className="h-11 w-11 rounded-full bg-gradient-to-br from-[#0D233A] to-[#1E3A5F] text-[#FF7A00] font-bold text-xs sm:text-sm flex items-center justify-center border border-[#FFE0CC] shrink-0 shadow-xs">
                                {cur.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .slice(0, 2)
                                  .join("")}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-[#0D233A] truncate">
                                {cur.name}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-[#64748B] mt-0.5 truncate">
                                <span className="truncate">{cur.role}</span>
                                <span>•</span>
                                <span className="flex items-center gap-1 shrink-0 text-[#FF7A00] font-semibold">
                                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                                  {cur.location}
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })()}
                  </AnimatePresence>
                </div>

                {/* Progress Indicators */}
                <div className="flex items-center justify-center gap-1.5 pt-2 border-t border-[#F0ECE6]">
                  {reviews.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setReviewDirection(idx >= activeReviewIdx ? 1 : -1);
                        setActiveReviewIdx(idx);
                      }}
                      className={"h-2 rounded-full transition-all duration-300 cursor-pointer " + (
                        activeReviewIdx === idx
                          ? "w-8 bg-[#FF7A00]"
                          : "w-2 bg-[#E8E2D9] hover:bg-[#FFD0B3]"
                      )}
                      aria-label={"Go to review " + (idx + 1)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. CALL TO ACTION BANNER (MATCHING SELL LISTING) ── */}
      <section className="w-full bg-[#081B2E] border-t border-[#122B45] relative overflow-hidden py-9 sm:py-11 lg:py-12 mt-0">
        <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-20 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 lg:gap-14">
            {/* Headline & Subtext Block */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="max-w-xl shrink-0"
            >
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl xl:text-[42px] font-bold text-white tracking-tight leading-tight flex flex-col gap-0.5 sm:gap-1">
                <span>Let’s make renting out</span>
                <span>
                  your property <span className="text-[#FF7A00]">simpler.</span>
                </span>
              </h2>

              {/* Sleek Orange Dash */}
              <div className="w-12 sm:w-14 h-1 bg-[#FF7A00] rounded-full my-3.5" />

              <p className="text-sm sm:text-base text-[#A2B5CA] leading-relaxed max-w-md font-normal">
                Transparent guidance, pre-screened tenants, and complete lease documentation support from start to finish.
              </p>
            </motion.div>

            {/* Right CTA Block: Divider + Guidance Prompt + WhatsApp Button */}
            <div className="flex flex-col sm:flex-row lg:items-center gap-6 sm:gap-8 lg:gap-10 shrink-0 w-full sm:w-auto">
              {/* Subtle Vertical Divider */}
              <div className="hidden lg:block w-px h-32 bg-[#183656] self-center shrink-0" />

              {/* Action Unit */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
                className="shrink-0 flex flex-col items-start gap-3.5 lg:pl-6 xl:pl-8 w-full sm:w-auto"
              >
                <div>
                  <h3 className="text-xl sm:text-2xl lg:text-[25px] font-bold text-white tracking-tight leading-snug">
                    Have questions <span className="text-[#FF7A00]">or need rental advice?</span>
                  </h3>
                  <p className="text-base sm:text-[17px] text-[#B8CEE8] mt-1 font-normal">
                    We are just a message away
                  </p>
                </div>

                <a
                  href="https://wa.me/918005595460?text=Hey!%20I%20want%20to%20list%20my%20property%20for%20rent%20in%20Jaipur"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold px-9 sm:px-11 py-4 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-orange-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all text-base sm:text-lg tracking-wide whitespace-nowrap cursor-pointer"
                >
                  <MessageCircle className="h-5 w-5" />
                  WhatsApp Us
                  <ArrowRight className="h-5 w-5" />
                </a>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
