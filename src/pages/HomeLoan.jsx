import React, { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { TrackRecordColumn } from "@/components/TrackRecord";
import {
  ArrowRight,
  Percent,
  FileCheck,
  Building,
  Zap,
  UserCheck,
  ShieldCheck,
  CheckCircle2,
  Phone,
  MapPin,
  Key,
  Calculator,
  Home as HomeIcon,
  BadgeCheck,
  FileSpreadsheet,
  MessageCircle,
  Building2,
  ChevronLeft,
  ChevronRight,
  Star,
  Sparkles,
  IndianRupee,
  Check,
  Layers,
  ArrowUpRight,
} from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

const reviewSlideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 70 : -70,
    opacity: 0,
    scale: 0.98,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: (direction) => ({
    x: direction > 0 ? -70 : 70,
    opacity: 0,
    scale: 0.98,
    transition: {
      duration: 0.3,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

const getInitials = (name) => {
  if (!name) return "PJ";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

// Lending Partner Banks
const PARTNERS = [
  { name: "HDFC Bank", short: "HDFC", rate: "From 7.15%*", badge: "Fast Track Sanction", color: "#004C8F" },
  { name: "State Bank of India", short: "SBI", rate: "From 7.20%*", badge: "Lowest Mark-up", color: "#280071" },
  { name: "Bank of Baroda", short: "BOB", rate: "From 7.20%*", badge: "Zero Prepayment", color: "#F26522" },
  { name: "ICICI Bank", short: "ICICI", rate: "From 7.25%*", badge: "Instant Approval", color: "#B02A30" },
  { name: "Axis Bank", short: "AXIS", rate: "From 7.30%*", badge: "Quick Disbursal", color: "#97144D" },
  { name: "Punjab National Bank", short: "PNB", rate: "From 7.25%*", badge: "Flexible Tenure", color: "#A21D22" },
  { name: "Kotak Mahindra Bank", short: "KOTAK", rate: "From 7.35%*", badge: "Special Doctor Offers", color: "#ED1C24" },
  { name: "IndusInd Bank", short: "IndusInd", rate: "From 7.45%*", badge: "Minimal Paperwork", color: "#861F41" },
];

// 4 Process Steps (matching Buy, Sell, Rent)
const LOAN_PROCESS_STEPS = [
  {
    step: "STEP 1",
    titleLine1: "Check &",
    titleLine2: "Calculate",
    desc: "Assess your true eligibility across salary, business income, and credit score with zero impact on CIBIL.",
    image: "/assets/process-steps/step1.png",
  },
  {
    step: "STEP 2",
    titleLine1: "Multi-Bank",
    titleLine2: "Comparison",
    desc: "Compare live interest rate offers, processing fee waivers, and tenure flexibility across 30+ top banks.",
    image: "/assets/process-steps/step2.png",
  },
  {
    step: "STEP 3",
    titleLine1: "Doorstep",
    titleLine2: "Documentation",
    desc: "Our loan specialists collect, verify, and submit your property and income files directly to bank underwriters.",
    image: "/assets/process-steps/step3.png",
  },
  {
    step: "STEP 4",
    titleLine1: "Quick Sanction &",
    titleLine2: "Disbursement",
    desc: "Expedited sanction letter, legal/technical clearance on property, and smooth disbursement support.",
    image: "/assets/process-steps/step4.png",
  },
];

// 6 Authentic Jagatpura / Pratap Nagar / Malviya Nagar Loan Reviews
const LOAN_REVIEWS = [
  {
    id: "loan-1",
    name: "Sunita & Devendra Khandelwal",
    role: "Plot + Construction Loan (₹65 L)",
    role_type: "borrower",
    location: "Nilay Kunj, Jagatpura",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    quote:
      "When taking a combined plot purchase + construction loan for our house in Nilay Kunj, our local bank branch kept delaying due to layout technicalities. PlotJi connected us with SBI SME branch underwriters, verified our JDA patta within 48 hours, and secured RoI at 8.40% with zero processing fees. Total loan sanction in just 11 working days.",
  },
  {
    id: "loan-2",
    name: "CA Nitin Jain",
    role: "Balance Transfer & Top-Up (₹80 L)",
    role_type: "borrower",
    location: "NRI Colony, Jagatpura",
    rating: 5,
    avatar: "",
    quote:
      "I was servicing an older home loan at 9.45% with a private NBFC. PlotJi evaluated my CIBIL, initiated balance transfer to Bank of Baroda at 8.40%, and secured an additional ₹25 Lakh top-up for clinic expansion. They saved me approximately ₹8.2 Lakhs in interest outflow over the remaining tenure without any running around.",
  },
  {
    id: "loan-3",
    name: "Dr. Arvind & Dr. Rachna Choudhary",
    role: "Villa Purchase Loan (₹1.45 Cr)",
    role_type: "borrower",
    location: "Mahal Road, Jagatpura",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    quote:
      "Doctors with private practice income usually struggle with complex balance sheet scrutiny. The PlotJi loan desk structured our professional receipts and partnered with HDFC Bank under a dedicated medical professional program. Doorstep file pickup, clear title search on the villa, and letter of sanction received within 6 days.",
  },
  {
    id: "loan-4",
    name: "Surendra Mohan Mathur",
    role: "JDA Plot Loan (₹42 L)",
    role_type: "borrower",
    location: "Ramnagariya, Jagatpura",
    rating: 5,
    avatar: "",
    quote:
      "Most commercial banks hesitate to finance vacant plots without immediate construction clauses. PlotJi helped us choose ICICI Bank's Land Loan facility for our 200 sq.yd plot in Ramnagariya, verified legal encumbrances, and got the disbursement executed right on our registry date at Sanganer sub-registrar office.",
  },
  {
    id: "loan-5",
    name: "Gaurav & Neha Maheshwari",
    role: "3 BHK Apartment Loan (₹58 L)",
    role_type: "borrower",
    location: "Sector 4, Malviya Nagar",
    rating: 5,
    avatar: "",
    quote:
      "PlotJi compared quotes from 4 lenders side-by-side. While Axis Bank was quoting 8.65% with ₹15,000 processing fee, PlotJi leveraged their corporate channel to negotiate 8.45% from HDFC with complete processing fee waiver. Completely transparent, honest advisory with zero consultation fee charged to us.",
  },
  {
    id: "loan-6",
    name: "Bhanwar Singh Rathore",
    role: "Senior Co-Applicant Loan (₹35 L)",
    role_type: "borrower",
    location: "Sector 18, Pratap Nagar",
    rating: 5,
    avatar: "",
    quote:
      "Many lenders reject senior citizen co-applicants or reduce tenure drastically. PlotJi mapped our family's combined pension and son's private salary to structure a 20-year comfortable tenure with Punjab National Bank, ensuring monthly EMIs remained well within our budget. Very respectful and knowledgeable team.",
  },
];

export default function HomeLoan() {
  // Calculator Mode: "eligibility" or "emi"
  const [calcMode, setCalcMode] = useState("eligibility");

  // Eligibility Calculator State
  const [income, setIncome] = useState(85000);
  const [existingEmi, setExistingEmi] = useState(10000);
  const [tenureYears, setTenureYears] = useState(20);

  // EMI Calculator State
  const [loanAmount, setLoanAmount] = useState(5000000); // 50 Lakhs
  const [interestRate, setInterestRate] = useState(7.15); // 7.15%
  const [emiTenure, setEmiTenure] = useState(20); // 20 years


  // Reviews Carousel State
  const [reviews] = useState(LOAN_REVIEWS);
  const [reviewSlide, setReviewSlide] = useState(0);
  const [reviewDirection, setReviewDirection] = useState(1);
  const [isReviewHovered, setIsReviewHovered] = useState(false);

  const getReviewPageSize = () => {
    if (typeof window === "undefined") return 3;
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  };

  const [reviewPageSize, setReviewPageSize] = useState(getReviewPageSize);

  useEffect(() => {
    const handleResize = () => {
      const newSize = getReviewPageSize();
      setReviewPageSize((prev) => {
        if (prev !== newSize) {
          setReviewSlide(0);
          return newSize;
        }
        return prev;
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Auto-slide every 6.5s when not hovered
  useEffect(() => {
    if (isReviewHovered) return;
    const pageSize = reviewPageSize || 3;
    const totalReviewPages = Math.max(1, Math.ceil(reviews.length / pageSize));
    if (totalReviewPages <= 1) return;

    const timer = setInterval(() => {
      setReviewDirection(1);
      setReviewSlide((prev) => (prev + 1) % totalReviewPages);
    }, 6500);

    return () => clearInterval(timer);
  }, [isReviewHovered, reviewPageSize, reviews.length]);

  // Dynamic Eligibility Formula (FOIR ~ 55% at 7.15% Interest)
  const eligibleAmount = useMemo(() => {
    const maxMonthlyEmi = Math.max(0, income * 0.55 - existingEmi);
    if (maxMonthlyEmi <= 0) return 0;
    const monthlyRate = 7.15 / (12 * 100);
    const months = tenureYears * 12;
    const factor =
      (Math.pow(1 + monthlyRate, months) - 1) /
      (monthlyRate * Math.pow(1 + monthlyRate, months));
    const pv = maxMonthlyEmi * factor;
    return Math.round(pv / 50000) * 50000;
  }, [income, existingEmi, tenureYears]);

  // Dynamic EMI Calculation
  const { monthlyEmi, totalInterest, totalPayment } = useMemo(() => {
    const p = loanAmount;
    const r = interestRate / 12 / 100;
    const n = emiTenure * 12;
    if (r === 0) {
      return { monthlyEmi: Math.round(p / n), totalInterest: 0, totalPayment: p };
    }
    const emi = Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
    const totPay = emi * n;
    const totInt = totPay - p;
    return { monthlyEmi: emi, totalInterest: totInt, totalPayment: totPay };
  }, [loanAmount, interestRate, emiTenure]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };


  return (
    <div className="bg-[#FAF8F5] text-[#1E293B] min-h-screen overflow-x-hidden">
      {/* 1. HERO SECTION (Aligned with Buy Page) */}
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
                  <span>Home Loans Made Clear.</span>
                  <span>
                    Get The <span className="text-[#FF7A00]">Best Bank Rates.</span>
                  </span>
                </h1>

                {/* Subtext */}
                <p className="text-base sm:text-lg text-[#556980] leading-relaxed font-normal max-w-none whitespace-normal xl:whitespace-nowrap">
                  Transparent loan advisory, multi-bank rate comparison, and doorstep legal verification — <strong className="text-[#0D233A] font-semibold">with zero fees.</strong>
                </p>
              </div>

              {/* Single Unified Feature Card (Sleek Compact Size - Exactly Matching Buy Page) */}
              <div className="bg-white rounded-2xl border border-[#EBE5DE] shadow-[0_2px_8px_rgba(13,35,58,0.04)] overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EBE5DE]">

                  {/* Item 1 */}
                  <div className="py-3 sm:py-3.5 px-3.5 sm:px-4 flex items-center gap-2.5 sm:gap-3 group hover:bg-[#FFFAF6] transition-colors duration-200">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF4EB] to-[#FFE8D6] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-2xs">
                      <Percent className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        Lowest RoI 7.15%*
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        Multi-bank comparison.
                      </p>
                    </div>
                  </div>

                  {/* Item 2 */}
                  <div className="py-3 sm:py-3.5 px-3.5 sm:px-4 flex items-center gap-2.5 sm:gap-3 group hover:bg-[#FFFAF6] transition-colors duration-200">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF4EB] to-[#FFE8D6] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-2xs">
                      <Building2 className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        30+ Partner Banks
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        SBI, HDFC, ICICI, Axis, BOB.
                      </p>
                    </div>
                  </div>

                  {/* Item 3 */}
                  <div className="py-3 sm:py-3.5 px-3.5 sm:px-4 flex items-center gap-2.5 sm:gap-3 group hover:bg-[#FFFAF6] transition-colors duration-200">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#FFF4EB] to-[#FFE8D6] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-2xs">
                      <FileCheck className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        Doorstep KYC
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        Sanction & legal check.
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Bottom Guarantee Banner (Refined Authentic Trust Bar - Darker Border matching Buy Page) */}
              <div className="bg-white border border-[#C5BCAD] rounded-2xl py-3 px-4 sm:px-5 flex items-center gap-3 sm:gap-3.5 shadow-2xs">
                <div className="h-7 w-7 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-[#16A34A] flex items-center justify-center shrink-0 shadow-2xs">
                  <ShieldCheck className="h-4 w-4 stroke-[2.4]" />
                </div>
                <p className="text-xs sm:text-sm md:text-[14.5px] tracking-tight flex items-center flex-wrap gap-y-1">
                  <span className="font-bold text-[#0D233A]">100% unbiased advisory.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">Zero upfront fees.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">No hidden charges.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">Fast-track sanction.</span>
                </p>
              </div>
            </motion.div>

            {/* Right Column: Track Record Column */}
            <div className="lg:col-span-4 lg:pl-8 xl:pl-10 lg:border-l lg:border-[#E8E3DC] self-center">
              <TrackRecordColumn />
            </div>

          </div>
        </div>
      </section>

      {/* 2. BOXES IN BOX — "WHAT’S YOUR LOAN GOAL?" (Matching Buy Page Exactly) */}
      <section id="loan-goals" className="pt-8 sm:pt-10 pb-4 sm:pb-6 w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24">
        <motion.div
          {...fadeUp}
          className="bg-white rounded-[28px] sm:rounded-[36px] border border-[#E5E7EB] py-5 sm:py-5.5 lg:py-6 px-5 sm:px-7 lg:px-8 shadow-[0_10px_35px_rgba(13,35,58,0.06)]"
        >
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            
            {/* Left Header / Pitch */}
            <div className="lg:col-span-4 flex flex-col justify-start pt-3 sm:pt-5 lg:pt-6 space-y-4 px-2 sm:px-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4EB] border border-[#FFE0CC] w-fit">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#FF7A00]">
                  GET STARTED
                </span>
              </div>

              <div>
                <h2 className="font-heading text-3xl sm:text-4xl lg:text-[34px] font-bold text-[#0D233A] leading-tight">
                  What’s Your<br />
                  <span className="text-[#FF7A00]">Loan Goal?</span>
                </h2>
                <div className="w-12 h-1 bg-[#FF7A00] rounded-full mt-3 mb-4" />
                <p className="text-xs sm:text-sm text-[#556980] leading-relaxed max-w-sm">
                  Whether you’re buying a home, financing a plot, or transferring an existing loan, start with clear numbers.
                </p>
              </div>
            </div>

            {/* Right 3 Inner Boxes (Matching Buy Page) */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-5">
              
              {/* Inner Box 1: New Home & Villa */}
              <div
                onClick={() => scrollToSection("loan-calculator-section")}
                className="bg-white rounded-xl sm:rounded-2xl border border-[#EFE8DF] py-7 sm:py-8 px-5 sm:px-6 flex flex-col justify-between items-center text-center shadow-[0_3px_16px_rgba(13,35,58,0.03)] hover:shadow-xl hover:border-[#FFD0B3] transition-all duration-300 cursor-pointer group"
              >
                <div className="flex flex-col items-center w-full">
                  <div className="h-14 w-14 sm:h-15 sm:w-15 rounded-full bg-[#FFF6EE] border border-[#FFE8D6] text-[#FF7A00] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-2xs">
                    <HomeIcon className="h-8 w-8 sm:h-9 sm:w-9 stroke-[1.9]" />
                  </div>
                  <h3 className="font-heading text-xl sm:text-[22px] font-bold text-[#0D233A] leading-tight max-w-[180px] mx-auto text-center">
                    New Home &<br />Villa Loan
                  </h3>
                  <div className="w-6 h-0.5 bg-[#FF7A00] rounded-full my-3.5 mx-auto" />
                  <p className="text-xs sm:text-[13px] text-[#556980] leading-relaxed text-center">
                    Up to 90% funding for ready apartments, independent villas, or builder floors across Jaipur.
                  </p>
                </div>

                <div className="mt-8 w-full rounded-xl border border-[#FF7A00] bg-white py-2.5 px-4 sm:px-4.5 flex items-center justify-between group-hover:bg-[#FFF8F2] transition-colors">
                  <span className="text-xs sm:text-[13.5px] font-bold text-[#FF7A00]">
                    Check Home Loan
                  </span>
                  <div className="h-7 w-7 rounded-lg bg-[#FF7A00] text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
                  </div>
                </div>
              </div>

              {/* Inner Box 2: Plot & Construction Loan */}
              <div
                onClick={() => scrollToSection("loan-calculator-section")}
                className="bg-white rounded-xl sm:rounded-2xl border border-[#EFE8DF] py-7 sm:py-8 px-5 sm:px-6 flex flex-col justify-between items-center text-center shadow-[0_3px_16px_rgba(13,35,58,0.03)] hover:shadow-xl hover:border-[#FFD0B3] transition-all duration-300 cursor-pointer group"
              >
                <div className="flex flex-col items-center w-full">
                  <div className="h-14 w-14 sm:h-15 sm:w-15 rounded-full bg-[#FFF6EE] border border-[#FFE8D6] text-[#FF7A00] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-2xs">
                    <Layers className="h-8 w-8 sm:h-9 sm:w-9 stroke-[1.9]" />
                  </div>
                  <h3 className="font-heading text-xl sm:text-[22px] font-bold text-[#0D233A] leading-tight max-w-[200px] mx-auto text-center">
                    Plot &<br />Construction Loan
                  </h3>
                  <div className="w-6 h-0.5 bg-[#FF7A00] rounded-full my-3.5 mx-auto" />
                  <p className="text-xs sm:text-[13px] text-[#556980] leading-relaxed text-center">
                    Combined plot purchase and home construction loan with fast JDA patta verification.
                  </p>
                </div>

                <div className="mt-8 w-full rounded-xl border border-[#FF7A00] bg-white py-2.5 px-4 sm:px-4.5 flex items-center justify-between group-hover:bg-[#FFF8F2] transition-colors">
                  <span className="text-xs sm:text-[13.5px] font-bold text-[#FF7A00]">
                    Check Plot Loan
                  </span>
                  <div className="h-7 w-7 rounded-lg bg-[#FF7A00] text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
                  </div>
                </div>
              </div>

              {/* Inner Box 3: Balance Transfer & Top-Up */}
              <div
                onClick={() => {
                  window.open(
                    "https://wa.me/918005595460?text=Hey!%20I%20want%20to%20enquire%20about%20Home%20Loan%20Balance%20Transfer%20and%20Top-Up",
                    "_blank"
                  );
                }}
                className="bg-white rounded-xl sm:rounded-2xl border border-[#EFE8DF] py-7 sm:py-8 px-5 sm:px-6 flex flex-col justify-between items-center text-center shadow-[0_3px_16px_rgba(13,35,58,0.03)] hover:shadow-xl hover:border-[#FFD0B3] transition-all duration-300 cursor-pointer group"
              >
                <div className="flex flex-col items-center w-full">
                  <div className="h-14 w-14 sm:h-15 sm:w-15 rounded-full bg-[#FFF6EE] border border-[#FFE8D6] text-[#FF7A00] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-2xs">
                    <Percent className="h-8 w-8 sm:h-9 sm:w-9 stroke-[1.9]" />
                  </div>
                  <h3 className="font-heading text-xl sm:text-[22px] font-bold text-[#0D233A] leading-tight max-w-[180px] mx-auto text-center">
                    Balance Transfer<br />& Top-Up
                  </h3>
                  <div className="w-6 h-0.5 bg-[#FF7A00] rounded-full my-3.5 mx-auto" />
                  <p className="text-xs sm:text-[13px] text-[#556980] leading-relaxed text-center">
                    Reduce RoI by up to 1.25%, lower monthly EMIs, and access instant cash top-up facility.
                  </p>
                </div>

                <div className="mt-8 w-full rounded-xl border border-[#FF7A00] bg-white py-2.5 px-4 sm:px-4.5 flex items-center justify-between group-hover:bg-[#FFF8F2] transition-colors">
                  <span className="text-xs sm:text-[13.5px] font-bold text-[#FF7A00]">
                    Transfer & Save
                  </span>
                  <div className="h-7 w-7 rounded-lg bg-[#FF7A00] text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
                  </div>
                </div>
              </div>

            </div>

          </div>
        </motion.div>
      </section>

      {/* 3. HOW PLOTJI HELPS YOU SECURE THE BEST LOAN (4 PROCESS STEPS - Matching Buy Page Sequence) */}
      <section className="pt-6 sm:pt-8 pb-8 sm:pb-10 md:pb-12 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Subtitle */}
        <div className="text-center max-w-4xl mx-auto mb-6 sm:mb-8">
          <h2 className="font-dm-serif font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[52px] xl:text-[56px] text-[#0D233A] tracking-normal leading-tight whitespace-normal sm:whitespace-nowrap">
            How PlotJi helps you <span className="text-[#FF7600]">secure the best loan</span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#556980] leading-relaxed mt-4 sm:mt-5 max-w-xl mx-auto font-normal">
            A clear, step-by-step approach to help you compare rates, maximize eligible borrowing power, and get fast sanction with zero hidden fees.
          </p>
        </div>

        {/* 4 Process Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative items-stretch">
          {LOAN_PROCESS_STEPS.map((s, i) => (
            <div key={s.step} className="relative flex">
              <motion.div
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.08 }}
                className="w-full bg-white rounded-[24px] sm:rounded-[28px] border border-[#EFE9E1] pt-8 pb-8 sm:pt-9 sm:pb-9 px-5 sm:px-6 flex flex-col items-center text-center shadow-[0_4px_24px_rgba(13,35,58,0.03)] hover:shadow-xl hover:border-[#FFD0B3] transition-all duration-300 group"
              >
                {/* Expanded Peach Circular Container around the logo */}
                <div className="h-28 w-28 sm:h-[116px] sm:w-[116px] rounded-full bg-[#FDF1E5] flex items-center justify-center mb-6 group-hover:scale-105 transition-transform shadow-2xs">
                  <img
                    src={s.image}
                    alt={`${s.titleLine1} ${s.titleLine2}`}
                    className="w-20 h-20 sm:w-[84px] sm:h-[84px] object-contain"
                  />
                </div>

                {/* Step Eyebrow */}
                <span className="font-sans text-sm sm:text-[15px] font-extrabold uppercase tracking-[0.18em] text-[#FF7600] mb-2.5">
                  {s.step}
                </span>

                {/* Title */}
                <h3 className="font-sans text-lg sm:text-[20px] font-bold text-[#0D233A] leading-snug tracking-tight">
                  {s.titleLine1}<br />
                  <span className="text-[#FF7600]">{s.titleLine2}</span>
                </h3>

                {/* Small Orange Dash */}
                <div className="w-6 h-[2px] bg-[#FF7600] rounded-full my-3.5 mx-auto" />

                {/* Description */}
                <p className="font-sans text-[13px] sm:text-[13.5px] text-[#556980] leading-[1.65] text-center max-w-[230px] mx-auto font-normal">
                  {s.desc}
                </p>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. DUAL CALCULATOR + LENDING PARTNER BANKS */}
      <section id="loan-calculator-section" className="py-12 sm:py-16 md:py-20 w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          
          {/* Left Column: Interactive Calculator (Navy Card with Toggle) */}
          <motion.div
            {...fadeUp}
            className="lg:col-span-7 bg-[#0B1E30] text-white rounded-[28px] sm:rounded-3xl p-6 sm:p-9 shadow-xl border border-[#162D42] flex flex-col justify-between"
          >
            <div>
              {/* Header & Calculator Mode Selector */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1E3750]">
                <div>
                  <h3 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    Smart Loan <span className="text-[#FF7A00]">Calculator</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
                    Evaluate your maximum borrowing power or monthly repayment.
                  </p>
                </div>

                {/* Pill Mode Switch */}
                <div className="flex items-center bg-[#102940] p-1 rounded-xl border border-[#204060] self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setCalcMode("eligibility")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      calcMode === "eligibility"
                        ? "bg-[#FF7A00] text-white shadow-xs"
                        : "text-[#94A3B8] hover:text-white"
                    }`}
                  >
                    Eligibility
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalcMode("emi")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      calcMode === "emi"
                        ? "bg-[#FF7A00] text-white shadow-xs"
                        : "text-[#94A3B8] hover:text-white"
                    }`}
                  >
                    Monthly EMI
                  </button>
                </div>
              </div>

              {/* Sliders Form */}
              {calcMode === "eligibility" ? (
                /* ELIGIBILITY SLIDERS */
                <div className="mt-8 space-y-6">
                  {/* Monthly Income */}
                  <div>
                    <div className="flex justify-between items-center text-xs sm:text-sm font-semibold mb-2">
                      <span className="text-[#94A3B8]">Gross Monthly Income</span>
                      <span className="text-white font-bold text-base tabular font-mono">
                        ₹ {income.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <Slider
                      value={[income]}
                      min={25000}
                      max={500000}
                      step={5000}
                      onValueChange={(val) => setIncome(val[0])}
                      className="py-1 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-[#64748B] mt-1.5">
                      <span>₹25,000</span>
                      <span>₹2,50,000</span>
                      <span>₹5,00,000+</span>
                    </div>
                  </div>

                  {/* Existing EMI */}
                  <div>
                    <div className="flex justify-between items-center text-xs sm:text-sm font-semibold mb-2">
                      <span className="text-[#94A3B8]">Existing EMIs & Credit Obligations</span>
                      <span className="text-white font-bold text-base tabular font-mono">
                        ₹ {existingEmi.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <Slider
                      value={[existingEmi]}
                      min={0}
                      max={200000}
                      step={2500}
                      onValueChange={(val) => setExistingEmi(val[0])}
                      className="py-1 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-[#64748B] mt-1.5">
                      <span>₹0 (Zero debt)</span>
                      <span>₹1,00,000</span>
                      <span>₹2,00,000</span>
                    </div>
                  </div>

                  {/* Loan Tenure */}
                  <div>
                    <div className="flex justify-between items-center text-xs sm:text-sm font-semibold mb-2">
                      <span className="text-[#94A3B8]">Desired Loan Tenure</span>
                      <span className="text-white font-bold text-base tabular font-mono">
                        {tenureYears} Years ({tenureYears * 12} months)
                      </span>
                    </div>
                    <Slider
                      value={[tenureYears]}
                      min={5}
                      max={30}
                      step={1}
                      onValueChange={(val) => setTenureYears(val[0])}
                      className="py-1 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-[#64748B] mt-1.5">
                      <span>5 Years</span>
                      <span>15 Years</span>
                      <span>30 Years</span>
                    </div>
                  </div>
                </div>
              ) : (
                /* EMI SLIDERS */
                <div className="mt-8 space-y-6">
                  {/* Loan Amount */}
                  <div>
                    <div className="flex justify-between items-center text-xs sm:text-sm font-semibold mb-2">
                      <span className="text-[#94A3B8]">Required Loan Amount</span>
                      <span className="text-white font-bold text-base tabular font-mono">
                        ₹ {(loanAmount / 100000).toFixed(1)} Lakhs
                      </span>
                    </div>
                    <Slider
                      value={[loanAmount]}
                      min={500000}
                      max={20000000}
                      step={250000}
                      onValueChange={(val) => setLoanAmount(val[0])}
                      className="py-1 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-[#64748B] mt-1.5">
                      <span>₹5 Lakhs</span>
                      <span>₹1 Crore</span>
                      <span>₹2 Crore</span>
                    </div>
                  </div>

                  {/* Interest Rate */}
                  <div>
                    <div className="flex justify-between items-center text-xs sm:text-sm font-semibold mb-2">
                      <span className="text-[#94A3B8]">Expected Interest Rate (% p.a.)</span>
                      <span className="text-white font-bold text-base tabular font-mono">
                        {interestRate}%
                      </span>
                    </div>
                    <Slider
                      value={[interestRate]}
                      min={6.5}
                      max={12.0}
                      step={0.05}
                      onValueChange={(val) => setInterestRate(parseFloat(val[0].toFixed(2)))}
                      className="py-1 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-[#64748B] mt-1.5">
                      <span>7.15%</span>
                      <span>9.5%</span>
                      <span>12.0%</span>
                    </div>
                  </div>

                  {/* EMI Tenure */}
                  <div>
                    <div className="flex justify-between items-center text-xs sm:text-sm font-semibold mb-2">
                      <span className="text-[#94A3B8]">Tenure</span>
                      <span className="text-white font-bold text-base tabular font-mono">
                        {emiTenure} Years ({emiTenure * 12} months)
                      </span>
                    </div>
                    <Slider
                      value={[emiTenure]}
                      min={5}
                      max={30}
                      step={1}
                      onValueChange={(val) => setEmiTenure(val[0])}
                      className="py-1 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-[#64748B] mt-1.5">
                      <span>5 Years</span>
                      <span>20 Years</span>
                      <span>30 Years</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Calculated Result Container */}
            <div className="mt-8 pt-6 border-t border-[#1E3750] relative overflow-hidden bg-gradient-to-r from-[#102940] to-[#143350] rounded-2xl p-5 sm:p-6 border border-[#204060]">
              {calcMode === "eligibility" ? (
                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">
                      Estimated Loan Eligibility
                    </p>
                    <span className="text-[11px] font-bold text-[#10B981] bg-[#10B981]/15 px-2.5 py-0.5 rounded-full border border-[#10B981]/30">
                      Standard FOIR 55%
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between mt-2">
                    <p className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#FF7A00] tracking-tight tabular font-mono">
                      ₹ {eligibleAmount.toLocaleString("en-IN")}*
                    </p>
                    <div className="h-11 w-11 rounded-xl bg-[#FF7A00]/15 border border-[#FF7A00]/30 flex items-center justify-center text-[#FF7A00] shrink-0">
                      <HomeIcon className="h-5 w-5" />
                    </div>
                  </div>
                  <p className="text-xs text-[#94A3B8] mt-2 leading-relaxed">
                    *Approximate eligibility based on standard banking guidelines at ~7.15% p.a. Multi-applicant co-borrower profiles can enhance this amount by up to 40%.
                  </p>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">
                      Monthly EMI Payable
                    </p>
                    <span className="text-[11px] font-bold text-[#FF7A00] bg-[#FF7A00]/15 px-2.5 py-0.5 rounded-full border border-[#FF7A00]/30">
                      {interestRate}% for {emiTenure} Yrs
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between mt-2">
                    <p className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#FF7A00] tracking-tight tabular font-mono">
                      ₹ {monthlyEmi.toLocaleString("en-IN")}<span className="text-lg text-white font-normal">/mo</span>
                    </p>
                    <div className="h-11 w-11 rounded-xl bg-[#FF7A00]/15 border border-[#FF7A00]/30 flex items-center justify-center text-[#FF7A00] shrink-0">
                      <IndianRupee className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-3 mt-3 border-t border-[#1E3750] text-xs">
                    <div>
                      <span className="text-[#94A3B8] block">Total Interest:</span>
                      <span className="text-white font-bold font-mono">₹ {totalInterest.toLocaleString("en-IN")}</span>
                    </div>
                    <div>
                      <span className="text-[#94A3B8] block">Total Payable:</span>
                      <span className="text-white font-bold font-mono">₹ {totalPayment.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Action */}
              <button
                type="button"
                onClick={() => {
                  const amountVal = calcMode === "eligibility" ? `₹ ${(eligibleAmount / 100000).toFixed(1)} Lakhs` : `₹ ${(loanAmount / 100000).toFixed(1)} Lakhs`;
                  window.open(
                    `https://wa.me/918005595460?text=Hey!%20I%20checked%20my%20home%20loan%20details%20on%20PlotJi.%20Requirement:%20${encodeURIComponent(amountVal)}`,
                    "_blank"
                  );
                }}
                className="mt-5 w-full bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-xs sm:text-sm py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Apply for this Loan Offer <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>

          {/* Right Column: Lending Partners & Fast Track Features */}
          <motion.div
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.1 }}
            className="lg:col-span-5 bg-white rounded-[28px] sm:rounded-3xl p-6 sm:p-9 shadow-sm border border-[#E8E3DC] flex flex-col justify-between"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#F0ECE6]">
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0D233A]">
                    Partner Lending Banks
                  </h3>
                  <p className="text-xs text-[#556980] mt-0.5">
                    Direct institutional tie-ups with minimum markup
                  </p>
                </div>
                <div className="h-9 w-9 rounded-xl bg-[#FFF4EB] border border-[#FFE0CC] flex items-center justify-center text-[#FF7A00]">
                  <Building2 className="h-5 w-5" />
                </div>
              </div>

              {/* Banks List with Rate Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PARTNERS.map((p) => (
                  <div
                    key={p.name}
                    className="rounded-2xl border border-[#E8E3DC] bg-[#FAF8F5] p-3.5 flex flex-col justify-between hover:border-[#FF7A00]/50 hover:bg-white transition-all shadow-2xs group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#0D233A]">
                        {p.short}
                      </span>
                      <span className="text-[11px] font-bold text-[#FF7A00] font-mono">
                        {p.rate}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#64748B] mt-2 truncate font-medium">
                      {p.badge}
                    </span>
                  </div>
                ))}
              </div>

              {/* Multi-bank Advantage Highlights */}
              <div className="space-y-2.5 pt-2">
                <div className="flex items-start gap-2.5 text-xs text-[#475569]">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span><strong>Zero processing charges negotiation:</strong> We secure fee waivers on high-ticket loans.</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-[#475569]">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span><strong>Dedicated bank underwriters:</strong> Fast-track technical and title clearance for Jaipur properties.</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-[#475569]">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span><strong>Doorstep executive service:</strong> Documentation and signature coordination at your convenience.</span>
                </div>
              </div>
            </div>

            {/* Bottom Guarantee Pill */}
            <div className="mt-6 p-4 rounded-2xl bg-[#F4EFEA] border border-[#E3DDD4] flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#FFEADC] flex items-center justify-center text-[#FF7A00] shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">
                <strong className="text-[#0D233A]">100% Free Advisory:</strong> We do not charge borrowers any upfront processing fees or commission.
              </p>
            </div>
          </motion.div>

        </div>
      </section>

      {/* 5. LOVED BY BORROWERS (REAL STORIES. REAL SAVINGS. CAROUSEL) */}
      <section className="py-12 sm:py-16 lg:py-20 w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 relative overflow-hidden bg-white border-t border-[#EBE6E0]">
        {/* Subtle Decorative Dot Matrix in top-right */}
        <div
          className="absolute top-4 right-8 w-44 h-44 bg-[radial-gradient(#FF7600_1.5px,transparent_1.5px)] [background-size:16px_16px] opacity-20 pointer-events-none hidden md:block"
          aria-hidden="true"
        />

        {/* Section Header (Center-Aligned like Buy, Sell, Rent) */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10 relative z-10">
          <span className="font-sans text-xs sm:text-[13px] font-bold uppercase tracking-[0.2em] text-[#FF7600] block">
            WHAT OUR BORROWERS SAY
          </span>
          <div className="w-14 sm:w-16 h-[2.5px] bg-[#FF7600] mx-auto mt-2.5 mb-4 rounded-full" />
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-[#0D233A] tracking-tight">
            Real Stories. <span className="text-[#FF7600]">Real Savings.</span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#556980] mt-3.5 max-w-xl mx-auto font-normal leading-relaxed">
            From JDA plot construction loans to multi-crore villa transfers, see how Jaipur home buyers save time, interest, and processing fees with PlotJi.
          </p>
        </div>

        {/* Testimonials Viewport with Framer Motion Sliding Animation */}
        <div
          className="relative max-w-[1400px] mx-auto z-10"
          onMouseEnter={() => setIsReviewHovered(true)}
          onMouseLeave={() => setIsReviewHovered(false)}
        >
          {(() => {
            const pageSize = reviewPageSize || 3;
            const totalReviewPages = Math.max(1, Math.ceil(reviews.length / pageSize));
            const currentReviewPage = Math.min(reviewSlide, totalReviewPages - 1);
            const startIdx = currentReviewPage * pageSize;
            const currentReviews = reviews.slice(startIdx, startIdx + pageSize);

            const handlePageChange = (newPage, dir) => {
              setReviewDirection(dir);
              setReviewSlide(newPage);
            };

            return (
              <>
                <div className="overflow-hidden min-h-[360px] sm:min-h-[380px] flex items-stretch">
                  <AnimatePresence initial={false} custom={reviewDirection} mode="wait">
                    <motion.div
                      key={currentReviewPage}
                      custom={reviewDirection}
                      variants={reviewSlideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch"
                    >
                      {currentReviews.map((r) => (
                        <div
                          key={r.id}
                          className="bg-[#FAF8F5] rounded-3xl p-6 sm:p-7 md:p-8 border border-[#EFE9E1] flex flex-col justify-between shadow-[0_4px_20px_rgba(13,35,58,0.03)] hover:shadow-lg hover:border-[#FFD0B3] transition-all duration-300 relative group"
                        >
                          <div>
                            {/* Orange Quotation Icon Badge */}
                            <div className="h-10 w-10 rounded-full bg-[#FFF4EB] border border-[#FFE0CC] flex items-center justify-center text-[#FF7600] mb-5 shadow-2xs group-hover:scale-105 transition-transform">
                              <span className="font-serif text-xl font-bold leading-none">“</span>
                            </div>

                            {/* 5 Stars */}
                            <div className="flex items-center gap-1 mb-4">
                              {[...Array(r.rating || 5)].map((_, idx) => (
                                <Star
                                  key={idx}
                                  className="h-4 w-4 fill-[#FF7600] text-[#FF7600]"
                                />
                              ))}
                            </div>

                            {/* Review Text */}
                            <p className="font-sans text-[13.5px] sm:text-[14px] text-[#334155] leading-relaxed italic mb-6">
                              "{r.quote}"
                            </p>
                          </div>

                          {/* Reviewer Meta */}
                          <div className="pt-4 border-t border-[#EAE3D9] flex items-center gap-3.5">
                            {r.avatar ? (
                              <img
                                src={r.avatar}
                                alt={r.name}
                                className="h-11 w-11 rounded-full object-cover border border-[#FFE0CC] shrink-0"
                              />
                            ) : (
                              <div className="h-11 w-11 rounded-full bg-gradient-to-br from-[#0D233A] to-[#1E3A5F] text-white font-bold text-xs flex items-center justify-center shrink-0 border border-[#CBD5E1] shadow-2xs tracking-wider">
                                {getInitials(r.name)}
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <h4 className="font-heading text-sm font-bold text-[#0D233A] truncate">
                                {r.name}
                              </h4>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-xs text-[#556980]">
                                <span className="font-medium text-[#FF7600] flex items-center gap-1">
                                  <Percent className="h-3 w-3" />
                                  {r.role}
                                </span>
                                {r.location && (
                                  <>
                                    <span className="text-[#CBD5E1]">•</span>
                                    <span className="flex items-center gap-1 text-[#64748B]">
                                      <MapPin className="h-3 w-3 text-[#FF7600]" />
                                      {r.location}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Left Arrow Button */}
                <button
                  type="button"
                  onClick={() => {
                    const prevP = currentReviewPage <= 0 ? totalReviewPages - 1 : currentReviewPage - 1;
                    handlePageChange(prevP, -1);
                  }}
                  aria-label="Previous Reviews"
                  className="absolute -left-3 sm:-left-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-[#E2D8CC] shadow-md hover:bg-[#FF7600] hover:text-white hover:border-[#FF7600] text-[#0D233A] flex items-center justify-center transition-all cursor-pointer z-10 group"
                >
                  <ChevronLeft className="h-5 w-5 group-hover:-translate-x-0.5 transition-transform" />
                </button>

                {/* Right Arrow Button */}
                <button
                  type="button"
                  onClick={() => {
                    const nextP = currentReviewPage >= totalReviewPages - 1 ? 0 : currentReviewPage + 1;
                    handlePageChange(nextP, 1);
                  }}
                  aria-label="Next Reviews"
                  className="absolute -right-3 sm:-right-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-[#E2D8CC] shadow-md hover:bg-[#FF7600] hover:text-white hover:border-[#FF7600] text-[#0D233A] flex items-center justify-center transition-all cursor-pointer z-10 group"
                >
                  <ChevronRight className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
                </button>

                {/* Pagination Dots */}
                <div className="flex items-center justify-center gap-2 mt-8 sm:mt-10">
                  {Array.from({ length: totalReviewPages }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        const dir = idx >= currentReviewPage ? 1 : -1;
                        handlePageChange(idx, dir);
                      }}
                      aria-label={`Go to page ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                        currentReviewPage === idx
                          ? "w-8 bg-[#FF7600]"
                          : "w-2.5 bg-[#FFD0B3] hover:bg-[#FFB480]"
                      }`}
                    />
                  ))}
                </div>
              </>
            );
          })()}
        </div>
      </section>



      {/* 7. CALL TO ACTION BANNER ("Let’s make home loans simpler.") */}
      <section className="w-full bg-[#081B2E] border-t border-[#122B45] relative overflow-hidden py-9 sm:py-11 lg:py-12 mt-8 sm:mt-12">
        <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-20 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 lg:gap-14">
            {/* Headline & Subtext Block */}
            <motion.div {...fadeUp} className="max-w-xl shrink-0">
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl xl:text-[42px] font-bold text-white tracking-tight leading-tight flex flex-col gap-0.5 sm:gap-1">
                <span>Let’s make</span>
                <span><span className="text-[#FF7A00]">home loans</span> simpler.</span>
              </h2>
              
              {/* Sleek Orange Dash */}
              <div className="w-12 sm:w-14 h-1 bg-[#FF7A00] rounded-full my-3.5" />

              <p className="text-sm sm:text-base text-[#A2B5CA] leading-relaxed max-w-md font-normal">
                Multi-bank rate comparison, zero upfront charges, and dedicated support from application to final disbursement.
              </p>
            </motion.div>

            {/* Right CTA Block */}
            <div className="flex flex-col sm:flex-row lg:items-center gap-6 sm:gap-8 lg:gap-10 shrink-0 w-full sm:w-auto">
              <div className="hidden lg:block w-px h-32 bg-[#183656] self-center shrink-0" />

              <motion.div
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: 0.1 }}
                className="shrink-0 flex flex-col items-start gap-3.5 lg:pl-6 xl:pl-8 w-full sm:w-auto"
              >
                <div>
                  <h3 className="text-xl sm:text-2xl lg:text-[25px] font-bold text-white tracking-tight leading-snug">
                    Have questions <span className="text-[#FF7A00]">or need advice?</span>
                  </h3>
                  <p className="text-base sm:text-[17px] text-[#B8CEE8] mt-1 font-normal">
                    Connect with our loan desk on WhatsApp
                  </p>
                </div>
                
                <a
                  href="https://wa.me/918005595460?text=Hey!%20I%20want%20to%20check%20home%20loan%20rates%20and%20eligibility"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold px-9 sm:px-11 py-4 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-orange-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all text-base sm:text-lg tracking-wide whitespace-nowrap"
                >
                  <MessageCircle className="h-5 w-5" />
                  WhatsApp Loan Desk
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
