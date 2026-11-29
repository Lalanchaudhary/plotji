import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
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
import {
  ArrowRight,
  ArrowLeft,
  Phone,
  Search,
  BarChart3,
  ShieldCheck,
  Building,
  Building2,
  Home,
  Layers,
  MapPin,
  Check,
  CheckCircle2,
  Lock,
  MessageCircle,
  Sparkles,
  Users,
  Award,
  Calendar,
  Star,
  ChevronLeft,
  ChevronRight,
  Quote,
} from "lucide-react";

const PROPERTY_TYPES = [
  {
    id: "Flat/Apartment",
    label: "Flat/Apartment",
    icon: "/icons/property-types/apartment.png",
  },
  {
    id: "Independent House/Villa",
    label: "Independent House/Villa",
    icon: "/icons/property-types/villa.png",
  },
  {
    id: "Empty Plot/Land",
    label: "Empty Plot/Land",
    icon: "/icons/property-types/plot.png",
  },
  {
    id: "Farmhouse",
    label: "Farmhouse",
    icon: "/icons/property-types/farmhouse.png",
  },
  {
    id: "Commercial",
    label: "Commercial",
    icon: "/icons/property-types/commercial.png",
  },
];

const LOCALITY_OPTIONS = [
  "Malviya Nagar",
  "Jagatpura",
  "Pratap Nagar",
  "Others",
];

const BUDGET_STEPS = [
  { value: 0, label: "Below ₹50 Lakh", short: "< 50L" },
  { value: 1, label: "₹50 Lakh", short: "50L" },
  { value: 2, label: "₹1 Crore", short: "1 Cr" },
  { value: 3, label: "₹1.5 Crore", short: "1.5 Cr" },
  { value: 4, label: "₹2 Crore", short: "2 Cr" },
  { value: 5, label: "₹2.5 Crore", short: "2.5 Cr" },
  { value: 6, label: "₹3 Crore", short: "3 Cr" },
  { value: 7, label: "₹3.5 Crore", short: "3.5 Cr" },
  { value: 8, label: "₹4 Crore", short: "4 Cr" },
  { value: 9, label: "₹4.5 Crore", short: "4.5 Cr" },
  { value: 10, label: "₹5 Crore+", short: "5 Cr+" },
];

const getBudgetText = (minIdx, maxIdx) => {
  if (minIdx === 0 && maxIdx === 0) return "Below ₹50 Lakh";
  if (minIdx === 10 && maxIdx === 10) return "₹5 Crore+";
  if (minIdx === 0 && maxIdx === 10) return "Below ₹50 Lakh – ₹5 Crore+";
  if (minIdx === 0) return `Under ${BUDGET_STEPS[maxIdx].label}`;
  if (maxIdx === 10) return `Above ${BUDGET_STEPS[minIdx].label}`;
  if (minIdx === maxIdx) return `Around ${BUDGET_STEPS[minIdx].label}`;
  return `${BUDGET_STEPS[minIdx].label} – ${BUDGET_STEPS[maxIdx].label}`;
};

const BEDROOM_OPTIONS = [
  "1BHK",
  "2BHK",
  "3BHK+",
  "Duplex/Penthouse",
];
const STATUS_OPTIONS = [
  "New Construction/ Ready to Move",
  "Under Construction",
  "On Resale",
];

const FLAT_BUILDING_OPTIONS = [
  "G+2",
  "High Rise with Amenities",
  "High Rise without Amenities",
];

const PLOT_SIZE_OPTIONS = ["Under 100 sq.yd", "100–200 sq.yd", "200–500 sq.yd", "500+ sq.yd"];
const PLOT_TYPE_OPTIONS = ["Residential", "Commercial", "Agricultural", "Industrial"];
const JDA_OPTIONS = ["Yes", "No", "Doesn't Matter"];

const ROAD_PREFERENCE_OPTIONS = [
  "30ft+",
  "40ft+",
  "60ft+",
  "100ft+",
  "Does not matter",
];
const GATED_SOCIETY_OPTIONS = ["Yes", "No", "Does not matter"];

const LAND_AREA_OPTIONS = ["Under 1 Bigha", "1–3 Bigha", "3–5 Bigha", "5+ Bigha"];
const FARMHOUSE_FOR_OPTIONS = ["Built Farmhouse", "Land for Farmhouse", "Both"];
const FARMHOUSE_DISTANCE_OPTIONS = [
  "Less than 30 minutes",
  "Less than 1 hour",
  "Does not matter",
];

const COMMERCIAL_TYPE_OPTIONS = ["Office Space", "Shop", "Showroom", "Warehouse", "Godown", "Others"];
const CARPET_AREA_OPTIONS = ["Under 500 sq.ft", "500–1,000 sq.ft", "1,000–3,000 sq.ft", "3,000+ sq.ft"];

export default function BuyPreferences() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  // Step 1: Preferences State
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedLocalities, setSelectedLocalities] = useState([]);
  const [specificArea, setSpecificArea] = useState("");
  const [budgetRange, setBudgetRange] = useState([0, 4]);
  const budget = getBudgetText(budgetRange[0], budgetRange[1]);
  const [notes, setNotes] = useState("");

  // Conditional fields — Flat/Apartment & Villa
  const [bedrooms, setBedrooms] = useState([]);
  const [propertyStatus, setPropertyStatus] = useState([]);
  const [flatBuildingType, setFlatBuildingType] = useState([]);

  // Conditional fields — Plot/Land & Independent House/Villa
  const [roadPreference, setRoadPreference] = useState("");
  const [gatedSociety, setGatedSociety] = useState("");
  const [plotSize, setPlotSize] = useState("");
  const [plotType, setPlotType] = useState("");
  const [jdaApproved, setJdaApproved] = useState("");

  // Conditional fields — Farmhouse
  const [landArea, setLandArea] = useState("");
  const [farmhouseLookingFor, setFarmhouseLookingFor] = useState("");
  const [farmhouseDistance, setFarmhouseDistance] = useState("");

  // Conditional fields — Commercial
  const [commercialType, setCommercialType] = useState("");
  const [carpetArea, setCarpetArea] = useState("");

  // Derived booleans for conditional rendering
  const hasFlat = selectedTypes.includes("Flat/Apartment");
  const hasHouse = selectedTypes.includes("Independent House/Villa");
  const hasPlot = selectedTypes.includes("Empty Plot/Land");
  const hasFarmhouse = selectedTypes.includes("Farmhouse");
  const hasCommercial = selectedTypes.includes("Commercial");

  const showResidential = hasFlat || hasHouse;
  const showFlatOnly = hasFlat;
  const showVillaOnly = hasHouse;
  const showPlot = hasPlot;
  const showHouseOrPlot = hasHouse || hasPlot;
  const showFarmhouse = hasFarmhouse;
  const showCommercial = hasCommercial;

  // Step 2: Contact State
  const [contact, setContact] = useState({
    name: "",
    phone: "",
    email: "",
    preferredTime: "Anytime",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("");

  // Auto-Changing Reviews State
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

  // Toggle Property Types (Multi-select)
  const togglePropertyType = (id) => {
    if (selectedTypes.includes(id)) {
      setSelectedTypes(selectedTypes.filter((t) => t !== id));
    } else {
      setSelectedTypes([...selectedTypes, id]);
    }
  };

  // Toggle Bedrooms (Multi-select)
  const toggleBedrooms = (bhk) => {
    if (bedrooms.includes(bhk)) {
      setBedrooms(bedrooms.filter((item) => item !== bhk));
    } else {
      setBedrooms([...bedrooms, bhk]);
    }
  };

  // Toggle Locality (Multi-select)
  const toggleLocality = (loc) => {
    if (selectedLocalities.includes(loc)) {
      setSelectedLocalities(selectedLocalities.filter((l) => l !== loc));
    } else {
      setSelectedLocalities([...selectedLocalities, loc]);
    }
  };

  // Toggle Property Status (Multi-select)
  const togglePropertyStatus = (status) => {
    if (propertyStatus.includes(status)) {
      setPropertyStatus(propertyStatus.filter((item) => item !== status));
    } else {
      setPropertyStatus([...propertyStatus, status]);
    }
  };

  // Toggle Flat Building Type (Multi-select)
  const toggleFlatBuildingType = (type) => {
    if (flatBuildingType.includes(type)) {
      setFlatBuildingType(flatBuildingType.filter((item) => item !== type));
    } else {
      setFlatBuildingType([...flatBuildingType, type]);
    }
  };

  const localitySummary = [
    selectedLocalities.length > 0 ? selectedLocalities.join(", ") : null,
    specificArea.trim() ? `Specific: ${specificArea.trim()}` : null,
  ].filter(Boolean).join(" · ") || "Jaipur";

  // Reusable sub-section: Bedrooms (Multi-select)
  const renderBedroomsSection = () => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
          How many bedrooms do you prefer?
        </label>
        <span className="text-[11px] text-[#64748B]">Select all that apply</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {BEDROOM_OPTIONS.map((bhk) => {
          const isActive = bedrooms.includes(bhk);
          return (
            <button
              key={bhk}
              type="button"
              onClick={() => toggleBedrooms(bhk)}
              className={`h-11 px-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center text-center cursor-pointer ${
                isActive
                  ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                  : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE] hover:bg-white"
              }`}
            >
              {bhk}
            </button>
          );
        })}
      </div>
    </div>
  );

  // Reusable sub-section: Property Status (Multi-select)
  const renderPropertyStatusSection = () => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
          What type of property are you looking for?
        </label>
        <span className="text-[11px] text-[#64748B]">Select all that apply</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {STATUS_OPTIONS.map((s) => {
          const isActive = propertyStatus.includes(s);
          return (
            <button
              key={s}
              type="button"
              onClick={() => togglePropertyStatus(s)}
              className={`h-11 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center text-center cursor-pointer ${
                isActive
                  ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                  : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE] hover:bg-white"
              }`}
            >
              {s}
            </button>
          );
        })}
      </div>
    </div>
  );

  // Reusable sub-section: Road Preference & Gated Society
  const renderRoadAndGatedSection = () => (
    <>
      {/* Road Preference */}
      <div className="space-y-2">
        <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
          Road Preference
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {ROAD_PREFERENCE_OPTIONS.map((r) => {
            const isActive = roadPreference === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRoadPreference(isActive ? "" : r)}
                className={`h-11 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                  isActive
                    ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                    : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE] hover:bg-white"
                }`}
              >
                {r}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gated Society */}
      <div className="space-y-2">
        <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
          Gated society
        </label>
        <div className="grid grid-cols-3 gap-2">
          {GATED_SOCIETY_OPTIONS.map((g) => {
            const isActive = gatedSociety === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setGatedSociety(isActive ? "" : g)}
                className={`h-11 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                  isActive
                    ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                    : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE] hover:bg-white"
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const handleNextToDetails = () => {
    if (selectedTypes.length === 0 && selectedLocalities.length === 0 && !specificArea.trim()) {
      toast.error("Please select a property type and location to proceed.");
      return;
    }
    if (selectedTypes.length === 0) {
      toast.error("Please select at least one property type.");
      return;
    }
    if (selectedLocalities.length === 0 && !specificArea.trim()) {
      toast.error("Please select or enter your preferred location to proceed.");
      return;
    }
    setStep(2);
    window.scrollTo({ top: 380, behavior: "smooth" });
  };

  const handleNextToContact = () => {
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
      toast.error("Please enter your phone number.");
      return;
    }
    const phoneDigits = contact.phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      toast.error("Please enter a valid phone number (at least 10 digits).");
      return;
    }

    setSubmitting(true);
    const refCode = `PJ-BUY-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(refCode);

    try {
      await submitLead({
        name: contact.name,
        phone: contact.phone,
        email: contact.email || "",
        category: `Buyer Match: ${selectedTypes.join(", ")} in ${localitySummary}`,
        budget: budget,
        message: [
          `Types: ${selectedTypes.join(", ")}`,
          `Locality: ${localitySummary}`,
          `Budget: ${budget}`,
          showResidential && bedrooms.length > 0 ? `BHK: ${bedrooms.join(", ")}` : null,
          showResidential && propertyStatus.length > 0 ? `Status: ${propertyStatus.join(", ")}` : null,
          showFlatOnly && flatBuildingType.length > 0 ? `Building Type: ${flatBuildingType.join(", ")}` : null,
          showPlot && plotSize ? `Plot Size: ${plotSize}` : null,
          showPlot && plotType ? `Plot Type: ${plotType}` : null,
          showPlot && jdaApproved ? `JDA Approved: ${jdaApproved}` : null,
          showHouseOrPlot && roadPreference ? `Road: ${roadPreference}` : null,
          showHouseOrPlot && gatedSociety ? `Gated Society: ${gatedSociety}` : null,
          showFarmhouse && landArea ? `Land Area: ${landArea}` : null,
          showFarmhouse && farmhouseLookingFor ? `Looking For: ${farmhouseLookingFor}` : null,
          showFarmhouse && farmhouseDistance ? `Distance from Jagatpura: ${farmhouseDistance}` : null,
          showCommercial && commercialType ? `Commercial Type: ${commercialType}` : null,
          showCommercial && carpetArea ? `Carpet Area: ${carpetArea}` : null,
          contact.preferredTime ? `Callback Preference: ${contact.preferredTime}` : null,
          `Notes: ${notes || "None"}`,
          `Ref: ${refCode}`,
        ].filter(Boolean).map(s => `[${s}]`).join(" "),
        source_page: "/buy/preferences",
      });
      toast.success("Preferences saved! Our property advisor will connect with you shortly.");
      setStep(4);
      window.scrollTo({ top: 380, behavior: "smooth" });
    } catch (err) {
      toast.error("Could not submit. Please call +91 80055 95460 directly.");
      setStep(4); // Graceful fallback
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F5] text-[#1E293B] min-h-screen overflow-x-hidden pb-20">
      {/* 1. HERO SECTION ("Find a house that feels like home.") */}
      <section className="py-6 sm:py-8 lg:py-10 bg-gradient-to-b from-[#FBF9F6] via-[#F8F5F0] to-[#FAF8F5] border-b border-[#EBE6E0]">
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
                  BUY WITH CONFIDENCE · JAIPUR
                </p>
              </div>

              {/* Main Headline */}
              <div className="space-y-3 sm:space-y-4">
                <h1 className="font-heading text-3xl sm:text-5xl lg:text-[3.65rem] font-bold text-[#0D233A] tracking-tight leading-tight flex flex-col gap-1.5 sm:gap-2.5">
                  <span>
                    Find a <span className="text-[#FF7A00]">house</span>
                  </span>
                  <span>
                    that feels <span className="text-[#FF7A00]">like home.</span>
                  </span>
                </h1>

                {/* Subtext */}
                <p className="text-base sm:text-lg text-[#556980] leading-relaxed font-normal max-w-2xl">
                  Answer a few quick questions and our on-ground Jaipur property advisors will shortlist 100% verified homes tailored to your exact budget and lifestyle.
                </p>
              </div>

              {/* Single Unified Feature Card (Sleek Compact Size) */}
              <div className="bg-white rounded-2xl border border-[#EBE5DE] shadow-[0_2px_8px_rgba(13,35,58,0.04)] overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EBE5DE]">

                  {/* Item 1 */}
                  <div className="py-3 sm:py-3.5 px-3.5 sm:px-4 flex items-center gap-2.5 sm:gap-3 group hover:bg-[#FFFAF6] transition-colors duration-200">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF4EB] to-[#FFE8D6] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-2xs">
                      <BarChart3 className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        In-depth Research
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        Data-backed insights for smarter decisions.
                      </p>
                    </div>
                  </div>

                  {/* Item 2 */}
                  <div className="py-3 sm:py-3.5 px-3.5 sm:px-4 flex items-center gap-2.5 sm:gap-3 group hover:bg-[#FFFAF6] transition-colors duration-200">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF4EB] to-[#FFE8D6] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-2xs">
                      <ShieldCheck className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        Verified & Transparent
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        Only genuine properties, legally clear.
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
                        On-ground knowledge. <span className="font-semibold text-[#0D233A]">Since 2013.</span>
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
                  <span className="font-bold text-[#0D233A]">100% unbiased opinion.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">No hidden agenda.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">No pushy sales.</span>
                </p>
              </div>
            </motion.div>

            {/* Right Column: Trusted by Hundreds & 3 Big Stats */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-4 lg:pl-8 xl:pl-10 lg:border-l lg:border-[#E8E3DC] space-y-6 self-center"
            >
              {/* Heading */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-0.5 bg-[#FF7A00]" />
                  <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
                    OUR TRACK RECORD
                  </p>
                </div>
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0D233A] leading-snug">
                  Trusted by hundreds of<br />
                  <span className="text-[#FF7A00]">Investors and Home Buyers.</span>
                </h3>
              </div>

              {/* 3 Stat Cards — Stacked */}
              <div className="space-y-3">

                {/* Stat 1 */}
                <div className="flex items-center gap-4 bg-[#FFFAF6] border border-[#FFE8D0] rounded-2xl px-4 py-3.5">
                  <div className="h-12 w-12 rounded-xl bg-[#FF7A00]/10 border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center shrink-0">
                    <Calendar className="h-6 w-6 stroke-[2.4]" />
                  </div>
                  <div>
                    <p className="font-heading text-2xl sm:text-3xl font-black text-[#FF7A00] leading-none tracking-tight">15+</p>
                    <p className="text-xs sm:text-[13px] font-semibold text-[#556980] mt-0.5">Years of Local Experience</p>
                  </div>
                </div>

                {/* Stat 2 */}
                <div className="flex items-center gap-4 bg-[#FFFAF6] border border-[#FFE8D0] rounded-2xl px-4 py-3.5">
                  <div className="h-12 w-12 rounded-xl bg-[#FF7A00]/10 border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center shrink-0">
                    <MapPin className="h-6 w-6 stroke-[2.4]" />
                  </div>
                  <div>
                    <p className="font-heading text-2xl sm:text-3xl font-black text-[#FF7A00] leading-none tracking-tight">20+</p>
                    <p className="text-xs sm:text-[13px] font-semibold text-[#556980] mt-0.5">Localities Covered</p>
                  </div>
                </div>

                {/* Stat 3 */}
                <div className="flex items-center gap-4 bg-[#FFFAF6] border border-[#FFE8D0] rounded-2xl px-4 py-3.5">
                  <div className="h-12 w-12 rounded-xl bg-[#FF7A00]/10 border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center shrink-0">
                    <Users className="h-6 w-6 stroke-[2.4]" />
                  </div>
                  <div>
                    <p className="font-heading text-2xl sm:text-3xl font-black text-[#FF7A00] leading-none tracking-tight">1000+</p>
                    <p className="text-xs sm:text-[13px] font-semibold text-[#556980] mt-0.5">Happy Clients</p>
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. 3-STEP PROGRESS STEPPER */}
      <section className="py-4 sm:py-5 border-y border-[#E8E2D9] bg-white shadow-[0_2px_10px_rgba(13,35,58,0.02)]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-center justify-between sm:justify-center gap-2 sm:gap-6 md:gap-10 max-w-2xl mx-auto">
            
            {/* Step 1 */}
            <div 
              onClick={() => { if (step > 1 && step < 4) setStep(1); }}
              className={`flex items-center gap-2.5 sm:gap-3.5 transition-all ${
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
                <p className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${
                  step === 1 ? "text-[#FF7A00]" : step === 4 ? "text-[#16A34A]" : step > 1 ? "text-[#0D233A]" : "text-[#94A3B8]"
                }`}>
                  Step 1
                </p>
                <p className={`text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight transition-colors ${
                  step === 1 ? "text-[#0D233A]" : step === 4 ? "text-[#16A34A]" : step > 1 ? "text-[#334155] group-hover:text-[#FF7A00]" : "text-[#94A3B8]"
                }`}>
                  Preferences
                </p>
              </div>
            </div>

            {/* Connecting Bar 1-2 */}
            <div className={`flex-1 max-w-[40px] sm:max-w-[70px] md:max-w-[90px] h-1 rounded-full transition-all duration-500 ${
              step === 4 ? "bg-[#16A34A]" : step > 1 ? "bg-gradient-to-r from-[#FF7A00] to-[#0D233A]" : "bg-[#E8E2D9]"
            }`} />

            {/* Step 2 */}
            <div 
              onClick={() => { if (step > 2 && step < 4) setStep(2); }}
              className={`flex items-center gap-2.5 sm:gap-3.5 transition-all ${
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
                <p className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${
                  step === 2 ? "text-[#FF7A00]" : step === 4 ? "text-[#16A34A]" : step > 2 ? "text-[#0D233A]" : "text-[#94A3B8]"
                }`}>
                  Step 2
                </p>
                <p className={`text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight transition-colors ${
                  step === 2 ? "text-[#0D233A]" : step === 4 ? "text-[#16A34A]" : step > 2 ? "text-[#334155] group-hover:text-[#FF7A00]" : "text-[#94A3B8]"
                }`}>
                  Property Details
                </p>
              </div>
            </div>

            {/* Connecting Bar 2-3 */}
            <div className={`flex-1 max-w-[40px] sm:max-w-[70px] md:max-w-[90px] h-1 rounded-full transition-all duration-500 ${
              step === 4 ? "bg-[#16A34A]" : step > 2 ? "bg-gradient-to-r from-[#FF7A00] to-[#0D233A]" : "bg-[#E8E2D9]"
            }`} />

            {/* Step 3 */}
            <div className="flex items-center gap-2.5 sm:gap-3.5 transition-all">
              <div
                className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                  step === 3
                    ? "bg-gradient-to-br from-[#FF7A00] to-[#E66E00] text-white shadow-md shadow-[#FF7A00]/25 ring-4 ring-[#FF7A00]/15 scale-105"
                    : step === 4
                    ? "bg-[#16A34A] text-white shadow-md shadow-[#16A34A]/25 ring-4 ring-[#16A34A]/15 scale-105"
                    : "bg-[#F1ECE6] text-[#8C9AA8]"
                }`}
              >
                {step === 4 ? <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" /> : "3"}
              </div>
              <div className="text-left">
                <p className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${
                  step === 3 ? "text-[#FF7A00]" : step === 4 ? "text-[#16A34A]" : "text-[#94A3B8]"
                }`}>
                  {step === 4 ? "Done" : "Step 3"}
                </p>
                <p className={`text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight ${
                  step === 3 ? "text-[#0D233A]" : step === 4 ? "text-[#16A34A]" : "text-[#94A3B8]"
                }`}>
                  Contact Details
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. MAIN WORKFLOW: FORM (LEFT) + WHY BUY WITH PLOTJI (RIGHT) */}
      <section className="pt-10 md:pt-14 pb-4 sm:pb-6">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: INTERACTIVE FORM CARD */}
            <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-10 border border-[#E8E3DC] shadow-sm">
              <AnimatePresence mode="wait">
                {/* STEP 1: PREFERENCES */}
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-8"
                  >
                    {/* Top Progress Segment */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-[#FF7A00]">
                        <span>Step 1 of 3</span>
                        <div className="flex gap-1.5 w-24">
                          <div className="h-1.5 flex-1 rounded-full bg-[#FF7A00]" />
                          <div className="h-1.5 flex-1 rounded-full bg-[#E8E3DC]" />
                          <div className="h-1.5 flex-1 rounded-full bg-[#E8E3DC]" />
                        </div>
                      </div>
                      <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                        What type of property are you looking for? <span className="text-[#FF7A00]">*</span>
                      </h2>
                      <p className="text-xs text-[#64748B]">Select all that apply</p>
                    </div>

                    {/* Property Type Grid (5 Selectable Tiles) */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5">
                      {PROPERTY_TYPES.map((pt) => {
                        const isSelected = selectedTypes.includes(pt.id);
                        return (
                          <div
                            key={pt.id}
                            onClick={() => togglePropertyType(pt.id)}
                            className={`group relative p-4 sm:p-5 rounded-2xl border text-center flex flex-col items-center justify-between min-h-[135px] sm:min-h-[145px] cursor-pointer transition-all ${
                              isSelected
                                ? "border-[#FF7A00] bg-[#FFF8F2] shadow-sm ring-2 ring-[#FF7A00]/20"
                                : "border-[#E8E3DC] bg-[#FAF8F5] hover:border-[#D0C8BE] hover:bg-white"
                            }`}
                          >
                            {isSelected && (
                              <div className="absolute top-2.5 right-2.5 h-5 w-5 rounded-full bg-[#FF7A00] text-white flex items-center justify-center text-[10px] font-bold shadow-xs">
                                <Check className="h-3 w-3 stroke-[3]" />
                              </div>
                            )}
                            <div className="flex-1 flex items-center justify-center pt-1">
                              <img
                                src={pt.icon}
                                alt={pt.label}
                                className={`h-11 w-11 sm:h-12 sm:w-12 object-contain transition-all duration-200 ${
                                  isSelected
                                    ? "[filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)] scale-105"
                                    : "[filter:brightness(0)_saturate(100%)] opacity-75 group-hover:opacity-100 group-hover:scale-105"
                                }`}
                              />
                            </div>
                            <span
                              className={`text-xs sm:text-[13px] font-bold leading-tight text-center mt-2 transition-colors ${
                                isSelected ? "text-[#FF7A00]" : "text-[#0D233A]"
                              }`}
                            >
                              {pt.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Where are you looking to buy? (4 Multi-Select Options + Specific Colony/Area/Building) */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                          Where are you looking to buy? <span className="text-[#FF7A00]">*</span>
                        </label>
                        <span className="text-[11px] text-[#64748B]">Select all that apply</span>
                      </div>

                      {/* 4 Multi-Select Locality Pills */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {LOCALITY_OPTIONS.map((loc) => {
                          const isSelected = selectedLocalities.includes(loc);
                          return (
                            <button
                              key={loc}
                              type="button"
                              onClick={() => toggleLocality(loc)}
                              className={`h-11 px-3.5 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                                isSelected
                                  ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                                  : "border-[#E8E3DC] bg-[#FAF8F5] text-[#475569] hover:border-[#D0C8BE] hover:bg-white"
                              }`}
                            >
                              <MapPin className={`h-3.5 w-3.5 shrink-0 ${isSelected ? "text-[#FF7A00]" : "text-[#94A3B8]"}`} />
                              <span>{loc}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Specific Colony, Area, Building Box */}
                      <div className="relative">
                        <Input
                          type="text"
                          value={specificArea}
                          onChange={(e) => setSpecificArea(e.target.value)}
                          placeholder="Specific Colony, Area, Building (e.g. Mahima Panorama, Model Town, NRI Colony...)"
                          className="bg-[#FAF8F5] border-[#DED7CE] h-12 text-xs sm:text-sm rounded-xl pl-3.5 pr-4 focus:bg-white transition-colors"
                        />
                      </div>
                    </div>

                    {/* Min Budget + Max Budget Slider */}
                    <div className="space-y-4 pt-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                            Budget Range (Min – Max)
                          </label>
                        </div>
                        <span className="text-[11px] sm:text-xs font-bold text-[#FF7A00] bg-[#FFF8F2] border border-[#FFE0CC] px-2.5 py-0.5 rounded-full self-start sm:self-auto shadow-2xs">
                          {budget}
                        </span>
                      </div>



                      {/* Dual-Thumb Range Slider */}
                      <div className="px-2 pt-2.5 pb-1 space-y-2">
                        <Slider
                          value={budgetRange}
                          min={0}
                          max={10}
                          step={1}
                          onValueChange={(val) => setBudgetRange(val)}
                          className="py-1 cursor-pointer"
                          trackClassName="bg-[#E8E3DC] h-2.5"
                          rangeClassName="bg-[#FF7A00]"
                          thumbClassName="border-[#FF7A00] bg-white h-5 w-5 shadow-md focus-visible:ring-[#FF7A00]"
                        />

                        {/* Step Labels */}
                        <div className="flex justify-between items-center text-[10.5px] font-semibold text-[#94A3B8] px-0.5 select-none">
                          <span>&lt; 50L</span>
                          <span>1 Cr</span>
                          <span>2 Cr</span>
                          <span>3 Cr</span>
                          <span>4 Cr</span>
                          <span>5 Cr+</span>
                        </div>
                      </div>

                      {/* Quick Presets */}
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
                        <span className="text-[11px] font-semibold text-[#94A3B8] shrink-0 mr-1">
                          Popular:
                        </span>
                        {[
                          { label: "Below 50 Lakh", range: [0, 0] },
                          { label: "50 Lakh to 1.5 Crore", range: [1, 3] },
                          { label: "₹1 Cr – ₹2.5 Cr", range: [2, 5] },
                          { label: "₹2 Cr – ₹4 Cr", range: [4, 8] },
                          { label: "₹3 Cr+", range: [6, 10] },
                        ].map((preset) => {
                          const isCurrent =
                            budgetRange[0] === preset.range[0] &&
                            budgetRange[1] === preset.range[1];
                          return (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => setBudgetRange(preset.range)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border shrink-0 transition-all cursor-pointer ${
                                isCurrent
                                  ? "bg-[#FF7A00] text-white border-[#FF7A00] font-bold shadow-2xs"
                                  : "bg-white text-[#475569] border-[#E8E3DC] hover:border-[#FF7A00] hover:text-[#FF7A00]"
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Next Button */}
                    <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#F0ECE6]">
                      <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                        <Lock className="h-3.5 w-3.5 text-[#059669]" />
                        <span>Your information is secure and will never be shared.</span>
                      </div>

                      <Button
                        type="button"
                        onClick={handleNextToDetails}
                        className="w-full sm:w-auto bg-[#FF7A00] hover:bg-[#E66E00] text-white font-bold h-12 px-8 rounded-xl text-sm shadow-md shadow-[#FF7A00]/25 flex items-center justify-center gap-2 cursor-pointer transition-all"
                      >
                        <span>Next: Property Details</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 2: PROPERTY DETAILS & SPECIFICS */}
                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-8"
                  >
                    {/* Top Progress Segment */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-[#FF7A00]">
                        <span>Step 2 of 3</span>
                        <div className="flex gap-1.5 w-24">
                          <div className="h-1.5 flex-1 rounded-full bg-[#FF7A00]" />
                          <div className="h-1.5 flex-1 rounded-full bg-[#FF7A00]" />
                          <div className="h-1.5 flex-1 rounded-full bg-[#E8E3DC]" />
                        </div>
                      </div>
                      <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                        Property Details & Specifics
                      </h2>
                      <p className="text-xs sm:text-sm text-[#64748B]">
                        Specify your requirements for your chosen property type(s)
                      </p>
                    </div>

                    {/* Quick Selection Reminder Badge */}
                    <div className="bg-[#FFF8F2] border border-[#FFE0CC] rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <p className="text-[11px] font-bold text-[#FF7A00] uppercase tracking-wider">
                          Selected Choices
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-[#0D233A] truncate">
                          {selectedTypes.join(", ")} <span className="text-[#64748B] font-normal">in</span> {localitySummary} · <span className="text-[#FF7A00]">{budget}</span>
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => { setStep(1); window.scrollTo({ top: 380, behavior: "smooth" }); }}
                        className="border-[#FFE0CC] text-[#FF7A00] hover:bg-white text-xs h-8 px-3 rounded-lg shrink-0 cursor-pointer font-bold"
                      >
                        Change
                      </Button>
                    </div>

                    {/* ═══════ CONDITIONAL: Flat / Apartment ═══════ */}
                    {hasFlat && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-5 pt-2"
                      >
                        <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
                          <Building2 className="h-3.5 w-3.5" />
                          <span>Flat / Apartment Details</span>
                        </div>

                        {renderBedroomsSection()}
                        {renderPropertyStatusSection()}

                        {/* Preferred Building Type */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                              Preferred Building Type
                            </label>
                            <span className="text-[11px] text-[#64748B]">Select all that apply</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {FLAT_BUILDING_OPTIONS.map((bt) => {
                              const isActive = flatBuildingType.includes(bt);
                              return (
                                <button
                                  key={bt}
                                  type="button"
                                  onClick={() => toggleFlatBuildingType(bt)}
                                  className={`h-11 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center text-center cursor-pointer ${
                                    isActive
                                      ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE] hover:bg-white"
                                  }`}
                                >
                                  {bt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* ═══════ CONDITIONAL: Independent House / Villa ═══════ */}
                    {hasHouse && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-5 pt-2"
                      >
                        <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
                          <Home className="h-3.5 w-3.5" />
                          <span>
                            {hasFlat
                              ? "Additional Independent House / Villa Details"
                              : "Independent House / Villa Details"}
                          </span>
                        </div>

                        {/* If Flat was NOT selected, ask Bedrooms and Property Status here */}
                        {!hasFlat && (
                          <>
                            {renderBedroomsSection()}
                            {renderPropertyStatusSection()}
                          </>
                        )}

                        {/* Road Preference & Gated Society */}
                        {renderRoadAndGatedSection()}
                      </motion.div>
                    )}

                    {/* ═══════ CONDITIONAL: Empty Plot / Land ═══════ */}
                    {hasPlot && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-5 pt-2"
                      >
                        <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
                          <Layers className="h-3.5 w-3.5" />
                          <span>Plot / Land Details</span>
                        </div>

                        {/* Plot Size */}
                        <div className="space-y-2">
                          <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                            Preferred plot size
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {PLOT_SIZE_OPTIONS.map((ps) => {
                              const isActive = plotSize === ps;
                              return (
                                <button
                                  key={ps}
                                  type="button"
                                  onClick={() => setPlotSize(isActive ? "" : ps)}
                                  className={`h-11 rounded-xl text-xs font-bold border transition-all ${
                                    isActive
                                      ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00]"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE]"
                                  }`}
                                >
                                  {ps}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Plot Type */}
                        <div className="space-y-2">
                          <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                            Plot type
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {PLOT_TYPE_OPTIONS.map((pt) => {
                              const isActive = plotType === pt;
                              return (
                                <button
                                  key={pt}
                                  type="button"
                                  onClick={() => setPlotType(isActive ? "" : pt)}
                                  className={`h-11 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                                    isActive
                                      ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00]"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE]"
                                  }`}
                                >
                                  {pt}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* JDA Approved */}
                        <div className="space-y-2">
                          <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                            JDA approved?
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {JDA_OPTIONS.map((j) => {
                              const isActive = jdaApproved === j;
                              return (
                                <button
                                  key={j}
                                  type="button"
                                  onClick={() => setJdaApproved(isActive ? "" : j)}
                                  className={`h-11 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                                    isActive
                                      ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00]"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE]"
                                  }`}
                                >
                                  {j}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Road Preference & Gated Society: only ask if Independent House was NOT selected */}
                        {!hasHouse && renderRoadAndGatedSection()}
                      </motion.div>
                    )}

                    {/* ═══════ CONDITIONAL: Farmhouse ═══════ */}
                    {showFarmhouse && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-5 pt-2"
                      >
                        <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
                          <Home className="h-3.5 w-3.5" />
                          <span>Farmhouse Details</span>
                        </div>

                        {/* Land Area */}
                        <div className="space-y-2">
                          <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                            Preferred land area
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {LAND_AREA_OPTIONS.map((la) => {
                              const isActive = landArea === la;
                              return (
                                <button
                                  key={la}
                                  type="button"
                                  onClick={() => setLandArea(isActive ? "" : la)}
                                  className={`h-11 rounded-xl text-xs font-bold border transition-all ${
                                    isActive
                                      ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00]"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE]"
                                  }`}
                                >
                                  {la}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Looking For */}
                        <div className="space-y-2">
                          <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                            What are you looking for?
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {FARMHOUSE_FOR_OPTIONS.map((fh) => {
                              const isActive = farmhouseLookingFor === fh;
                              return (
                                <button
                                  key={fh}
                                  type="button"
                                  onClick={() => setFarmhouseLookingFor(isActive ? "" : fh)}
                                  className={`h-11 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                                    isActive
                                      ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00]"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE]"
                                  }`}
                                >
                                  {fh}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Distance from Jagatpura */}
                        <div className="space-y-2">
                          <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                            Distance / Travel time from Jagatpura
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {FARMHOUSE_DISTANCE_OPTIONS.map((dist) => {
                              const isActive = farmhouseDistance === dist;
                              return (
                                <button
                                  key={dist}
                                  type="button"
                                  onClick={() => setFarmhouseDistance(isActive ? "" : dist)}
                                  className={`h-11 px-1.5 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center text-center leading-tight cursor-pointer ${
                                    isActive
                                      ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE] hover:bg-white"
                                  }`}
                                >
                                  {dist}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* ═══════ CONDITIONAL: Commercial ═══════ */}
                    {showCommercial && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-5 pt-2"
                      >
                        <div className="flex items-center gap-2 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
                          <Building className="h-3.5 w-3.5" />
                          <span>Commercial Details</span>
                        </div>

                        {/* Commercial Type */}
                        <div className="space-y-2">
                          <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                            Type of commercial space
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {COMMERCIAL_TYPE_OPTIONS.map((ct) => {
                              const isActive = commercialType === ct;
                              return (
                                <button
                                  key={ct}
                                  type="button"
                                  onClick={() => setCommercialType(isActive ? "" : ct)}
                                  className={`h-11 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                                    isActive
                                      ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00]"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE]"
                                  }`}
                                >
                                  {ct}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Carpet Area */}
                        <div className="space-y-2">
                          <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                            Approximate carpet area
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {CARPET_AREA_OPTIONS.map((ca) => {
                              const isActive = carpetArea === ca;
                              return (
                                <button
                                  key={ca}
                                  type="button"
                                  onClick={() => setCarpetArea(isActive ? "" : ca)}
                                  className={`h-11 rounded-xl text-xs font-bold border transition-all ${
                                    isActive
                                      ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00]"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#64748B] hover:border-[#D0C8BE]"
                                  }`}
                                >
                                  {ca}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}



                    {/* Anything else we should know? */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs sm:text-sm font-bold text-[#0D233A] block">
                          Anything else we should know?
                        </label>
                        <span className="text-[11px] text-[#94A3B8]">
                          {notes.length} / 300
                        </span>
                      </div>
                      <Textarea
                        rows={3}
                        maxLength={300}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Tell us about your preferences, must-haves, or anything that's important to you."
                        className="bg-[#FAF8F5] border-[#DED7CE] text-xs sm:text-sm rounded-xl"
                      />
                    </div>

                    {/* Navigation Buttons */}
                    <div className="pt-4 flex items-center justify-between gap-4 border-t border-[#F0ECE6]">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => { setStep(1); window.scrollTo({ top: 380, behavior: "smooth" }); }}
                        className="border-[#DED7CE] text-[#0D233A] font-semibold h-12 px-6 rounded-xl cursor-pointer"
                      >
                        <ArrowLeft className="h-4 w-4 mr-1.5" /> Back
                      </Button>

                      <Button
                        type="button"
                        onClick={handleNextToContact}
                        className="bg-[#FF7A00] hover:bg-[#E66E00] text-white font-bold h-12 px-8 rounded-xl text-sm shadow-md shadow-[#FF7A00]/25 flex items-center justify-center gap-2 cursor-pointer transition-all"
                      >
                        <span>Next: Contact Details</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3: YOUR CONTACT */}
                {step === 3 && (
                  <motion.form
                    key="step-3"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.3 }}
                    onSubmit={handleFinalSubmit}
                    className="space-y-8"
                  >
                    {/* Top Progress Segment */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-[#FF7A00]">
                        <span>Step 3 of 3</span>
                        <div className="flex gap-1.5 w-24">
                          <div className="h-1.5 flex-1 rounded-full bg-[#FF7A00]" />
                          <div className="h-1.5 flex-1 rounded-full bg-[#FF7A00]" />
                          <div className="h-1.5 flex-1 rounded-full bg-[#FF7A00]" />
                        </div>
                      </div>
                      <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                        How can our expert reach you?
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        We'll prepare a curated shortlist based on your preferences.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-xs sm:text-sm font-bold text-[#0D233A] block mb-1">
                          Name *
                        </label>
                        <Input
                          value={contact.name}
                          onChange={(e) =>
                            setContact({ ...contact, name: e.target.value })
                          }
                          placeholder="Enter your name"
                          className="bg-[#FAF8F5] border-[#DED7CE] h-12 text-sm rounded-xl"
                          required
                        />
                      </div>

                      <div>
                        <label className="text-xs sm:text-sm font-bold text-[#0D233A] block mb-1">
                          Phone Number (Preferably WhatsApp) *
                        </label>
                        <Input
                          type="tel"
                          value={contact.phone}
                          onChange={(e) =>
                            setContact({ ...contact, phone: e.target.value })
                          }
                          placeholder="Enter phone number"
                          className="bg-[#FAF8F5] border-[#DED7CE] h-12 text-sm rounded-xl"
                          required
                        />
                      </div>

                      <div>
                        <label className="text-xs sm:text-sm font-bold text-[#0D233A] block mb-1">
                          Preferred Callback Time
                        </label>
                        <Select
                          value={contact.preferredTime}
                          onValueChange={(val) =>
                            setContact({ ...contact, preferredTime: val })
                          }
                        >
                          <SelectTrigger className="bg-[#FAF8F5] border-[#DED7CE] h-12 text-sm font-medium rounded-xl">
                            <SelectValue placeholder="Select preferred time" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Prefer WhatsApp conversation">Prefer WhatsApp conversation</SelectItem>
                            <SelectItem value="Anytime">Anytime during business hours</SelectItem>
                            <SelectItem value="Morning (9 AM – 12 PM)">Morning (9 AM – 12 PM)</SelectItem>
                            <SelectItem value="Afternoon (12 PM – 4 PM)">Afternoon (12 PM – 4 PM)</SelectItem>
                            <SelectItem value="Evening (4 PM – 8 PM)">Evening (4 PM – 8 PM)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Summary Pill Box */}
                    <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-[#E8E3DC] space-y-1.5 text-xs text-[#64748B]">
                      <p className="font-bold text-[#0D233A]">Selected Criteria:</p>
                      <p>
                        {selectedTypes.join(", ")} in <strong>{localitySummary}</strong> · Budget: <strong>{budget}</strong>
                      </p>
                      {showResidential && (bedrooms.length > 0 || propertyStatus.length > 0 || (showFlatOnly && flatBuildingType.length > 0)) && (
                        <p>
                          {[
                            bedrooms.length > 0 ? bedrooms.join(", ") : null,
                            propertyStatus.length > 0 ? propertyStatus.join(", ") : null,
                            showFlatOnly && flatBuildingType.length > 0 ? flatBuildingType.join(", ") : null,
                          ].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      {showPlot && (plotSize || plotType || jdaApproved) && (
                        <p>
                          {[
                            plotSize,
                            plotType && `${plotType} plot`,
                            jdaApproved && `JDA: ${jdaApproved}`,
                          ].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      {showHouseOrPlot && (roadPreference || gatedSociety) && (
                        <p>
                          {[
                            roadPreference && `Road: ${roadPreference}`,
                            gatedSociety && `Gated: ${gatedSociety}`,
                          ].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      {showFarmhouse && (landArea || farmhouseLookingFor || farmhouseDistance) && (
                        <p>
                          {[
                            landArea,
                            farmhouseLookingFor,
                            farmhouseDistance && `From Jagatpura: ${farmhouseDistance}`,
                          ].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      {showCommercial && (commercialType || carpetArea) && (
                        <p>
                          {[
                            commercialType,
                            carpetArea,
                          ].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 flex items-center justify-between gap-4 border-t border-[#F0ECE6]">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => { setStep(2); window.scrollTo({ top: 380, behavior: "smooth" }); }}
                        className="border-[#DED7CE] text-[#0D233A] font-semibold h-12 px-6 rounded-xl cursor-pointer"
                      >
                        <ArrowLeft className="h-4 w-4 mr-1.5" /> Back
                      </Button>

                      <Button
                        type="submit"
                        disabled={submitting}
                        className="bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold h-12 px-8 rounded-xl text-sm shadow-md shadow-[#FF7A00]/25 flex items-center justify-center gap-2 cursor-pointer transition-all"
                      >
                        {submitting ? "Submitting..." : <>Submit Preferences <ArrowRight className="h-4 w-4" /></>}
                      </Button>
                    </div>
                  </motion.form>
                )}

                {/* STEP 4: THANK YOU */}
                {step === 4 && (
                  <motion.div
                    key="step-4"
                    initial={{ opacity: 0, scale: 0.98, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="text-center py-6 sm:py-8 space-y-7"
                  >
                    {/* Glowing Success Badge */}
                    <div className="space-y-3">
                      <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full bg-emerald-500/15 animate-ping opacity-60" />
                        <div className="relative h-20 w-20 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-xl shadow-emerald-500/25 ring-8 ring-emerald-50">
                          <Check className="h-10 w-10 stroke-[3]" />
                        </div>
                      </div>

                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-bold uppercase tracking-wider">
                        <Sparkles className="h-3.5 w-3.5" /> Preferences Received Successfully
                      </div>
                    </div>

                    {/* Headline & Subtitle */}
                    <div className="space-y-2.5 max-w-xl mx-auto">
                      <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-[#0D233A] tracking-tight">
                        {contact.name ? `Thank You, ${contact.name.trim().split(" ")[0]}!` : "Thank You! We're On It."}
                      </h2>
                      <p className="text-xs sm:text-sm md:text-base text-[#556980] leading-relaxed">
                        We have safely received your property requirements. Our senior Jaipur property specialist is already curating the best verified options matching your exact criteria.
                      </p>
                    </div>

                    {/* Submitted Preferences Recap Card */}
                    <div className="bg-[#FAF8F5] border border-[#E8E3DC] rounded-2xl p-4 sm:p-5 text-left space-y-3.5 max-w-xl mx-auto shadow-2xs">
                      <div className="flex items-center justify-between border-b border-[#E8E3DC] pb-2.5">
                        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#FF7A00] flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5" /> Your Search Summary
                        </span>
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          Active Search
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="bg-white/80 rounded-xl p-2.5 border border-[#F0ECE6]">
                          <span className="text-[#94A3B8] font-medium text-[11px] block">Property Type</span>
                          <span className="font-bold text-[#0D233A] text-xs sm:text-[13px]">{selectedTypes.join(", ")}</span>
                        </div>
                        <div className="bg-white/80 rounded-xl p-2.5 border border-[#F0ECE6]">
                          <span className="text-[#94A3B8] font-medium text-[11px] block">Target Budget</span>
                          <span className="font-bold text-[#FF7A00] text-xs sm:text-[13px]">{budget}</span>
                        </div>
                        <div className="bg-white/80 rounded-xl p-2.5 border border-[#F0ECE6]">
                          <span className="text-[#94A3B8] font-medium text-[11px] block">Preferred Locality</span>
                          <span className="font-bold text-[#0D233A] text-xs sm:text-[13px]">{localitySummary}</span>
                        </div>
                        <div className="bg-white/80 rounded-xl p-2.5 border border-[#F0ECE6]">
                          <span className="text-[#94A3B8] font-medium text-[11px] block">Contact & Callback</span>
                          <span className="font-bold text-[#0D233A] text-xs sm:text-[13px]">{contact.preferredTime || "Direct Contact"}</span>
                        </div>
                      </div>
                    </div>

                    {/* What Happens Next 3-Step Process */}
                    <div className="pt-2 max-w-xl mx-auto text-left space-y-3.5">
                      <h3 className="font-heading text-sm sm:text-base font-bold text-[#0D233A] uppercase tracking-wider text-center">
                        What Happens Next
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-3.5">
                        <div className="bg-white border border-[#E8E3DC] rounded-2xl p-4 sm:p-4.5 space-y-2.5 shadow-2xs hover:shadow-xs transition-shadow">
                          <div className="h-8 w-8 rounded-xl bg-[#FFF3EB] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center font-heading font-black text-sm shadow-2xs">
                            1
                          </div>
                          <h4 className="font-heading font-bold text-sm sm:text-[15px] text-[#0D233A] leading-snug">Curating Options</h4>
                          <p className="text-xs sm:text-[12.5px] text-[#556980] leading-relaxed">
                            Our team shortlists verified properties that match your budget & criteria.
                          </p>
                        </div>

                        <div className="bg-white border border-[#E8E3DC] rounded-2xl p-4 sm:p-4.5 space-y-2.5 shadow-2xs hover:shadow-xs transition-shadow">
                          <div className="h-8 w-8 rounded-xl bg-[#FFF3EB] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center font-heading font-black text-sm shadow-2xs">
                            2
                          </div>
                          <h4 className="font-heading font-bold text-sm sm:text-[15px] text-[#0D233A] leading-snug">Sharing Shortlist</h4>
                          <p className="text-xs sm:text-[12.5px] text-[#556980] leading-relaxed">
                            You'll receive photos, floor plans, and pricing directly via your preferred channel.
                          </p>
                        </div>

                        <div className="bg-white border border-[#E8E3DC] rounded-2xl p-4 sm:p-4.5 space-y-2.5 shadow-2xs hover:shadow-xs transition-shadow">
                          <div className="h-8 w-8 rounded-xl bg-[#FFF3EB] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center font-heading font-black text-sm shadow-2xs">
                            3
                          </div>
                          <h4 className="font-heading font-bold text-sm sm:text-[15px] text-[#0D233A] leading-snug">Site Visit & Closing</h4>
                          <p className="text-xs sm:text-[12.5px] text-[#556980] leading-relaxed">
                            Chauffeured site visits scheduled at your convenience with complete registry support.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Trust Highlights */}
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-xs sm:text-[13px] text-[#64748B] border-t border-[#F0ECE6]">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
                        <span className="font-medium text-[#0D233A]">100% Verified Titles</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Lock className="h-4.5 w-4.5 text-emerald-600" />
                        <span className="font-medium text-[#0D233A]">Privacy Protected</span>
                      </div>
                    </div>

                    {/* Have Property to Sell - List for Free Banner */}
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
                              List for Free <ArrowRight className="h-4 w-4" />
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
                        <ArrowLeft className="h-3.5 w-3.5" /> Submit another requirement or edit
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* RIGHT COLUMN: WHY BUY WITH PLOTJI? + TESTIMONIAL */}
            <div className="lg:col-span-4 space-y-6">
              {/* Feature Box */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E3DC] shadow-sm space-y-6">
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0D233A] tracking-tight">
                    Why buy with <span className="text-[#FF7A00]">PlotJi</span>?
                  </h3>
                  <div className="w-10 h-1 bg-[#FF7A00] rounded-full mt-2.5" />
                </div>

                <div className="space-y-4">
                  {/* Point 1: Strong Broker Network */}
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-[#FFF3EB] border border-[#FFE0CC] flex items-center justify-center p-1 sm:p-1.5 shadow-2xs shrink-0 overflow-hidden">
                      <img
                        src="/icons/broker-network.png"
                        alt="Strong Broker Network"
                        className="w-full h-full object-contain scale-[1.25] [filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#0D233A] leading-snug">
                        Strong Broker Network
                      </h4>
                      <p className="text-xs sm:text-[12.5px] text-[#556980] mt-0.5 leading-snug">
                        Trusted local network to bring you the best verified options.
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
                        100% Transparent Process
                      </h4>
                      <p className="text-xs sm:text-[12.5px] text-[#556980] mt-0.5 leading-snug">
                        Clear information, verified legal titles, and honest pricing.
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
                        End-to-End Support
                      </h4>
                      <p className="text-xs sm:text-[12.5px] text-[#556980] mt-0.5 leading-snug">
                        From search and site visits to paperwork and registry.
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
                        Deep on-ground Jaipur real estate intelligence and insights.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Testimonial Box (Auto-Changing) */}
              <div
                onMouseEnter={() => setIsReviewHovered(true)}
                onMouseLeave={() => setIsReviewHovered(false)}
                className="bg-white rounded-3xl p-7 sm:p-8 border border-[#E8E3DC] shadow-sm space-y-6 hover:shadow-md transition-shadow relative overflow-hidden"
              >
                {/* Heading */}
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0D233A] tracking-tight">
                    What Customers Say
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
                      <Check className="h-3 w-3 stroke-[2.5]" /> Verified Client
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
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        activeReviewIdx === idx
                          ? "w-8 bg-[#FF7A00]"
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

      {/* 4. CALL TO ACTION BANNER ("Let’s make property buying simpler.") */}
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
                <span>Let’s make</span>
                <span><span className="text-[#FF7A00]">property buying</span> simpler.</span>
              </h2>
              
              {/* Sleek Orange Dash */}
              <div className="w-12 sm:w-14 h-1 bg-[#FF7A00] rounded-full my-3.5" />

              <p className="text-sm sm:text-base text-[#A2B5CA] leading-relaxed max-w-md font-normal">
                Local expertise, transparent advice, and support from start to finish.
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
                    Have questions <span className="text-[#FF7A00]">or need guidance?</span>
                  </h3>
                  <p className="text-base sm:text-[17px] text-[#B8CEE8] mt-1 font-normal">
                    We are just a message away
                  </p>
                </div>
                
                <a
                  href="https://wa.me/918005595460?text=Hey!%20I%20want%20to%20enquire%20about%20Real%20Estate"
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
