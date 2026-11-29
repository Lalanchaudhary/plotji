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
} from "lucide-react";

/* ─── Static Data & Options ─────────────────────────── */

const ROLE_OPTIONS = [
  { id: "Owner", label: "Property Owner", desc: "I own this property" },
  { id: "Broker", label: "Real Estate Broker", desc: "I am an agent representing seller" },
  { id: "Builder", label: "Builder / Developer", desc: "Direct project or builder floor" },
];

const PROPERTY_TYPES = [
  {
    id: "Residential Plot",
    label: "Residential Plot",
    icon: "/icons/property-types/plot.png",
    desc: "RERA / JDA approved land",
  },
  {
    id: "Apartment / Flat",
    label: "Apartment / Flat",
    icon: "/icons/property-types/apartment.png",
    desc: "Ready or under construction",
  },
  {
    id: "Villa / House",
    label: "Villa / House",
    icon: "/icons/property-types/villa.png",
    desc: "Independent bungalow / villa",
  },
  {
    id: "Commercial Space",
    label: "Commercial Space",
    icon: "/icons/property-types/commercial.png",
    desc: "Office, showroom or retail",
  },
  {
    id: "Land Parcel",
    label: "Land Parcel",
    icon: "/icons/property-types/farmhouse.png",
    desc: "Agricultural / farmhouse parcel",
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

// Added sq.meter, removed acre as requested
const SIZE_UNITS = ["sq.yd", "sq.ft", "sq.meter", "bigha"];

// Price negotiation options
const NEGOTIATION_OPTIONS = [
  "Yes, open to negotiation",
  "Slightly negotiable",
  "Fixed / Non-negotiable",
];

// Reason for Selling - only these 3 as requested
const REASONS_TO_SELL = [
  "Purchasing other property",
  "Financial requirement",
  "Prefer not disclosing / Others",
];

// Active loan - only these 2 as requested
const LOAN_OPTIONS = ["No active loan", "Active Loan"];

// Occupancy options
const OCCUPANCY_OPTIONS = [
  { id: "Vacant", label: "Vacant / Ready", desc: "Empty & ready for possession" },
  { id: "Self-occupied", label: "Self-occupied", desc: "Currently lived in by owner" },
  { id: "Rented", label: "Rented out", desc: "Currently occupied by tenant" },
];

const PROPERTY_CONDITIONS = [
  { id: "Ready to move", desc: "Fully habitable, pristine condition" },
  { id: "Needs minor touchups", desc: "Paint, fixtures or small repairs" },
  { id: "Needs renovation", desc: "Major repairs or remodeling needed" },
  { id: "Under construction / Bare plot", desc: "Developing site or open demarcated plot" },
];

const AGE_OPTIONS = [
  "Under 2 years (New)",
  "2 – 5 years",
  "5 – 10 years",
  "10+ years",
  "Bare plot / Land",
];

const DOCUMENT_OPTIONS = [
  { id: "All documents ready", desc: "Title deed, registry & patta completely clear" },
  { id: "Partially ready", desc: "Documents in process / being collated" },
  { id: "Need PlotJi assistance", desc: "Need legal guidance & verification support" },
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
const VILLA_FLOORS_OPTIONS = ["Single Storey (Ground)", "Duplex (G+1)", "Triplex (G+2)"];
const ROAD_WIDTH_OPTIONS = ["30 ft+", "40 ft+", "60 ft+", "100 ft+"];
const GATED_OPTIONS = ["Yes (Gated Colony)", "No (Open Layout)"];

const PLOT_APPROVAL_OPTIONS = [
  "JDA Approved / Sector Scheme",
  "Society / 90A Patta",
  "Freehold / Private Colony",
];
const PLOT_FACING_OPTIONS = [
  "East Facing",
  "North Facing",
  "North-East Facing",
  "West Facing",
  "South Facing",
  "Corner Plot (Dual Road)",
];

const COMMERCIAL_TYPE_OPTIONS = [
  "Office Space",
  "Retail Shop",
  "Showroom",
  "Warehouse / Industrial",
  "Commercial Plot / Land",
  "Others",
];
const COMMERCIAL_FLOOR_OPTIONS = [
  "Ground Floor",
  "Basement",
  "1st / 2nd Floor",
  "Entire Building",
];
const PRE_LEASED_OPTIONS = ["Yes (Pre-Leased & Earning Rent)", "No (Vacant for Buyer)"];

const LAND_TYPE_OPTIONS = [
  "Built Farmhouse",
  "Agricultural / Farmhouse Land",
  "Commercial / Development Parcel",
];
const LAND_ROAD_OPTIONS = ["Main Highway Frontage", "40–60 ft Sector Road", "Internal Approach Road"];
const LAND_BOUNDARY_OPTIONS = ["Fully Walled / Fenced", "Demarcated Pillars", "Open Land"];

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
};

/* ─── Currency Formatter Helper ───────────────────── */
const formatPriceDisplay = (val) => {
  if (!val) return "";
  const num = Number(val);
  if (isNaN(num) || num <= 0) return "";
  if (num >= 10000000) {
    return `₹ ${(num / 10000000).toFixed(2)} Crore`;
  }
  if (num >= 100000) {
    return `₹ ${(num / 100000).toFixed(2)} Lakh`;
  }
  return `₹ ${num.toLocaleString("en-IN")}`;
};

/* ─── Main Component ──────────────────────────────── */
export default function SellListing() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  // Step 1 — Role & Property Details
  const [userRole, setUserRole] = useState("Owner");
  const [propertyType, setPropertyType] = useState("Residential Plot");
  const [locality, setLocality] = useState("Jagatpura");
  const [specificArea, setSpecificArea] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [mapLocation, setMapLocation] = useState("");
  const [size, setSize] = useState("");
  const [sizeUnit, setSizeUnit] = useState("sq.yd");
  const [expectedPrice, setExpectedPrice] = useState("");
  const [isOpenToValuation, setIsOpenToValuation] = useState(false);
  const [isPriceNegotiable, setIsPriceNegotiable] = useState("Slightly negotiable");

  // Step 1 — Property Specific Dynamic Fields
  // Flat
  const [flatBhk, setFlatBhk] = useState("3 BHK");
  const [flatFloor, setFlatFloor] = useState("");
  const [totalFloors, setTotalFloors] = useState("");
  const [buildingType, setBuildingType] = useState("High Rise with Club Amenities");
  const [parkingType, setParkingType] = useState("Covered Parking");

  // Villa
  const [villaBhk, setVillaBhk] = useState("3 BHK");
  const [villaFloors, setVillaFloors] = useState("Duplex (G+1)");
  const [villaRoadWidth, setVillaRoadWidth] = useState("40 ft+");
  const [villaGated, setVillaGated] = useState("Yes (Gated Colony)");

  // Plot
  const [plotApproval, setPlotApproval] = useState("JDA Approved / Sector Scheme");
  const [plotFacing, setPlotFacing] = useState("East Facing");
  const [plotRoadWidth, setPlotRoadWidth] = useState("40 ft+");
  const [plotGated, setPlotGated] = useState("Yes (Gated Colony)");

  // Commercial
  const [commercialType, setCommercialType] = useState("Showroom");
  const [commercialFloor, setCommercialFloor] = useState("Ground Floor");
  const [preLeased, setPreLeased] = useState("No (Vacant for Buyer)");

  // Land / Farmhouse
  const [landType, setLandType] = useState("Built Farmhouse");
  const [landRoadAccess, setLandRoadAccess] = useState("40–60 ft Sector Road");
  const [landBoundary, setLandBoundary] = useState("Fully Walled / Fenced");

  // Step 2 — Condition, Occupancy, Docs & Photos
  const [occupancyStatus, setOccupancyStatus] = useState("Vacant");
  const [condition, setCondition] = useState("Ready to move");
  const [ageOfProperty, setAgeOfProperty] = useState("2 – 5 years");
  const [hasDocuments, setHasDocuments] = useState("All documents ready");
  const [hasLoan, setHasLoan] = useState("No active loan");
  const [reasonToSell, setReasonToSell] = useState("Purchasing other property");
  const [photosAvailable, setPhotosAvailable] = useState("No");
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  const [extraNotes, setExtraNotes] = useState("");

  // Step 3 — Contact
  const [contact, setContact] = useState({
    name: "",
    phone: "",
    email: "",
    preferredTime: "Prefer WhatsApp conversation",
  });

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
          setReviews(data);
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
    toast.success(`${files.length} photo(s) selected`);
  };

  const removePhoto = (index) => {
    setUploadedPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  /* ─── Handlers ───────────────────────────────────── */
  const handleStep1Next = () => {
    if (userRole === "Broker") {
      navigate("/broker/property-submission");
      return;
    }
    if (!locality) {
      toast.error("Please select a locality.");
      return;
    }
    if (!propertyAddress.trim()) {
      toast.error("Please enter the property address.");
      return;
    }
    if (!expectedPrice && !isOpenToValuation) {
      toast.error("Please enter your expected selling price or select 'Open to market valuation'.");
      return;
    }
    setStep(2);
    window.scrollTo({ top: 320, behavior: "smooth" });
  };

  const handleStep2Next = () => {
    setStep(3);
    window.scrollTo({ top: 320, behavior: "smooth" });
  };

  const formattedExpectedPrice = useMemo(() => {
    if (isOpenToValuation) return "Open to market valuation";
    if (expectedPrice) return formatPriceDisplay(expectedPrice);
    return "Open to market valuation";
  }, [isOpenToValuation, expectedPrice]);

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!contact.name.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    const cleanPhone = contact.phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      toast.error("Please enter a valid phone number with at least 10 digits.");
      return;
    }

    setSubmitting(true);
    const refCode = `PJ-SELL-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(refCode);

    try {
      await submitLead({
        name: contact.name,
        phone: contact.phone,
        email: contact.email || "",
        category: `Seller Listing (${userRole}): ${propertyType} in ${locality}`,
        budget: formattedExpectedPrice,
        message: [
          `Role: ${userRole}`,
          `Type: ${propertyType}`,
          `Locality: ${locality}${specificArea ? ` (${specificArea})` : ""}`,
          `Address: ${propertyAddress}`,
          mapLocation ? `Google Maps: ${mapLocation}` : null,
          `Size: ${size ? `${size} ${sizeUnit}` : "Not specified"}`,
          `Expected Price: ${formattedExpectedPrice}${expectedPrice ? ` (Raw: ₹${expectedPrice})` : ""}`,
          `Negotiable: ${isPriceNegotiable}`,
          // Property type specifics:
          propertyType === "Apartment / Flat"
            ? `Flat Config: ${flatBhk}, Floor: ${flatFloor || "N/A"} of ${totalFloors || "N/A"}, Building: ${buildingType}, Parking: ${parkingType}`
            : null,
          propertyType === "Villa / House"
            ? `Villa Config: ${villaBhk}, Floors: ${villaFloors}, Road: ${villaRoadWidth}, Gated: ${villaGated}`
            : null,
          propertyType === "Residential Plot"
            ? `Plot Approval: ${plotApproval}, Facing: ${plotFacing}, Road: ${plotRoadWidth}, Gated: ${plotGated}`
            : null,
          propertyType === "Commercial Space"
            ? `Commercial Type: ${commercialType}, Floor: ${commercialFloor}, Pre-leased: ${preLeased}`
            : null,
          propertyType === "Land Parcel"
            ? `Land Type: ${landType}, Road Access: ${landRoadAccess}, Boundary: ${landBoundary}`
            : null,
          // Condition, Occupancy, Docs, Loan, Reason:
          `Occupancy: ${occupancyStatus}`,
          `Condition: ${condition}`,
          `Age: ${ageOfProperty}`,
          `Documents: ${hasDocuments}`,
          `Home Loan: ${hasLoan}`,
          `Reason for Selling: ${reasonToSell}`,
          `Photos: ${photosAvailable} (${uploadedPhotos.length} selected)`,
          `Notes: ${extraNotes || "None"}`,
          `Callback: ${contact.preferredTime}`,
          `Ref: ${refCode}`,
        ]
          .filter(Boolean)
          .map((s) => `[${s}]`)
          .join(" "),
        source_page: "/sell/listing",
      });
      toast.success(
        "Property details received! Our specialist will contact you with a free valuation."
      );
      setStep(4);
      window.scrollTo({ top: 320, behavior: "smooth" });
    } catch (err) {
      toast.error("Could not submit. Please call +91 80055 95460 directly.");
      setStep(4);
      window.scrollTo({ top: 320, behavior: "smooth" });
    } finally {
      setSubmitting(false);
    }
  };

  /* ─── Render ─────────────────────────────────────── */
  return (
    <div className="bg-[#FAF8F5] text-[#1E293B] min-h-screen overflow-x-hidden">
      {/* HERO */}
      <section className="pt-6 sm:pt-8 md:pt-10 pb-8 sm:pb-10 md:pb-12 border-b border-[#E8E2D9]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
            
            {/* Left Column: Heading, Subtext, 3 Cards & Guarantee Bar */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-8 space-y-6"
            >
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
                  <span>Selling your property?</span>
                  <span>
                    Start with the <span className="text-[#FF7A00]">right price.</span>
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-[#556980] leading-relaxed font-normal max-w-2xl">
                  Accurate valuation, qualified buyers and transparent advice to help you sell at the{" "}
                  <strong className="text-[#0D233A] font-semibold">right price and terms.</strong>
                </p>
              </div>

              {/* Single Unified Feature Card */}
              <div className="bg-white rounded-2xl border border-[#EBE5DE] shadow-[0_2px_8px_rgba(13,35,58,0.04)] overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EBE5DE]">
                  <div className="py-3 sm:py-3.5 px-3.5 sm:px-4 flex items-center gap-2.5 sm:gap-3 group hover:bg-[#FFFAF6] transition-colors duration-200">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF4EB] to-[#FFE8D6] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-2xs">
                      <BarChart3 className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        Data-Backed Pricing
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        Realistic market valuation.
                      </p>
                    </div>
                    {userRole === "Broker" && (
                      <p className="rounded-xl border border-[#FFE0CC] bg-[#FFF8F2] p-3 text-xs text-[#8A4B18]">
                        Brokers can use our faster three-step submission. Continue to start the broker form.
                      </p>
                    )}
                  </div>

                  <div className="py-3 sm:py-3.5 px-3.5 sm:px-4 flex items-center gap-2.5 sm:gap-3 group hover:bg-[#FFFAF6] transition-colors duration-200">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF4EB] to-[#FFE8D6] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-2xs">
                      <Users className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        Verified Buyers
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        Direct reach to pre-screened buyers.
                      </p>
                    </div>
                  </div>

                  <div className="py-3 sm:py-3.5 px-3.5 sm:px-4 flex items-center gap-2.5 sm:gap-3 group hover:bg-[#FFFAF6] transition-colors duration-200">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF4EB] to-[#FFE8D6] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-2xs">
                      <ShieldCheck className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        Seamless Closing
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        Registry, legal checks & payment safety.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Guarantee Pill */}
              <div className="bg-white border border-[#C5BCAD] rounded-2xl py-3 px-4 sm:px-5 flex items-center gap-3 sm:gap-3.5 shadow-2xs">
                <div className="h-7 w-7 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-[#16A34A] flex items-center justify-center shrink-0 shadow-2xs">
                  <ShieldCheck className="h-4 w-4 stroke-[2.4]" />
                </div>
                <p className="text-xs sm:text-sm md:text-[14.5px] tracking-tight flex items-center flex-wrap gap-y-1">
                  <span className="font-bold text-[#0D233A]">Zero upfront fee.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">Verified genuine buyers.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">Complete legal & registry support.</span>
                </p>
              </div>
            </motion.div>

            {/* Right Column: Track Record */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-4 lg:pl-8 xl:pl-10 lg:border-l lg:border-[#E8E3DC] space-y-6 self-center"
            >
              <TrackRecordColumn />
            </motion.div>
          </div>
        </div>
      </section>

      {/* STEPPER */}
      <section className="py-4 sm:py-5 border-y border-[#E8E2D9] bg-white shadow-[0_2px_10px_rgba(13,35,58,0.02)]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-center justify-between sm:justify-center gap-2 sm:gap-4 md:gap-8 max-w-3xl mx-auto">
            {/* Step 1 */}
            <div
              onClick={() => {
                if (step > 1 && step < 4) setStep(1);
              }}
              className={`flex items-center gap-2 sm:gap-3 transition-all ${
                step > 1 && step < 4 ? "cursor-pointer group" : ""
              }`}
            >
              <div
                className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                  step === 1
                    ? "bg-gradient-to-br from-[#FF7A00] to-[#E66E00] text-white shadow-md shadow-[#FF7A00]/25 ring-4 ring-[#FF7A00]/15 scale-105"
                    : step === 4
                    ? "bg-[#16A34A] text-white"
                    : step > 1
                    ? "bg-[#0D233A] text-white group-hover:bg-[#FF7A00] transition-colors"
                    : "bg-[#F1ECE6] text-[#8C9AA8]"
                }`}
              >
                {step > 1 ? <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" /> : "1"}
              </div>
              <div className="text-left">
                <p
                  className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${
                    step === 1
                      ? "text-[#FF7A00]"
                      : step === 4
                      ? "text-[#16A34A]"
                      : step > 1
                      ? "text-[#0D233A]"
                      : "text-[#94A3B8]"
                  }`}
                >
                  Step 1
                </p>
                <p
                  className={`text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight transition-colors ${
                    step === 1
                      ? "text-[#0D233A]"
                      : step === 4
                      ? "text-[#16A34A]"
                      : step > 1
                      ? "text-[#334155] group-hover:text-[#FF7A00]"
                      : "text-[#94A3B8]"
                  }`}
                >
                  Property Details
                </p>
              </div>
            </div>

            {/* Connecting Bar 1-2 */}
            <div
              className={`flex-1 max-w-[30px] sm:max-w-[50px] md:max-w-[70px] h-1 rounded-full transition-all duration-500 ${
                step === 4
                  ? "bg-[#16A34A]"
                  : step > 1
                  ? "bg-gradient-to-r from-[#FF7A00] to-[#0D233A]"
                  : "bg-[#E8E2D9]"
              }`}
            />

            {/* Step 2 */}
            <div
              onClick={() => {
                if (step > 2 && step < 4) setStep(2);
              }}
              className={`flex items-center gap-2 sm:gap-3 transition-all ${
                step > 2 && step < 4 ? "cursor-pointer group" : ""
              }`}
            >
              <div
                className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                  step === 2
                    ? "bg-gradient-to-br from-[#FF7A00] to-[#E66E00] text-white shadow-md shadow-[#FF7A00]/25 ring-4 ring-[#FF7A00]/15 scale-105"
                    : step === 4
                    ? "bg-[#16A34A] text-white"
                    : step > 2
                    ? "bg-[#0D233A] text-white group-hover:bg-[#FF7A00] transition-colors"
                    : "bg-[#F1ECE6] text-[#8C9AA8]"
                }`}
              >
                {step > 2 ? <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" /> : "2"}
              </div>
              <div className="text-left">
                <p
                  className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${
                    step === 2
                      ? "text-[#FF7A00]"
                      : step === 4
                      ? "text-[#16A34A]"
                      : step > 2
                      ? "text-[#0D233A]"
                      : "text-[#94A3B8]"
                  }`}
                >
                  Step 2
                </p>
                <p
                  className={`text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight transition-colors ${
                    step === 2
                      ? "text-[#0D233A]"
                      : step === 4
                      ? "text-[#16A34A]"
                      : step > 2
                      ? "text-[#334155] group-hover:text-[#FF7A00]"
                      : "text-[#94A3B8]"
                  }`}
                >
                  Condition & Docs
                </p>
              </div>
            </div>

            {/* Connecting Bar 2-3 */}
            <div
              className={`flex-1 max-w-[30px] sm:max-w-[50px] md:max-w-[70px] h-1 rounded-full transition-all duration-500 ${
                step === 4
                  ? "bg-[#16A34A]"
                  : step > 2
                  ? "bg-gradient-to-r from-[#FF7A00] to-[#0D233A]"
                  : "bg-[#E8E2D9]"
              }`}
            />

            {/* Step 3 */}
            <div
              onClick={() => {
                if (step > 3 && step < 4) setStep(3);
              }}
              className={`flex items-center gap-2 sm:gap-3 transition-all ${
                step > 3 && step < 4 ? "cursor-pointer group" : ""
              }`}
            >
              <div
                className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                  step === 3
                    ? "bg-gradient-to-br from-[#FF7A00] to-[#E66E00] text-white shadow-md shadow-[#FF7A00]/25 ring-4 ring-[#FF7A00]/15 scale-105"
                    : step === 4
                    ? "bg-[#16A34A] text-white"
                    : step > 3
                    ? "bg-[#0D233A] text-white group-hover:bg-[#FF7A00] transition-colors"
                    : "bg-[#F1ECE6] text-[#8C9AA8]"
                }`}
              >
                {step > 3 ? <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" /> : "3"}
              </div>
              <div className="text-left">
                <p
                  className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${
                    step === 3
                      ? "text-[#FF7A00]"
                      : step === 4
                      ? "text-[#16A34A]"
                      : "text-[#94A3B8]"
                  }`}
                >
                  Step 3
                </p>
                <p
                  className={`text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight transition-colors ${
                    step === 3
                      ? "text-[#0D233A]"
                      : step === 4
                      ? "text-[#16A34A]"
                      : "text-[#94A3B8]"
                  }`}
                >
                  Your Contact
                </p>
              </div>
            </div>

            {/* Connecting Bar 3-4 */}
            <div
              className={`flex-1 max-w-[30px] sm:max-w-[50px] md:max-w-[70px] h-1 rounded-full transition-all duration-500 ${
                step === 4
                  ? "bg-[#16A34A]"
                  : step > 3
                  ? "bg-gradient-to-r from-[#FF7A00] to-[#0D233A]"
                  : "bg-[#E8E2D9]"
              }`}
            />

            {/* Step 4 (Done) */}
            <div className="flex items-center gap-2 sm:gap-3 transition-all">
              <div
                className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                  step === 4
                    ? "bg-[#16A34A] text-white shadow-md shadow-[#16A34A]/25 ring-4 ring-[#16A34A]/15 scale-105"
                    : "bg-[#F1ECE6] text-[#8C9AA8]"
                }`}
              >
                {step === 4 ? <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" /> : "4"}
              </div>
              <div className="text-left">
                <p
                  className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${
                    step === 4 ? "text-[#16A34A]" : "text-[#94A3B8]"
                  }`}
                >
                  {step === 4 ? "Done" : "Step 4"}
                </p>
                <p
                  className={`text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight ${
                    step === 4 ? "text-[#16A34A]" : "text-[#94A3B8]"
                  }`}
                >
                  Done!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT WORKFLOW */}
      <section className="pt-10 md:pt-12 pb-16">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            
            {/* LEFT COLUMN: INTERACTIVE FORM */}
            <div className="lg:col-span-8">
              <AnimatePresence mode="wait">
                
                {/* ── STEP 1: PROPERTY DETAILS ── */}
                {step === 1 && (
                  <motion.div key="step1" {...fadeUp}>
                    <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-7 sm:p-10 space-y-10">
                      <div>
                        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                          Tell us about your property
                        </h2>
                        <p className="text-sm text-[#64748B] mt-1.5">
                          Accurate details help our experts and algorithms calculate a realistic market valuation.
                        </p>
                      </div>

                      {/* 1. YOUR ROLE (Owner / Broker / Builder) */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <UserCheck className="h-4 w-4 text-[#FF7A00]" />
                          What is your role? <span className="text-[#FF7A00]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {ROLE_OPTIONS.map(({ id, label, desc }) => {
                            const isSelected = userRole === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setUserRole(id)}
                                className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer relative ${
                                  isSelected
                                    ? "border-[#FF7A00] bg-[#FF7A00]/5 ring-1 ring-[#FF7A00]/20 shadow-xs"
                                    : "border-[#E8E3DC] bg-white hover:border-[#FF7A00]/40"
                                }`}
                              >
                                {isSelected && (
                                  <div className="absolute top-3 right-3 h-5 w-5 rounded-full bg-[#FF7A00] text-white flex items-center justify-center">
                                    <Check className="h-3 w-3 stroke-[3]" />
                                  </div>
                                )}
                                <p
                                  className={`text-sm font-bold ${
                                    isSelected ? "text-[#FF7A00]" : "text-[#0D233A]"
                                  }`}
                                >
                                  {label}
                                </p>
                                <p className="text-xs text-[#94A3B8] mt-0.5">{desc}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 2. PROPERTY TYPE */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <Building2 className="h-4 w-4 text-[#FF7A00]" />
                          What type of property are you selling? <span className="text-[#FF7A00]">*</span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                          {PROPERTY_TYPES.map(({ id, label, icon, desc }) => {
                            const active = propertyType === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setPropertyType(id)}
                                className={`relative text-left p-4 rounded-2xl border-2 transition-all flex flex-col justify-between min-h-[145px] cursor-pointer group ${
                                  active
                                    ? "border-[#FF7A00] bg-[#FF7A00]/5 shadow-sm"
                                    : "border-[#E8E3DC] bg-white hover:border-[#FF7A00]/40"
                                }`}
                              >
                                {active && (
                                  <div className="absolute top-2.5 right-2.5 h-5 w-5 rounded-full bg-[#FF7A00] text-white flex items-center justify-center shadow-xs">
                                    <Check className="h-3 w-3 stroke-[3]" />
                                  </div>
                                )}
                                <div className="h-11 w-11 rounded-xl bg-[#FFF6EE] border border-[#FFE8D6] flex items-center justify-center p-1.5 mb-2 group-hover:scale-105 transition-transform">
                                  <img
                                    src={icon}
                                    alt={label}
                                    className={`w-full h-full object-contain ${
                                      active
                                        ? "[filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)]"
                                        : "opacity-75"
                                    }`}
                                  />
                                </div>
                                <div>
                                  <p
                                    className={`text-sm font-bold leading-tight ${
                                      active ? "text-[#FF7A00]" : "text-[#0D233A]"
                                    }`}
                                  >
                                    {label}
                                  </p>
                                  <p className="text-[11px] text-[#94A3B8] mt-1 leading-tight line-clamp-2">
                                    {desc}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 3. DYNAMIC DETAILS BASED ON PROPERTY TYPE (From Buy Section) */}
                      <div className="bg-[#FAF8F5] border border-[#E8E3DC] rounded-2xl p-5 sm:p-6 space-y-6">
                        
                        {/* ── APARTMENT / FLAT SPECIFIC ── */}
                        {propertyType === "Apartment / Flat" && (
                          <div className="space-y-5">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
                              <Building2 className="h-4 w-4" />
                              <span>Apartment / Flat Specific Details</span>
                            </div>

                            {/* BHK Configuration */}
                            <div className="space-y-2">
                              <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                                Bedroom Configuration
                              </label>
                              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                                {FLAT_BHK_OPTIONS.map((bhk) => (
                                  <button
                                    key={bhk}
                                    type="button"
                                    onClick={() => setFlatBhk(bhk)}
                                    className={`h-11 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                                      flatBhk === bhk
                                        ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] ring-1 ring-[#FF7A00]"
                                        : "border-[#E8E3DC] bg-white text-[#64748B] hover:border-[#D0C8BE]"
                                    }`}
                                  >
                                    {bhk}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Building Type */}
                            <div className="space-y-2">
                              <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                                Building Structure Type
                              </label>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {FLAT_BUILDING_OPTIONS.map((bt) => (
                                  <button
                                    key={bt}
                                    type="button"
                                    onClick={() => setBuildingType(bt)}
                                    className={`p-3 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                                      buildingType === bt
                                        ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] ring-1 ring-[#FF7A00]"
                                        : "border-[#E8E3DC] bg-white text-[#64748B] hover:border-[#D0C8BE]"
                                    }`}
                                  >
                                    {bt}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Floor Details & Parking */}
                            <div className="grid sm:grid-cols-3 gap-3">
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Property Floor</label>
                                <Input
                                  value={flatFloor}
                                  onChange={(e) => setFlatFloor(e.target.value)}
                                  placeholder="e.g. 4th Floor"
                                  className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Total Building Floors</label>
                                <Input
                                  value={totalFloors}
                                  onChange={(e) => setTotalFloors(e.target.value)}
                                  placeholder="e.g. 12 Floors"
                                  className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Parking Status</label>
                                <Select value={parkingType} onValueChange={setParkingType}>
                                  <SelectTrigger className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs font-medium">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {FLAT_PARKING_OPTIONS.map((p) => (
                                      <SelectItem key={p} value={p} className="text-xs">
                                        {p}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* ── VILLA / HOUSE SPECIFIC ── */}
                        {propertyType === "Villa / House" && (
                          <div className="space-y-5">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
                              <Home className="h-4 w-4" />
                              <span>Independent House / Villa Specific Details</span>
                            </div>

                            <div className="space-y-2">
                              <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                                Configuration
                              </label>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {VILLA_BHK_OPTIONS.map((bhk) => (
                                  <button
                                    key={bhk}
                                    type="button"
                                    onClick={() => setVillaBhk(bhk)}
                                    className={`h-11 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                                      villaBhk === bhk
                                        ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] ring-1 ring-[#FF7A00]"
                                        : "border-[#E8E3DC] bg-white text-[#64748B] hover:border-[#D0C8BE]"
                                    }`}
                                  >
                                    {bhk}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3">
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Floors Built</label>
                                <Select value={villaFloors} onValueChange={setVillaFloors}>
                                  <SelectTrigger className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs font-medium">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {VILLA_FLOORS_OPTIONS.map((f) => (
                                      <SelectItem key={f} value={f} className="text-xs">
                                        {f}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Facing Road Width</label>
                                <Select value={villaRoadWidth} onValueChange={setVillaRoadWidth}>
                                  <SelectTrigger className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs font-medium">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {ROAD_WIDTH_OPTIONS.map((r) => (
                                      <SelectItem key={r} value={r} className="text-xs">
                                        {r}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Gated Society</label>
                                <Select value={villaGated} onValueChange={setVillaGated}>
                                  <SelectTrigger className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs font-medium">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {GATED_OPTIONS.map((g) => (
                                      <SelectItem key={g} value={g} className="text-xs">
                                        {g}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* ── RESIDENTIAL PLOT SPECIFIC ── */}
                        {propertyType === "Residential Plot" && (
                          <div className="space-y-5">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
                              <Layers className="h-4 w-4" />
                              <span>Plot / Land Specific Details</span>
                            </div>

                            <div className="space-y-2">
                              <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                                Plot Approval Authority / Status
                              </label>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {PLOT_APPROVAL_OPTIONS.map((ap) => (
                                  <button
                                    key={ap}
                                    type="button"
                                    onClick={() => setPlotApproval(ap)}
                                    className={`p-3 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                                      plotApproval === ap
                                        ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] ring-1 ring-[#FF7A00]"
                                        : "border-[#E8E3DC] bg-white text-[#64748B] hover:border-[#D0C8BE]"
                                    }`}
                                  >
                                    {ap}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3">
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Plot Facing</label>
                                <Select value={plotFacing} onValueChange={setPlotFacing}>
                                  <SelectTrigger className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs font-medium">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {PLOT_FACING_OPTIONS.map((f) => (
                                      <SelectItem key={f} value={f} className="text-xs">
                                        {f}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Facing Road Width</label>
                                <Select value={plotRoadWidth} onValueChange={setPlotRoadWidth}>
                                  <SelectTrigger className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs font-medium">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {ROAD_WIDTH_OPTIONS.map((r) => (
                                      <SelectItem key={r} value={r} className="text-xs">
                                        {r}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Gated Society</label>
                                <Select value={plotGated} onValueChange={setPlotGated}>
                                  <SelectTrigger className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs font-medium">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {GATED_OPTIONS.map((g) => (
                                      <SelectItem key={g} value={g} className="text-xs">
                                        {g}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* ── COMMERCIAL SPACE SPECIFIC ── */}
                        {propertyType === "Commercial Space" && (
                          <div className="space-y-5">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
                              <Briefcase className="h-4 w-4" />
                              <span>Commercial Property Specific Details</span>
                            </div>

                            <div className="space-y-2">
                              <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                                Commercial Category
                              </label>
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {COMMERCIAL_TYPE_OPTIONS.map((ct) => (
                                  <button
                                    key={ct}
                                    type="button"
                                    onClick={() => setCommercialType(ct)}
                                    className={`p-2.5 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                                      commercialType === ct
                                        ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] ring-1 ring-[#FF7A00]"
                                        : "border-[#E8E3DC] bg-white text-[#64748B] hover:border-[#D0C8BE]"
                                    }`}
                                  >
                                    {ct}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Floor Level</label>
                                <Select value={commercialFloor} onValueChange={setCommercialFloor}>
                                  <SelectTrigger className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs font-medium">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {COMMERCIAL_FLOOR_OPTIONS.map((fl) => (
                                      <SelectItem key={fl} value={fl} className="text-xs">
                                        {fl}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Is Property Pre-Leased?</label>
                                <Select value={preLeased} onValueChange={setPreLeased}>
                                  <SelectTrigger className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs font-medium">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {PRE_LEASED_OPTIONS.map((pl) => (
                                      <SelectItem key={pl} value={pl} className="text-xs">
                                        {pl}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* ── LAND PARCEL SPECIFIC ── */}
                        {propertyType === "Land Parcel" && (
                          <div className="space-y-5">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
                              <Compass className="h-4 w-4" />
                              <span>Land Parcel / Farmhouse Specific Details</span>
                            </div>

                            <div className="space-y-2">
                              <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                                Land Category
                              </label>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                {LAND_TYPE_OPTIONS.map((lt) => (
                                  <button
                                    key={lt}
                                    type="button"
                                    onClick={() => setLandType(lt)}
                                    className={`p-3 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                                      landType === lt
                                        ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] ring-1 ring-[#FF7A00]"
                                        : "border-[#E8E3DC] bg-white text-[#64748B] hover:border-[#D0C8BE]"
                                    }`}
                                  >
                                    {lt}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Road Access</label>
                                <Select value={landRoadAccess} onValueChange={setLandRoadAccess}>
                                  <SelectTrigger className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs font-medium">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {LAND_ROAD_OPTIONS.map((lr) => (
                                      <SelectItem key={lr} value={lr} className="text-xs">
                                        {lr}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-[#0D233A]">Boundary Demarcation</label>
                                <Select value={landBoundary} onValueChange={setLandBoundary}>
                                  <SelectTrigger className="rounded-xl border-[#D4CECA] bg-white h-11 text-xs font-medium">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {LAND_BOUNDARY_OPTIONS.map((lb) => (
                                      <SelectItem key={lb} value={lb} className="text-xs">
                                        {lb}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </div>
                        )}

                      </div>

                      {/* 4. LOCALITY & ADDRESS & MAP LOCATION */}
                      <div className="space-y-5">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-[#FF7A00]" />
                          Locality & Address Details <span className="text-[#FF7A00]">*</span>
                        </label>
                        
                        {/* Locality Pills */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                          {POPULAR_LOCALITIES.map((loc) => {
                            const isSelected = locality === loc;
                            return (
                              <button
                                key={loc}
                                type="button"
                                onClick={() => setLocality(loc)}
                                className={`px-3.5 py-2.5 rounded-xl border text-xs sm:text-[13px] font-semibold text-left transition-all flex items-center justify-between cursor-pointer ${
                                  isSelected
                                    ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] ring-1 ring-[#FF7A00]"
                                    : "border-[#E8E3DC] text-[#334155] bg-[#FAF8F5] hover:border-[#FF7A00]/40 hover:bg-white"
                                }`}
                              >
                                <span>{loc}</span>
                                {isSelected && <Check className="h-3.5 w-3.5 text-[#FF7A00] stroke-[3]" />}
                              </button>
                            );
                          })}
                        </div>

                        {/* Specific Area / Scheme input */}
                        <div className="space-y-1.5">
                          <Input
                            value={specificArea}
                            onChange={(e) => setSpecificArea(e.target.value)}
                            placeholder="Colony, Scheme or Project Name (e.g. Nilay Kunj, Ramnagariya, Mahima Florenza...)"
                            className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12 text-sm"
                          />
                        </div>

                        {/* Detailed Property Address */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#0D233A] block">
                            Full Property Address <span className="text-[#FF7A00]">*</span>
                          </label>
                          <Input
                            value={propertyAddress}
                            onChange={(e) => setPropertyAddress(e.target.value)}
                            placeholder="e.g. Plot No. 42, Gali No. 3, Near Central Park, Jagatpura, Jaipur"
                            className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12 text-sm"
                            required
                          />
                        </div>

                        {/* Google Maps Location Link */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#0D233A] flex items-center gap-1">
                            <LinkIcon className="h-3.5 w-3.5 text-[#FF7A00]" />
                            Property Google Maps Location Link{" "}
                            <span className="font-normal text-[#94A3B8]">(Optional)</span>
                          </label>
                          <Input
                            value={mapLocation}
                            onChange={(e) => setMapLocation(e.target.value)}
                            placeholder="Paste Google Maps link (e.g. https://maps.app.goo.gl/...)"
                            className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12 text-sm"
                          />
                        </div>
                      </div>

                      {/* 5. PROPERTY SIZE (with sq.meter added, acre removed) */}
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <Ruler className="h-4 w-4 text-[#FF7A00]" /> Property Size
                        </label>
                        <div className="flex gap-2.5 max-w-md">
                          <Input
                            value={size}
                            onChange={(e) => setSize(e.target.value)}
                            placeholder="e.g. 150, 200, 1800"
                            type="number"
                            className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12 flex-1 text-sm font-medium"
                          />
                          <Select value={sizeUnit} onValueChange={setSizeUnit}>
                            <SelectTrigger className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12 w-36 text-sm font-semibold">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {SIZE_UNITS.map((u) => (
                                <SelectItem key={u} value={u} className="text-sm font-medium">
                                  {u}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* 6. EXPECTED SELLING PRICE (Manually Entered Value) */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                            <IndianRupee className="h-4 w-4 text-[#FF7A00]" />
                            Expected Selling Price (₹) <span className="text-[#FF7A00]">*</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setIsOpenToValuation(!isOpenToValuation);
                              if (!isOpenToValuation) setExpectedPrice("");
                            }}
                            className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                              isOpenToValuation
                                ? "bg-[#FF7A00] text-white border-[#FF7A00]"
                                : "bg-[#FAF8F5] text-[#64748B] border-[#D4CECA] hover:border-[#FF7A00]"
                            }`}
                          >
                            {isOpenToValuation ? "✓ Open to Market Valuation" : "Open to Market Valuation?"}
                          </button>
                        </div>

                        {!isOpenToValuation ? (
                          <div className="space-y-2">
                            <div className="relative max-w-md">
                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-[#94A3B8]">
                                ₹
                              </span>
                              <Input
                                value={expectedPrice}
                                onChange={(e) => setExpectedPrice(e.target.value.replace(/\D/g, ""))}
                                placeholder="Enter asking price (e.g. 7500000)"
                                type="text"
                                className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12 pl-9 text-base font-bold text-[#0D233A]"
                              />
                            </div>

                            {/* Live Formatted Price Display */}
                            {expectedPrice && (
                              <div className="inline-flex items-center gap-2 bg-[#FFF8F2] border border-[#FFE0CC] px-3.5 py-1.5 rounded-xl">
                                <span className="text-xs text-[#64748B] font-medium">In Words:</span>
                                <span className="text-sm font-extrabold text-[#FF7A00]">
                                  {formatPriceDisplay(expectedPrice)}
                                </span>
                              </div>
                            )}

                            {/* Quick Presets for convenience */}
                            <div className="flex flex-wrap gap-2 pt-1">
                              <span className="text-xs text-[#94A3B8] self-center mr-1">Quick fill:</span>
                              {[
                                { val: "4500000", label: "₹45 L" },
                                { val: "7500000", label: "₹75 L" },
                                { val: "10000000", label: "₹1 Cr" },
                                { val: "15000000", label: "₹1.5 Cr" },
                                { val: "25000000", label: "₹2.5 Cr" },
                                { val: "40000000", label: "₹4 Cr" },
                              ].map(({ val, label }) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => setExpectedPrice(val)}
                                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white border border-[#E8E3DC] text-[#475569] hover:border-[#FF7A00] hover:text-[#FF7A00] cursor-pointer"
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="bg-[#FFF8F2] border border-[#FFE0CC] rounded-2xl p-4 text-xs sm:text-sm text-[#FF7A00] font-medium flex items-center gap-2">
                            <Sparkles className="h-4 w-4 shrink-0" />
                            <span>
                              Our property specialist will analyze recent registry records in your scheme to provide a 100% free valuation.
                            </span>
                          </div>
                        )}
                      </div>

                      {/* 7. IS THE PRICE NEGOTIABLE? */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <Tag className="h-4 w-4 text-[#FF7A00]" /> Is the asking price negotiable?
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {NEGOTIATION_OPTIONS.map((opt) => {
                            const isSelected = isPriceNegotiable === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setIsPriceNegotiable(opt)}
                                className={`text-left text-xs sm:text-[13px] font-medium px-4 py-3 rounded-xl border-2 transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-[#FF7A00] bg-[#FF7A00]/5 text-[#FF7A00] font-bold"
                                    : "border-[#E8E3DC] text-[#334155] bg-white hover:border-[#FF7A00]/40"
                                }`}
                              >
                                {isSelected && (
                                  <CheckCircle2 className="h-3.5 w-3.5 inline mr-1.5 text-[#FF7A00]" />
                                )}
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Next CTA */}
                      <Button
                        type="button"
                        onClick={handleStep1Next}
                        className="w-full bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-base py-6 rounded-2xl shadow-md shadow-[#FF7A00]/20 group cursor-pointer"
                      >
                        Next: Condition, Occupancy & Photos
                        <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* ── STEP 2: CONDITION, OCCUPANCY, DOCS & PHOTOS ── */}
                {step === 2 && (
                  <motion.div key="step2" {...fadeUp}>
                    <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-7 sm:p-10 space-y-9">
                      <div>
                        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                          Condition, Occupancy & Documents
                        </h2>
                        <p className="text-sm text-[#64748B] mt-1.5">
                          Clear status details ensure fast-moving discussions with pre-screened buyers.
                        </p>
                      </div>

                      {/* Summary Banner from Step 1 */}
                      <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-[#E8E3DC] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#0D233A] uppercase tracking-wider mr-1">
                            Selected:
                          </span>
                          <span className="text-xs font-semibold bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FF7A00]/20 px-2.5 py-1 rounded-full">
                            {userRole}: {propertyType}
                          </span>
                          <span className="text-xs font-semibold bg-[#0D3B66]/10 text-[#0D3B66] border border-[#0D3B66]/20 px-2.5 py-1 rounded-full">
                            {locality}
                          </span>
                          {size && (
                            <span className="text-xs font-semibold bg-[#475569]/10 text-[#475569] border border-[#475569]/20 px-2.5 py-1 rounded-full">
                              {size} {sizeUnit}
                            </span>
                          )}
                          <span className="text-xs font-semibold bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/20 px-2.5 py-1 rounded-full">
                            {formattedExpectedPrice}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setStep(1);
                            window.scrollTo({ top: 320, behavior: "smooth" });
                          }}
                          className="text-xs font-bold text-[#FF7A00] hover:underline cursor-pointer"
                        >
                          Change
                        </button>
                      </div>

                      {/* OCCUPANCY STATUS */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <Home className="h-4 w-4 text-[#FF7A00]" />
                          Is the property currently occupied, rented, or vacant? <span className="text-[#FF7A00]">*</span>
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {OCCUPANCY_OPTIONS.map(({ id, label, desc }) => {
                            const isSelected = occupancyStatus === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setOccupancyStatus(id)}
                                className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-[#FF7A00] bg-[#FF7A00]/5 ring-1 ring-[#FF7A00]/20 shadow-xs"
                                    : "border-[#E8E3DC] hover:border-[#FF7A00]/40 bg-white"
                                }`}
                              >
                                <p
                                  className={`text-sm font-bold ${
                                    isSelected ? "text-[#FF7A00]" : "text-[#0D233A]"
                                  }`}
                                >
                                  {isSelected && (
                                    <CheckCircle2 className="h-3.5 w-3.5 inline mr-1.5 text-[#FF7A00]" />
                                  )}
                                  {label}
                                </p>
                                <p className="text-xs text-[#94A3B8] mt-1">{desc}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* PROPERTY CONDITION */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A]">
                          Current condition of the property
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {PROPERTY_CONDITIONS.map(({ id, desc }) => {
                            const isSelected = condition === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setCondition(id)}
                                className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-[#FF7A00] bg-[#FF7A00]/5 shadow-xs"
                                    : "border-[#E8E3DC] hover:border-[#FF7A00]/40 bg-white"
                                }`}
                              >
                                <p
                                  className={`text-sm font-bold ${
                                    isSelected ? "text-[#FF7A00]" : "text-[#0D233A]"
                                  }`}
                                >
                                  {isSelected && (
                                    <CheckCircle2 className="h-3.5 w-3.5 inline mr-1.5 text-[#FF7A00]" />
                                  )}
                                  {id}
                                </p>
                                <p className="text-xs text-[#94A3B8] mt-1">{desc}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* AGE OF PROPERTY */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-[#FF7A00]" /> Age of the property
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                          {AGE_OPTIONS.map((age) => {
                            const isSelected = ageOfProperty === age;
                            return (
                              <button
                                key={age}
                                type="button"
                                onClick={() => setAgeOfProperty(age)}
                                className={`text-left text-xs sm:text-[13px] font-medium px-3.5 py-3 rounded-xl border-2 transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-[#FF7A00] bg-[#FF7A00]/5 text-[#FF7A00] font-bold"
                                    : "border-[#E8E3DC] text-[#334155] bg-white hover:border-[#FF7A00]/40"
                                }`}
                              >
                                {isSelected && (
                                  <CheckCircle2 className="h-3.5 w-3.5 inline mr-1 text-[#FF7A00]" />
                                )}
                                {age}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* DOCUMENTATION STATUS */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <FileText className="h-4 w-4 text-[#FF7A00]" /> Documentation Status
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {DOCUMENT_OPTIONS.map(({ id, desc }) => {
                            const isSelected = hasDocuments === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setHasDocuments(id)}
                                className={`text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-[#FF7A00] bg-[#FF7A00]/5 shadow-xs"
                                    : "border-[#E8E3DC] text-[#334155] hover:border-[#FF7A00]/40 bg-white"
                                }`}
                              >
                                <p
                                  className={`text-xs sm:text-sm font-bold ${
                                    isSelected ? "text-[#FF7A00]" : "text-[#0D233A]"
                                  }`}
                                >
                                  {isSelected && (
                                    <CheckCircle2 className="h-3.5 w-3.5 inline mr-1 text-[#FF7A00]" />
                                  )}
                                  {id}
                                </p>
                                <p className="text-[11px] text-[#94A3B8] mt-1">{desc}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* ACTIVE HOME LOAN (Only 2 options: No active loan, Active Loan) */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <IndianRupee className="h-4 w-4 text-[#FF7A00]" /> Active home loan on property?
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {LOAN_OPTIONS.map((opt) => {
                            const isSelected = hasLoan === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setHasLoan(opt)}
                                className={`text-left text-sm font-medium px-4 py-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-[#FF7A00] bg-[#FF7A00]/5 text-[#FF7A00] font-bold"
                                    : "border-[#E8E3DC] text-[#334155] bg-white hover:border-[#FF7A00]/40"
                                }`}
                              >
                                {isSelected && (
                                  <CheckCircle2 className="h-3.5 w-3.5 inline mr-1.5 text-[#FF7A00]" />
                                )}
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* REASON FOR SELLING (Only 3 options requested) */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A]">Reason for Selling</label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {REASONS_TO_SELL.map((r) => {
                            const isSelected = reasonToSell === r;
                            return (
                              <button
                                key={r}
                                type="button"
                                onClick={() => setReasonToSell(r)}
                                className={`text-left text-xs sm:text-[13px] font-medium px-3.5 py-3 rounded-xl border-2 transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-[#FF7A00] bg-[#FF7A00]/5 text-[#FF7A00] font-bold"
                                    : "border-[#E8E3DC] text-[#334155] bg-white hover:border-[#FF7A00]/40"
                                }`}
                              >
                                {isSelected && (
                                  <CheckCircle2 className="h-3.5 w-3.5 inline mr-1 text-[#FF7A00]" />
                                )}
                                {r}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* PHOTOS AVAILABLE & UPLOAD SECTION */}
                      <div className="space-y-4 pt-1">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                            <Camera className="h-4 w-4 text-[#FF7A00]" />
                            Do you have photos of the property available?
                          </label>
                          <span className="text-xs text-[#16A34A] font-bold bg-[#F0FDF4] border border-[#BBF7D0] px-2.5 py-0.5 rounded-full">
                            Photos get 3x faster buyer response
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                          {["Yes", "No", "Will share on WhatsApp"].map((opt) => {
                            const isSelected = photosAvailable === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setPhotosAvailable(opt)}
                                className={`h-11 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] ring-1 ring-[#FF7A00]"
                                    : "border-[#E8E3DC] bg-white text-[#64748B] hover:border-[#D0C8BE]"
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {/* If YES: Show interactive photo upload box */}
                        {photosAvailable === "Yes" && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="bg-[#FFF8F2] border-2 border-dashed border-[#FFC299] rounded-2xl p-6 space-y-4"
                          >
                            <div className="text-center space-y-2">
                              <div className="h-12 w-12 rounded-full bg-[#FFE8D6] text-[#FF7A00] flex items-center justify-center mx-auto">
                                <Upload className="h-6 w-6" />
                              </div>
                              <p className="text-sm font-bold text-[#0D233A]">
                                Upload Property Photos
                              </p>
                              <p className="text-xs text-[#64748B] max-w-sm mx-auto">
                                PNG, JPG or WEBP (up to 8 photos, max 10MB each)
                              </p>
                              <label className="inline-block cursor-pointer">
                                <input
                                  type="file"
                                  multiple
                                  accept="image/*"
                                  onChange={handlePhotoUpload}
                                  className="hidden"
                                />
                                <span className="inline-flex items-center gap-2 bg-[#FF7A00] hover:bg-[#E56E00] text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-xs">
                                  <Upload className="h-3.5 w-3.5" /> Choose Photos
                                </span>
                              </label>
                            </div>

                            {/* Uploaded Photos Thumbnails Preview */}
                            {uploadedPhotos.length > 0 && (
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                                {uploadedPhotos.map((photo, idx) => (
                                  <div
                                    key={idx}
                                    className="relative rounded-xl overflow-hidden border border-[#FFE0CC] bg-white group shadow-2xs"
                                  >
                                    <img
                                      src={photo.preview}
                                      alt={photo.name}
                                      className="h-20 w-full object-cover"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => removePhoto(idx)}
                                      className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                                      aria-label="Remove photo"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                    <p className="text-[10px] text-[#64748B] truncate p-1">
                                      {photo.name}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </div>

                      {/* Notes */}
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-[#0D233A]">
                          Special features or notes{" "}
                          <span className="font-normal text-[#94A3B8]">(Optional)</span>
                        </label>
                        <Textarea
                          value={extraNotes}
                          onChange={(e) => setExtraNotes(e.target.value.slice(0, 300))}
                          placeholder="E.g. Corner plot facing North-East, 60 ft road, modular kitchen, park view, current rental yield ₹30K/mo..."
                          rows={3}
                          className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] resize-none text-sm"
                        />
                        <p className="text-xs text-[#94A3B8] text-right">{extraNotes.length}/300</p>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setStep(1);
                            window.scrollTo({ top: 320, behavior: "smooth" });
                          }}
                          className="sm:w-36 border-[#D4CECA] text-[#475569] rounded-2xl py-6 font-semibold cursor-pointer"
                        >
                          <ArrowLeft className="mr-2 h-4 w-4" /> Back
                        </Button>
                        <Button
                          type="button"
                          onClick={handleStep2Next}
                          className="flex-1 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-base py-6 rounded-2xl shadow-md shadow-[#FF7A00]/20 group cursor-pointer"
                        >
                          Next: Contact Details
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* ── STEP 3: CONTACT ── */}
                {step === 3 && (
                  <motion.div key="step3" {...fadeUp}>
                    <form onSubmit={handleFinalSubmit}>
                      <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-7 sm:p-10 space-y-8">
                        <div>
                          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                            Almost there! How can we reach you?
                          </h2>
                          <p className="text-sm text-[#64748B] mt-1.5">
                            We'll share a free market valuation report and connect you with qualified buyers.
                          </p>
                        </div>

                        {/* Full Summary Pill Box */}
                        <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-[#E8E3DC] space-y-3">
                          <p className="text-xs font-bold text-[#0D233A] uppercase tracking-wide">
                            Final Property Summary
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <span className="text-xs font-semibold bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FF7A00]/20 px-2.5 py-1 rounded-full">
                              Role: {userRole}
                            </span>
                            <span className="text-xs font-semibold bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FF7A00]/20 px-2.5 py-1 rounded-full">
                              {propertyType}
                            </span>
                            <span className="text-xs font-semibold bg-[#0D3B66]/10 text-[#0D3B66] border border-[#0D3B66]/20 px-2.5 py-1 rounded-full">
                              {locality}
                            </span>
                            {size && (
                              <span className="text-xs font-semibold bg-[#475569]/10 text-[#475569] border border-[#475569]/20 px-2.5 py-1 rounded-full">
                                {size} {sizeUnit}
                              </span>
                            )}
                            <span className="text-xs font-semibold bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/20 px-2.5 py-1 rounded-full">
                              {formattedExpectedPrice}
                            </span>
                            <span className="text-xs font-semibold bg-[#8B5CF6]/10 text-[#8B5CF6] border border-[#8B5CF6]/20 px-2.5 py-1 rounded-full">
                              {occupancyStatus}
                            </span>
                            <span className="text-xs font-semibold bg-[#0284C7]/10 text-[#0284C7] border border-[#0284C7]/20 px-2.5 py-1 rounded-full">
                              {condition}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className="text-xs sm:text-sm font-bold text-[#0D233A] block mb-1">
                              Full Name <span className="text-[#FF7A00]">*</span>
                            </label>
                            <Input
                              value={contact.name}
                              onChange={(e) => setContact({ ...contact, name: e.target.value })}
                              placeholder="Enter your full name"
                              className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12 text-sm"
                              required
                            />
                          </div>

                          <div>
                            <label className="text-xs sm:text-sm font-bold text-[#0D233A] block mb-1">
                              Phone Number (Preferably WhatsApp) <span className="text-[#FF7A00]">*</span>
                            </label>
                            <div className="relative">
                              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#64748B]">
                                +91
                              </span>
                              <Input
                                type="tel"
                                value={contact.phone}
                                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                                placeholder="98765 43210"
                                className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12 pl-12 text-sm font-medium"
                                required
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-xs sm:text-sm font-bold text-[#0D233A] block mb-1">
                              Preferred Callback Time
                            </label>
                            <Select
                              value={contact.preferredTime}
                              onValueChange={(v) => setContact({ ...contact, preferredTime: v })}
                            >
                              <SelectTrigger className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12 text-sm font-medium">
                                <SelectValue placeholder="Select preferred time" />
                              </SelectTrigger>
                              <SelectContent>
                                {CALL_TIME_OPTIONS.map((t) => (
                                  <SelectItem key={t} value={t} className="text-sm font-medium">
                                    {t}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                          <Lock className="h-4 w-4 text-[#16A34A] shrink-0" />
                          <span>
                            Your information is strictly confidential. Zero spam. We never share your data.
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setStep(2);
                              window.scrollTo({ top: 320, behavior: "smooth" });
                            }}
                            className="sm:w-36 border-[#D4CECA] text-[#475569] rounded-2xl py-6 font-semibold cursor-pointer"
                          >
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back
                          </Button>
                          <Button
                            type="submit"
                            disabled={submitting}
                            className="flex-1 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-base py-6 rounded-2xl shadow-md shadow-[#FF7A00]/20 group cursor-pointer"
                          >
                            {submitting ? "Submitting..." : "Get Free Valuation & Match Buyers"}
                            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                          </Button>
                        </div>
                      </div>
                    </form>
                  </motion.div>
                )}

                {/* ── STEP 4: DONE / CELEBRATION ── */}
                {step === 4 && (
                  <motion.div key="step4" {...fadeUp}>
                    <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-8 sm:p-12 text-center space-y-10">
                      {/* Animated Badge & Header */}
                      <div className="space-y-6">
                        <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
                          <div className="absolute inset-0 bg-[#16A34A]/20 rounded-full animate-ping" />
                          <div className="relative h-20 w-20 rounded-full bg-gradient-to-br from-[#16A34A] to-[#14833B] flex items-center justify-center shadow-lg shadow-[#16A34A]/30">
                            <Check className="h-10 w-10 text-white stroke-[3]" />
                          </div>
                        </div>

                        <div className="inline-flex items-center gap-1.5 bg-[#F0FDF4] border border-[#BBF7D0] text-[#16A34A] px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Property Listing Received Successfully
                        </div>

                        <div className="space-y-3">
                          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0D233A]">
                            {contact.name
                              ? `Thank You, ${contact.name.trim().split(" ")[0]}!`
                              : "Thank You! We're On It."}
                          </h2>
                          <p className="text-[#475569] text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
                            We have safely received your property listing details. Our senior valuation specialist is analyzing recent transactions in{" "}
                            <strong className="text-[#0D233A] font-semibold">{locality}</strong> to calculate your fair market value.
                          </p>
                        </div>

                        <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-[#E8E3DC] inline-block mx-auto">
                          <p className="text-xs text-[#94A3B8] font-medium mb-0.5">Your Reference Code</p>
                          <p className="font-mono text-xl font-extrabold text-[#FF7A00] tracking-widest">
                            {submittedRef || "PJ-SELL-VERIFIED"}
                          </p>
                        </div>
                      </div>

                      {/* Listing Summary Recap Card */}
                      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-[#E8E3DC] text-left">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-bold text-[#0D233A] text-lg">Your Listing Summary</h3>
                          <span className="text-[11px] font-bold bg-[#16A34A] text-white px-2 py-0.5 rounded-md uppercase tracking-wider">
                            Active
                          </span>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="bg-white p-4 rounded-xl border border-[#E8E3DC] shadow-xs">
                            <p className="text-xs text-[#64748B] font-bold uppercase mb-1">
                              Property & Locality
                            </p>
                            <p className="font-semibold text-[#0D233A]">
                              {propertyType} in {locality}
                            </p>
                            <p className="text-xs text-[#64748B] mt-0.5 truncate">
                              Address: {propertyAddress}
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-[#E8E3DC] shadow-xs">
                            <p className="text-xs text-[#64748B] font-bold uppercase mb-1">
                              Expected Asking Price
                            </p>
                            <p className="font-semibold text-[#16A34A]">{formattedExpectedPrice}</p>
                            {size && (
                              <p className="text-[11px] text-[#64748B] mt-0.5">
                                Size: {size} {sizeUnit} • {isPriceNegotiable}
                              </p>
                            )}
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-[#E8E3DC] shadow-xs">
                            <p className="text-xs text-[#64748B] font-bold uppercase mb-1">
                              Role & Occupancy
                            </p>
                            <p className="font-semibold text-[#0D233A]">
                              Role: {userRole} • {occupancyStatus}
                            </p>
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-[#E8E3DC] shadow-xs">
                            <p className="text-xs text-[#64748B] font-bold uppercase mb-1">
                              Condition & Documents
                            </p>
                            <p className="font-semibold text-[#0D233A]">
                              {condition} • {hasDocuments}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* What Happens Next Roadmap */}
                      <div className="space-y-4 text-left">
                        <h3 className="font-bold text-[#0D233A] text-lg px-1">What Happens Next</h3>
                        <div className="grid gap-3">
                          <div className="bg-white border border-[#E8E3DC] p-5 rounded-2xl flex gap-4 items-start shadow-xs">
                            <div className="h-10 w-10 rounded-full bg-[#FF7A00]/10 text-[#FF7A00] font-black flex items-center justify-center shrink-0">
                              1
                            </div>
                            <div>
                              <h4 className="font-bold text-[#0D233A] text-base">
                                Data-Backed Valuation
                              </h4>
                              <p className="text-sm text-[#475569] mt-1 leading-relaxed">
                                Our valuation specialist studies recent circle rates, registered deeds, and active buyer demand in your area.
                              </p>
                            </div>
                          </div>
                          <div className="bg-white border border-[#E8E3DC] p-5 rounded-2xl flex gap-4 items-start shadow-xs">
                            <div className="h-10 w-10 rounded-full bg-[#FF7A00]/10 text-[#FF7A00] font-black flex items-center justify-center shrink-0">
                              2
                            </div>
                            <div>
                              <h4 className="font-bold text-[#0D233A] text-base">
                                Strategy & Recommendation Call
                              </h4>
                              <p className="text-sm text-[#475569] mt-1 leading-relaxed">
                                We connect at your preferred callback time to share valuation insights and recommend the fastest closing strategy.
                              </p>
                            </div>
                          </div>
                          <div className="bg-white border border-[#E8E3DC] p-5 rounded-2xl flex gap-4 items-start shadow-xs">
                            <div className="h-10 w-10 rounded-full bg-[#FF7A00]/10 text-[#FF7A00] font-black flex items-center justify-center shrink-0">
                              3
                            </div>
                            <div>
                              <h4 className="font-bold text-[#0D233A] text-base">
                                Pre-Screened Buyer Matching
                              </h4>
                              <p className="text-sm text-[#475569] mt-1 leading-relaxed">
                                Direct connection with genuine, pre-qualified buyers and complete assistance through registry and closing.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Trust Highlights */}
                      <div className="flex flex-wrap justify-center gap-6 pt-2">
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#0D233A]">
                          <ShieldCheck className="h-5 w-5 text-[#16A34A]" /> Verified Genuine Buyers
                        </div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#0D233A]">
                          <Lock className="h-5 w-5 text-[#16A34A]" /> Zero Upfront Fee
                        </div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#0D233A]">
                          <CheckCircle2 className="h-5 w-5 text-[#16A34A]" /> Complete Registry Support
                        </div>
                      </div>

                      {/* Cross-Sell Card */}
                      <div className="bg-[#0D233A] rounded-2xl p-6 text-left flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div>
                          <p className="text-xs font-bold text-[#FF7A00] tracking-widest uppercase mb-1">
                            Buyer & Investor Services
                          </p>
                          <p className="text-white font-bold text-lg">
                            Looking to reinvest or purchase another property?
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-3 shrink-0 w-full sm:w-auto">
                          <Link to="/opportunities" className="w-full sm:w-auto">
                            <Button className="w-full bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold rounded-xl py-5 cursor-pointer">
                              Explore Opportunities <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </div>

                      {/* Reset Link */}
                      <div className="pt-2">
                        <button
                          onClick={() => {
                            setStep(1);
                            setContact({
                              name: "",
                              phone: "",
                              email: "",
                              preferredTime: "Prefer WhatsApp conversation",
                            });
                            setExtraNotes("");
                            setSpecificArea("");
                            setPropertyAddress("");
                            setMapLocation("");
                            setSize("");
                            setExpectedPrice("");
                            setIsOpenToValuation(false);
                            setUploadedPhotos([]);
                            setPhotosAvailable("No");
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="text-sm text-[#64748B] hover:text-[#FF7A00] underline underline-offset-4 font-medium transition-colors cursor-pointer"
                        >
                          Submit another property listing
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

            {/* RIGHT COLUMN: WHY SELL WITH PLOTJI? + TESTIMONIAL CAROUSEL */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Feature Box */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E3DC] shadow-sm space-y-6">
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0D233A] tracking-tight">
                    Why sell with <span className="text-[#FF7A00]">PlotJi</span>?
                  </h3>
                  <div className="w-10 h-1 bg-[#FF7A00] rounded-full mt-2.5" />
                </div>

                <div className="space-y-4">
                  {/* Point 1 */}
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-[#FFF3EB] border border-[#FFE0CC] flex items-center justify-center p-1 sm:p-1.5 shadow-2xs shrink-0 overflow-hidden">
                      <img
                        src="/icons/broker-network.png"
                        alt="Pre-Screened Buyer Network"
                        className="w-full h-full object-contain scale-[1.25] [filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#0D233A] leading-snug">
                        Pre-Screened Buyer Network
                      </h4>
                      <p className="text-xs sm:text-[12.5px] text-[#556980] mt-0.5 leading-snug">
                        Immediate access to active, verified buyers looking in Jaipur.
                      </p>
                    </div>
                  </div>

                  <div className="h-px bg-gradient-to-r from-transparent via-[#E8E2D9] to-transparent" />

                  {/* Point 2 */}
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
                        100% Transparent Process
                      </h4>
                      <p className="text-xs sm:text-[12.5px] text-[#556980] mt-0.5 leading-snug">
                        Realistic valuations, zero hidden charges and clear terms.
                      </p>
                    </div>
                  </div>

                  <div className="h-px bg-gradient-to-r from-transparent via-[#E8E2D9] to-transparent" />

                  {/* Point 3 */}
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
                        End-to-End Support
                      </h4>
                      <p className="text-xs sm:text-[12.5px] text-[#556980] mt-0.5 leading-snug">
                        From price negotiation to legal vetting, registry and closing.
                      </p>
                    </div>
                  </div>

                  <div className="h-px bg-gradient-to-r from-transparent via-[#E8E2D9] to-transparent" />

                  {/* Point 4 */}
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
                        Deep on-ground knowledge of Jaipur's prime micro-markets.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Testimonial Box */}
              <div
                onMouseEnter={() => setIsReviewHovered(true)}
                onMouseLeave={() => setIsReviewHovered(false)}
                className="bg-white rounded-3xl p-7 sm:p-8 border border-[#E8E3DC] shadow-sm space-y-6 hover:shadow-md transition-shadow relative overflow-hidden"
              >
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0D233A] tracking-tight">
                    What Sellers Say
                  </h3>
                  <div className="w-10 h-1 bg-[#FF7A00] rounded-full mt-2.5" />
                </div>

                <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#F0ECE6]">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5 text-[#FF7A00]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-[#FF7A00] text-[#FF7A00]" />
                      ))}
                    </div>
                    <span className="text-xs sm:text-[13px] font-bold text-[#0D233A]">5.0</span>
                    <span className="text-[11px] font-bold text-[#16A34A] bg-[#F0FDF4] border border-[#BBF7D0] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                      <Check className="h-3 w-3 stroke-[2.5]" /> Verified Seller
                    </span>
                  </div>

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

                          <div className="flex items-center gap-3 pt-3 border-t border-[#F1EDE8]">
                            {cur.avatar ? (
                              <img
                                src={cur.avatar}
                                alt={cur.name}
                                className="h-10 w-10 rounded-full object-cover ring-2 ring-[#FFD0B3] shrink-0"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#0D233A] to-[#1E3A5F] text-[#FF7A00] font-heading font-bold text-xs tracking-wider flex items-center justify-center ring-2 ring-[#FFD0B3] shrink-0 select-none">
                                {cur.name
                                  ? cur.name
                                      .trim()
                                      .split(/\s+/)
                                      .map((n) => n[0])
                                      .join("")
                                      .slice(0, 2)
                                      .toUpperCase()
                                  : "PJ"}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-[#0D233A] truncate">
                                {cur.name}
                              </p>
                              <p className="text-[11px] text-[#64748B] flex items-center gap-1 truncate">
                                <MapPin className="h-3 w-3 text-[#FF7A00] shrink-0" />
                                <span>{cur.location}</span>
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })()}
                  </AnimatePresence>
                </div>

                <div className="flex items-center justify-center gap-1.5 pt-1">
                  {reviews.slice(0, 6).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setReviewDirection(idx >= activeReviewIdx ? 1 : -1);
                        setActiveReviewIdx(idx);
                      }}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        activeReviewIdx === idx
                          ? "w-6 bg-[#FF7A00]"
                          : "w-2 bg-[#E8E2D9] hover:bg-[#FFD0B3]"
                      }`}
                      aria-label={`Go to review ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* CALL TO ACTION BANNER */}
      <section className="w-full bg-[#081B2E] border-t border-[#122B45] relative overflow-hidden py-9 sm:py-11 lg:py-12 mt-8 sm:mt-12">
        <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-20 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 lg:gap-14">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="max-w-xl shrink-0"
            >
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl xl:text-[42px] font-bold text-white tracking-tight leading-tight flex flex-col gap-0.5 sm:gap-1">
                <span>Let’s make</span>
                <span>
                  <span className="text-[#FF7A00]">property selling</span> simpler.
                </span>
              </h2>

              <div className="w-12 sm:w-14 h-1 bg-[#FF7A00] rounded-full my-3.5" />

              <p className="text-sm sm:text-base text-[#A2B5CA] leading-relaxed max-w-md font-normal">
                Local expertise, transparent valuation, and full support from evaluation to registry closing.
              </p>
            </motion.div>

            <div className="flex flex-col sm:flex-row lg:items-center gap-6 sm:gap-8 lg:gap-10 shrink-0 w-full sm:w-auto">
              <div className="hidden lg:block w-px h-32 bg-[#183656] self-center shrink-0" />

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
                className="shrink-0 flex flex-col items-start gap-3.5 lg:pl-6 xl:pl-8 w-full sm:w-auto"
              >
                <div>
                  <h3 className="text-xl sm:text-2xl lg:text-[25px] font-bold text-white tracking-tight leading-snug">
                    Have questions <span className="text-[#FF7A00]">or need guidance?</span>
                  </h3>
                  <p className="text-base sm:text-[17px] text-[#B8CEE8] mt-1 font-normal">
                    We are just a message away
                  </p>
                </div>

                <a
                  href="https://wa.me/918005595460?text=Hey!%20I%20want%20to%20sell%20my%20property%20in%20Jaipur"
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
