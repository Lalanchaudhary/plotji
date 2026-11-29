import React, { useState, useEffect, useMemo } from "react";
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
  Key,
  Briefcase,
  IndianRupee,
  Clock,
} from "lucide-react";

/* ─── Static Options & Data ────────────────────────────── */

const PROPERTY_TYPES = [
  {
    id: "Flat/Apartment",
    label: "Flat / Apartment",
    icon: "/icons/property-types/apartment.png",
    desc: "1, 2, 3, 4+ BHK in societies",
  },
  {
    id: "Independent House/Villa",
    label: "Independent House / Villa",
    icon: "/icons/property-types/villa.png",
    desc: "Private living & independent floor",
  },
  {
    id: "Studio/1 RK/PG",
    label: "Studio / 1 RK / Room",
    icon: "/icons/property-types/plot.png",
    desc: "Compact single occupancy",
  },
  {
    id: "Commercial/Office",
    label: "Commercial / Office",
    icon: "/icons/property-types/commercial.png",
    desc: "Workspaces, shops & showrooms",
  },
  {
    id: "Penthouse/Duplex",
    label: "Penthouse / Duplex",
    icon: "/icons/property-types/farmhouse.png",
    desc: "Spacious luxury rental",
  },
];

const LOCALITY_OPTIONS = [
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
  "Others",
];

const formatRentAmount = (val) => {
  if (val >= 100000) {
    const lakh = (val / 100000).toFixed(val % 100000 === 0 ? 0 : 1);
    return "₹" + lakh + " Lakh" + (val === 100000 ? "+" : "");
  }
  return "₹" + val.toLocaleString("en-IN");
};

const getBudgetText = (minVal, maxVal) => {
  if (minVal === maxVal) return formatRentAmount(minVal) + " / month";
  if (maxVal >= 100000) return formatRentAmount(minVal) + " – ₹1 Lakh+ / month";
  return formatRentAmount(minVal) + " – " + formatRentAmount(maxVal) + " / month";
};

const FURNISHING_OPTIONS = [
  {
    id: "Unfurnished",
    label: "Unfurnished",
    desc: "Basic fixtures, fans & lights only",
  },
  {
    id: "Semi-Furnished",
    label: "Semi-Furnished",
    desc: "Wardrobes, modular kitchen, fans & lights",
  },
  {
    id: "Fully Furnished",
    label: "Fully Furnished",
    desc: "Beds, sofa, AC, TV, fridge & appliances",
  },
];

const BEDROOM_OPTIONS = [
  "1 RK / Studio",
  "1 BHK",
  "2 BHK",
  "3 BHK",
  "4+ BHK / Penthouse",
];

const TENANT_TYPES = [
  "Family",
  "Working Professionals",
  "Bachelor (Male)",
  "Bachelor (Female)",
  "Students",
  "Corporate / Company Lease",
];

const FLOOR_OPTIONS = [
  "Ground Floor",
  "1st – 3rd Floor",
  "4th Floor & Above",
  "Independent Floor",
  "Does not matter",
];

const AMENITY_OPTIONS = [
  "Covered Car Parking",
  "Lift",
  "24/7 Water Supply",
  "Power Backup",
  "Gated Security / Guard",
  "Pet Friendly",
  "Balcony / Open View",
  "Near Metro / Main Road",
];

const LEASE_OPTIONS = [
  "Less than 6 months",
  "1–2 years",
  "Long term (2+ years)",
];

const CALL_TIME_OPTIONS = [
  "Prefer WhatsApp conversation",
  "Anytime (9 AM – 8 PM)",
  "Morning (9 AM – 12 PM)",
  "Afternoon (12 PM – 4 PM)",
  "Evening (4 PM – 8 PM)",
];

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
};

/* ─── Main Component ────────────────────────────────────── */

export default function RentTenantForm() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  // Step 1: Preferences State (Single-select Property Type)
  const [selectedType, setSelectedType] = useState("Flat/Apartment");
  const [selectedLocalities, setSelectedLocalities] = useState(["Jagatpura"]);
  const [specificArea, setSpecificArea] = useState("");
  // Monthly rent willing to pay with 2500 gap (min: 5000, max: 100000, step: 2500)
  const [budgetRange, setBudgetRange] = useState([15000, 25000]);
  const budgetText = useMemo(() => getBudgetText(budgetRange[0], budgetRange[1]), [budgetRange]);
  const [furnishing, setFurnishing] = useState("Semi-Furnished");
  const [notes, setNotes] = useState("");

  // Step 2: Rental & Lease Details State
  const [bedrooms, setBedrooms] = useState(["2 BHK"]);
  const [tenantType, setTenantType] = useState("Family");
  const [floorPref, setFloorPref] = useState(["Does not matter"]);
  const [amenities, setAmenities] = useState(["Covered Car Parking", "24/7 Water Supply"]);
  const [leaseDuration, setLeaseDuration] = useState("1–2 years");

  // Step 3: Contact & Brokerage Agreement State
  const [contact, setContact] = useState({
    name: "",
    phone: "",
    email: "",
    preferredTime: "Prefer WhatsApp conversation",
  });
  const [agreedBrokerage, setAgreedBrokerage] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("");

  // Auto-Changing Reviews State (matching BuyPreferences)
  const [reviews, setReviews] = useState(MOCK_REVIEWS);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);
  const [isReviewHovered, setIsReviewHovered] = useState(false);
  const [reviewDirection, setReviewDirection] = useState(1);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.getReviews();
        if (data && data.length > 0) {
          const sorted = [...data].sort((a, b) => (b.role_type === "tenant" ? 1 : 0) - (a.role_type === "tenant" ? 1 : 0));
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

  // Toggle Locality (Multi-select)
  const toggleLocality = (loc) => {
    if (selectedLocalities.includes(loc)) {
      if (selectedLocalities.length > 1 || specificArea.trim()) {
        setSelectedLocalities(selectedLocalities.filter((l) => l !== loc));
      }
    } else {
      setSelectedLocalities([...selectedLocalities, loc]);
    }
  };

  // Toggle Bedrooms (Multi-select)
  const toggleBedrooms = (bhk) => {
    if (bedrooms.includes(bhk)) {
      if (bedrooms.length > 1) {
        setBedrooms(bedrooms.filter((item) => item !== bhk));
      }
    } else {
      setBedrooms([...bedrooms, bhk]);
    }
  };

  // Toggle Floor Preference
  const toggleFloor = (f) => {
    if (f === "Does not matter") {
      setFloorPref(["Does not matter"]);
      return;
    }
    const filtered = floorPref.filter((item) => item !== "Does not matter");
    if (filtered.includes(f)) {
      const next = filtered.filter((item) => item !== f);
      setFloorPref(next.length === 0 ? ["Does not matter"] : next);
    } else {
      setFloorPref([...filtered, f]);
    }
  };

  // Toggle Amenities
  const toggleAmenity = (a) => {
    if (amenities.includes(a)) {
      setAmenities(amenities.filter((item) => item !== a));
    } else {
      setAmenities([...amenities, a]);
    }
  };

  const localitySummary = [
    selectedLocalities.length > 0 ? selectedLocalities.join(", ") : null,
    specificArea.trim() ? "Specific: " + specificArea.trim() : null,
  ]
    .filter(Boolean)
    .join(" · ") || "Jaipur";

  // Navigation handlers
  const handleNextToDetails = () => {
    if (!selectedType) {
      toast.error("Please select a property type.");
      return;
    }
    if (selectedLocalities.length === 0 && !specificArea.trim()) {
      toast.error("Please select or enter your preferred locality.");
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
    if (!agreedBrokerage) {
      toast.error("Please confirm the 15 days brokerage terms to proceed.");
      return;
    }

    setSubmitting(true);
    const refCode = "PJ-RENT-" + Math.floor(100000 + Math.random() * 900000);
    setSubmittedRef(refCode);

    try {
      await submitLead({
        name: contact.name,
        phone: contact.phone,
        email: contact.email || "",
        category: "Rental Search: " + selectedType + " in " + localitySummary,
        budget: budgetText,
        message: [
          "Property Type: " + selectedType,
          "Locality: " + localitySummary,
          "Monthly Rent Willing To Pay: " + budgetText,
          "Furnishing: " + furnishing,
          "Bedrooms: " + bedrooms.join(", "),
          "Tenant Profile: " + tenantType,
          "Floor: " + floorPref.join(", "),
          "Amenities: " + (amenities.join(", ") || "None"),
          "Lease Duration: " + leaseDuration,
          "Brokerage: 15 days brokerage confirmed",
          "Callback: " + contact.preferredTime,
          "Notes: " + (notes || "None"),
          "Ref: " + refCode,
        ]
          .map((s) => "[" + s + "]")
          .join(" "),
        source_page: "/rent/find",
      });

      toast.success("Preferences received! Our rental advisor will connect with verified homes.");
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

  const showBedroomSelector =
    selectedType === "Flat/Apartment" ||
    selectedType === "Independent House/Villa" ||
    selectedType === "Penthouse/Duplex";

  return (
    <div className="bg-[#FAF8F5] text-[#1E293B] min-h-screen overflow-x-hidden">
      {/* ── 1. HERO SECTION (MATCHING BUY PREFERENCES) ── */}
      <section className="py-6 sm:py-8 lg:py-10 bg-gradient-to-b from-[#FBF9F6] via-[#F8F5F0] to-[#FAF8F5]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
            {/* Left Column: Eyebrow, Heading, Subtext, 3 Cards & Guarantee Bar */}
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
                  <span>Right Rental Home Starts with</span>
                  <span>
                    Right <span className="text-[#FF7A00]">Advice.</span>
                  </span>
                </h1>

                {/* Subtext */}
                <p className="text-base sm:text-lg text-[#556980] leading-relaxed font-normal max-w-2xl">
                  Tell us what you're looking for. We'll curate verified rental homes matching your budget and lifestyle — with zero bias and complete agreement support.
                </p>
              </div>

              {/* Single Unified Feature Card (Sleek Compact Size) */}
              <div className="bg-white rounded-2xl border border-[#EBE5DE] shadow-[0_2px_8px_rgba(13,35,58,0.04)] overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EBE5DE]">
                  {/* Item 1 */}
                  <div className="py-3 sm:py-3.5 px-3.5 sm:px-4 flex items-center gap-2.5 sm:gap-3 group hover:bg-[#FFFAF6] transition-colors duration-200">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF4EB] to-[#FFE8D6] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-2xs">
                      <Building2 className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        Verified Properties
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        Physically checked & clear titles.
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
                        Standard Lease
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        Dispute-free legal agreements.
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
                  <span className="font-bold text-[#0D233A]">100% verified properties.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">Zero upfront payment.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">Standard registered agreements.</span>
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
                  <span className="text-[#FF7A00]">Tenants and Families.</span>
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
                    <p className="font-heading text-2xl sm:text-3xl font-black text-[#FF7A00] leading-none tracking-tight">850+</p>
                    <p className="text-xs sm:text-[13px] font-semibold text-[#556980] mt-0.5">Happy Tenants Placed</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── 2. PROGRESS STEPPER (MATCHING BUY PREFERENCES) ── */}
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
                  Preferences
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
                  Rental Details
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
                {/* ── STEP 1: PREFERENCES ── */}
                {step === 1 && (
                  <motion.div key="step1" {...fadeUp} className="space-y-8">
                    <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-7 sm:p-10 space-y-9">
                      {/* Step Header */}
                      <div className="border-b border-[#F0ECE6] pb-6">
                        <span className="text-xs font-bold uppercase tracking-widest text-[#FF7A00] block mb-1">
                          Step 1 of 3
                        </span>
                        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] tracking-tight">
                          What type of rental space are you looking for?
                        </h2>
                        <p className="text-sm text-[#556980] mt-1.5 leading-relaxed">
                          Select your preferred property type, location, budget, and furnishing.
                        </p>
                      </div>

                      {/* Q1: Property Type (Single-select with image icons) */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                            <Building2 className="h-4 w-4 text-[#FF7A00]" /> Property Type <span className="text-[#FF7A00]">*</span>
                          </label>
                          <span className="text-xs text-[#94A3B8]">Select one</span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                          {PROPERTY_TYPES.map(({ id, label, icon, desc }) => {
                            const active = selectedType === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => setSelectedType(id)}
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

                      {/* Q2: Locality Chips + Specific Area Input */}
                      <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 text-[#FF7A00]" /> Preferred Jaipur Locality <span className="text-[#FF7A00]">*</span>
                          </label>
                          <span className="text-xs text-[#94A3B8]">Pick one or more</span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {LOCALITY_OPTIONS.map((loc) => {
                            const active = selectedLocalities.includes(loc);
                            return (
                              <button
                                key={loc}
                                type="button"
                                onClick={() => toggleLocality(loc)}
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

                      {/* Q3: Monthly rent willing to pay (2500 gap slider) */}
                      <div className="space-y-4 pt-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                            <IndianRupee className="h-4 w-4 text-[#FF7A00]" /> Monthly rent willing to pay
                          </label>
                          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FFF4EB] border border-[#FFE0CC] text-[#FF7A00] font-bold text-xs sm:text-sm shadow-2xs">
                            {budgetText}
                          </span>
                        </div>

                        <div className="pt-2 px-1">
                          <Slider
                            value={budgetRange}
                            min={5000}
                            max={100000}
                            step={2500}
                            onValueChange={setBudgetRange}
                            className="py-1 cursor-pointer"
                            trackClassName="bg-[#E8E3DC] h-2.5"
                            rangeClassName="bg-[#FF7A00]"
                            thumbClassName="border-[#FF7A00] bg-white h-5 w-5 shadow-md focus-visible:ring-[#FF7A00]"
                          />
                          <div className="flex justify-between text-[11px] font-semibold text-[#8C9AA8] mt-2.5 px-0.5">
                            <span>₹5,000</span>
                            <span>₹15,000</span>
                            <span>₹25,000</span>
                            <span>₹50,000</span>
                            <span>₹75,000</span>
                            <span>₹1 Lakh+</span>
                          </div>
                        </div>

                        {/* Quick Presets (with 2500 gap alignment) */}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span className="text-xs text-[#8C9AA8] font-medium mr-1">Quick Presets:</span>
                          {[
                            { label: "Under ₹15,000", range: [5000, 15000] },
                            { label: "₹15,000 – ₹25,000", range: [15000, 25000] },
                            { label: "₹25,000 – ₹50,000", range: [25000, 50000] },
                            { label: "Above ₹50,000", range: [50000, 100000] },
                          ].map((p) => {
                            const isSelected = budgetRange[0] === p.range[0] && budgetRange[1] === p.range[1];
                            return (
                              <button
                                key={p.label}
                                type="button"
                                onClick={() => setBudgetRange(p.range)}
                                className={"text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors cursor-pointer " + (
                                  isSelected
                                    ? "bg-[#FF7A00] text-white border-[#FF7A00] font-bold shadow-2xs"
                                    : "bg-[#FAF8F5] border-[#E8E3DC] text-[#556980] hover:border-[#D0C8BE] hover:bg-white"
                                )}
                              >
                                {p.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Q4: Furnishing Requirement */}
                      <div className="space-y-3 pt-2">
                        <label className="text-sm font-bold text-[#0D233A] block">
                          Furnishing Requirement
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

                      {/* Q5: Specific Requirements Notes */}
                      <div className="space-y-2 pt-2">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-[#0D233A]">
                            Anything specific you're looking for? <span className="font-normal text-[#94A3B8]">(Optional)</span>
                          </label>
                          <span className="text-xs text-[#94A3B8]">{notes.length}/300</span>
                        </div>
                        <Textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value.slice(0, 300))}
                          placeholder="E.g. Ground floor preferred, pet-friendly society, parking for 2 cars, near railway station / school..."
                          rows={3}
                          className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-xs sm:text-sm resize-none focus-visible:ring-[#FF7A00]"
                        />
                      </div>

                      {/* Security & CTA */}
                      <div className="pt-4 border-t border-[#F0ECE6] space-y-4">
                        <div className="flex items-center gap-2 text-xs text-[#64748B]">
                          <Lock className="h-4 w-4 text-[#16A34A] shrink-0" />
                          <span>Your preferences are 100% confidential. No spam or unverified cold calls.</span>
                        </div>

                        <Button
                          type="button"
                          onClick={handleNextToDetails}
                          className="w-full bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-base py-6 rounded-2xl shadow-md shadow-[#FF7A00]/25 group cursor-pointer"
                        >
                          Next: Rental Details
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* ── STEP 2: RENTAL & LEASE DETAILS ── */}
                {step === 2 && (
                  <motion.div key="step2" {...fadeUp} className="space-y-8">
                    <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-7 sm:p-10 space-y-9">
                      {/* Step Header */}
                      <div className="border-b border-[#F0ECE6] pb-6">
                        <span className="text-xs font-bold uppercase tracking-widest text-[#FF7A00] block mb-1">
                          Step 2 of 3
                        </span>
                        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] tracking-tight">
                          Rental & Move-in Details
                        </h2>
                        <p className="text-sm text-[#556980] mt-1.5 leading-relaxed">
                          Help us fine-tune the right verified options for you and your family.
                        </p>
                      </div>

                      {/* Summary Banner of Step 1 */}
                      <div className="bg-[#FAF8F5] rounded-2xl p-4 sm:p-5 border border-[#E8E3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1.5 min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C9AA8]">
                            Selected Preferences
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FFE0CC] px-2.5 py-0.5 rounded-full">
                              {selectedType}
                            </span>
                            <span className="text-xs font-semibold bg-[#0D233A]/10 text-[#0D233A] border border-[#0D233A]/20 px-2.5 py-0.5 rounded-full">
                              {localitySummary}
                            </span>
                            <span className="text-xs font-semibold bg-[#16A34A]/10 text-[#16A34A] border border-[#BBF7D0] px-2.5 py-0.5 rounded-full">
                              {budgetText}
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

                      {/* Bedroom Configuration (if flat or house) */}
                      {showBedroomSelector && (
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-bold text-[#0D233A] block">
                              How many bedrooms do you prefer?
                            </label>
                            <span className="text-xs text-[#94A3B8]">Select all that apply</span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                            {BEDROOM_OPTIONS.map((bhk) => {
                              const active = bedrooms.includes(bhk);
                              return (
                                <button
                                  key={bhk}
                                  type="button"
                                  onClick={() => toggleBedrooms(bhk)}
                                  className={"h-11 px-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center text-center cursor-pointer " + (
                                    active
                                      ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                                      : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:border-[#D0C8BE] hover:bg-white"
                                  )}
                                >
                                  {bhk}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Who is moving in? / Tenant Profile */}
                      <div className="space-y-2.5">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <Users className="h-4 w-4 text-[#FF7A00]" /> Who will be staying in the property?
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {TENANT_TYPES.map((t) => {
                            const active = tenantType === t;
                            return (
                              <button
                                key={t}
                                type="button"
                                onClick={() => setTenantType(t)}
                                className={"h-11 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center text-center cursor-pointer " + (
                                  active
                                    ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                                    : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:border-[#D0C8BE] hover:bg-white"
                                )}
                              >
                                {t}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Floor Preference */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-[#0D233A] block">
                            Floor Preference
                          </label>
                          <span className="text-xs text-[#94A3B8]">Select preference</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                          {FLOOR_OPTIONS.map((f) => {
                            const active = floorPref.includes(f);
                            return (
                              <button
                                key={f}
                                type="button"
                                onClick={() => toggleFloor(f)}
                                className={"h-11 px-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center text-center cursor-pointer " + (
                                  active
                                    ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                                    : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:border-[#D0C8BE] hover:bg-white"
                                )}
                              >
                                {f}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Amenities (Multi-select chips) */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-[#0D233A] block">
                            Must-have Amenities / Features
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

                      {/* Expected Lease Duration (Updated to: Less than 6 months, 1-2 years, Long term (2+ years)) */}
                      <div className="space-y-2.5">
                        <label className="text-sm font-bold text-[#0D233A] block">
                          Expected Lease Duration
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {LEASE_OPTIONS.map((l) => {
                            const active = leaseDuration === l;
                            return (
                              <button
                                key={l}
                                type="button"
                                onClick={() => setLeaseDuration(l)}
                                className={"h-11 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center text-center cursor-pointer " + (
                                  active
                                    ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] shadow-2xs ring-1 ring-[#FF7A00]/20"
                                    : "border-[#E8E3DC] bg-[#FAF8F5] text-[#556980] hover:border-[#D0C8BE] hover:bg-white"
                                )}
                              >
                                {l}
                              </button>
                            );
                          })}
                        </div>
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
                          onClick={handleNextToContact}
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
                        {/* Step Header */}
                        <div className="border-b border-[#F0ECE6] pb-6">
                          <span className="text-xs font-bold uppercase tracking-widest text-[#FF7A00] block mb-1">
                            Step 3 of 3
                          </span>
                          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] tracking-tight">
                            Almost done! Where should we send shortlisted homes?
                          </h2>
                          <p className="text-sm text-[#556980] mt-1.5 leading-relaxed">
                            Our rental advisor will share matching verified options within 4 business hours.
                          </p>
                        </div>

                        {/* Full Summary Box */}
                        <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-[#E8E3DC] space-y-3">
                          <p className="text-xs font-bold text-[#0D233A] uppercase tracking-wider">
                            Your Rental Summary
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FFE0CC] px-2.5 py-0.5 rounded-full">
                              {selectedType}
                            </span>
                            <span className="text-xs font-semibold bg-[#0D233A]/10 text-[#0D233A] border border-[#0D233A]/20 px-2.5 py-0.5 rounded-full">
                              {localitySummary}
                            </span>
                            <span className="text-xs font-semibold bg-[#16A34A]/10 text-[#16A34A] border border-[#BBF7D0] px-2.5 py-0.5 rounded-full">
                              {budgetText}
                            </span>
                            <span className="text-xs font-semibold bg-[#475569]/10 text-[#475569] border border-[#CBD5E1] px-2.5 py-0.5 rounded-full">
                              {furnishing}
                            </span>
                            <span className="text-xs font-semibold bg-[#0284C7]/10 text-[#0284C7] border border-[#BAE6FD] px-2.5 py-0.5 rounded-full">
                              {tenantType}
                            </span>
                            <span className="text-xs font-semibold bg-[#8B5CF6]/10 text-[#7C3AED] border border-[#DDD6FE] px-2.5 py-0.5 rounded-full">
                              {leaseDuration}
                            </span>
                          </div>
                        </div>

                        {/* Contact Inputs */}
                        <div className="space-y-5">
                          {/* Name */}
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-[#0D233A] flex items-center justify-between">
                              <span>Full Name <span className="text-[#FF7A00]">*</span></span>
                            </label>
                            <Input
                              value={contact.name}
                              onChange={(e) => setContact({ ...contact, name: e.target.value })}
                              placeholder="Your full name"
                              className="rounded-xl border-[#E8E3DC] bg-[#FAF8F5] text-sm h-12 focus-visible:ring-[#FF7A00]"
                              required
                            />
                          </div>

                          {/* Phone */}
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-[#0D233A]">
                              Phone Number (WhatsApp) <span className="text-[#FF7A00]">*</span>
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

                          {/* Email */}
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
                                  <SelectItem key={t} value={t}>
                                    {t}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* 15 Days Brokerage Tick Box */}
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
                                  Zero upfront payment. Brokerage applicable only upon final property selection and lease agreement signing.
                                </span>
                              </div>
                            </label>
                          </div>
                        </div>

                        {/* Privacy note */}
                        <div className="flex items-center gap-2 text-xs text-[#64748B] pt-1">
                          <Lock className="h-4 w-4 text-[#16A34A] shrink-0" />
                          <span>No spam. No random brokers. Direct verified options matching your criteria.</span>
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
                            {submitting ? "Finding Verified Homes..." : "Find My Rental Home"}
                            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                          </Button>
                        </div>
                      </div>
                    </form>
                  </motion.div>
                )}

                {/* ── STEP 4: THANK YOU (RICH CELEBRATION ROADMAP) ── */}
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
                        <Sparkles className="h-3.5 w-3.5" /> Rental Requirement Received Successfully
                      </div>

                      {/* Personalized Heading */}
                      <div className="space-y-2 max-w-xl mx-auto">
                        <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0D233A] tracking-tight">
                          {contact.name ? ("Thank You, " + contact.name.split(" ")[0] + "!") : "Thank You!"} <br />
                          <span className="text-[#FF7A00]">We're On It.</span>
                        </h2>
                        <p className="text-sm sm:text-base text-[#556980] leading-relaxed">
                          We have safely received your rental requirements. Our dedicated Jaipur rental advisor is already shortlisting verified properties matching your exact criteria.
                        </p>
                      </div>

                      {/* Reference Code Card */}
                      <div className="bg-[#FAF8F5] border border-[#E8E3DC] rounded-2xl p-4 sm:p-5 max-w-md mx-auto flex items-center justify-between gap-4">
                        <div className="text-left">
                          <p className="text-[11px] font-bold text-[#8C9AA8] uppercase tracking-wider">
                            Reference Tracking ID
                          </p>
                          <p className="font-mono text-lg sm:text-xl font-extrabold text-[#0D233A] tracking-wider mt-0.5">
                            {submittedRef || "PJ-RENT-782410"}
                          </p>
                        </div>
                        <span className="text-[11px] font-bold text-[#16A34A] bg-[#F0FDF4] border border-[#BBF7D0] px-3 py-1 rounded-full shrink-0">
                          Active Search
                        </span>
                      </div>

                      {/* Rental Summary Recap Card */}
                      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-[#E8E3DC] text-left max-w-xl mx-auto space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-[#E8E3DC]">
                          <h4 className="font-heading font-bold text-sm sm:text-base text-[#0D233A]">
                            Your Rental Summary
                          </h4>
                          <span className="text-xs font-semibold text-[#FF7A00] bg-[#FFF4EB] border border-[#FFE0CC] px-2.5 py-0.5 rounded-full">
                            Verified
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
                          <div>
                            <p className="text-[#8C9AA8] font-medium text-[11px] uppercase tracking-wider">Property Type</p>
                            <p className="font-bold text-[#0D233A] mt-0.5 truncate">{selectedType}</p>
                          </div>
                          <div>
                            <p className="text-[#8C9AA8] font-medium text-[11px] uppercase tracking-wider">Monthly Rent</p>
                            <p className="font-bold text-[#16A34A] mt-0.5">{budgetText}</p>
                          </div>
                          <div>
                            <p className="text-[#8C9AA8] font-medium text-[11px] uppercase tracking-wider">Preferred Locality</p>
                            <p className="font-bold text-[#0D233A] mt-0.5 truncate">{localitySummary}</p>
                          </div>
                          <div>
                            <p className="text-[#8C9AA8] font-medium text-[11px] uppercase tracking-wider">Profile & Lease</p>
                            <p className="font-bold text-[#0D233A] mt-0.5 truncate">{tenantType} · {leaseDuration}</p>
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
                              Reviewing Inventory
                            </h4>
                            <p className="text-xs sm:text-[12.5px] text-[#556980] leading-relaxed">
                              Our specialist reviews verified inventory in your preferred locality.
                            </p>
                          </div>

                          <div className="bg-white border border-[#E8E3DC] rounded-2xl p-4 sm:p-4.5 space-y-2.5 shadow-2xs hover:shadow-xs transition-shadow">
                            <div className="h-8 w-8 rounded-xl bg-[#FFF3EB] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center font-heading font-black text-sm shadow-2xs">
                              2
                            </div>
                            <h4 className="font-heading font-bold text-sm sm:text-[15px] text-[#0D233A] leading-snug">
                              Sharing Shortlist
                            </h4>
                            <p className="text-xs sm:text-[12.5px] text-[#556980] leading-relaxed">
                              You'll receive 3–5 verified property options with photos & rent details on WhatsApp.
                            </p>
                          </div>

                          <div className="bg-white border border-[#E8E3DC] rounded-2xl p-4 sm:p-4.5 space-y-2.5 shadow-2xs hover:shadow-xs transition-shadow">
                            <div className="h-8 w-8 rounded-xl bg-[#FFF3EB] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center font-heading font-black text-sm shadow-2xs">
                              3
                            </div>
                            <h4 className="font-heading font-bold text-sm sm:text-[15px] text-[#0D233A] leading-snug">
                              Visits & Agreement
                            </h4>
                            <p className="text-xs sm:text-[12.5px] text-[#556980] leading-relaxed">
                              Free physical site visits at your convenience with complete lease drafting support.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Trust Highlights */}
                      <div className="pt-2 flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-xs sm:text-[13px] text-[#64748B] border-t border-[#F0ECE6]">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
                          <span className="font-medium text-[#0D233A]">100% Verified Properties</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Lock className="h-4.5 w-4.5 text-emerald-600" />
                          <span className="font-medium text-[#0D233A]">Privacy Protected</span>
                        </div>
                      </div>

                      {/* Cross-Sell: Have property to rent out or sell? */}
                      <div className="pt-2 max-w-xl mx-auto w-full">
                        <div className="bg-gradient-to-br from-[#FFF9F5] via-[#FFF5EC] to-[#FFEFE0] border-2 border-[#FED7AA] rounded-2xl p-5 sm:p-6 text-left shadow-sm">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1.5 min-w-0">
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FF7A00]/10 text-[#FF7A00] text-[11px] font-bold uppercase tracking-wider">
                                <Building2 className="h-3.5 w-3.5" /> Owner Services
                              </div>
                              <h4 className="font-heading text-base sm:text-lg font-bold text-[#0D233A] leading-snug">
                                Have property to rent out? <span className="text-[#FF7A00]">List for free.</span>
                              </h4>
                              <p className="text-xs sm:text-[13px] text-[#556980] leading-relaxed">
                                Get connected with pre-screened, verified tenants across Jaipur with zero listing charges and standard agreement support.
                              </p>
                            </div>
                            <div className="shrink-0">
                              <Link
                                to="/rent/list"
                                className="inline-flex items-center justify-center gap-2 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-sm h-11 px-5 rounded-xl shadow-md shadow-[#FF7A00]/20 hover:shadow-[#FF7A00]/30 transition-all cursor-pointer whitespace-nowrap"
                              >
                                List Property <ArrowRight className="h-4 w-4" />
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
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* RIGHT COLUMN: WHY RENT WITH PLOTJI? + TESTIMONIAL CAROUSEL */}
            <div className="lg:col-span-4 space-y-6">
              {/* Feature Box (Matching Buy Preferences) */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E3DC] shadow-sm space-y-6">
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0D233A] tracking-tight">
                    Why rent with <span className="text-[#FF7A00]">PlotJi</span>?
                  </h3>
                  <div className="w-10 h-1 bg-[#FF7A00] rounded-full mt-2.5" />
                </div>

                <div className="space-y-4">
                  {/* Point 1: Strong Owner Network */}
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-[#FFF3EB] border border-[#FFE0CC] flex items-center justify-center p-1 sm:p-1.5 shadow-2xs shrink-0 overflow-hidden">
                      <img
                        src="/icons/broker-network.png"
                        alt="Strong Owner Network"
                        className="w-full h-full object-contain scale-[1.25] [filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)]"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-heading text-[14.5px] sm:text-[15px] font-bold text-[#0D233A] leading-snug">
                        Direct Owner Network
                      </h4>
                      <p className="text-xs sm:text-[12.5px] text-[#556980] mt-0.5 leading-snug">
                        Trusted connections with genuine property owners across Jaipur.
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
                        Clear rent terms, no hidden maintenance charges, dispute-free terms.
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
                        From curated visits to agreement drafting and key handover.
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

              {/* Testimonial Box (Auto-Changing Carousel matching Buy Preferences) */}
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

      {/* ── 4. CALL TO ACTION BANNER (MATCHING BUY PREFERENCES) ── */}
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
                <span>Let’s make finding a</span>
                <span>
                  <span className="text-[#FF7A00]">rental home</span> simpler.
                </span>
              </h2>

              {/* Sleek Orange Dash */}
              <div className="w-12 sm:w-14 h-1 bg-[#FF7A00] rounded-full my-3.5" />

              <p className="text-sm sm:text-base text-[#A2B5CA] leading-relaxed max-w-md font-normal">
                Local expertise, verified homes, and full support from search to move-in.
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
                  href="https://wa.me/918005595460?text=Hey!%20I%20am%20looking%20for%20a%20rental%20home%20in%20Jaipur"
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
