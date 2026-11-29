import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { api, fmtINR, fmtNum, resolveUploadUrl } from "@/lib/api";
import { MOCK_PROPERTIES } from "@/data/mockData";
import { getPropertyAreaLabel, getPropertyLocation, getPropertyUnitNumber, getPropertyUnitPriceLabel } from "@/lib/property";
import { submitLead } from "@/lib/leadService";
import {
  ArrowRight,
  Phone,
  Search,
  BarChart3,
  ShieldCheck,
  UserCheck,
  Building2,
  Target,
  FileCheck2,
  Handshake,
  TrendingUp,
  MapPin,
  Users,
  Award,
  CheckCircle2,
  Calendar,
  Home,
  MessageCircle,
  Star,
  ChevronLeft,
  ChevronRight,
  Quote,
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
  if (!name) return "TP";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

// 4 Buying Process Steps
const BUY_PROCESS_STEPS = [
  {
    step: "STEP 1",
    titleLine1: "Understand",
    titleLine2: "Your Needs",
    desc: "Requirements are carefully understood to find a property that truly fits your goals and preferences.",
    image: "/assets/process-steps/step1.png",
  },
  {
    step: "STEP 2",
    titleLine1: "Explore & Find",
    titleLine2: "Best Deals",
    desc: "Market analysis is done to find under-priced and quality properties that offer the best value.",
    image: "/assets/process-steps/step2.png",
  },
  {
    step: "STEP 3",
    titleLine1: "Guide &",
    titleLine2: "Shortlist",
    desc: "Expert guidance helps shortlist the most suitable properties that match your needs and budget.",
    image: "/assets/process-steps/step3.png",
  },
  {
    step: "STEP 4",
    titleLine1: "Negotiate &",
    titleLine2: "Close the Deal",
    desc: "Best price is negotiated, documents are verified, and the deal is closed smoothly and securely.",
    image: "/assets/process-steps/step4.png",
  },
];

// 5 Key Locations
const LOCATIONS = [
  {
    name: "Jagatpura",
    sub: "High residential demand\nExcellent connectivity",
    image: "/images/jagatpura.webp",
    link: "/areas/jagatpura",
  },
  {
    name: "Malviya Nagar",
    sub: "Mature neighborhood\nStrong rental demand",
    image: "/images/malviya-nagar.jpg",
    link: "/areas/malviya-nagar",
  },
  {
    name: "Pratap Nagar",
    sub: "Rapidly developing area\nGreat investment potential",
    image: "/images/pratap-nagar.jpg",
    link: "/areas/mahal-road-jagatpura-extension",
  },
  {
    name: "Vaishali Nagar",
    sub: "Well-planned locality\nGrowing infrastructure",
    image: "/images/vaishali-nagar.jpg",
    link: "/areas",
  },
  {
    name: "C-Scheme",
    sub: "Prime commercial hub\nHigh rental yields",
    image: "/images/c-scheme.jpg",
    link: "/areas",
  },
];

// 6 Authentic Jagatpura / Pratap Nagar / Malviya Nagar Buyer Reviews
const BUY_REVIEWS = [
  {
    id: "buy-1",
    name: "Devendra & Sunita Khandelwal",
    role: "Residential Plot Buyer (250 sq.yd)",
    role_type: "buyer",
    location: "Nilay Kunj, Jagatpura",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    quote:
      "Finding a genuine 250 sq.yd JDA-approved plot in Nilay Kunj without boundary disputes or double-registry risks was our biggest fear. PlotJi physically verified the 90A conversion records, cross-checked the layout plan with the JDA zonal office, and ensured the 40-ft road frontage was undisputed. They arranged our registry at the Sanganer sub-registrar office in 45 minutes with complete banking channel transparency. Exceptional local diligence.",
  },
  {
    id: "buy-2",
    name: "Hemant Choudhary",
    role: "Luxury Villa Buyer (4 BHK)",
    role_type: "buyer",
    location: "Mahal Road, Jagatpura",
    rating: 5,
    avatar: "",
    quote:
      "Most brokers on Mahal Road only push high-commission builder stock with poor construction quality. PlotJi did a structural and legal walkthrough of four independent duplexes, verified the RERA filings, water line permissions, and past drainage records during monsoon. We closed on a 4 BHK gated villa at ₹1.45 Cr with a pre-approved SBI home loan they expedited in 9 days.",
  },
  {
    id: "buy-3",
    name: "Priyanka & Amit Sharma",
    role: "Gated Apartment Buyer (3 BHK)",
    role_type: "buyer",
    location: "Ramnagariya, Jagatpura",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    quote:
      "Being an IT professional commuting to Sitapura, I needed a ready 3 BHK near Bombay Hospital with clear occupancy certificate (OC). PlotJi saved us from a semi-legal project where the builder had exceeded permissible FAR. They guided us to a reputed gated society in Ramnagariya with club amenities, negotiated ₹3.5 Lakhs off the builder's asking price, and handled paperwork flawlessly.",
  },
  {
    id: "buy-4",
    name: "Harish Chandra Gupta (Retd. PWD)",
    role: "Plot & Construction Buyer",
    role_type: "buyer",
    location: "Sector 18, Pratap Nagar",
    rating: 5,
    avatar: "",
    quote:
      "Having worked in civil engineering, I know how easily buyers get cheated on setbacks, soil compactness, and sewer lines. PlotJi provided verified chain-of-title documents dating back 25 years for a corner plot in Pratap Nagar Sector 18. Their pricing was strictly pegged to authentic circle rate benchmarks rather than inflated local broker quotes.",
  },
  {
    id: "buy-5",
    name: "Dr. Alok Mathur",
    role: "Commercial Asset Buyer",
    role_type: "investor",
    location: "Calgiri Marg, Malviya Nagar",
    rating: 5,
    avatar: "",
    quote:
      "Securing high-yield commercial space near Calgiri Hospital required deep due diligence on parking norms and rental yield stability. PlotJi presented transaction data for Malviya Nagar Sector 4, negotiated directly with the original title-holder, and verified commercial electricity loads. Their institutional approach is miles ahead of typical Jaipur real estate brokers.",
  },
  {
    id: "buy-6",
    name: "Vikramaditya Singh Rathore",
    role: "Township Plot Buyer",
    role_type: "buyer",
    location: "Model Town, Jagatpura",
    rating: 5,
    avatar: "",
    quote:
      "Acquiring a south-east facing residential plot in Model Town Jagatpura was smooth because PlotJi handled demarcation, verified the JDA Patta, and ensured the property had zero encumbrances with our bank's legal counsel. They don't indulge in sweet-talking or false urgency — only verified facts and transparent registry assistance.",
  },
];

export default function Buy() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("buyer"); // "buyer" or "investor"
  const [properties, setProperties] = useState(MOCK_PROPERTIES.slice(0, 4));
  const [reviews] = useState(BUY_REVIEWS);
  const [reviewSlide, setReviewSlide] = useState(0);
  const [reviewDirection, setReviewDirection] = useState(1);

  const getReviewPageSize = () => {
    if (typeof window === "undefined") return 3;
    if (window.innerWidth >= 1024) return 3; // Desktop (3 reviews)
    if (window.innerWidth >= 640) return 2;  // Tablet (2 reviews)
    return 1;                                // Mobile (1 review)
  };

  const [reviewPageSize, setReviewPageSize] = useState(getReviewPageSize);

  useEffect(() => {
    const handleResize = () => {
      const newSize = getReviewPageSize();
      setReviewPageSize((prev) => {
        if (prev !== newSize) {
          setReviewSlide(0); // Cleanly reset to first page on breakpoint shift
          return newSize;
        }
        return prev;
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (
      location.hash === "#property-goals" ||
      location.hash === "#property-goal" ||
      location.hash === "#get-started" ||
      location.hash === "#goals"
    ) {
      const scrollToSection = () => {
        const el = document.getElementById("property-goals");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      };
      const timer1 = setTimeout(scrollToSection, 100);
      const timer2 = setTimeout(scrollToSection, 350);
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [location]);

  useEffect(() => {
    api
      .get("/properties")
      .then((res) => {
        if (res.data && res.data.length > 0) {
          const featured = res.data.filter((p) => p.featured);
          setProperties(
            featured.length >= 4 ? featured.slice(0, 4) : res.data.slice(0, 4)
          );
        }
      })
      .catch(() => {
        setProperties(MOCK_PROPERTIES.slice(0, 4));
      });
  }, []);

  // Buyer Form
  const [buyerForm, setBuyerForm] = useState({
    name: "",
    phone: "",
    propertyType: "Residential Plot",
    area: "Jagatpura",
    budget: "₹50 L – ₹1 Cr",
    timeline: "Immediate (Within 3 months)",
    message: "",
  });

  // Investor Form
  const [investorForm, setInvestorForm] = useState({
    name: "",
    phone: "",
    investmentType: "High-Growth Plotted Land",
    area: "Mahal Road & Jagatpura",
    budget: "₹1 Cr – ₹3 Cr",
    targetReturn: "18%+ IRR",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const scrollToForm = (tabName) => {
    setActiveTab(tabName);
    const el = document.getElementById("buyer-inquiry-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleBuyerSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!buyerForm.name.trim() || !buyerForm.phone.trim()) {
      toast.error("Please enter your name and phone number.");
      return;
    }
    setSubmitting(true);
    try {
      await submitLead({
        name: buyerForm.name,
        phone: buyerForm.phone,
        category: `Buy a Property: ${buyerForm.propertyType} in ${buyerForm.area}`,
        budget: buyerForm.budget,
        message: `Buyer Requirement: ${buyerForm.propertyType} in ${buyerForm.area}. Budget: ${buyerForm.budget}. Timeline: ${buyerForm.timeline}. Details: ${buyerForm.message || "N/A"}`,
        source_page: "/buy",
      });
      toast.success("Thank you! Our Jaipur property specialist will send curated options shortly.");
      setBuyerForm({
        name: "",
        phone: "",
        propertyType: "Residential Plot",
        area: "Jagatpura",
        budget: "₹50 L – ₹1 Cr",
        timeline: "Immediate (Within 3 months)",
        message: "",
      });
    } catch (err) {
      toast.error("Could not submit request. Please call +91 80055 95460.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleInvestorSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!investorForm.name.trim() || !investorForm.phone.trim()) {
      toast.error("Please enter your name and phone number.");
      return;
    }
    setSubmitting(true);
    try {
      await submitLead({
        name: investorForm.name,
        phone: investorForm.phone,
        category: `Invest in Real Estate: ${investorForm.investmentType} in ${investorForm.area}`,
        budget: investorForm.budget,
        message: `Investor Requirement: ${investorForm.investmentType} in ${investorForm.area}. Budget: ${investorForm.budget}. Target: ${investorForm.targetReturn}. Note: ${investorForm.message || "N/A"}`,
        source_page: "/buy",
      });
      toast.success("Thank you! Our investment desk will present verified, high-yield opportunities.");
      setInvestorForm({
        name: "",
        phone: "",
        investmentType: "High-Growth Plotted Land",
        area: "Mahal Road & Jagatpura",
        budget: "₹1 Cr – ₹3 Cr",
        targetReturn: "18%+ IRR",
        message: "",
      });
    } catch (err) {
      toast.error("Could not submit enquiry. Please call +91 80055 95460.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F5] text-[#1E293B] min-h-screen overflow-x-hidden">
      {/* 1. HERO SECTION ("Right Property Starts with Right Advice.") */}
      <section className="py-6 sm:py-8 lg:py-10 bg-gradient-to-b from-[#FBF9F6] via-[#F8F5F0] to-[#FAF8F5]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
            
            {/* Left Column: Heading, Subtext, 3 Cards & Guarantee Bar (Expanded Width) */}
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
                  <span>Right Property</span>
                  <span>
                    Starts with <span className="text-[#FF7A00]">Right Advice.</span>
                  </span>
                </h1>

                {/* Subtext */}
                <p className="text-base sm:text-lg text-[#556980] leading-relaxed font-normal max-w-none whitespace-normal xl:whitespace-nowrap">
                  In-depth research, local expertise and honest guidance to help you make <strong className="text-[#0D233A] font-semibold">confident property decisions.</strong>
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

              {/* Bottom Guarantee Banner (Refined Authentic Trust Bar - Darker Border, No Tag) */}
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

            {/* Right Column: Trusted by Hundreds & 3 Big Stats — Redesigned */}
            <motion.div
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.1 }}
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

      {/* 2. WHAT BRINGS YOU HERE TODAY? (BOXES IN BOX) */}
      <section id="property-goals" className="pt-8 sm:pt-10 pb-4 sm:pb-6 w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24">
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
                  <span className="text-[#FF7A00]">Property Goal?</span>
                </h2>
                <div className="w-12 h-1 bg-[#FF7A00] rounded-full mt-3 mb-4" />
                <p className="text-xs sm:text-sm text-[#556980] leading-relaxed max-w-sm">
                  Whether you’re buying, investing, or exploring, start with the right information.
                </p>
              </div>
            </div>

            {/* Right 3 Inner Boxes (Left-aligned, subtle borders, smooth rounded corners) */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-5">
              
              {/* Inner Box 1: End User */}
              <div
                onClick={() => navigate("/buy/preferences")}
                className="bg-white rounded-xl sm:rounded-2xl border border-[#EFE8DF] py-7 sm:py-8 px-5 sm:px-6 flex flex-col justify-between items-center text-center shadow-[0_3px_16px_rgba(13,35,58,0.03)] hover:shadow-xl hover:border-[#FFD0B3] transition-all duration-300 cursor-pointer group"
              >
                <div className="flex flex-col items-center w-full">
                  <div className="h-14 w-14 sm:h-15 sm:w-15 rounded-full bg-[#FFF6EE] border border-[#FFE8D6] text-[#FF7A00] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-2xs">
                    <Home className="h-8 w-8 sm:h-9 sm:w-9 stroke-[1.9]" />
                  </div>
                  <h3 className="font-heading text-xl sm:text-[22px] font-bold text-[#0D233A] leading-tight max-w-[180px] mx-auto text-center">
                    I am an<br />End User
                  </h3>
                  <div className="w-6 h-0.5 bg-[#FF7A00] rounded-full my-3.5 mx-auto" />
                  <p className="text-xs sm:text-[13px] text-[#556980] leading-relaxed text-center">
                    Explore apartments, villas, plots, shops and other commercial spaces that fit your needs.
                  </p>
                </div>

                <div className="mt-8 w-full rounded-xl border border-[#FF7A00] bg-white py-2.5 px-4 sm:px-4.5 flex items-center justify-between group-hover:bg-[#FFF8F2] transition-colors">
                  <span className="text-xs sm:text-[13.5px] font-bold text-[#FF7A00]">
                    Find My Home
                  </span>
                  <div className="h-7 w-7 rounded-lg bg-[#FF7A00] text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
                  </div>
                </div>
              </div>

              {/* Inner Box 2: Investor */}
              <div
                onClick={() => navigate("/invest/preferences")}
                className="bg-white rounded-xl sm:rounded-2xl border border-[#EFE8DF] py-7 sm:py-8 px-5 sm:px-6 flex flex-col justify-between items-center text-center shadow-[0_3px_16px_rgba(13,35,58,0.03)] hover:shadow-xl hover:border-[#FFD0B3] transition-all duration-300 cursor-pointer group"
              >
                <div className="flex flex-col items-center w-full">
                  <div className="h-14 w-14 sm:h-15 sm:w-15 rounded-full bg-[#FFF6EE] border border-[#FFE8D6] text-[#FF7A00] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-2xs">
                    <TrendingUp className="h-8 w-8 sm:h-9 sm:w-9 stroke-[1.9]" />
                  </div>
                  <h3 className="font-heading text-xl sm:text-[22px] font-bold text-[#0D233A] leading-tight max-w-[200px] mx-auto text-center">
                    I want to invest in<br />Real Estate
                  </h3>
                  <div className="w-6 h-0.5 bg-[#FF7A00] rounded-full my-3.5 mx-auto" />
                  <p className="text-xs sm:text-[13px] text-[#556980] leading-relaxed text-center">
                    Real estate opportunities for rental income, value creation and long-term growth.
                  </p>
                </div>

                <div className="mt-8 w-full rounded-xl border border-[#FF7A00] bg-white py-2.5 px-4 sm:px-4.5 flex items-center justify-between group-hover:bg-[#FFF8F2] transition-colors">
                  <span className="text-xs sm:text-[13.5px] font-bold text-[#FF7A00]">
                    Explore Investment
                  </span>
                  <div className="h-7 w-7 rounded-lg bg-[#FF7A00] text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
                  </div>
                </div>
              </div>

              {/* Inner Box 3: Browse All */}
              <div
                onClick={() => navigate("/opportunities")}
                className="bg-white rounded-xl sm:rounded-2xl border border-[#EFE8DF] py-7 sm:py-8 px-5 sm:px-6 flex flex-col justify-between items-center text-center shadow-[0_3px_16px_rgba(13,35,58,0.03)] hover:shadow-xl hover:border-[#FFD0B3] transition-all duration-300 cursor-pointer group"
              >
                <div className="flex flex-col items-center w-full">
                  <div className="h-14 w-14 sm:h-15 sm:w-15 rounded-full bg-[#FFF6EE] border border-[#FFE8D6] text-[#FF7A00] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-2xs">
                    <Building2 className="h-8 w-8 sm:h-9 sm:w-9 stroke-[1.9]" />
                  </div>
                  <h3 className="font-heading text-xl sm:text-[22px] font-bold text-[#0D233A] leading-tight max-w-[180px] mx-auto text-center">
                    Browse All<br />Properties
                  </h3>
                  <div className="w-6 h-0.5 bg-[#FF7A00] rounded-full my-3.5 mx-auto" />
                  <p className="text-xs sm:text-[13px] text-[#556980] leading-relaxed text-center">
                    Browse homes, plots and commercial properties listed on PlotJi.
                  </p>
                </div>

                <div className="mt-8 w-full rounded-xl border border-[#FF7A00] bg-white py-2.5 px-4 sm:px-4.5 flex items-center justify-between group-hover:bg-[#FFF8F2] transition-colors">
                  <span className="text-xs sm:text-[13.5px] font-bold text-[#FF7A00]">
                    View All Listings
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


      {/* 4. HOW PLOTJI HELPS YOU BUY BETTER (4 STEPS) */}
      <section className="pt-6 sm:pt-8 pb-8 sm:pb-10 md:pb-12 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Subtitle */}
        <div className="text-center max-w-4xl mx-auto mb-4 sm:mb-5">
          <h2 className="font-dm-serif font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[52px] xl:text-[56px] text-[#0D233A] tracking-normal leading-tight whitespace-normal sm:whitespace-nowrap">
            How PlotJi helps you <span className="text-[#FF7600]">buy better</span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#556980] leading-relaxed mt-4 sm:mt-5 max-w-xl mx-auto font-normal">
            A clear, step-by-step approach to help you find the right property<br className="hidden sm:inline" /> at the right price and close the deal with confidence.
          </p>
        </div>

        {/* 4 Process Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative items-stretch">
          {BUY_PROCESS_STEPS.map((s, i) => (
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

                {/* Title (2 lines with #FF7600 orange accent) */}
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

      {/* 5. LOCATIONS WE FOCUS ON / Key Locations. */}
      <section className="py-10 sm:py-14 lg:py-16 bg-white border-y border-[#EBE6E0]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
                LOCATIONS WE FOCUS ON
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0D233A] mt-1">
                Key Locations.
              </h2>
            </div>
            <Link
              to="/areas"
              className="inline-flex items-center text-sm font-bold text-[#FF7A00] hover:text-[#E56E00] transition-colors gap-1 group shrink-0"
            >
              View All Locations
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* 5 Location Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {LOCATIONS.map((loc, i) => (
              <motion.div
                key={loc.name}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.06 }}
                className="bg-[#FAF8F5] rounded-2xl overflow-hidden border border-[#E8E3DC] shadow-2xs hover:shadow-lg transition-all group flex flex-col min-h-[320px]"
              >
                {/* Location Image */}
                <div className="h-44 sm:h-48 overflow-hidden relative">
                  <img
                    src={loc.image}
                    alt={loc.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                </div>

                {/* Location Details */}
                <div className="p-5 flex flex-col justify-between flex-1 space-y-4">
                  <div>
                    <h4 className="font-heading text-base font-bold text-[#0D233A]">
                      {loc.name}
                    </h4>
                    <p className="text-xs text-[#64748B] mt-1.5 whitespace-pre-line leading-relaxed">
                      {loc.sub}
                    </p>
                  </div>

                  <Link
                    to={loc.link}
                    className="inline-flex items-center text-xs font-bold text-[#FF7A00] hover:text-[#E56E00] pt-1 group-hover:underline gap-1"
                  >
                    Explore Area <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FEATURED OPPORTUNITIES / Curated Opportunities for Smart Investors */}
      <section className="py-10 sm:py-14 lg:py-16 w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
              FEATURED OPPORTUNITIES
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0D233A] mt-1">
              Curated Opportunities for Smart Investors
            </h2>
          </div>
          <Link
            to="/opportunities"
            className="inline-flex items-center text-sm font-bold text-[#FF7A00] hover:text-[#E56E00] transition-colors gap-1 group shrink-0"
          >
            View All Projects
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 4 Opportunity Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {properties.map((p, i) => (
            <motion.div
              key={p.id || p.slug}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.07 }}
            >
              <Link
                to={`/opportunities/${p.slug}`}
                className="block h-full focus:outline-none"
                data-testid={`opportunity-card-${p.slug}`}
              >
                <Card className="card-premium card-hover border border-[#E8E3DC] rounded-2xl overflow-hidden h-full flex flex-col justify-between bg-white shadow-xs hover:shadow-md transition-all">
                  <div>
                    <div className="h-52 overflow-hidden relative">
                      <img
                        src={resolveUploadUrl(p.cover_image || p.images?.[0])}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute top-3 left-3 flex gap-2">
                        <Badge className="bg-white/95 text-[#0D3B66] hover:bg-white font-bold text-xs">
                          {p.property_type || "Plot"}
                        </Badge>
                        {p.featured && (
                          <Badge className="bg-[#FF7A00] text-white hover:bg-[#FF7A00] text-xs">
                            Featured
                          </Badge>
                        )}
                      </div>
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-heading text-lg font-bold text-[#0D233A] leading-snug line-clamp-2">
                        {p.title}
                      </h3>
                      <p className="flex items-center gap-1.5 text-xs text-[#64748B] mt-1.5 line-clamp-1">
                        <MapPin className="h-3.5 w-3.5 text-[#FF7A00] shrink-0" />
                        {getPropertyUnitNumber(p) ? `${getPropertyUnitNumber(p)}, ` : ""}
                        {getPropertyLocation(p)}
                      </p>
                      <div className="mt-4 grid grid-cols-3 gap-2 text-xs border-t border-[#F0ECE6] pt-3 text-center">
                        <div>
                          <p className="font-bold text-[#FF7A00] tabular text-sm">
                            {fmtINR(p.price)}
                          </p>
                          <p className="text-[10px] text-[#64748B]">price</p>
                        </div>
                        <div className="border-l border-[#F0ECE6]">
                          <p className="font-bold text-[#0D233A] tabular text-sm">
                            {getPropertyUnitPriceLabel(p)}
                          </p>
                          <p className="text-[10px] text-[#64748B]">per unit</p>
                        </div>
                        <div className="border-l border-[#F0ECE6]">
                          <p className="font-bold text-[#0D233A] text-sm truncate">
                            {getPropertyAreaLabel(p)}
                          </p>
                          <p className="text-[10px] text-[#64748B]">area</p>
                        </div>
                      </div>
                    </CardContent>
                  </div>
                  <div className="p-5 pt-0">
                    <p className="text-xs text-[#64748B] line-clamp-2">
                      {p.description}
                    </p>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 7. WHAT OUR BUYERS SAY (REAL STORIES. REAL CONFIDENCE. CAROUSEL) */}
      <section className="py-10 sm:py-14 lg:py-16 w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 relative overflow-hidden bg-white border-t border-[#EBE6E0]">
        {/* Subtle Decorative Dot Matrix in top-right */}
        <div
          className="absolute top-4 right-8 w-44 h-44 bg-[radial-gradient(#FF7600_1.5px,transparent_1.5px)] [background-size:16px_16px] opacity-20 pointer-events-none hidden md:block"
          aria-hidden="true"
        />

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10 relative z-10">
          <span className="font-sans text-xs sm:text-[13px] font-bold uppercase tracking-[0.2em] text-[#FF7600] block">
            WHAT OUR BUYERS SAY
          </span>
          <div className="w-14 sm:w-16 h-[2.5px] bg-[#FF7600] mx-auto mt-2.5 mb-4 rounded-full" />
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-[#0D233A] tracking-tight">
            Real Stories. <span className="text-[#FF7600]">Real Confidence.</span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#556980] mt-3.5 max-w-xl mx-auto font-normal leading-relaxed">
            Trusted by home buyers, families, and investors across Jagatpura, Malviya Nagar & Pratap Nagar who bought with complete confidence through PlotJi.
          </p>
        </div>

        {/* Reviews Carousel Wrapper */}
        <div className="relative max-w-[1400px] mx-auto">
          {(() => {
            const pageSize = reviewPageSize || 3;
            const totalReviewPages = Math.max(1, Math.ceil(reviews.length / pageSize));
            const currentReviewPage = Math.min(reviewSlide, totalReviewPages - 1);
            const visibleReviews = reviews.slice(
              currentReviewPage * pageSize,
              currentReviewPage * pageSize + pageSize
            );

            const handlePageChange = (newPage, dir) => {
              setReviewDirection(dir);
              setReviewSlide(newPage);
            };

            return (
              <>
                {/* Outer Grid / Viewport with AnimatePresence */}
                <div className="overflow-hidden px-1 py-1">
                  <AnimatePresence mode="wait" custom={reviewDirection}>
                    <motion.div
                      key={`${currentReviewPage}-${pageSize}`}
                      custom={reviewDirection}
                      variants={reviewSlideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className={`grid gap-6 sm:gap-7 mx-auto ${
                        pageSize === 3
                          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-[1400px]"
                          : pageSize === 2
                          ? "grid-cols-1 sm:grid-cols-2 max-w-4xl"
                          : "grid-cols-1 max-w-lg"
                      }`}
                    >
                      {visibleReviews.map((r, i) => (
                        <div
                          key={r.id || r.name}
                          className="bg-white rounded-[24px] sm:rounded-[28px] border border-[#EFE9E1] border-b-4 border-b-[#FF7600] p-7 sm:p-8 flex flex-col justify-between shadow-[0_4px_24px_rgba(13,35,58,0.03)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 min-h-[350px] group"
                        >
                          <div>
                            {/* Top Row: Orange Quote Circle & 5 Stars */}
                            <div className="flex items-center justify-between mb-5">
                              <div className="h-12 w-12 sm:h-13 sm:w-13 rounded-full bg-[#FF7600] text-white flex items-center justify-center shadow-2xs select-none shrink-0 overflow-hidden">
                                <span className="font-serif text-[42px] sm:text-[48px] font-black leading-none translate-y-[24%] inline-block">
                                  “
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-[#FF7600]">
                                {[...Array(r.rating || 5)].map((_, idx) => (
                                  <Star
                                    key={idx}
                                    className="h-4 w-4 sm:h-[18px] sm:w-[18px] fill-[#FF7600] text-[#FF7600]"
                                  />
                                ))}
                              </div>
                            </div>

                            {/* Review Quote */}
                            <p className="font-sans text-sm sm:text-[14.5px] text-[#334155] leading-[1.65] font-normal my-4 flex-1">
                              {r.quote}
                            </p>
                          </div>

                          {/* Bottom Row: Avatar, Name, Role, Location */}
                          <div className="flex items-center gap-3.5 pt-5 border-t border-[#F0ECE6] mt-4">
                            {r.avatar ? (
                              <img
                                src={r.avatar}
                                alt={r.name}
                                className="h-12 w-12 rounded-full object-cover ring-2 ring-[#FFD0B3] shrink-0"
                              />
                            ) : (
                              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#0D233A] to-[#1E3A5F] text-[#FF7600] font-heading font-bold text-sm tracking-wider flex items-center justify-center ring-2 ring-[#FFD0B3] shrink-0 select-none shadow-xs">
                                {getInitials(r.name)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <h4 className="font-bold text-[#0D233A] text-sm sm:text-base leading-tight truncate">
                                {r.name}
                              </h4>
                              <p className="flex items-center gap-1.5 text-xs text-[#64748B] mt-1 font-medium truncate">
                                {r.role_type === "investor" ||
                                r.role?.toLowerCase().includes("investor") ? (
                                  <Building2 className="h-3.5 w-3.5 text-[#FF7600] shrink-0" />
                                ) : (
                                  <Home className="h-3.5 w-3.5 text-[#FF7600] shrink-0" />
                                )}
                                <span>{r.role}</span>
                              </p>
                              <p className="flex items-center gap-1 text-[11px] text-[#8899A6] mt-0.5 truncate">
                                <MapPin className="h-3 w-3 text-[#FF7600] shrink-0" />
                                <span>{r.location}</span>
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Left Arrow Button */}
                <button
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
                  onClick={() => {
                    const nextP = currentReviewPage >= totalReviewPages - 1 ? 0 : currentReviewPage + 1;
                    handlePageChange(nextP, 1);
                  }}
                  aria-label="Next Reviews"
                  className="absolute -right-3 sm:-right-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-[#E2D8CC] shadow-md hover:bg-[#FF7600] hover:text-white hover:border-[#FF7600] text-[#0D233A] flex items-center justify-center transition-all cursor-pointer z-10 group"
                >
                  <ChevronRight className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
                </button>

                {/* Pagination Indicators */}
                <div className="flex items-center justify-center gap-2 mt-8 sm:mt-10">
                  {[...Array(totalReviewPages)].map((_, idx) => (
                    <button
                      key={idx}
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

      {/* 8. CALL TO ACTION BANNER ("Let’s make your next property decision simpler.") */}
      <section className="w-full bg-[#081B2E] border-t border-[#122B45] relative overflow-hidden py-9 sm:py-11 lg:py-12">
        <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-20 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 lg:gap-14">
            {/* Headline & Subtext Block */}
            <motion.div {...fadeUp} className="max-w-xl shrink-0">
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
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: 0.1 }}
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
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold px-9 sm:px-11 py-4 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-orange-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all text-base sm:text-lg tracking-wide whitespace-nowrap"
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
