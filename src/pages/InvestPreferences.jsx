import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { submitLead } from "@/lib/leadService";
import { MOCK_REVIEWS } from "@/data/mockData";
import {
  ArrowRight, ArrowLeft, Phone, Search, Calendar, TrendingUp,
  BarChart3, ShieldCheck, Building2, Landmark, Home, Layers, MapPin,
  Check, CheckCircle2, Lock, Users, Award, Target, Briefcase,
  DollarSign, Clock, Star, MessageCircle, ChevronLeft, ChevronRight,
  Sparkles, IndianRupee, Globe
} from "lucide-react";

const OPPORTUNITY_TYPES = [
  "Open to All",
  "Ready income-generating property",
  "Land with appreciation potential",
  "Under construction",
  "Pre-launch / early-stage",
  "Distressed / below-market opportunity",
  "In Established Area",
];

const INVEST_TYPES = [
  { id: "Residential Plot", label: "Residential Plot", icon: "/icons/property-types/plot.png", desc: "High appreciation, low maintenance" },
  { id: "Apartment / Flat", label: "Apartment / Flat", icon: "/icons/property-types/apartment.png", desc: "Ready inventory & rental income" },
  { id: "Commercial Asset", label: "Commercial Asset", icon: "/icons/property-types/commercial.png", desc: "Pre-leased, stable yield" },
  { id: "Villa / House", label: "Villa / House", icon: "/icons/property-types/villa.png", desc: "Premium lifestyle asset" },
  { id: "Agricultural / Land Parcel", label: "Land Parcel", icon: "/icons/property-types/farmhouse.png", desc: "Long-term value compounding" },
];

const CITY_OPTIONS = ["Jaipur", "Mussoorie", "Dubai", "Open to All"];

const CAPITAL_STEPS = [
  { value: 0, label: "Below ₹25 Lakh", short: "< 25L", amount: 2500000 },
  { value: 1, label: "₹25 Lakh", short: "25L", amount: 2500000 },
  { value: 2, label: "₹50 Lakh", short: "50L", amount: 5000000 },
  { value: 3, label: "₹1 Crore", short: "1 Cr", amount: 10000000 },
  { value: 4, label: "₹1.5 Crore", short: "1.5 Cr", amount: 15000000 },
  { value: 5, label: "₹2 Crore", short: "2 Cr", amount: 20000000 },
  { value: 6, label: "₹2.5 Crore", short: "2.5 Cr", amount: 25000000 },
  { value: 7, label: "₹3 Crore", short: "3 Cr", amount: 30000000 },
  { value: 8, label: "₹4 Crore", short: "4 Cr", amount: 40000000 },
  { value: 9, label: "₹5 Crore+", short: "5 Cr+", amount: 50000000 },
];

const getCapitalText = (minIdx, maxIdx) => {
  if (minIdx === 0 && maxIdx === 0) return "Below ₹25 Lakh";
  if (minIdx === 9 && maxIdx === 9) return "₹5 Crore+";
  if (minIdx === 0 && maxIdx === 9) return "Below ₹25 Lakh – ₹5 Crore+";
  if (minIdx === 0) return `Under ${CAPITAL_STEPS[maxIdx].label}`;
  if (maxIdx === 9) return `Above ${CAPITAL_STEPS[minIdx].label}`;
  if (minIdx === maxIdx) return `Around ${CAPITAL_STEPS[minIdx].label}`;
  return `${CAPITAL_STEPS[minIdx].label} – ${CAPITAL_STEPS[maxIdx].label}`;
};

const HOLD_PERIOD_OPTIONS = [
  "Short-term (1 – 2 years)",
  "Medium-term (3 – 5 years)",
  "Long-term (5 – 10 years)",
  "Very long-term (10+ years)",
];

const EXPERIENCE_OPTIONS = [
  "First-time investor",
  "Have 1–2 investments",
  "Experienced (3–5 properties)",
  "Portfolio investor (5+ properties)",
];

const CALL_TIME_OPTIONS = [
  "Prefer WhatsApp conversation",
  "Anytime (9 AM – 8 PM)",
  "Morning (9 AM – 12 PM)",
  "Afternoon (12 PM – 4 PM)",
  "Evening (4 PM – 8 PM)",
];

const TENURE_OPTIONS = [5, 10, 15, 20, 30];

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
};

export default function InvestPreferences() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  // Step 1 state
  const [opportunityTypes, setOpportunityTypes] = useState([]);
  const [openToAll, setOpenToAll] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState(["Residential Plot"]);
  const [city, setCity] = useState("Jaipur");
  const [specificArea, setSpecificArea] = useState("");
  const [capitalRange, setCapitalRange] = useState([0, 5]); // default: Below 25L to 2Cr
  const [notes, setNotes] = useState("");
  const [willingToLoan, setWillingToLoan] = useState(false);
  const [emi, setEmi] = useState(50000);
  const [tenure, setTenure] = useState(20);
  const [roi, setRoi] = useState(7);

  // Step 2 state
  const [objective, setObjective] = useState("Capital Appreciation");
  const [holdPeriod, setHoldPeriod] = useState("Medium-term (3 – 5 years)");
  const [experience, setExperience] = useState("First-time investor");

  // Step 3 state
  const [contact, setContact] = useState({
    name: "", phone: "", preferredTime: "Prefer WhatsApp conversation",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("");

  // Reviews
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

  const capitalText = useMemo(() => getCapitalText(capitalRange[0], capitalRange[1]), [capitalRange]);

  // Loan calculator: P = EMI * [(1+r)^n - 1] / [r * (1+r)^n]
  const loanAmount = useMemo(() => {
    if (!willingToLoan) return 0;
    const r = roi / 100 / 12; // monthly rate
    const n = tenure * 12; // months
    if (r === 0) return emi * n;
    const factor = Math.pow(1 + r, n);
    return Math.round(emi * (factor - 1) / (r * factor));
  }, [willingToLoan, emi, tenure, roi]);

  const formatINR = (num) => {
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
    return `₹${num.toLocaleString("en-IN")}`;
  };

  const totalBudgetText = useMemo(() => {
    if (!willingToLoan || !loanAmount) {
      return capitalText;
    }
    const minIdx = capitalRange[0];
    const maxIdx = capitalRange[1];

    const minCapital = CAPITAL_STEPS[minIdx]?.amount ?? 0;
    const maxCapital = CAPITAL_STEPS[maxIdx]?.amount ?? 0;

    const minTotal = minIdx === 0 ? loanAmount : minCapital + loanAmount;
    const maxTotal = maxCapital + loanAmount;

    if (minIdx === 0 && maxIdx === 0) {
      return `Under ${formatINR(maxTotal)}`;
    }
    if (minIdx === 9 && maxIdx === 9) {
      return `Above ${formatINR(minTotal)}`;
    }
    if (minIdx === 0 && maxIdx === 9) {
      return `${formatINR(minTotal)} – Above ${formatINR(maxTotal)}`;
    }
    if (minIdx === 0) {
      return `${formatINR(minTotal)} – ${formatINR(maxTotal)}`;
    }
    if (maxIdx === 9) {
      return `Above ${formatINR(minTotal)}`;
    }
    if (minIdx === maxIdx) {
      return `Around ${formatINR(minTotal)}`;
    }
    return `${formatINR(minTotal)} – ${formatINR(maxTotal)}`;
  }, [willingToLoan, loanAmount, capitalRange, capitalText]);

  const toggleOpportunityType = (type) => {
    if (type === "Open to All") {
      if (openToAll) {
        setOpenToAll(false);
        setOpportunityTypes([]);
      } else {
        setOpenToAll(true);
        const allTypes = OPPORTUNITY_TYPES.filter((t) => t !== "Open to All");
        setOpportunityTypes(allTypes);
      }
    } else {
      let newTypes;
      if (opportunityTypes.includes(type)) {
        newTypes = opportunityTypes.filter((t) => t !== type);
      } else {
        newTypes = [...opportunityTypes, type];
      }
      setOpportunityTypes(newTypes);
      
      const allTypes = OPPORTUNITY_TYPES.filter((t) => t !== "Open to All");
      if (newTypes.length === allTypes.length) {
        setOpenToAll(true);
      } else {
        setOpenToAll(false);
      }
    }
  };

  const toggleInvestType = (id) => {
    if (selectedTypes.includes(id)) {
      if (selectedTypes.length > 1) setSelectedTypes(selectedTypes.filter((t) => t !== id));
    } else {
      setSelectedTypes([...selectedTypes, id]);
    }
  };

  const handleNextToStrategy = () => {
    if (opportunityTypes.length === 0 && !openToAll) {
      toast.error("Please select at least one opportunity type.");
      return;
    }
    if (selectedTypes.length === 0) {
      toast.error("Please select at least one investment type.");
      return;
    }
    if (!city) {
      toast.error("Please select a preferred city.");
      return;
    }
    setStep(2);
    window.scrollTo({ top: 320, behavior: "smooth" });
  };

  const handleNextToContact = () => {
    setStep(3);
    window.scrollTo({ top: 320, behavior: "smooth" });
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!contact.name.trim()) { toast.error("Please enter your name."); return; }
    const cleanPhone = contact.phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      toast.error("Please enter a valid phone number with at least 10 digits.");
      return;
    }

    setSubmitting(true);
    const refCode = `PJ-INV-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(refCode);

    try {
      await submitLead({
        name: contact.name,
        phone: contact.phone,
        email: "",
        category: `Investor Match: ${selectedTypes.join(", ")} in ${city}`,
        budget: totalBudgetText,
        message: [
          `Opportunity: ${openToAll ? "All" : opportunityTypes.join(", ")}`,
          `Investment Types: ${selectedTypes.join(", ")}`,
          `City: ${city}${specificArea ? ` (${specificArea})` : ""}`,
          `Specific Requirement: ${notes || "None"}`,
          `Initial Capital: ${capitalText}`,
          willingToLoan ? `Loan: Yes (EMI: ₹${emi.toLocaleString("en-IN")}/mo, ${tenure}yr, ${roi}%, Loan Amt: ${formatINR(loanAmount)})` : `Loan: No`,
          `Total Budget: ${totalBudgetText}${willingToLoan ? ` (${capitalText} Own + ${formatINR(loanAmount)} Loan)` : ""}`,
          `Objective: ${objective}`,
          `Hold Period: ${holdPeriod}`,
          `Experience: ${experience}`,
          `Callback: ${contact.preferredTime}`,
          `Ref: ${refCode}`,
        ].filter(Boolean).map(s => `[${s}]`).join(" "),
        source_page: "/invest/preferences",
      });
      toast.success("Investment profile saved! Our advisor will match you with the best opportunities.");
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

  return (
    <div className="bg-[#FAF8F5] text-[#1E293B] min-h-screen overflow-x-hidden">
      {/* HERO */}
      <section className="pt-6 sm:pt-8 md:pt-10 pb-8 sm:pb-10 md:pb-12 border-b border-[#E8E2D9]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
            
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-8 space-y-6"
            >
              <div className="flex items-center gap-2">
                <span className="w-6 h-0.5 bg-[#FF7A00]" />
                <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
                  INVEST WITH CONFIDENCE · JAIPUR
                </p>
              </div>

              <div className="space-y-3 sm:space-y-4">
                <h1 className="font-heading text-3xl sm:text-5xl lg:text-[3.65rem] font-bold text-[#0D233A] tracking-tight leading-tight flex flex-col gap-1.5 sm:gap-2.5">
                  <span>
                    Invest in <span className="text-[#FF7A00]">properties</span>
                  </span>
                  <span>
                    that build <span className="text-[#FF7A00]">real wealth.</span>
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-[#556980] leading-relaxed font-normal max-w-2xl">
                  Answer a few quick questions to get 100% verified investment opportunities tailored to your budget and goals.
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

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-4 lg:pl-8 xl:pl-10 lg:border-l lg:border-[#E8E3DC] space-y-6 self-center"
            >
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

              <div className="space-y-3">
                <div className="flex items-center gap-4 bg-[#FFFAF6] border border-[#FFE8D0] rounded-2xl px-4 py-3.5">
                  <div className="h-12 w-12 rounded-xl bg-[#FF7A00]/10 border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center shrink-0">
                    <Calendar className="h-6 w-6 stroke-[2.4]" />
                  </div>
                  <div>
                    <p className="font-heading text-2xl sm:text-3xl font-black text-[#FF7A00] leading-none tracking-tight">15+</p>
                    <p className="text-xs sm:text-[13px] font-semibold text-[#556980] mt-0.5">Years of Local Experience</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-[#FFFAF6] border border-[#FFE8D0] rounded-2xl px-4 py-3.5">
                  <div className="h-12 w-12 rounded-xl bg-[#FF7A00]/10 border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center shrink-0">
                    <MapPin className="h-6 w-6 stroke-[2.4]" />
                  </div>
                  <div>
                    <p className="font-heading text-2xl sm:text-3xl font-black text-[#FF7A00] leading-none tracking-tight">20+</p>
                    <p className="text-xs sm:text-[13px] font-semibold text-[#556980] mt-0.5">Localities Covered</p>
                  </div>
                </div>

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

      {/* 4-STEP PROGRESS STEPPER */}
      <section className="py-4 sm:py-5 border-y border-[#E8E2D9] bg-white shadow-[0_2px_10px_rgba(13,35,58,0.02)]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-center justify-between sm:justify-center gap-2 sm:gap-6 md:gap-10 max-w-4xl mx-auto">
            
            {/* Step 1 */}
            <div onClick={() => { if (step > 1 && step < 4) setStep(1); }} className={`flex items-center gap-2.5 sm:gap-3.5 transition-all ${step > 1 && step < 4 ? "cursor-pointer group" : ""}`}>
              <div className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                  step === 1 ? "bg-gradient-to-br from-[#FF7A00] to-[#E66E00] text-white shadow-md shadow-[#FF7A00]/25 ring-4 ring-[#FF7A00]/15 scale-105" : step === 4 ? "bg-[#16A34A] text-white" : step > 1 ? "bg-[#0D233A] text-white group-hover:bg-[#FF7A00] transition-colors" : "bg-[#F1ECE6] text-[#8C9AA8]"
                }`}>
                {step > 1 ? <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" /> : "1"}
              </div>
              <div className="text-left hidden sm:block">
                <p className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${step === 1 ? "text-[#FF7A00]" : step === 4 ? "text-[#16A34A]" : step > 1 ? "text-[#0D233A]" : "text-[#94A3B8]"}`}>Step 1</p>
                <p className={`text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight transition-colors ${step === 1 ? "text-[#0D233A]" : step === 4 ? "text-[#16A34A]" : step > 1 ? "text-[#334155] group-hover:text-[#FF7A00]" : "text-[#94A3B8]"}`}>Criteria</p>
              </div>
            </div>

            <div className={`flex-1 max-w-[40px] sm:max-w-[70px] h-1 rounded-full transition-all duration-500 ${step === 4 ? "bg-[#16A34A]" : step > 1 ? "bg-gradient-to-r from-[#FF7A00] to-[#0D233A]" : "bg-[#E8E2D9]"}`} />

            {/* Step 2 */}
            <div onClick={() => { if (step > 2 && step < 4) setStep(2); }} className={`flex items-center gap-2.5 sm:gap-3.5 transition-all ${step > 2 && step < 4 ? "cursor-pointer group" : ""}`}>
              <div className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                  step === 2 ? "bg-gradient-to-br from-[#FF7A00] to-[#E66E00] text-white shadow-md shadow-[#FF7A00]/25 ring-4 ring-[#FF7A00]/15 scale-105" : step === 4 ? "bg-[#16A34A] text-white" : step > 2 ? "bg-[#0D233A] text-white group-hover:bg-[#FF7A00] transition-colors" : "bg-[#F1ECE6] text-[#8C9AA8]"
                }`}>
                {step > 2 ? <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" /> : "2"}
              </div>
              <div className="text-left hidden sm:block">
                <p className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${step === 2 ? "text-[#FF7A00]" : step === 4 ? "text-[#16A34A]" : step > 2 ? "text-[#0D233A]" : "text-[#94A3B8]"}`}>Step 2</p>
                <p className={`text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight transition-colors ${step === 2 ? "text-[#0D233A]" : step === 4 ? "text-[#16A34A]" : step > 2 ? "text-[#334155] group-hover:text-[#FF7A00]" : "text-[#94A3B8]"}`}>Strategy</p>
              </div>
            </div>

            <div className={`flex-1 max-w-[40px] sm:max-w-[70px] h-1 rounded-full transition-all duration-500 ${step === 4 ? "bg-[#16A34A]" : step > 2 ? "bg-gradient-to-r from-[#FF7A00] to-[#0D233A]" : "bg-[#E8E2D9]"}`} />

            {/* Step 3 */}
            <div onClick={() => { if (step > 3 && step < 4) setStep(3); }} className={`flex items-center gap-2.5 sm:gap-3.5 transition-all ${step > 3 && step < 4 ? "cursor-pointer group" : ""}`}>
              <div className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                  step === 3 ? "bg-gradient-to-br from-[#FF7A00] to-[#E66E00] text-white shadow-md shadow-[#FF7A00]/25 ring-4 ring-[#FF7A00]/15 scale-105" : step === 4 ? "bg-[#16A34A] text-white" : step > 3 ? "bg-[#0D233A] text-white group-hover:bg-[#FF7A00] transition-colors" : "bg-[#F1ECE6] text-[#8C9AA8]"
                }`}>
                {step > 3 ? <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" /> : "3"}
              </div>
              <div className="text-left hidden sm:block">
                <p className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${step === 3 ? "text-[#FF7A00]" : step === 4 ? "text-[#16A34A]" : step > 3 ? "text-[#0D233A]" : "text-[#94A3B8]"}`}>Step 3</p>
                <p className={`text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight transition-colors ${step === 3 ? "text-[#0D233A]" : step === 4 ? "text-[#16A34A]" : step > 3 ? "text-[#334155] group-hover:text-[#FF7A00]" : "text-[#94A3B8]"}`}>Contact</p>
              </div>
            </div>

            <div className={`flex-1 max-w-[40px] sm:max-w-[70px] h-1 rounded-full transition-all duration-500 ${step === 4 ? "bg-[#16A34A]" : "bg-[#E8E2D9]"}`} />

            {/* Step 4 */}
            <div className="flex items-center gap-2.5 sm:gap-3.5 transition-all">
              <div className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all duration-300 ${
                  step === 4 ? "bg-[#16A34A] text-white shadow-md shadow-[#16A34A]/25 ring-4 ring-[#16A34A]/15 scale-105" : "bg-[#F1ECE6] text-[#8C9AA8]"
                }`}>
                {step === 4 ? <Check className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.8]" /> : "4"}
              </div>
              <div className="text-left hidden sm:block">
                <p className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${step === 4 ? "text-[#16A34A]" : "text-[#94A3B8]"}`}>
                  {step === 4 ? "Completed" : "Step 4"}
                </p>
                <p className={`text-xs sm:text-sm md:text-[14.5px] font-bold tracking-tight ${step === 4 ? "text-[#16A34A]" : "text-[#94A3B8]"}`}>Done!</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* MAIN */}
      <section className="pt-10 pb-6">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-12 gap-10">

            {/* FORM */}
            <div className="lg:col-span-8">
              <AnimatePresence mode="wait">

                {/* STEP 1 */}
                {step === 1 && (
                  <motion.div key="step1" {...fadeUp}>
                    <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-7 sm:p-10 space-y-10">
                      <div>
                        <h2 className="font-heading text-2xl font-bold text-[#0D233A]">What are you looking for?</h2>
                        <p className="text-sm text-[#64748B] mt-1">Tell us about your investment preferences.</p>
                      </div>

                      {/* Q1: Opportunity */}
                      <div>
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5 mb-3">
                          <Target className="h-4 w-4 text-[#FF7A00]" /> What type of opportunity interests you?
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                          <button type="button" onClick={() => toggleOpportunityType("Open to All")}
                            className={`col-span-2 sm:col-span-3 lg:col-span-1 text-left px-4 py-3 rounded-xl border-2 transition-all flex items-center gap-2 ${
                              openToAll ? "border-[#FF7A00] bg-[#FF7A00]/5" : "border-[#E8E3DC] hover:border-[#FF7A00]/50"
                            }`}>
                            <Globe className={`h-4 w-4 shrink-0 ${openToAll ? "text-[#FF7A00]" : "text-[#475569]"}`} />
                            <span className={`text-sm font-bold flex-1 ${openToAll ? "text-[#FF7A00]" : "text-[#0D233A]"}`}>Open to All</span>
                            {openToAll && <div className="h-5 w-5 rounded-full bg-[#FF7A00] flex items-center justify-center shrink-0"><Check className="h-3 w-3 text-white" /></div>}
                          </button>
                          {OPPORTUNITY_TYPES.filter(t => t !== "Open to All").map(t => {
                            const active = opportunityTypes.includes(t);
                            return (
                              <button key={t} type="button" onClick={() => toggleOpportunityType(t)}
                                className={`text-left px-3.5 py-3 rounded-xl border-2 transition-all flex items-center gap-2 ${
                                  active ? "border-[#FF7A00] bg-[#FF7A00]/5" : "border-[#E8E3DC] hover:border-[#FF7A00]/50"
                                }`}>
                                <span className={`text-[13px] font-semibold flex-1 leading-snug ${active ? "text-[#FF7A00]" : "text-[#334155]"}`}>{t}</span>
                                {active && <CheckCircle2 className="h-4 w-4 text-[#FF7A00] shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Q2: Investment Types */}
                      <div>
                        <label className="text-sm font-bold text-[#0D233A] mb-3 block">Property Type</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                          {INVEST_TYPES.map(({ id, label, icon, desc }) => {
                            const active = selectedTypes.includes(id);
                            return (
                              <button key={id} type="button" onClick={() => toggleInvestType(id)}
                                className={`relative text-left p-4 rounded-2xl border-2 transition-all ${
                                  active ? "border-[#FF7A00] bg-[#FF7A00]/5" : "border-[#E8E3DC] bg-white hover:border-[#FF7A00]/50"
                                }`}>
                                {active && (
                                  <div className="absolute top-3 right-3 h-5 w-5 rounded-full bg-[#FF7A00] flex items-center justify-center">
                                    <Check className="h-3 w-3 text-white" />
                                  </div>
                                )}
                                <img src={icon} alt={label} className={`h-11 w-11 object-contain mb-3 ${active ? "[filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)]" : ""}`} />
                                <p className={`text-sm font-bold ${active ? "text-[#FF7A00]" : "text-[#0D233A]"}`}>{label}</p>
                                <p className="text-[11px] text-[#94A3B8] mt-0.5 leading-tight">{desc}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Q3: Location */}
                      <div>
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5 mb-3">
                          <MapPin className="h-4 w-4 text-[#FF7A00]" /> Preferred City *
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3">
                          {CITY_OPTIONS.map((c) => (
                            <button key={c} type="button" onClick={() => setCity(c)}
                              className={`px-4 py-2.5 rounded-xl border-2 text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${
                                city === c ? "border-[#FF7A00] bg-[#FFF8F2] text-[#FF7A00] ring-2 ring-[#FF7A00]/20" : "border-[#E8E3DC] text-[#334155] hover:border-[#FF7A00]/40"
                              }`}>
                              <MapPin className="h-3.5 w-3.5" />
                              {c}
                            </button>
                          ))}
                        </div>
                        <Input
                          value={specificArea}
                          onChange={(e) => setSpecificArea(e.target.value)}
                          placeholder="Specific Colony, Area, Scheme (e.g. Jagatpura, C-Scheme, Downtown Dubai...)"
                          className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12"
                        />
                      </div>

                      {/* Q4: Notes */}
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-[#0D233A]">Anything specific you're looking for? <span className="font-normal text-[#94A3B8]">(Optional)</span></label>
                        <Textarea
                          value={notes}
                          onChange={(e) => setNotes(e.target.value.slice(0, 300))}
                          placeholder="E.g. Commercial plot on 80ft road in Nilay Kunj, pre-leased showroom near airport..."
                          rows={3}
                          className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] resize-none"
                        />
                        <p className="text-xs text-[#94A3B8] text-right">{notes.length}/300</p>
                      </div>

                      {/* Q5: Capital */}
                      <div className="space-y-5">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                            <IndianRupee className="h-4 w-4 text-[#FF7A00]" /> Initial Capital
                          </label>
                          <div className="bg-[#FFF8F2] border border-[#FFD0B3] text-[#FF7A00] px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                            {capitalText}
                          </div>
                        </div>
                        
                        <div className="px-2">
                          <Slider
                            value={capitalRange}
                            min={0}
                            max={9}
                            step={1}
                            onValueChange={setCapitalRange}
                            className="py-1 cursor-pointer"
                            trackClassName="bg-[#E8E3DC] h-2.5"
                            rangeClassName="bg-[#FF7A00]"
                            thumbClassName="border-[#FF7A00] bg-white h-5 w-5 shadow-md focus-visible:ring-[#FF7A00]"
                          />
                        </div>
                        
                        <div className="flex justify-between text-[11px] font-medium text-[#94A3B8] px-1">
                          <span>{"<"} 25L</span>
                          <span>50L</span>
                          <span>1 Cr</span>
                          <span>2 Cr</span>
                          <span>3 Cr</span>
                          <span>5 Cr+</span>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 pt-1">
                          {[
                            { label: "Under ₹25 Lakh", range: [0, 0] },
                            { label: "₹25L – ₹1 Cr", range: [1, 3] },
                            { label: "₹50L – ₹2 Cr", range: [2, 5] },
                            { label: "₹1 Cr – ₹3 Cr", range: [3, 7] },
                            { label: "₹2 Cr+", range: [5, 9] },
                          ].map((preset) => (
                            <button key={preset.label} type="button" onClick={() => setCapitalRange(preset.range)}
                              className="text-xs px-3 py-1.5 rounded-full border border-[#D4CECA] bg-white text-[#475569] hover:bg-[#FAF8F5] hover:border-[#FF7A00]/50 transition-colors">
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Q6: Loan */}
                      <div className="space-y-4">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5">
                          <DollarSign className="h-4 w-4 text-[#FF7A00]" /> Are you willing to take a Loan?
                        </label>
                        <div className="flex gap-3">
                          <button type="button" onClick={() => setWillingToLoan(true)}
                            className={`flex-1 py-3 rounded-xl border-2 font-bold transition-all ${
                              willingToLoan ? "border-[#FF7A00] bg-[#FF7A00] text-white" : "border-[#E8E3DC] bg-white text-[#334155] hover:border-[#FF7A00]/50"
                            }`}>Yes</button>
                          <button type="button" onClick={() => setWillingToLoan(false)}
                            className={`flex-1 py-3 rounded-xl border-2 font-bold transition-all ${
                              !willingToLoan ? "border-[#FF7A00] bg-[#FF7A00] text-white" : "border-[#E8E3DC] bg-white text-[#334155] hover:border-[#FF7A00]/50"
                            }`}>No</button>
                        </div>
                        
                        <AnimatePresence>
                          {willingToLoan && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="bg-[#FAF8F5] p-5 rounded-2xl border border-[#E8E3DC] space-y-6 mt-3">
                                <div className="space-y-4">
                                  <div className="flex justify-between items-center">
                                    <label className="text-sm font-bold text-[#0D233A]">Max EMI per month</label>
                                    <span className="text-sm font-bold text-[#FF7A00]">₹{emi.toLocaleString("en-IN")} / month</span>
                                  </div>
                                  <Slider value={[emi]} min={10000} max={500000} step={5000} onValueChange={(v) => setEmi(v[0])}
                                    className="py-1 cursor-pointer" trackClassName="bg-[#E8E3DC] h-2.5" rangeClassName="bg-[#FF7A00]"
                                    thumbClassName="border-[#FF7A00] bg-white h-5 w-5 shadow-md focus-visible:ring-[#FF7A00]" />
                                </div>
                                
                                <div className="space-y-3">
                                  <label className="text-sm font-bold text-[#0D233A]">Tenure</label>
                                  <div className="flex flex-wrap gap-2">
                                    {TENURE_OPTIONS.map(t => (
                                      <button key={t} type="button" onClick={() => setTenure(t)}
                                        className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                                          tenure === t ? "border-[#FF7A00] bg-[#FF7A00]/10 text-[#FF7A00]" : "border-[#E8E3DC] text-[#475569] bg-white hover:border-[#FF7A00]/50"
                                        }`}>{t} yrs</button>
                                    ))}
                                  </div>
                                </div>
                                
                                <div className="space-y-4">
                                  <div className="flex justify-between items-center">
                                    <label className="text-sm font-bold text-[#0D233A]">Expected Rate of Interest</label>
                                    <span className="text-sm font-bold text-[#FF7A00]">{roi}% p.a.</span>
                                  </div>
                                  <Slider value={[roi]} min={6} max={15} step={0.5} onValueChange={(v) => setRoi(v[0])}
                                    className="py-1 cursor-pointer" trackClassName="bg-[#E8E3DC] h-2.5" rangeClassName="bg-[#FF7A00]"
                                    thumbClassName="border-[#FF7A00] bg-white h-5 w-5 shadow-md focus-visible:ring-[#FF7A00]" />
                                </div>
                                
                                <div className="bg-white border-2 border-[#16A34A]/20 p-4 rounded-xl flex items-center justify-between shadow-sm">
                                  <div>
                                    <p className="text-xs font-bold text-[#475569] uppercase tracking-wide">Calculated Loan Amount</p>
                                    <p className="text-[10px] text-[#94A3B8] mt-0.5">Approximate eligibility</p>
                                  </div>
                                  <p className="font-heading text-2xl font-black text-[#16A34A]">{formatINR(loanAmount)}</p>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Total Property Budget Box */}
                      <div className="bg-gradient-to-r from-[#0D233A] to-[#1E3A5F] rounded-2xl p-5 sm:p-6 shadow-lg border border-[#234368] space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xs sm:text-sm font-bold text-white/80 uppercase tracking-widest flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-[#FF7A00]" />
                            Total Property Budget
                          </h3>
                          {willingToLoan && (
                            <span className="text-[11px] font-bold text-[#16A34A] bg-[#16A34A]/20 border border-[#16A34A]/40 px-2.5 py-0.5 rounded-full">
                              Own + Loan Included
                            </span>
                          )}
                        </div>

                        <div>
                          <p className="font-heading text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
                            {totalBudgetText}
                          </p>
                          {willingToLoan ? (
                            <p className="text-xs sm:text-sm text-white/75 mt-2 flex items-center flex-wrap gap-x-2 gap-y-1">
                              <span>Own Capital: <strong className="text-[#FF7A00]">{capitalText}</strong></span>
                              <span className="text-white/40">•</span>
                              <span>Loan Eligibility: <strong className="text-[#16A34A]">{formatINR(loanAmount)}</strong></span>
                              <span className="text-white/40">(@ {roi}% for {tenure} yrs)</span>
                            </p>
                          ) : (
                            <p className="text-xs text-white/60 mt-1">
                              Based on your own initial capital. Toggle loan above if you want to leverage bank financing.
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4 pt-2">
                        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                          <Lock className="h-3.5 w-3.5 text-[#1F7A4D]" />
                          <span>Your information is secure and will never be shared with third parties.</span>
                        </div>
                        <Button type="button" onClick={handleNextToStrategy}
                          className="w-full bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-base py-6 rounded-2xl shadow-md shadow-[#FF7A00]/20 group">
                          Next: Investment Strategy
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STEP 2 */}
                {step === 2 && (
                  <motion.div key="step2" {...fadeUp}>
                    <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-7 sm:p-10 space-y-10">
                      <div>
                        <h2 className="font-heading text-2xl font-bold text-[#0D233A]">Investment Strategy</h2>
                        <p className="text-sm text-[#64748B] mt-1">Help us understand your investment approach.</p>
                      </div>
                      
                      {/* Summary banner */}
                      <div className="bg-[#FAF8F5] rounded-2xl p-4 border border-[#E8E3DC] flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-[#0D233A] uppercase tracking-wide">Criteria Summary</p>
                          <div className="flex flex-wrap gap-2">
                            <span className="text-xs font-semibold bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FF7A00]/20 px-2.5 py-1 rounded-full">{selectedTypes.join(", ")}</span>
                            <span className="text-xs font-semibold bg-[#0D3B66]/10 text-[#0D3B66] border border-[#0D3B66]/20 px-2.5 py-1 rounded-full">{city}</span>
                            <span className="text-xs font-semibold bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/20 px-2.5 py-1 rounded-full">{totalBudgetText} {willingToLoan && "(incl. Loan)"}</span>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => { setStep(1); window.scrollTo({top:320, behavior: "smooth"}); }} className="shrink-0 h-8 text-xs rounded-lg">Change</Button>
                      </div>
                      
                      {/* Q7: Objective */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5"><Target className="h-4 w-4 text-[#FF7A00]"/> Primary Objective</label>
                        <div className="grid sm:grid-cols-2 gap-4">
                          {["Capital Appreciation", "Rental Income"].map(obj => (
                            <button key={obj} type="button" onClick={() => setObjective(obj)}
                              className={`px-4 py-4 rounded-xl border-2 font-bold text-base transition-all ${
                                objective === obj ? "border-[#FF7A00] bg-[#FF7A00]/5 text-[#FF7A00]" : "border-[#E8E3DC] bg-white text-[#334155] hover:border-[#FF7A00]/50"
                              }`}>
                              {objective === obj && <CheckCircle2 className="h-4 w-4 inline mr-2 text-[#FF7A00]"/>}
                              {obj}
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      {/* Q8: Hold Period */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5"><Clock className="h-4 w-4 text-[#FF7A00]"/> Hold Period</label>
                        <div className="grid sm:grid-cols-2 gap-3">
                          {HOLD_PERIOD_OPTIONS.map(h => (
                            <button key={h} type="button" onClick={() => setHoldPeriod(h)}
                              className={`px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all text-left ${
                                holdPeriod === h ? "border-[#FF7A00] bg-[#FF7A00]/5 text-[#FF7A00]" : "border-[#E8E3DC] text-[#334155] hover:border-[#FF7A00]/40"
                              }`}>
                              {holdPeriod === h && <CheckCircle2 className="h-3.5 w-3.5 inline mr-1.5 text-[#FF7A00]"/>}
                              {h}
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      {/* Q9: Experience */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-[#0D233A] flex items-center gap-1.5"><Award className="h-4 w-4 text-[#FF7A00]"/> Experience</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {EXPERIENCE_OPTIONS.map(exp => (
                            <button key={exp} type="button" onClick={() => setExperience(exp)}
                              className={`px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all text-left ${
                                experience === exp ? "border-[#FF7A00] bg-[#FF7A00]/5 text-[#FF7A00]" : "border-[#E8E3DC] text-[#334155] hover:border-[#FF7A00]/40"
                              }`}>
                              {experience === exp && <CheckCircle2 className="h-3.5 w-3.5 inline mr-1.5 text-[#FF7A00]"/>}
                              {exp}
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <Button type="button" variant="outline" onClick={() => { setStep(1); window.scrollTo({top:320, behavior: "smooth"}); }}
                          className="sm:w-36 border-[#D4CECA] text-[#475569] rounded-2xl py-6">
                          <ArrowLeft className="mr-2 h-4 w-4" /> Back
                        </Button>
                        <Button type="button" onClick={handleNextToContact}
                          className="flex-1 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-base py-6 rounded-2xl shadow-md shadow-[#FF7A00]/20 group">
                          Next: Contact Details
                          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3 */}
                {step === 3 && (
                  <motion.div key="step3" {...fadeUp}>
                    <form onSubmit={handleFinalSubmit}>
                      <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-7 sm:p-10 space-y-8">
                        <div>
                          <h2 className="font-heading text-2xl font-bold text-[#0D233A]">Almost there! How can we reach you?</h2>
                          <p className="text-sm text-[#64748B] mt-1">Your advisor will reach out within 2 business hours.</p>
                        </div>
                        
                        <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-[#E8E3DC] space-y-3">
                          <p className="text-xs font-bold text-[#0D233A] uppercase tracking-wide">Final Summary</p>
                          <div className="flex flex-wrap gap-2">
                            <span className="text-xs font-semibold bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FF7A00]/20 px-2.5 py-1 rounded-full">{openToAll ? "All Opportunities" : opportunityTypes.join(", ")}</span>
                            {selectedTypes.map(t => <span key={t} className="text-xs font-semibold bg-[#FF7A00]/10 text-[#FF7A00] border border-[#FF7A00]/20 px-2.5 py-1 rounded-full">{t}</span>)}
                            <span className="text-xs font-semibold bg-[#0D3B66]/10 text-[#0D3B66] border border-[#0D3B66]/20 px-2.5 py-1 rounded-full">{city}</span>
                            <span className="text-xs font-semibold bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/20 px-2.5 py-1 rounded-full">{totalBudgetText} {willingToLoan && `(incl. ${formatINR(loanAmount)} Loan)`}</span>
                            <span className="text-xs font-semibold bg-[#475569]/10 text-[#475569] border border-[#475569]/20 px-2.5 py-1 rounded-full">{objective}</span>
                          </div>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="text-xs sm:text-sm font-bold text-[#0D233A] block mb-1">Name <span className="text-[#FF7A00]">*</span></label>
                            <Input value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} placeholder="Enter your name" className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12 text-sm" required />
                          </div>
                          <div>
                            <label className="text-xs sm:text-sm font-bold text-[#0D233A] block mb-1">Phone Number (Preferably WhatsApp) <span className="text-[#FF7A00]">*</span></label>
                            <Input type="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} placeholder="Enter phone number" className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12 text-sm" required />
                          </div>
                          <div>
                            <label className="text-xs sm:text-sm font-bold text-[#0D233A] block mb-1">Preferred Callback Time</label>
                            <Select value={contact.preferredTime} onValueChange={(v) => setContact({ ...contact, preferredTime: v })}>
                              <SelectTrigger className="rounded-xl border-[#D4CECA] bg-[#FAF8F5] h-12 text-sm font-medium"><SelectValue placeholder="Select preferred time" /></SelectTrigger>
                              <SelectContent>
                                {CALL_TIME_OPTIONS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                          <Button type="button" variant="outline" onClick={() => { setStep(2); window.scrollTo({top:320, behavior:"smooth"}); }} className="sm:w-36 border-[#D4CECA] text-[#475569] rounded-2xl py-6">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back
                          </Button>
                          <Button type="submit" disabled={submitting} className="flex-1 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-base py-6 rounded-2xl shadow-md shadow-[#FF7A00]/20 group">
                            {submitting ? "Submitting..." : "Submit Investment Profile"}
                            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                          </Button>
                        </div>
                      </div>
                    </form>
                  </motion.div>
                )}

                {/* STEP 4 */}
                {step === 4 && (
                  <motion.div key="step4" {...fadeUp}>
                    <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-sm p-8 sm:p-12 text-center space-y-10">
                      <div className="space-y-6">
                        <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
                          <div className="absolute inset-0 bg-[#16A34A]/20 rounded-full animate-ping" />
                          <div className="relative h-20 w-20 rounded-full bg-gradient-to-br from-[#16A34A] to-[#14833B] flex items-center justify-center shadow-lg shadow-[#16A34A]/30">
                            <Check className="h-10 w-10 text-white stroke-[3]" />
                          </div>
                        </div>
                        <div className="inline-flex items-center gap-1.5 bg-[#F0FDF4] border border-[#BBF7D0] text-[#16A34A] px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Investment Profile Received Successfully
                        </div>
                        <div className="space-y-3">
                          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0D233A]">
                            {contact.name ? `Thank You, ${contact.name.trim().split(" ")[0]}!` : "Thank You! We're On It."}
                          </h2>
                          <p className="text-[#475569] text-base sm:text-lg max-w-xl mx-auto leading-relaxed">
                            We have safely received your investment requirements. Our senior investment specialist is already curating verified opportunities matching your exact criteria.
                          </p>
                        </div>
                      </div>
                      
                      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-[#E8E3DC] text-left">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-bold text-[#0D233A] text-lg">Your Investment Summary</h3>
                          <span className="text-[11px] font-bold bg-[#16A34A] text-white px-2 py-0.5 rounded-md uppercase tracking-wider">Active</span>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="bg-white p-4 rounded-xl border border-[#E8E3DC] shadow-sm">
                            <p className="text-xs text-[#64748B] font-bold uppercase mb-1">Opportunity & Type</p>
                            <p className="font-semibold text-[#0D233A]">{selectedTypes.join(", ")}</p>
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-[#E8E3DC] shadow-sm">
                            <p className="text-xs text-[#64748B] font-bold uppercase mb-1">Total Budget</p>
                            <p className="font-semibold text-[#16A34A]">{totalBudgetText}</p>
                            {willingToLoan && (
                              <p className="text-[11px] text-[#64748B] mt-0.5">{capitalText} (Own) + {formatINR(loanAmount)} (Loan)</p>
                            )}
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-[#E8E3DC] shadow-sm">
                            <p className="text-xs text-[#64748B] font-bold uppercase mb-1">Preferred City</p>
                            <p className="font-semibold text-[#0D233A]">{city}{specificArea ? ` (${specificArea})` : ""}</p>
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-[#E8E3DC] shadow-sm">
                            <p className="text-xs text-[#64748B] font-bold uppercase mb-1">Strategy</p>
                            <p className="font-semibold text-[#0D233A]">{objective} • {holdPeriod.split(" ")[0]}</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-5 text-left">
                        <h3 className="font-bold text-[#0D233A] text-lg px-2">What Happens Next</h3>
                        <div className="grid gap-3">
                          <div className="bg-white border border-[#E8E3DC] p-5 rounded-2xl flex gap-4 items-start shadow-sm">
                            <div className="h-10 w-10 rounded-full bg-[#FF7A00]/10 text-[#FF7A00] font-black flex items-center justify-center shrink-0">1</div>
                            <div>
                              <h4 className="font-bold text-[#0D233A] text-base">Analyzing Profile</h4>
                              <p className="text-sm text-[#475569] mt-1 leading-relaxed">Our investment specialist reviews your criteria and curates verified high-growth opportunities.</p>
                            </div>
                          </div>
                          <div className="bg-white border border-[#E8E3DC] p-5 rounded-2xl flex gap-4 items-start shadow-sm">
                            <div className="h-10 w-10 rounded-full bg-[#FF7A00]/10 text-[#FF7A00] font-black flex items-center justify-center shrink-0">2</div>
                            <div>
                              <h4 className="font-bold text-[#0D233A] text-base">Sharing Opportunities</h4>
                              <p className="text-sm text-[#475569] mt-1 leading-relaxed">You'll receive detailed analysis, projections, and pricing directly via your preferred channel.</p>
                            </div>
                          </div>
                          <div className="bg-white border border-[#E8E3DC] p-5 rounded-2xl flex gap-4 items-start shadow-sm">
                            <div className="h-10 w-10 rounded-full bg-[#FF7A00]/10 text-[#FF7A00] font-black flex items-center justify-center shrink-0">3</div>
                            <div>
                              <h4 className="font-bold text-[#0D233A] text-base">Site Visit & Closing</h4>
                              <p className="text-sm text-[#475569] mt-1 leading-relaxed">Chauffeured site visits scheduled at your convenience with complete documentation support.</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap justify-center gap-6 pt-2">
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#0D233A]">
                          <ShieldCheck className="h-5 w-5 text-[#16A34A]" /> 100% Verified Titles
                        </div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#0D233A]">
                          <Lock className="h-5 w-5 text-[#16A34A]" /> Privacy Protected
                        </div>
                      </div>
                      
                      <div className="bg-[#0D233A] rounded-2xl p-6 text-left flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div>
                          <p className="text-xs font-bold text-[#FF7A00] tracking-widest uppercase mb-1">Buyer Services</p>
                          <p className="text-white font-bold text-lg">Looking to buy a home? Find your dream home.</p>
                        </div>
                        <Link to="/buy/preferences" className="shrink-0 w-full sm:w-auto">
                          <Button className="w-full bg-[#FF7A00] hover:bg-[#E56E00] text-white rounded-xl py-5">
                            Find Your Home <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                      
                      <div className="pt-2">
                        <button
                          onClick={() => {
                            setStep(1);
                            setContact({ name: "", phone: "", preferredTime: "Prefer WhatsApp conversation" });
                            setNotes("");
                            setSelectedTypes(["Residential Plot"]);
                            setOpportunityTypes([]);
                            setOpenToAll(false);
                            setWillingToLoan(false);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="text-sm text-[#64748B] hover:text-[#FF7A00] underline underline-offset-4 font-medium transition-colors">
                          Submit another investment profile
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

            {/* RIGHT COLUMN: WHY INVEST WITH PLOTJI? + TESTIMONIAL */}
            <div className="lg:col-span-4 space-y-6">
              {/* Feature Box */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E3DC] shadow-sm space-y-6">
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0D233A] tracking-tight">
                    Why invest with <span className="text-[#FF7A00]">PlotJi</span>?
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
      <section className="w-full bg-[#081B2E] border-t border-[#122B45] relative overflow-hidden py-9 sm:py-11 lg:py-12 mt-8 sm:mt-12">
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
