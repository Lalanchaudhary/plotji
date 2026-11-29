import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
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
import { dataService } from "@/lib/dataService";
import { MOCK_PROPERTIES } from "@/data/mockData";
import { getPropertyAreaLabel, getPropertyLocation, getPropertyUnitNumber, getPropertyUnitPriceLabel } from "@/lib/property";
import { submitLead } from "@/lib/leadService";
import {
  ArrowRight,
  Home as HomeIcon,
  Tag,
  Key,
  FileText,
  Building2,
  Landmark,
  Compass,
  TrendingUp,
  MapPin,
  Phone,
  Mail,
  Award,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Users,
  Sparkles,
  Layers,
  Headphones,
  MessageCircle,
} from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

// 4 Floating Action Cards
const ACTION_CARDS = [
  {
    icon: HomeIcon,
    title: "Buy",
    desc: "Discover the right property that fits your goals.",
    link: "/buy",
  },
  {
    icon: Tag,
    title: "Sell",
    desc: "Get the best value for your property with ease.",
    link: "/sell",
  },
  {
    icon: Key,
    title: "Rent",
    desc: "Find ideal rental homes or list your property.",
    link: "/rent",
  },
  {
    icon: FileText,
    title: "Loan",
    desc: "Hassle-free loan assistance from trusted partners.",
    link: "/loan",
  },
];

// Why PlotJi Pillars (Real Expertise. Real Impact.)
const WHY_PLOTJI_PILLARS = [
  {
    icon: Users,
    title: "Strong Broker Network",
    desc: "Extensive network of trusted brokers and local experts to bring you the right opportunities.",
  },
  {
    icon: ShieldCheck,
    title: "100% Transparent Process",
    desc: "Clear information, honest advice and complete transparency at every step of your real estate journey.",
  },
  {
    icon: Headphones,
    title: "End-to-End Support",
    desc: "From shortlisting to documentation and possession – we're with you, all the way through.",
  },
  {
    icon: Award,
    title: "15+ Years Experience",
    desc: "Over 15 years of experience in Jaipur real estate market with deep knowledge and proven results.",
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

// Curated Opportunities
const OPPORTUNITIES = [
  {
    tag: "Residential",
    title: "Premium Residential Plot",
    location: "Jagatpura, Jaipur",
    metric1Label: "Plot Size",
    metric1Val: "240 - 500 sq. yd.",
    metric2Label: "Price",
    metric2Val: "₹ 1.45 Cr+",
    image:
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&auto=format&fit=crop&q=80",
    link: "/opportunities/jda-plot-mahal-road-200",
  },
  {
    tag: "Mixed-Use",
    title: "Mixed-Use Development",
    location: "Malviya Nagar, Jaipur",
    metric1Label: "Expected IRR",
    metric1Val: "18%+",
    metric2Label: "Timeline",
    metric2Val: "24 Months",
    image:
      "https://images.unsplash.com/photo-1577495508048-b635879837f1?w=600&auto=format&fit=crop&q=80",
    link: "/opportunities/3bhk-jagatpura-jecrc",
  },
  {
    tag: "Land Parcel",
    title: "Land Parcel Acquisition",
    location: "Pratap Nagar, Jaipur",
    metric1Label: "Plot Size",
    metric1Val: "1000+ sq. yd.",
    metric2Label: "Price",
    metric2Val: "₹ 2.2 Cr+",
    image:
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&auto=format&fit=crop&q=80",
    link: "/opportunities/plot-150-jagatpura-corner",
  },
  {
    tag: "Commercial",
    title: "Commercial Asset",
    location: "C-Scheme, Jaipur",
    metric1Label: "Expected IRR",
    metric1Val: "16%+",
    metric2Label: "Rental Yield",
    metric2Val: "9%+",
    image:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&auto=format&fit=crop&q=80",
    link: "/opportunities/commercial-showroom-tonk-road",
  },
];

export default function Home() {
  const [properties, setProperties] = useState(MOCK_PROPERTIES.slice(0, 4));
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    interest: "Residential Developments",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [activePin, setActivePin] = useState("jagatpura");

  const loadFeaturedProps = () => {
    api
      .get("/properties")
      .then((res) => {
        if (res.data && res.data.length > 0) {
          const featured = res.data.filter((p) => p.featured);
          setProperties(featured.length >= 4 ? featured.slice(0, 4) : res.data.slice(0, 4));
        } else {
          const list = dataService.getProperties();
          const featured = list.filter((p) => p.featured);
          setProperties(featured.length >= 4 ? featured.slice(0, 4) : list.slice(0, 4));
        }
      })
      .catch(() => {
        const list = dataService.getProperties();
        const featured = list.filter((p) => p.featured);
        setProperties(featured.length >= 4 ? featured.slice(0, 4) : list.slice(0, 4));
      });
  };

  useEffect(() => {
    loadFeaturedProps();
    const handleSync = (e) => {
      if (e?.detail?.entity === "properties" || e?.detail?.entity === "all") {
        loadFeaturedProps();
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, []);

  const scrollToInquiry = () => {
    const el = document.getElementById("inquiry-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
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
        email: form.email || "",
        phone: form.phone,
        category: form.interest,
        message: form.message,
        source_page: "/",
      });
      toast.success("Thank you! Our investment team will contact you shortly.");
      setForm({
        name: "",
        email: "",
        phone: "",
        interest: "Residential Developments",
        message: "",
      });
    } catch (err) {
      toast.error("Could not submit. Please try again or call +91 80055 95460.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F5] text-[#1E293B] min-h-screen overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-3 sm:pt-4 md:pt-6 pb-4 sm:pb-8 lg:pb-16 xl:pb-24 overflow-hidden bg-gradient-to-b from-[#FBF9F6] via-[#F8F5F0] to-[#FAF8F5]">
        {/* Subtle background decoration */}
        <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(#E2D9CC_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 relative z-10">
          <div className="grid lg:grid-cols-12 gap-6 sm:gap-6 lg:gap-8 items-center">
            {/* Left Hero Content */}
            <motion.div {...fadeUp} className="lg:col-span-6 space-y-4 sm:space-y-6">
              <div className="space-y-3">
                <p className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-[#FF7A00]">
                  REAL ESTATE. SIMPLIFIED.
                </p>
                <h1 className="font-heading text-3xl sm:text-5xl lg:text-[3.65rem] font-bold text-[#0D233A] tracking-tight leading-tight flex flex-col gap-1.5 sm:gap-2.5">
                  <span>Find the Right Property.</span>
                  <span>
                    Build <span className="text-[#FF7A00]">Long-Term Value.</span>
                  </span>
                </h1>
              </div>

              <p className="text-base sm:text-lg text-[#556980] leading-relaxed max-w-lg">
                Whether you&apos;re looking to buy, sell, rent, finance or invest, PlotJi brings local expertise and real estate opportunities together.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
                <Button
                  asChild
                  data-testid="hero-explore-properties-button"
                  className="w-full sm:w-auto bg-[#FF7A00] hover:bg-[#E56E00] text-white font-semibold px-7 py-6 rounded-xl text-base shadow-sm hover:shadow transition-all flex items-center justify-center gap-2"
                >
                  <Link to="/buy#property-goals">
                    Explore Properties <ArrowRight className="h-4 w-4 ml-0.5" />
                  </Link>
                </Button>

                <Button
                  asChild
                  data-testid="hero-how-we-invest-button"
                  className="w-full sm:w-auto bg-white hover:bg-[#FFF8F3] border border-[#D6CEC7] hover:border-[#FF7A00] text-[#0D233A] hover:text-[#FF7A00] font-semibold px-7 py-6 rounded-xl text-base shadow-2xs hover:shadow-xs transition-all flex items-center justify-center gap-2"
                >
                  <Link to="/invest" className="text-[#0D233A] hover:text-[#FF7A00]">
                    How We Invest <ArrowRight className="h-4 w-4 ml-0.5" />
                  </Link>
                </Button>
              </div>

              {/* Social Proof & 15 Yrs Experience */}
              <div className="flex items-center gap-3.5 pt-3 sm:pt-4">
                <div className="flex -space-x-2.5 overflow-hidden">
                  <img
                    className="inline-block h-9 w-9 rounded-full ring-2 ring-white object-cover"
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                    alt="Investor 1"
                  />
                  <img
                    className="inline-block h-9 w-9 rounded-full ring-2 ring-white object-cover"
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
                    alt="Investor 2"
                  />
                  <img
                    className="inline-block h-9 w-9 rounded-full ring-2 ring-white object-cover"
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80"
                    alt="Investor 3"
                  />
                </div>
                <div className="text-xs sm:text-sm font-medium text-[#556980] leading-snug">
                  <div>
                    Trusted by <span className="font-bold text-[#0D233A]">200+</span> investors.
                  </div>
                  <div>
                    Backed by <span className="font-bold text-[#0D233A]">15+ years</span> of experience.
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Hero — Real Jaipur Map */}
            <motion.div
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.1 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative w-full h-[285px] sm:h-[350px] lg:h-[540px]">

                {/* Real Jaipur Map — seamlessly blended directly into background */}
                <img
                  src="/jaipur-map.png"
                  alt="Jaipur Map"
                  className="absolute inset-0 w-full h-full object-contain sm:object-cover object-center pointer-events-none select-none"
                  style={{
                    mixBlendMode: "multiply",
                    opacity: 0.85,
                    filter: "contrast(1.05) brightness(0.98)",
                    maskImage:
                      "radial-gradient(ellipse 75% 70% at 50% 50%, black 20%, rgba(0,0,0,0.7) 45%, transparent 75%)",
                    WebkitMaskImage:
                      "radial-gradient(ellipse 75% 70% at 50% 50%, black 20%, rgba(0,0,0,0.7) 45%, transparent 75%)",
                  }}
                />

                {/* ── LOCATION CARDS ── */}

                {/* Mobile View (< lg): 3 Parallel Cards Stacked One Below the Other over the Map */}
                <div className="lg:hidden absolute inset-0 z-20 flex flex-col justify-center gap-2.5 sm:gap-3 px-2 sm:px-6 pointer-events-none">
                  {/* Card 1: Malviya Nagar */}
                  <Link to="/areas/malviya-nagar" className="pointer-events-auto group w-full max-w-[340px] sm:max-w-[390px] mx-auto">
                    <div className="flex items-center justify-between gap-3 bg-white/40 hover:bg-white/55 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-xl transition-all border border-[#0D233A]/20 hover:border-[#FF7A00]">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A00] animate-pulse shrink-0" />
                          <p className="text-sm sm:text-base font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors truncate">Malviya Nagar</p>
                        </div>
                        <p className="text-[10px] sm:text-[11px] font-bold text-[#FF7A00] uppercase tracking-wide">Established Demand</p>
                        <p className="text-[11px] sm:text-xs font-medium text-[#475569] mt-0.5 leading-snug">Strong infrastructure & connectivity</p>
                      </div>
                      <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl bg-white/40 border border-[#0D233A]/15 flex items-center justify-center text-[#0D233A] group-hover:bg-[#FF7A00] group-hover:text-white group-hover:border-[#FF7A00] transition-all shrink-0 shadow-2xs">
                        <Building2 className="h-5 w-5 stroke-[1.8]" />
                      </div>
                    </div>
                  </Link>

                  {/* Card 2: Pratap Nagar */}
                  <Link to="/areas/pratap-nagar" className="pointer-events-auto group w-full max-w-[340px] sm:max-w-[390px] mx-auto">
                    <div className="flex items-center justify-between gap-3 bg-white/40 hover:bg-white/55 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-xl transition-all border border-[#0D233A]/20 hover:border-[#FF7A00]">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A00] animate-pulse shrink-0" />
                          <p className="text-sm sm:text-base font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors truncate">Pratap Nagar</p>
                        </div>
                        <p className="text-[10px] sm:text-[11px] font-bold text-[#FF7A00] uppercase tracking-wide">Emerging Corridor</p>
                        <p className="text-[11px] sm:text-xs font-medium text-[#475569] mt-0.5 leading-snug">High appreciation potential</p>
                      </div>
                      <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl bg-white/40 border border-[#0D233A]/15 flex items-center justify-center text-[#0D233A] group-hover:bg-[#FF7A00] group-hover:text-white group-hover:border-[#FF7A00] transition-all shrink-0 shadow-2xs">
                        <Compass className="h-5 w-5 stroke-[1.8]" />
                      </div>
                    </div>
                  </Link>

                  {/* Card 3: Jagatpura */}
                  <Link to="/areas/jagatpura" className="pointer-events-auto group w-full max-w-[340px] sm:max-w-[390px] mx-auto">
                    <div className="flex items-center justify-between gap-3 bg-white/40 hover:bg-white/55 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-xl transition-all border border-[#0D233A]/20 hover:border-[#FF7A00]">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A00] animate-pulse shrink-0" />
                          <p className="text-sm sm:text-base font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors truncate">Jagatpura</p>
                        </div>
                        <p className="text-[10px] sm:text-[11px] font-bold text-[#FF7A00] uppercase tracking-wide">High Growth Corridor</p>
                        <p className="text-[11px] sm:text-xs font-medium text-[#475569] mt-0.5 leading-snug">Excellent connectivity & growth</p>
                      </div>
                      <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl bg-white/40 border border-[#0D233A]/15 flex items-center justify-center text-[#0D233A] group-hover:bg-[#FF7A00] group-hover:text-white group-hover:border-[#FF7A00] transition-all shrink-0 shadow-2xs">
                        <TrendingUp className="h-5 w-5 stroke-[1.8]" />
                      </div>
                    </div>
                  </Link>
                </div>

                {/* Desktop View (lg+): Floating Cards Positioned over Map */}
                <div className="hidden lg:block">
                  {/* Malviya Nagar */}
                  <Link to="/areas/malviya-nagar" className="absolute top-[28%] left-[30%] z-20 group">
                    <div className="flex items-start gap-3 bg-white/35 hover:bg-white/50 backdrop-blur-md rounded-2xl px-4 py-3 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-xl transition-all border border-[#0D233A]/20 hover:border-[#FF7A00] min-w-[180px]">
                      <div>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A00] animate-pulse shrink-0" />
                          <p className="text-sm font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors">Malviya Nagar</p>
                        </div>
                        <p className="text-[10px] font-bold text-[#FF7A00] uppercase tracking-wide">Established Demand</p>
                        <p className="text-[11px] font-medium text-[#475569] mt-0.5 leading-snug">Strong infrastructure<br/>and connectivity</p>
                      </div>
                      <div className="h-9 w-9 rounded-xl bg-white/40 border border-[#0D233A]/15 flex items-center justify-center text-[#0D233A] group-hover:bg-[#FF7A00] group-hover:text-white group-hover:border-[#FF7A00] transition-all shrink-0 mt-0.5 shadow-2xs">
                        <Building2 className="h-4.5 w-4.5 stroke-[1.8]" />
                      </div>
                    </div>
                  </Link>

                  {/* Pratap Nagar */}
                  <Link to="/areas/pratap-nagar" className="absolute bottom-[18%] left-[10%] z-20 group">
                    <div className="flex items-start gap-3 bg-white/35 hover:bg-white/50 backdrop-blur-md rounded-2xl px-4 py-3 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-xl transition-all border border-[#0D233A]/20 hover:border-[#FF7A00] min-w-[175px]">
                      <div>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A00] animate-pulse shrink-0" />
                          <p className="text-sm font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors">Pratap Nagar</p>
                        </div>
                        <p className="text-[10px] font-bold text-[#FF7A00] uppercase tracking-wide">Emerging Corridor</p>
                        <p className="text-[11px] font-medium text-[#475569] mt-0.5 leading-snug">High appreciation<br/>potential</p>
                      </div>
                      <div className="h-9 w-9 rounded-xl bg-white/40 border border-[#0D233A]/15 flex items-center justify-center text-[#0D233A] group-hover:bg-[#FF7A00] group-hover:text-white group-hover:border-[#FF7A00] transition-all shrink-0 mt-0.5 shadow-2xs">
                        <Compass className="h-4.5 w-4.5 stroke-[1.8]" />
                      </div>
                    </div>
                  </Link>

                  {/* Jagatpura */}
                  <Link to="/areas/jagatpura" className="absolute bottom-[18%] right-[6%] z-20 group">
                    <div className="flex items-start gap-3 bg-white/35 hover:bg-white/50 backdrop-blur-md rounded-2xl px-4 py-3 shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-xl transition-all border border-[#0D233A]/20 hover:border-[#FF7A00] min-w-[180px]">
                      <div>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#FF7A00] animate-pulse shrink-0" />
                          <p className="text-sm font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors">Jagatpura</p>
                        </div>
                        <p className="text-[10px] font-bold text-[#FF7A00] uppercase tracking-wide">High Growth Corridor</p>
                        <p className="text-[11px] font-medium text-[#475569] mt-0.5 leading-snug">Excellent connectivity<br/>and future potential</p>
                      </div>
                      <div className="h-9 w-9 rounded-xl bg-white/40 border border-[#0D233A]/15 flex items-center justify-center text-[#0D233A] group-hover:bg-[#FF7A00] group-hover:text-white group-hover:border-[#FF7A00] transition-all shrink-0 mt-0.5 shadow-2xs">
                        <TrendingUp className="h-4.5 w-4.5 stroke-[1.8]" />
                      </div>
                    </div>
                  </Link>
                </div>

              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. WHY PLOT JI? — REAL EXPERTISE. REAL IMPACT. FLOATING TILE */}
      <section className="relative z-20 -mt-2 sm:-mt-4 lg:-mt-6 w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-[#EBE6E0] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#F0ECE6] items-stretch">
            
            {/* Left Header Column */}
            <motion.div {...fadeUp} className="lg:col-span-4 p-5 sm:p-7 lg:p-8 xl:p-10 flex flex-col justify-start bg-white">
              <span className="inline-block px-3 py-0.5 sm:px-3.5 sm:py-1 rounded-full bg-[#FFF1E5] text-[#FF7A00] text-[11px] sm:text-xs font-extrabold uppercase tracking-wider w-fit mb-2 sm:mb-3">
                WHY PLOT JI?
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-[2.2rem] xl:text-[2.5rem] font-bold text-[#0D233A] tracking-tight leading-[1.12]">
                Real Expertise.
                <br />
                Real <span className="text-[#FF7A00]">Impact.</span>
              </h2>
              <div className="w-10 sm:w-12 h-1 bg-[#FF7A00] rounded-full my-2.5 sm:my-4" />
              <p className="text-xs sm:text-sm lg:text-[14.5px] text-[#64748B] leading-relaxed max-w-md">
                We combine local knowledge, market intelligence & a client-first approach to help you make smarter real estate decisions in Jaipur.
              </p>
            </motion.div>

            {/* Right 4 Pillars: 2x2 Grid on Mobile, 4 Columns on Desktop */}
            <div className="lg:col-span-8 grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-[#F0ECE6]">
              
              {/* Pillar 1: Strong Broker Network */}
              <motion.div
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: 0.05 }}
                className="p-3.5 sm:p-5 lg:p-4 xl:p-6 flex flex-col items-center text-center justify-start group cursor-default transition-all duration-300 hover:bg-[#FFF9F5]"
              >
                <div className="h-11 w-11 sm:h-13 sm:w-13 lg:h-16 lg:w-16 rounded-full bg-[#FFF3EB] border border-[#FFE0CC] flex items-center justify-center p-1 sm:p-1.5 lg:p-2 group-hover:bg-[#FF7A00] group-hover:border-[#FF7A00] group-hover:scale-105 transition-all shadow-2xs shrink-0 overflow-hidden">
                  <img
                    src="/icons/broker-network.png"
                    alt="Strong Broker Network"
                    className="w-full h-full object-contain scale-[1.25] [filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)] group-hover:[filter:brightness(0)_invert(1)] transition-all"
                  />
                </div>
                <h3 className="font-sans font-bold text-xs sm:text-sm lg:text-[1.05rem] xl:text-[1.15rem] text-[#0D233A] group-hover:text-[#FF7A00] transition-colors mt-2.5 sm:mt-4 leading-snug tracking-tight">
                  Strong Broker<br className="hidden sm:inline"/> Network
                </h3>
                <div className="w-5 sm:w-8 group-hover:w-12 h-0.5 bg-[#FF7A00] mx-auto my-2 sm:my-3 transition-all duration-300" />
                <p className="text-[11px] sm:text-xs lg:text-[13.5px] xl:text-[14px] text-[#556980] group-hover:text-[#1E293B] leading-relaxed transition-colors">
                  Extensive network of trusted brokers and local experts to bring you the right opportunities.
                </p>
              </motion.div>

              {/* Pillar 2: 100% Transparent Process */}
              <motion.div
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: 0.1 }}
                className="p-3.5 sm:p-5 lg:p-4 xl:p-6 flex flex-col items-center text-center justify-start group cursor-default transition-all duration-300 hover:bg-[#FFF9F5]"
              >
                <div className="h-11 w-11 sm:h-13 sm:w-13 lg:h-16 lg:w-16 rounded-full bg-[#FFF3EB] border border-[#FFE0CC] flex items-center justify-center p-1 sm:p-1.5 lg:p-2 group-hover:bg-[#FF7A00] group-hover:border-[#FF7A00] group-hover:scale-105 transition-all shadow-2xs shrink-0 overflow-hidden">
                  <img
                    src="/icons/transparent-process.png"
                    alt="100% Transparent Process"
                    className="w-full h-full object-contain scale-[1.25] [filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)] group-hover:[filter:brightness(0)_invert(1)] transition-all"
                  />
                </div>
                <h3 className="font-sans font-bold text-xs sm:text-sm lg:text-[1.05rem] xl:text-[1.15rem] text-[#0D233A] group-hover:text-[#FF7A00] transition-colors mt-2.5 sm:mt-4 leading-snug tracking-tight">
                  100% Transparent<br className="hidden sm:inline"/> Process
                </h3>
                <div className="w-5 sm:w-8 group-hover:w-12 h-0.5 bg-[#FF7A00] mx-auto my-2 sm:my-3 transition-all duration-300" />
                <p className="text-[11px] sm:text-xs lg:text-[13.5px] xl:text-[14px] text-[#556980] group-hover:text-[#1E293B] leading-relaxed transition-colors">
                  Clear information, honest advice and complete transparency at every step of your real estate journey.
                </p>
              </motion.div>

              {/* Pillar 3: End-to-End Support */}
              <motion.div
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: 0.15 }}
                className="p-3.5 sm:p-5 lg:p-4 xl:p-6 flex flex-col items-center text-center justify-start group cursor-default transition-all duration-300 hover:bg-[#FFF9F5]"
              >
                <div className="h-11 w-11 sm:h-13 sm:w-13 lg:h-16 lg:w-16 rounded-full bg-[#FFF3EB] border border-[#FFE0CC] flex items-center justify-center p-1 sm:p-1.5 lg:p-2 group-hover:bg-[#FF7A00] group-hover:border-[#FF7A00] group-hover:scale-105 transition-all shadow-2xs shrink-0 overflow-hidden">
                  <img
                    src="/icons/end-to-end-support.png"
                    alt="End-to-End Support"
                    className="w-full h-full object-contain scale-[1.25] [filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)] group-hover:[filter:brightness(0)_invert(1)] transition-all"
                  />
                </div>
                <h3 className="font-sans font-bold text-xs sm:text-sm lg:text-[1.05rem] xl:text-[1.15rem] text-[#0D233A] group-hover:text-[#FF7A00] transition-colors mt-2.5 sm:mt-4 leading-snug tracking-tight">
                  End-to-End<br className="hidden sm:inline"/> Support
                </h3>
                <div className="w-5 sm:w-8 group-hover:w-12 h-0.5 bg-[#FF7A00] mx-auto my-2 sm:my-3 transition-all duration-300" />
                <p className="text-[11px] sm:text-xs lg:text-[13.5px] xl:text-[14px] text-[#556980] group-hover:text-[#1E293B] leading-relaxed transition-colors">
                  From shortlisting to documentation and possession – we're with you, all the way through.
                </p>
              </motion.div>

              {/* Pillar 4: 15+ Years Experience */}
              <motion.div
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: 0.2 }}
                className="p-3.5 sm:p-5 lg:p-4 xl:p-6 flex flex-col items-center text-center justify-start group cursor-default transition-all duration-300 hover:bg-[#FFF9F5]"
              >
                <div className="h-11 w-11 sm:h-13 sm:w-13 lg:h-16 lg:w-16 rounded-full bg-[#FFF3EB] border border-[#FFE0CC] flex items-center justify-center p-1 sm:p-1.5 lg:p-2 group-hover:bg-[#FF7A00] group-hover:border-[#FF7A00] group-hover:scale-105 transition-all shadow-2xs shrink-0 overflow-hidden">
                  <img
                    src="/icons/experience.png"
                    alt="15+ Years Experience"
                    className="w-full h-full object-contain scale-[1.25] [filter:invert(52%)_sepia(88%)_saturate(2100%)_hue-rotate(360deg)_brightness(101%)_contrast(106%)] group-hover:[filter:brightness(0)_invert(1)] transition-all"
                  />
                </div>
                <h3 className="font-sans font-bold text-xs sm:text-sm lg:text-[1.05rem] xl:text-[1.15rem] text-[#0D233A] group-hover:text-[#FF7A00] transition-colors mt-2.5 sm:mt-4 leading-snug tracking-tight">
                  15+ Years<br className="hidden sm:inline"/> Experience
                </h3>
                <div className="w-5 sm:w-8 group-hover:w-12 h-0.5 bg-[#FF7A00] mx-auto my-2 sm:my-3 transition-all duration-300" />
                <p className="text-[11px] sm:text-xs lg:text-[13.5px] xl:text-[14px] text-[#556980] group-hover:text-[#1E293B] leading-relaxed transition-colors">
                  Over 15 years of experience in Jaipur real estate market with deep knowledge and proven results.
                </p>
              </motion.div>

            </div>

          </div>
        </div>
      </section>

      {/* 3. 4 ACTION CARDS (Buy, Sell, Rent, Loan) — FULL BLEED EDGE-TO-EDGE WITH CRISP LINE BORDERS */}
      <section className="py-6 sm:py-8 lg:py-10 w-full">
        <div className="w-full bg-white border-y border-[#D5CEC5] shadow-xs flex relative">
          
          {/* Left Orange Accent Bar (Extreme Left Edge - 3x Width with line border) */}
          <div className="hidden sm:block sm:w-16 lg:w-24 bg-[#FF7A00] shrink-0 self-stretch border-r border-[#D5CEC5]" />

          {/* 4 Cards Grid (Centered within Container - Crisp Line Borders) */}
          <div className="w-full max-w-[1680px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#D5CEC5] flex-1">

            {/* 1. BUY — Step 1: PlotJi Orange (#FF7A00) */}
            <motion.div
              {...fadeUp}
              className="bg-white hover:bg-[#FFF4EB] transition-all duration-300 group relative flex flex-col justify-between items-center text-center cursor-pointer min-h-[320px] sm:min-h-[350px] lg:min-h-[370px] py-8 sm:py-10 lg:py-12 px-6 sm:px-8"
            >
              <Link to="/buy" className="flex flex-col items-center justify-between h-full w-full max-w-[260px] focus:outline-none">
                {/* Top Content Block */}
                <div className="flex flex-col items-center w-full">
                  {/* Icon */}
                  <div className="h-24 w-24 sm:h-28 sm:w-28 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <img src="/icons/action-buy.png" alt="Buy" className="h-20 w-20 sm:h-24 sm:w-24 object-contain" />
                  </div>
                  
                  {/* Dash */}
                  <div className="w-10 h-0.5 bg-[#FF7A00] my-4 group-hover:w-16 transition-all duration-300" />
                  
                  {/* Title */}
                  <div className="h-8 sm:h-9 flex items-center justify-center">
                    <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] group-hover:text-[#FF7A00] tracking-tight transition-colors duration-300">
                      Buy
                    </h3>
                  </div>
                  
                  {/* Subtext */}
                  <div className="min-h-[40px] sm:min-h-[44px] flex items-start justify-center mt-2">
                    <p className="text-xs sm:text-sm text-[#556980] leading-relaxed">
                      Find the right property that fits your goals.
                    </p>
                  </div>
                </div>
                
                {/* Button */}
                <div className="mt-6 h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-[#FF7A00] text-white flex items-center justify-center shadow-md group-hover:scale-115 group-hover:bg-[#E56E00] group-hover:shadow-lg transition-all duration-300 shrink-0">
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
              </Link>
            </motion.div>

            {/* 2. SELL — Step 2: Warm Terracotta (#DE6814) */}
            <motion.div
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.05 }}
              className="bg-[#FFF9F5] hover:bg-[#FFEBDC] transition-all duration-300 group relative flex flex-col justify-between items-center text-center cursor-pointer min-h-[320px] sm:min-h-[350px] lg:min-h-[370px] py-8 sm:py-10 lg:py-12 px-6 sm:px-8"
            >
              <Link to="/sell" className="flex flex-col items-center justify-between h-full w-full max-w-[260px] focus:outline-none">
                {/* Top Content Block */}
                <div className="flex flex-col items-center w-full">
                  {/* Icon */}
                  <div className="h-24 w-24 sm:h-28 sm:w-28 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <img src="/icons/action-sell.png" alt="Sell" className="h-20 w-20 sm:h-24 sm:w-24 object-contain" />
                  </div>
                  
                  {/* Dash */}
                  <div className="w-10 h-0.5 bg-[#DE6814] my-4 group-hover:w-16 transition-all duration-300" />
                  
                  {/* Title */}
                  <div className="h-8 sm:h-9 flex items-center justify-center">
                    <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] group-hover:text-[#DE6814] tracking-tight transition-colors duration-300">
                      Sell
                    </h3>
                  </div>
                  
                  {/* Subtext */}
                  <div className="min-h-[40px] sm:min-h-[44px] flex items-start justify-center mt-2">
                    <p className="text-xs sm:text-sm text-[#556980] leading-relaxed">
                      Get the best value for your property with ease.
                    </p>
                  </div>
                </div>
                
                {/* Button */}
                <div className="mt-6 h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-[#DE6814] text-white flex items-center justify-center shadow-md group-hover:scale-115 group-hover:bg-[#C9580A] group-hover:shadow-lg transition-all duration-300 shrink-0">
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
              </Link>
            </motion.div>

            {/* 3. RENT — Step 3: Sky Azure (#EAF3FD / #0284C7) */}
            <motion.div
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.1 }}
              className="bg-[#EAF3FD] hover:bg-[#D5E7FA] transition-all duration-300 group relative flex flex-col justify-between items-center text-center cursor-pointer min-h-[320px] sm:min-h-[350px] lg:min-h-[370px] py-8 sm:py-10 lg:py-12 px-6 sm:px-8"
            >
              <Link to="/rent" className="flex flex-col items-center justify-between h-full w-full max-w-[260px] focus:outline-none">
                {/* Top Content Block */}
                <div className="flex flex-col items-center w-full">
                  {/* Icon */}
                  <div className="h-24 w-24 sm:h-28 sm:w-28 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <img src="/icons/action-rent.png" alt="Rent" className="h-20 w-20 sm:h-24 sm:w-24 object-contain" />
                  </div>
                  
                  {/* Dash */}
                  <div className="w-10 h-0.5 bg-[#0284C7] my-4 group-hover:w-16 transition-all duration-300" />
                  
                  {/* Title */}
                  <div className="h-8 sm:h-9 flex items-center justify-center">
                    <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] group-hover:text-[#0284C7] tracking-tight transition-colors duration-300">
                      Rent
                    </h3>
                  </div>
                  
                  {/* Subtext */}
                  <div className="min-h-[40px] sm:min-h-[44px] flex items-start justify-center mt-2">
                    <p className="text-xs sm:text-sm text-[#556980] leading-relaxed">
                      Find ideal rental homes or list your property.
                    </p>
                  </div>
                </div>
                
                {/* Button */}
                <div className="mt-6 h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-[#0284C7] text-white flex items-center justify-center shadow-md group-hover:scale-115 group-hover:bg-[#0369A1] group-hover:shadow-lg transition-all duration-300 shrink-0">
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
              </Link>
            </motion.div>

            {/* 4. LOAN — Step 4: White Box with PlotJi Deep Navy Accents (#153155) */}
            <motion.div
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.15 }}
              className="bg-white hover:bg-[#F2F6FB] transition-all duration-300 group relative flex flex-col justify-between items-center text-center cursor-pointer min-h-[320px] sm:min-h-[350px] lg:min-h-[370px] py-8 sm:py-10 lg:py-12 px-6 sm:px-8"
            >
              <Link to="/loan" className="flex flex-col items-center justify-between h-full w-full max-w-[260px] focus:outline-none">
                {/* Top Content Block */}
                <div className="flex flex-col items-center w-full">
                  {/* Icon */}
                  <div className="h-24 w-24 sm:h-28 sm:w-28 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <img src="/icons/action-loan.png" alt="Loan" className="h-20 w-20 sm:h-24 sm:w-24 object-contain" />
                  </div>
                  
                  {/* Dash */}
                  <div className="w-10 h-0.5 bg-[#153155] my-4 group-hover:w-16 transition-all duration-300" />
                  
                  {/* Title */}
                  <div className="h-8 sm:h-9 flex items-center justify-center">
                    <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] group-hover:text-[#153155] tracking-tight transition-colors duration-300">
                      Loan
                    </h3>
                  </div>
                  
                  {/* Subtext */}
                  <div className="min-h-[40px] sm:min-h-[44px] flex items-start justify-center mt-2">
                    <p className="text-xs sm:text-sm text-[#556980] leading-relaxed">
                      Hassle-free loan assistance from trusted partners.
                    </p>
                  </div>
                </div>
                
                {/* Button */}
                <div className="mt-6 h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-[#153155] text-white flex items-center justify-center shadow-md group-hover:scale-115 group-hover:bg-[#0D233A] group-hover:shadow-lg transition-all duration-300 shrink-0">
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
              </Link>
            </motion.div>

          </div>

          {/* Right Navy Accent Bar (Extreme Right Edge - 3x Width with line border) */}
          <div className="hidden sm:block sm:w-16 lg:w-24 bg-[#153155] shrink-0 self-stretch border-l border-[#D5CEC5]" />

        </div>
      </section>

      {/* 4. LOCATIONS WE FOCUS ON / Key Locations. */}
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
                {/* Location Image (20% Taller) */}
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

      {/* 5. FEATURED OPPORTUNITIES / Curated Opportunities for Smart Investors */}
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

        {/* 4 Opportunity Cards (Matching /opportunities placecards) */}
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

      {/* 6. CALL TO ACTION BANNER ("Let’s make your next property decision simpler.") */}
      <section className="w-full bg-[#081B2E] border-t border-[#122B45] relative overflow-hidden py-9 sm:py-11 lg:py-12">
        <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-20 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 lg:gap-14">
            {/* Headline & Subtext Block */}
            <motion.div {...fadeUp} className="max-w-xl shrink-0">
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl xl:text-[42px] font-bold text-white tracking-tight leading-tight flex flex-col gap-0.5 sm:gap-1">
                <span>Let’s make your next</span>
                <span><span className="text-[#FF7A00]">property decision</span> simpler.</span>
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
