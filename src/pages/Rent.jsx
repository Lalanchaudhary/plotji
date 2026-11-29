import React, { useState, useEffect, useRef } from "react";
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
import { TrackRecordColumn } from "@/components/TrackRecord";
import {
  ArrowRight,
  Phone,
  Building,
  Home,
  CheckCircle2,
  Users,
  Building2,
  Star,
  ShieldCheck,
  BarChart3,
  FileText,
  TrendingUp,
  MapPin,
  Sparkles,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Key,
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


// 6 Authentic Jagatpura / Pratap Nagar / Malviya Nagar Rental Reviews
const TESTIMONIALS = [
  {
    id: "rent-1",
    name: "Neha Sharma",
    role: "Tenant (3 BHK Flat)",
    role_type: "tenant",
    location: "Mahal Road, Jagatpura",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    quote:
      "Relocating to Jaipur for a role in Sitapura RIICO, I spent days dealing with brokers demanding full 1-month brokerage upfront for substandard flats. PlotJi arranged 3 verified visits on Mahal Road in gated societies with 24/7 power backup and RO water. They verified the owner's title deeds, ensured transparent 15-day brokerage with zero upfront payment, and delivered a stamped agreement in 24 hours.",
  },
  {
    id: "rent-2",
    name: "Rajeev Malhotra",
    role: "Property Owner (Independent House)",
    role_type: "owner",
    location: "Nilay Kunj, Jagatpura",
    rating: 5,
    avatar: "",
    quote:
      "I wanted reliable family tenants for my newly constructed G+1 floor in Nilay Kunj. PlotJi conducted complete Aadhaar & corporate background checks, arranged tenant interviews, and ensured an 11-month registered lease with standard 10% annual escalation. Rented out in under 9 days with zero vacancy loss and zero upfront listing fee.",
  },
  {
    id: "rent-3",
    name: "Arjun & Sneha Singh",
    role: "Tenant (Semi-Furnished 2 BHK)",
    role_type: "tenant",
    location: "Model Town, Jagatpura",
    rating: 5,
    avatar: "",
    quote:
      "As a young working couple, finding a peaceful society near Jagatpura railway station without unreasonable landlord restrictions was challenging. PlotJi matched us with an open-minded owner in Model Town, clearly documented maintenance and electricity meter readings, and handled digital rent agreement drafting without taking any money until key handover.",
  },
  {
    id: "rent-4",
    name: "Vikramaditya Rathore",
    role: "Property Owner (3 BHK Gated Flat)",
    role_type: "owner",
    location: "Ramnagariya, Jagatpura",
    rating: 5,
    avatar: "",
    quote:
      "Living in Dubai as an NRI, keeping my 3 BHK apartment near JECRC rented to verified corporate tenants was stressful. PlotJi handled tenant screening, society entry approvals, and digital lease signing completely remotely. Security deposit was securely transferred, and they took care of police verification documentation seamlessly.",
  },
  {
    id: "rent-5",
    name: "Dr. Ananya Joshi",
    role: "Tenant (Doctor / Resident)",
    role_type: "tenant",
    location: "Pradhan Marg, Malviya Nagar",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    quote:
      "Joining a hospital near Malviya Nagar on short notice, I needed a secure, furnished accommodation with covered parking. PlotJi found a quiet builder floor near Pradhan Marg, negotiated a fair security deposit of just 1 month, and completed the agreement paperwork on a Sunday evening. Honest, fast, and completely reliable service.",
  },
  {
    id: "rent-6",
    name: "Suresh & Urmila Soni",
    role: "Property Owner (1st Floor)",
    role_type: "owner",
    location: "Sector 26, Pratap Nagar",
    rating: 5,
    avatar: "",
    quote:
      "Listed our 1st floor in Pratap Nagar Sector 26 with PlotJi. They brought two genuine bank employee families the very next weekend. The lease terms were crystal clear regarding electricity sub-meters and society parking. Brokerage was payable strictly after agreement execution and deposit handover. Best rental experience in Jaipur.",
  },
];

// 4 Rental Process Steps
const RENT_PROCESS_STEPS = [
  {
    step: "STEP 1",
    titleLine1: "Share Your",
    titleLine2: "Requirement",
    desc: "Tell us your preferred locality, budget, and timeline — whether looking for a home or listing a property.",
    image: "/assets/process-steps/step1.png",
  },
  {
    step: "STEP 2",
    titleLine1: "Curated Match &",
    titleLine2: "Shortlisting",
    desc: "We shortlist verified homes or pre-screen genuine tenants matching your exact preferences.",
    image: "/assets/process-steps/step2.png",
  },
  {
    step: "STEP 3",
    titleLine1: "Guided Visits &",
    titleLine2: "Fair Terms",
    desc: "Coordinate hassle-free site visits, negotiate fair rent, and ensure complete transparency with zero hidden fees.",
    image: "/assets/process-steps/step3.png",
  },
  {
    step: "STEP 4",
    titleLine1: "Lease Agreement &",
    titleLine2: "Move-In Support",
    desc: "Complete legal rental lease drafting, tenant verification assistance, and key handover with zero upfront payment.",
    image: "/assets/process-steps/step4.png",
  },
];

export default function Rent() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("tenant"); // "tenant" or "owner"

  // Tenant Form
  const [tenantForm, setTenantForm] = useState({
    name: "",
    phone: "",
    preferredArea: "Jagatpura",
    bhk: "2 BHK",
    budget: "₹15,000 – ₹25,000",
    message: "",
  });

  // Owner Form
  const [ownerForm, setOwnerForm] = useState({
    name: "",
    phone: "",
    propertyType: "2 BHK Apartment",
    area: "Jagatpura",
    expectedRent: "",
    furnishing: "Semi-Furnished",
    message: "",
  });

  // Reviews Carousel State
  const [reviews] = useState(TESTIMONIALS);
  const [reviewSlide, setReviewSlide] = useState(0);
  const [reviewDirection, setReviewDirection] = useState(1);
  const [isReviewHovered, setIsReviewHovered] = useState(false);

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

  const [submitting, setSubmitting] = useState(false);

  const scrollToForm = (type) => {
    setActiveTab(type);
    const el = document.getElementById("rent-action-forms");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleTenantSubmit = async (e) => {
    e.preventDefault();
    if (!tenantForm.name.trim() || !tenantForm.phone.trim()) {
      toast.error("Please enter your name and phone number.");
      return;
    }
    setSubmitting(true);
    try {
      await submitLead({
        name: tenantForm.name,
        phone: tenantForm.phone,
        category: `Rent Request (Tenant): ${tenantForm.bhk} in ${tenantForm.preferredArea}`,
        budget: tenantForm.budget,
        message: `Tenant Search: Looking for ${tenantForm.bhk} in ${tenantForm.preferredArea}. Budget: ${tenantForm.budget}. Note: ${tenantForm.message || "N/A"}`,
        source_page: "/rent",
      });
      toast.success("Thank you! Our rental advisor will connect with verified options shortly.");
      setTenantForm({
        name: "",
        phone: "",
        preferredArea: "Jagatpura",
        bhk: "2 BHK",
        budget: "₹15,000 – ₹25,000",
        message: "",
      });
    } catch (err) {
      toast.error("Could not submit request. Please call +91 80055 95460.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOwnerSubmit = async (e) => {
    e.preventDefault();
    if (!ownerForm.name.trim() || !ownerForm.phone.trim()) {
      toast.error("Please enter your name and contact phone number.");
      return;
    }
    setSubmitting(true);
    try {
      await submitLead({
        name: ownerForm.name,
        phone: ownerForm.phone,
        category: `List for Rent (Owner): ${ownerForm.propertyType} in ${ownerForm.area}`,
        budget: ownerForm.expectedRent,
        message: `Owner Listing: ${ownerForm.propertyType} in ${ownerForm.area}. Expected Rent: ${ownerForm.expectedRent || "N/A"}. Furnishing: ${ownerForm.furnishing}. Note: ${ownerForm.message || "N/A"}`,
        source_page: "/rent",
      });
      toast.success("Property listing received! We will verify and match with pre-screened tenants.");
      setOwnerForm({
        name: "",
        phone: "",
        propertyType: "2 BHK Apartment",
        area: "Jagatpura",
        expectedRent: "",
        furnishing: "Semi-Furnished",
        message: "",
      });
    } catch (err) {
      toast.error("Could not submit listing. Please call +91 80055 95460.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F5] text-[#1E293B] min-h-screen overflow-x-hidden">
      {/* 1. HERO SECTION ("Renting made simple. Smarter.") */}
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
                  <span>Renting made</span>
                  <span>
                    simple. <span className="text-[#FF7A00]">Smarter.</span>
                  </span>
                </h1>

                {/* Subtext */}
                <p className="text-base sm:text-lg text-[#556980] leading-relaxed font-normal max-w-none whitespace-normal xl:whitespace-nowrap">
                  Verified properties, standard agreements and trusted local guidance to help you rent at the <strong className="text-[#0D233A] font-semibold">right terms and price.</strong>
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
                      <FileText className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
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
                      <Users className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-[13.5px] sm:text-sm md:text-[14.5px] font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug">
                        Trusted Network
                      </h4>
                      <p className="text-[11px] sm:text-xs text-[#556980] mt-0.5 leading-tight">
                        Pre-screened tenants & owners.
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
                  <span className="font-bold text-[#0D233A]">100% verified properties.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">Zero upfront payment.</span>
                  <span className="text-[#94A3B8] mx-2.5 hidden sm:inline">•</span>
                  <span className="text-[#334155] font-medium">Standard registered agreements.</span>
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

      {/* 2. WHAT BRINGS YOU HERE TODAY? (BOXES IN BOX) */}
      <section id="rent-goals" className="pt-8 sm:pt-10 pb-4 sm:pb-6 w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 scroll-mt-24">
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
                  What Brings You<br />
                  <span className="text-[#FF7A00]">Here Today?</span>
                </h2>
                <div className="w-12 h-1 bg-[#FF7A00] rounded-full mt-3 mb-4" />
                <p className="text-xs sm:text-sm text-[#556980] leading-relaxed max-w-sm">
                  Whether you're looking for a verified rental home or want to list your property for quality tenants, start with the right team.
                </p>
              </div>
            </div>

            {/* Right 2 Inner Boxes */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
              
              {/* Inner Box 1: For Tenants */}
              <div
                onClick={() => navigate("/rent/find")}
                className="bg-white rounded-xl sm:rounded-2xl border border-[#EFE8DF] py-7 sm:py-8 px-5 sm:px-6 flex flex-col justify-between items-center text-center shadow-[0_3px_16px_rgba(13,35,58,0.03)] hover:shadow-xl hover:border-[#FFD0B3] transition-all duration-300 cursor-pointer group"
              >
                <div className="flex flex-col items-center w-full">
                  <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-[#FFF6EE] border border-[#FFE8D6] text-[#FF7A00] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-2xs">
                    <Home className="h-9 w-9 sm:h-11 sm:w-11 stroke-[1.8]" />
                  </div>
                  <h3 className="font-heading text-xl sm:text-[22px] font-bold text-[#0D233A] leading-tight max-w-[220px] mx-auto text-center">
                    Find a Home<br />to Rent
                  </h3>
                  <div className="w-6 h-0.5 bg-[#FF7A00] rounded-full my-3.5 mx-auto" />
                  <p className="text-xs sm:text-[13px] text-[#556980] leading-relaxed text-center max-w-[260px] mx-auto">
                    Explore verified apartments, builder floors and villas with 15 days brokerage and full agreement support.
                  </p>
                  
                  {/* Feature check pills */}
                  <div className="mt-5 space-y-2 w-full text-left max-w-[260px] mx-auto">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0D233A]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#FF7A00] shrink-0" />
                      <span>100% verified properties</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0D233A]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#FF7A00] shrink-0" />
                      <span>15 days brokerage (Zero upfront)</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0D233A]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#FF7A00] shrink-0" />
                      <span>Move-in & agreement support</span>
                    </div>
                  </div>
                </div>

                <div className="mt-7 w-full rounded-xl border border-[#FF7A00] bg-white py-2.5 px-4 sm:px-4.5 flex items-center justify-between group-hover:bg-[#FFF8F2] transition-colors">
                  <span className="text-xs sm:text-[13.5px] font-bold text-[#FF7A00]">
                    Find My Rental Home
                  </span>
                  <div className="h-7 w-7 rounded-lg bg-[#FF7A00] text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
                  </div>
                </div>
              </div>

              {/* Inner Box 2: For Owners */}
              <div
                onClick={() => navigate("/rent/list")}
                className="bg-white rounded-xl sm:rounded-2xl border border-[#EFE8DF] py-7 sm:py-8 px-5 sm:px-6 flex flex-col justify-between items-center text-center shadow-[0_3px_16px_rgba(13,35,58,0.03)] hover:shadow-xl hover:border-[#FFD0B3] transition-all duration-300 cursor-pointer group"
              >
                <div className="flex flex-col items-center w-full">
                  <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-[#FFF6EE] border border-[#FFE8D6] text-[#FF7A00] flex items-center justify-center mb-5 group-hover:scale-105 transition-transform shadow-2xs">
                    <FileText className="h-9 w-9 sm:h-11 sm:w-11 stroke-[1.8]" />
                  </div>
                  <h3 className="font-heading text-xl sm:text-[22px] font-bold text-[#0D233A] leading-tight max-w-[220px] mx-auto text-center">
                    List Property<br />for Rent
                  </h3>
                  <div className="w-6 h-0.5 bg-[#FF7A00] rounded-full my-3.5 mx-auto" />
                  <p className="text-xs sm:text-[13px] text-[#556980] leading-relaxed text-center max-w-[260px] mx-auto">
                    Connect with corporate & family tenants, get background verification, and ensure zero vacancy loss.
                  </p>

                  {/* Feature check pills */}
                  <div className="mt-5 space-y-2 w-full text-left max-w-[260px] mx-auto">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0D233A]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#FF7A00] shrink-0" />
                      <span>Pre-screened tenant reach</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0D233A]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#FF7A00] shrink-0" />
                      <span>Background checks completed</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#0D233A]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#FF7A00] shrink-0" />
                      <span>Dispute-free lease agreements</span>
                    </div>
                  </div>
                </div>

                <div className="mt-7 w-full rounded-xl border border-[#FF7A00] bg-white py-2.5 px-4 sm:px-4.5 flex items-center justify-between group-hover:bg-[#FFF8F2] transition-colors">
                  <span className="text-xs sm:text-[13.5px] font-bold text-[#FF7A00]">
                    List My Property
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



      {/* 3. HOW PLOTJI HELPS YOU RENT BETTER (4 STEPS) */}
      <section className="pt-6 sm:pt-8 pb-8 sm:pb-10 md:pb-12 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Subtitle */}
        <div className="text-center max-w-4xl mx-auto mb-4 sm:mb-5">
          <h2 className="font-dm-serif font-bold text-3xl sm:text-4xl md:text-5xl lg:text-[52px] xl:text-[56px] text-[#0D233A] tracking-normal leading-tight whitespace-normal sm:whitespace-nowrap">
            How PlotJi helps you <span className="text-[#FF7600]">rent better</span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#556980] leading-relaxed mt-4 sm:mt-5 max-w-xl mx-auto font-normal">
            A clear, step-by-step approach to help you find verified rental homes<br className="hidden sm:inline" /> or pre-screened tenants, with complete agreement support and peace of mind.
          </p>
        </div>

        {/* 4 Process Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative items-stretch">
          {RENT_PROCESS_STEPS.map((s, i) => (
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


      {/* 5. LOVED BY TENANTS & OWNERS (REAL STORIES. REAL TRUST. CAROUSEL) */}
      <section className="py-10 sm:py-14 lg:py-16 w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 relative overflow-hidden bg-white border-t border-[#EBE6E0]">
        {/* Subtle Decorative Dot Matrix in top-right */}
        <div
          className="absolute top-4 right-8 w-44 h-44 bg-[radial-gradient(#FF7600_1.5px,transparent_1.5px)] [background-size:16px_16px] opacity-20 pointer-events-none hidden md:block"
          aria-hidden="true"
        />

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10 relative z-10">
          <span className="font-sans text-xs sm:text-[13px] font-bold uppercase tracking-[0.2em] text-[#FF7600] block">
            WHAT OUR TENANTS & OWNERS SAY
          </span>
          <div className="w-14 sm:w-16 h-[2.5px] bg-[#FF7600] mx-auto mt-2.5 mb-4 rounded-full" />
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-[#0D233A] tracking-tight">
            Real Stories. <span className="text-[#FF7600]">Trusted Rentals.</span>
          </h2>
          <p className="font-sans text-sm sm:text-base text-[#556980] mt-3.5 max-w-xl mx-auto font-normal leading-relaxed">
            Trusted by tenants, families, and property owners across Jagatpura, Malviya Nagar & Pratap Nagar for transparent, verified rentals with zero upfront payment.
          </p>
        </div>

        {/* Reviews Carousel Wrapper */}
        <div
          className="relative max-w-[1400px] mx-auto"
          onMouseEnter={() => setIsReviewHovered(true)}
          onMouseLeave={() => setIsReviewHovered(false)}
        >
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
                      {visibleReviews.map((r) => (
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
                                {r.role?.toLowerCase().includes("owner") ? (
                                  <Building2 className="h-3.5 w-3.5 text-[#FF7600] shrink-0" />
                                ) : (
                                  <Key className="h-3.5 w-3.5 text-[#FF7600] shrink-0" />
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

      {/* 6. CALL TO ACTION BANNER ("Let’s make property renting simpler.") */}
      <section className="w-full bg-[#081B2E] border-t border-[#122B45] relative overflow-hidden py-9 sm:py-11 lg:py-12 mt-12 sm:mt-16">
        <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-20 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 lg:gap-14">
            {/* Headline & Subtext Block */}
            <motion.div {...fadeUp} className="max-w-xl shrink-0">
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl xl:text-[42px] font-bold text-white tracking-tight leading-tight flex flex-col gap-0.5 sm:gap-1">
                <span>Let’s make</span>
                <span><span className="text-[#FF7A00]">property renting</span> simpler.</span>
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
                  href="https://wa.me/918005595460?text=Hey!%20I%20want%20to%20enquire%20about%20Renting%20Property"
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
