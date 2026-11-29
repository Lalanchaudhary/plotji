import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { TrackRecordColumn } from "@/components/TrackRecord";
import {
  ArrowRight,
  Compass,
  FileSearch,
  ClipboardCheck,
  LineChart,
  Users,
  ShieldCheck,
  CheckCircle2,
  Building2,
  Scale,
  FileCheck2,
  PhoneCall,
  MessageCircle,
  Droplets,
  AlertTriangle,
  Check,
  X,
  Lock,
  Award,
  Sparkles,
  MapPin,
  Landmark,
  TrendingUp,
  ShieldAlert,
  Eye,
  DollarSign,
  FileText,
  ChevronRight,
  Target,
} from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

export default function About() {
  const [activeDimension, setActiveDimension] = useState(0);
  const [filterMode, setFilterMode] = useState("both"); // "both", "problem", "solution"

  // 5 Detailed Market Problems & How PlotJi Solves Them
  const PROBLEM_SOLUTIONS = [
    {
      id: "title-disputes",
      dimension: "1. Title & Revenue Lineage",
      shortTitle: "Title & Legal Safety",
      marketStat: "68% of Civil Court Cases",
      plotjiStat: "30-Yr Revenue Lineage Audit",
      problemTitle: "Agricultural Conversion Traps & Undisclosed Khatedari Disputes",
      problemDesc:
        "Real estate in India is rife with title opacity. Unorganized local brokers casually offer verbal assurances like 'Sab valid hai ji, registry direct ho jayegi.' In reality, thousands of property buyers in Jaipur discover too late that their plot or apartment carries pending family partition suits, unapproved society layouts, non-demarcated boundaries, or defective Section 90A conversion orders.",
      problemImpact:
        "Sub-registrar registry blocks, bank home loans summarily rejected, and family savings locked in revenue court litigation for 7 to 15 years.",
      plotjiTitle: "Forensic Title Audit & 30-Year Revenue Lineage Verification",
      plotjiDesc:
        "PlotJi's in-house legal advocate desk conducts comprehensive forensic diligence before a single rupee changes hands. We pull 30-year Jamabandi and mutation (Namantaran) records from Tehsil Sanganer and Jaipur revenue offices, cross-reference approved JDA Zone layout footprints, inspect revenue court dispute registries, and verify physical demarcation on the ground.",
      plotjiImpact:
        "100% Legal Title Clarity. We explicitly advise our clients to walk away from any land parcel or property with red flags.",
      icon: FileCheck2,
      accent: "#DC2626",
    },
    {
      id: "pricing-markups",
      dimension: "2. Arbitrary Price Markups",
      shortTitle: "Pricing & Valuation",
      marketStat: "15% - 25% Artificial Markup",
      plotjiStat: "Sub-Registrar Deed Price Comps",
      problemTitle: "Speculative Asking Prices Driven by Collusive Broker Rings",
      problemDesc:
        "Property portals and local broker circles routinely quote inflated figures based on dinner-table optimism rather than actual registered sales. Asking rates can swing by ₹8,000 to ₹15,000 per sq.yd on the exact same street in Jagatpura or Pratap Nagar based solely on the broker's desire to extract maximum commission from an unsuspecting buyer.",
      problemImpact:
        "Buyers overpay by ₹10 Lakhs to ₹35 Lakhs on day one, completely destroying rental yield and wiping out 4 to 6 years of legitimate capital appreciation.",
      plotjiTitle: "Sub-Registrar Registered Deed Valuation Engine",
      plotjiDesc:
        "PlotJi benchmarks property prices against actual registered sale deeds recorded at Jaipur and Sanganer sub-registrar offices over the past 12 months. We analyze real transacted carpet rates, historical growth trajectories, and circle rates to compute empirical fair-market valuation bands.",
      plotjiImpact:
        "Data-backed pricing truth protects our clients from paying speculative broker premiums and arms them with powerful negotiation leverage.",
      icon: Scale,
      accent: "#EA580C",
    },
    {
      id: "groundwater-infra",
      dimension: "3. Liveability & Infrastructure",
      shortTitle: "Water & Liveability",
      marketStat: "2,500+ ppm TDS Tanker Risk",
      plotjiStat: "On-Ground Micro-Colony Audits",
      problemTitle: "Glossy Brochure Promises vs. The Harsh Groundwater Reality",
      problemDesc:
        "Builders and brokers market 'lush green 24/7 living' using glamorous 3D architectural renders. They systematically withhold the harsh ground realities: municipal Bisalpur water connections are 3km away, deep borewells yield hard saline water exceeding 2,800 ppm TDS, and promised 60ft master-plan roads turn out to be 22ft bottleneck corridors that choke during monsoons.",
      problemImpact:
        "Chronic daily water rationing, ₹4,000 to ₹6,000 monthly private tanker bills, damaged plumbing fixtures, and permanent resale liquidity penalties.",
      plotjiTitle: "Groundwater TDS Testing & Physical Road Width Audits",
      plotjiDesc:
        "PlotJi field surveyors physically inspect the property: measuring exact road approach widths with laser meters, testing groundwater TDS levels, inspecting drainage slopes, and cross-referencing JDA Master Plan 2025/2031 notified alignments and gazette notices.",
      plotjiImpact:
        "Complete liveability disclosure report provided before purchase, calculating accurate total cost of ownership and true long-term living quality.",
      icon: Droplets,
      accent: "#0284C7",
    },
    {
      id: "broker-bias",
      dimension: "4. Broker Incentive Conflicts",
      shortTitle: "Broker Kickbacks",
      marketStat: "2% - 4% Developer Kickbacks",
      plotjiStat: "Zero Kickback Fiduciary Policy",
      problemTitle: "Brokers Represent Whoever Pays Them the Highest Kickback",
      problemDesc:
        "The traditional brokerage model in India is fundamentally compromised. Brokers earn their highest commissions from slow-moving, legally questionable, or low-quality projects whose developers offer lucrative 3% to 4% bonuses and foreign trip contests. A broker's financial incentive is directly pitted against the buyer's long-term safety.",
      problemImpact:
        "Clients are aggressively steered into problematic developer inventory, illiquid societies, and delayed projects with severe structural defects.",
      plotjiTitle: "Strict Fiduciary Client Representation",
      plotjiDesc:
        "PlotJi acts strictly as the buyer's or investor's fiduciary representative. We do not accept developer kickbacks or push inventory based on commission incentives. Our advisory recommendations are driven strictly by research, legal safety, and capital preservation.",
      plotjiImpact:
        "100% Alignment with Client Interests. Our sole metric of success is protecting your family's hard-earned capital and maximizing true ROI.",
      icon: Users,
      accent: "#7C3AED",
    },
    {
      id: "post-transaction",
      dimension: "5. Post-Token Abandonment",
      shortTitle: "Custody & Registry",
      marketStat: "Zero Support Post Token",
      plotjiStat: "Full Custody Till Mutation",
      problemTitle: "Brokers Disappear The Moment The Token or Advance Is Paid",
      problemDesc:
        "In the traditional model, once the token advance or broker fee is collected, the broker disappears. The buyer is left entirely alone to navigate confusing bureaucratic hurdles: drafting bilingual registry deeds, paying stamp duty, queueing at sub-registrar offices, following up for JDA lease deed release, and running after the Patwari for official revenue mutation (Namantaran).",
      problemImpact:
        "Unregistered possession risks, severe stamp duty penalty notices, boundary encroachment, and failure to mutate land in official government revenue records.",
      plotjiTitle: "End-to-End Custody from Shortlisting to Government Mutation",
      plotjiDesc:
        "PlotJi's relationship does not end at the handshake. Our team manages deed drafting with registered legal advocates, guides sub-registrar execution, assists with bank loan disbursements at 7.15%, coordinates JDA lease deed clearances, and follows through until official revenue mutation (Namantaran) is recorded in your name.",
      plotjiImpact:
        "Complete peace of mind. Undisputed legal possession and official government title with zero bureaucratic headaches.",
      icon: ShieldCheck,
      accent: "#059669",
    },
  ];

  const COMPARISON_ROWS = [
    {
      metric: "Property Shortlisting",
      traditional: "Pushing whatever developer pays the highest commission or foreign trip contest.",
      plotji: "Filtered purely by your holding horizon, budget, rental yield, and legal risk tolerance.",
    },
    {
      metric: "Title & Legal Diligence",
      traditional: "Casual verbal reassurance: 'Sab valid hai ji, registry direct ho jayegi.'",
      plotji: "30-year Khatedari mutation lineage, Section 90A sanction layout audit, and revenue court search.",
    },
    {
      metric: "Pricing & Valuation",
      traditional: "Inflated asking prices with arbitrary verbal bargaining and broker markups.",
      plotji: "Benchmarked against real registered sale deeds at Sanganer & Jaipur Sub-Registrars.",
    },
    {
      metric: "Liveability & Water Reality",
      traditional: "Glossy brochure promises: '24/7 water supply & uninterrupted green living.'",
      plotji: "Laboratory groundwater TDS testing, tanker expense calculations, and municipal pipeline distance.",
    },
    {
      metric: "Infrastructure Forecasting",
      traditional: "Speculative dinner-table rumors: 'Yahan metro aur IT park aane wala hai.'",
      plotji: "JDA Master Plan 2025/2031 notified alignments, gazette notifications, and ground execution tracking.",
    },
    {
      metric: "Post-Transaction Custody",
      traditional: "Disappears immediately once the token advance or commission is collected.",
      plotji: "Full custody through sub-registrar deed execution, JDA lease deed release, and municipal mutation (Namantaran).",
    },
  ];

  const REAL_CASE_STUDIES = [
    {
      title: "The ₹18 Lakh Price Markup Prevented in Jagatpura",
      locality: "Mahal Road, Jagatpura",
      type: "Residential Plot (250 sq.yd)",
      badge: "Pricing Intelligence",
      story:
        "A local broker quoted a buyer ₹48,000/sq.yd on a 'rare corner plot', claiming prices would jump to ₹55,000 post-Diwali. PlotJi pulled 14 registered sale deeds from the Sanganer Sub-Registrar recorded in the same sector over the preceding 6 months. The real transacted price band was ₹39,500 – ₹41,000/sq.yd. Armed with empirical deed data, our advisory desk negotiated the purchase at ₹40,800/sq.yd — saving the client exactly ₹18 Lakhs upfront.",
      saving: "₹18,00,000 Saved",
    },
    {
      title: "The Undisclosed Section 90A Stay Order in Pratap Nagar",
      locality: "Sector 19, Pratap Nagar",
      type: "Plotted Development",
      badge: "Forensic Legal Audit",
      story:
        "A seller presented a seemingly clean allotment letter and asked for an immediate ₹5 Lakh token advance. During our mandatory 30-year Tehsil mutation lineage search, PlotJi's legal advocates discovered a pending partition lawsuit filed by third-generation Khatedari legal heirs in Sanganer Revenue Court with an interim stay order. We advised the buyer to walk away immediately. Two months later, the plot was officially sealed under revenue injunction.",
      saving: "100% Capital Saved from Litigation",
    },
    {
      title: "The 3,200 ppm Saline Water Reality Check",
      locality: "Malviya Nagar Ext.",
      type: "Independent Villa",
      badge: "Liveability & Water Audit",
      story:
        "A builder advertised 'unlimited sweet borewell water' for an upscale 4 BHK villa. PlotJi's surveyor took an on-site water sample to a certified laboratory: the TDS was 3,200 ppm with severe nitrate contamination. Our infrastructure audit also verified that the municipal Bisalpur pipeline was 2.4 km away with no sanction under current AMRUT plans. We calculated a recurring ₹5,200/month private tanker cost, enabling the buyer to make an informed decision and renegotiate price accordingly.",
      saving: "Protected Daily Health & ₹62,000/yr Tanker Cost",
    },
  ];

  const currentItem = PROBLEM_SOLUTIONS[activeDimension];

  return (
    <div data-testid="about-page" className="bg-[#FAF8F5] min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="pt-6 sm:pt-8 md:pt-10 pb-8 sm:pb-10 md:pb-12 border-b border-[#E8E2D9] bg-[#FAF8F5]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
            {/* Left Column: Title & Mission */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center gap-2">
                <span className="w-6 h-0.5 bg-[#FF7A00]" />
                <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
                  JAIPUR FOCUSED · INDEPENDENT REAL ESTATE INTELLIGENCE
                </p>
              </div>

              <div className="space-y-3">
                <h1 className="font-heading text-3xl sm:text-5xl lg:text-[3.65rem] font-bold text-[#0D233A] tracking-tight leading-tight flex flex-col gap-1.5 sm:gap-2.5">
                  <span>Why PlotJi Exists.</span>
                  <span className="text-[#FF7A00]">Data over broker speculation.</span>
                </h1>
                <p className="text-base sm:text-lg text-[#556980] leading-relaxed max-w-2xl font-normal">
                  Real estate is the largest financial commitment most families and investors ever make. Yet in India, property decisions are routinely made based on broker incentives, developer brochures, and dinner-table hearsay. We founded PlotJi to replace speculation with institutional research, empirical registered comp data, and forensic legal due diligence.
                </p>
              </div>

              {/* 4-Item Live Metric Bar */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8E2D9] shadow-xs text-xs font-medium text-[#0D233A]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-bold text-[#0D233A]">15+ Years</span> On-Ground Experience
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8E2D9] shadow-xs text-xs font-medium text-[#0D233A]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#FF7A00]" />
                  <span className="font-bold text-[#0D233A]">₹850 Cr+</span> Transacted & Audited
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8E2D9] shadow-xs text-xs font-medium text-[#0D233A]">
                  <FileCheck2 className="w-3.5 h-3.5 text-[#FF7A00]" />
                  <span className="font-bold text-[#0D233A]">1,200+</span> Title & Land Checks
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8E2D9] shadow-xs text-xs font-medium text-[#0D233A]">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF7A00]" />
                  <span className="font-bold text-[#0D233A]">Zero Upfront Fees</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
                <Button
                  asChild
                  size="lg"
                  className="w-full sm:w-auto bg-[#FF7A00] hover:bg-[#E06C00] text-white font-bold rounded-xl shadow-sm px-6 justify-center"
                  data-testid="about-explore-button"
                >
                  <Link to="/research">
                    Explore Research Portal <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto bg-white hover:bg-slate-50 border-[#E8E2D9] text-[#0D233A] font-bold rounded-xl justify-center"
                  data-testid="about-consult-button"
                >
                  <Link to="/buy/preferences">
                    Share Your Requirement
                  </Link>
                </Button>
              </div>
            </div>

            {/* Right Column: Track Record Card */}
            <div className="lg:col-span-4 lg:pl-8 xl:pl-10 lg:border-l lg:border-[#E8E3DC] self-center">
              <TrackRecordColumn />
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT WRAPPER */}
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-10 sm:py-16 md:py-20 space-y-16 sm:space-y-20">
        
        {/* 2. THE MARKET PROBLEM & HOW WE SOLVE IT (INTERACTIVE MATRIX) */}
        <section className="space-y-8">
          <div className="max-w-3xl mx-auto text-center space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
              <ShieldAlert className="h-3.5 w-3.5" /> GROUND REALITY VS. OUR SOLUTION
            </div>
            <h2 className="font-heading text-2xl sm:text-4xl font-bold text-[#0D233A]">
              The 5 Deep Flaws in Real Estate & How PlotJi Solves Them
            </h2>
            <p className="text-xs sm:text-base text-[#556980] leading-relaxed">
              When a family buys ₹50,000 of equities, they get audited financial statements and SEBI disclosures. When that same family invests ₹1.5 Crore in property, they are forced into an information vacuum. Here is what is broken and how we fix it.
            </p>
          </div>

          {/* Interactive Controls Bar */}
          <div className="bg-white rounded-3xl border border-[#E8E2D9] p-4 sm:p-6 shadow-xs space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E8E2D9]">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                  SELECT PROPERTY DILIGENCE DIMENSION
                </p>
                <h3 className="font-heading text-lg font-bold text-[#0D233A] mt-0.5">
                  Inspect the Hidden Risks & Our On-Ground Verification Engine
                </h3>
              </div>

              {/* View Mode Filter */}
              <div className="flex items-center bg-[#FAF8F5] p-1 rounded-xl border border-[#E8E2D9] self-start md:self-auto">
                <button
                  onClick={() => setFilterMode("both")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    filterMode === "both"
                      ? "bg-[#0D233A] text-white shadow-xs"
                      : "text-[#556980] hover:text-[#0D233A]"
                  }`}
                >
                  Side by Side
                </button>
                <button
                  onClick={() => setFilterMode("problem")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    filterMode === "problem"
                      ? "bg-red-600 text-white shadow-xs"
                      : "text-[#556980] hover:text-[#0D233A]"
                  }`}
                >
                  The Market Flaw
                </button>
                <button
                  onClick={() => setFilterMode("solution")}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    filterMode === "solution"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-[#556980] hover:text-[#0D233A]"
                  }`}
                >
                  PlotJi Solution
                </button>
              </div>
            </div>

            {/* 5 Dimension Selector Tabs */}
            <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 no-scrollbar">
              {PROBLEM_SOLUTIONS.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => setActiveDimension(idx)}
                  className={`px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                    activeDimension === idx
                      ? "bg-[#FF7A00] text-white border-[#FF7A00] shadow-sm"
                      : "bg-[#FAF8F5] text-[#556980] border-[#E8E2D9] hover:border-[#FF7A00]/50 hover:text-[#0D233A]"
                  }`}
                >
                  <span>{item.dimension}</span>
                </button>
              ))}
            </div>

            {/* Dimension Detail Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              
              {/* Problem Column (Red) */}
              {(filterMode === "both" || filterMode === "problem") && (
                <div
                  className={`bg-red-50/40 border border-red-200/80 rounded-2xl p-5 sm:p-7 flex flex-col justify-between space-y-4 ${
                    filterMode === "problem" ? "lg:col-span-2" : ""
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-red-700 bg-red-100 px-2.5 py-1 rounded-md">
                        The Market Trap & Risk
                      </span>
                      <span className="text-xs font-bold text-red-700 bg-white/80 px-2.5 py-1 rounded-md border border-red-200">
                        {currentItem.marketStat}
                      </span>
                    </div>

                    <h4 className="font-heading text-lg sm:text-xl font-bold text-[#0D233A] leading-snug">
                      {currentItem.problemTitle}
                    </h4>

                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {currentItem.problemDesc}
                    </p>
                  </div>

                  <div className="bg-white rounded-xl p-3.5 sm:p-4 border border-red-200 shadow-2xs space-y-1">
                    <p className="text-xs font-bold text-red-700 flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      The Severe Consequence for Buyers
                    </p>
                    <p className="text-xs text-[#556980] leading-relaxed">
                      {currentItem.problemImpact}
                    </p>
                  </div>
                </div>
              )}

              {/* Solution Column (Emerald / PlotJi Orange) */}
              {(filterMode === "both" || filterMode === "solution") && (
                <div
                  className={`bg-emerald-50/40 border border-emerald-200/80 rounded-2xl p-5 sm:p-7 flex flex-col justify-between space-y-4 ${
                    filterMode === "solution" ? "lg:col-span-2" : ""
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-md">
                        How PlotJi Solves It
                      </span>
                      <span className="text-xs font-bold text-emerald-800 bg-white/80 px-2.5 py-1 rounded-md border border-emerald-200">
                        {currentItem.plotjiStat}
                      </span>
                    </div>

                    <h4 className="font-heading text-lg sm:text-xl font-bold text-[#0D233A] leading-snug">
                      {currentItem.plotjiTitle}
                    </h4>

                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {currentItem.plotjiDesc}
                    </p>
                  </div>

                  <div className="bg-white rounded-xl p-3.5 sm:p-4 border border-emerald-200 shadow-2xs space-y-1">
                    <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                      The PlotJi Guarantee
                    </p>
                    <p className="text-xs text-[#556980] leading-relaxed">
                      {currentItem.plotjiImpact}
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Central Philosophy Banner */}
          <div className="rounded-2xl bg-[#0D233A] text-white p-6 sm:p-8 text-center max-w-4xl mx-auto shadow-md">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00] mb-2">
              THE PLOTJI MANDATE
            </p>
            <p className="font-heading text-lg sm:text-2xl font-bold leading-relaxed">
              Better Information <span className="text-[#FF7A00]">→</span> Better Decisions <span className="text-[#FF7A00]">→</span> Protected Capital <span className="text-[#FF7A00]">→</span> Superior Outcomes
            </p>
          </div>
        </section>

        {/* 3. REAL GROUND CASE STUDIES: EVIDENCE IN ACTION */}
        <section className="space-y-8">
          <div className="max-w-3xl mx-auto text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
              <Eye className="h-3.5 w-3.5" /> REAL JAIPUR CASE STUDIES
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0D233A]">
              How Ground Truth Saves Millions: Real Case Evidence
            </h2>
            <p className="text-xs sm:text-sm text-[#556980]">
              Concrete examples of how PlotJi's empirical data and forensic due diligence protected our clients in Jaipur.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REAL_CASE_STUDIES.map((c, i) => (
              <Card
                key={i}
                className="rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:p-7 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge className="bg-[#FAF8F5] text-[#FF7A00] border border-[#E8E2D9] text-[11px] font-bold">
                      {c.badge}
                    </Badge>
                    <span className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#FF7A00]" />
                      {c.locality}
                    </span>
                  </div>

                  <h3 className="font-heading text-base sm:text-lg font-bold text-[#0D233A] leading-snug">
                    {c.title}
                  </h3>

                  <p className="text-xs sm:text-[13px] text-[#556980] leading-relaxed">
                    {c.story}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F0ECE6] flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                    {c.saving}
                  </span>
                  <span className="text-[11px] font-semibold text-[#8896A6]">
                    {c.type}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* 4. TRADITIONAL BROKER VS. PLOTJI: THE CONTRAST MATRIX */}
        <section className="bg-white rounded-3xl border border-[#E8E2D9] p-5 sm:p-10 lg:p-12 shadow-xs space-y-8">
          <div className="max-w-3xl mx-auto text-center space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
              HOW WE OPERATE DIFFERENTLY
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0D233A]">
              Traditional Broker vs. PlotJi Real Estate Intelligence
            </h2>
            <p className="text-xs sm:text-sm text-[#556980]">
              A side-by-side comparison of standard industry practices versus PlotJi's institutional due-diligence standard.
            </p>
          </div>

          {/* Desktop Table View (hidden on mobile, visible sm+) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E8E2D9] bg-[#FAF8F5] text-[#0D233A]">
                  <th className="py-3.5 px-4 font-bold uppercase tracking-wider text-xs">Diligence Dimension</th>
                  <th className="py-3.5 px-4 font-bold text-red-700 bg-red-50/50">Traditional Local Broker</th>
                  <th className="py-3.5 px-4 font-bold text-emerald-800 bg-emerald-50/60">PlotJi Advisory Desk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E2D9]">
                {COMPARISON_ROWS.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 font-bold text-[#0D233A] whitespace-nowrap">
                      {row.metric}
                    </td>
                    <td className="py-4 px-4 text-slate-600 bg-red-50/20 leading-relaxed">
                      <div className="flex items-start gap-2">
                        <X className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                        <span>{row.traditional}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-[#0D233A] font-medium bg-emerald-50/30 leading-relaxed">
                      <div className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{row.plotji}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card-Based Comparison (sm:hidden) */}
          <div className="sm:hidden space-y-4">
            {COMPARISON_ROWS.map((row, idx) => (
              <div key={idx} className="bg-[#FAF8F5] rounded-2xl border border-[#E8E2D9] p-4 space-y-3">
                <p className="font-heading text-sm font-bold text-[#0D233A] border-b border-[#E8E2D9] pb-2">
                  {row.metric}
                </p>
                <div className="space-y-2 text-xs">
                  <div className="bg-red-50/60 border border-red-200/60 rounded-xl p-3 text-slate-700">
                    <p className="font-bold text-red-700 flex items-center gap-1.5 mb-1">
                      <X className="h-3.5 w-3.5 text-red-500" /> Traditional Broker
                    </p>
                    <p className="leading-relaxed">{row.traditional}</p>
                  </div>
                  <div className="bg-emerald-50/60 border border-emerald-200/60 rounded-xl p-3 text-[#0D233A]">
                    <p className="font-bold text-emerald-700 flex items-center gap-1.5 mb-1">
                      <Check className="h-3.5 w-3.5 text-emerald-600" /> PlotJi Standard
                    </p>
                    <p className="leading-relaxed font-medium">{row.plotji}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. THE 4 OPERATIONAL DILIGENCE ENGINES */}
        <section className="space-y-8">
          <div className="max-w-3xl mx-auto text-center space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
              OUR INFRASTRUCTURE & CAPABILITIES
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0D233A]">
              The 4 Diligence Engines Powering PlotJi
            </h2>
            <p className="text-xs sm:text-sm text-[#556980]">
              How our on-ground team inspects, verifies, evaluates, and negotiates properties across Jaipur.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="rounded-3xl border border-orange-200/60 bg-white p-6 sm:p-8 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-[#FF7A00]">
                  <MapPin className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-xl font-bold text-[#0D233A]">
                  1. Locality & Micro-Colony Audits
                </h3>
                <p className="text-xs sm:text-sm text-[#556980] leading-relaxed">
                  Jaipur cannot be analyzed as a single monolithic city. We audit micro-pockets: Nilay Kunj vs. Mahal Road high-rises vs. CBI Colony vs. Pratap Nagar sectors. We track real road widths, drainage bottlenecks, and water security on-ground.
                </p>
              </div>
            </Card>

            <Card className="rounded-3xl border border-blue-200/60 bg-white p-6 sm:p-8 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                  <FileCheck2 className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-xl font-bold text-[#0D233A]">
                  2. Forensic Title & Legal Due Diligence
                </h3>
                <p className="text-xs sm:text-sm text-[#556980] leading-relaxed">
                  Our legal advocates examine 30-year revenue records at Tehsil Sanganer and JDA Zone offices. We verify Section 90A conversion receipts, approved building footprints, and certify zero pending family partition or court disputes.
                </p>
              </div>
            </Card>

            <Card className="rounded-3xl border border-emerald-200/60 bg-white p-6 sm:p-8 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <Scale className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-xl font-bold text-[#0D233A]">
                  3. Sub-Registrar Registered Comps
                </h3>
                <p className="text-xs sm:text-sm text-[#556980] leading-relaxed">
                  We analyze actual registered transaction deeds from Jaipur sub-registrar offices over the past 12 months. This empirical pricing truth protects our clients from paying inflated broker asking rates.
                </p>
              </div>
            </Card>

            <Card className="rounded-3xl border border-purple-200/60 bg-white p-6 sm:p-8 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="font-heading text-xl font-bold text-[#0D233A]">
                  4. End-to-End Client Representation
                </h3>
                <p className="text-xs sm:text-sm text-[#556980] leading-relaxed">
                  Whether you are buying a JDA plot, selling a family villa, leasing an apartment, or seeking home loan sanction at 7.15%, we represent your interests with zero upfront fees until successful execution.
                </p>
              </div>
            </Card>
          </div>
        </section>

        {/* 6. THE PLOTJI ADVISORY CODE OF ETHICS */}
        <section className="bg-white rounded-3xl border border-[#E8E2D9] p-5 sm:p-10 lg:p-12 shadow-xs space-y-8">
          <div className="max-w-3xl mx-auto text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
              <ShieldCheck className="h-3.5 w-3.5" /> CLIENT-FIRST FIDUCIARY RESPONSIBILITY
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0D233A]">
              The PlotJi Advisory Code of Ethics
            </h2>
            <p className="text-xs sm:text-sm text-[#556980]">
              Five non-negotiable principles that govern every property audit, seller mandate, and client representation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-[#FAF8F5] rounded-2xl border border-[#E8E2D9] p-6 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#FF7A00] border border-[#E8E2D9] shadow-2xs">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <h4 className="font-heading text-base font-bold text-[#0D233A]">
                  Uncompromising Ground Truth
                </h4>
              </div>
              <p className="text-xs text-[#556980] leading-relaxed">
                If a property carries a 20ft road liquidity discount, an unresolved mutation dispute, or heavy tanker dependency, we tell you explicitly before you write a single rupee token.
              </p>
            </div>

            <div className="bg-[#FAF8F5] rounded-2xl border border-[#E8E2D9] p-6 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#FF7A00] border border-[#E8E2D9] shadow-2xs">
                  <Award className="h-4 w-4" />
                </div>
                <h4 className="font-heading text-base font-bold text-[#0D233A]">
                  Zero Commission Conflict
                </h4>
              </div>
              <p className="text-xs text-[#556980] leading-relaxed">
                We do not push inventory based on developer kickbacks. Our advisory recommendations are driven strictly by research, legal safety, and capital preservation.
              </p>
            </div>

            <div className="bg-[#FAF8F5] rounded-2xl border border-[#E8E2D9] p-6 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#FF7A00] border border-[#E8E2D9] shadow-2xs">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <h4 className="font-heading text-base font-bold text-[#0D233A]">
                  Empirical Registry Pricing
                </h4>
              </div>
              <p className="text-xs text-[#556980] leading-relaxed">
                We price real estate based on real registered deed transactions from government sub-registrars, completely ignoring speculative portal listings and broker hype.
              </p>
            </div>

            <div className="bg-[#FAF8F5] rounded-2xl border border-[#E8E2D9] p-6 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#FF7A00] border border-[#E8E2D9] shadow-2xs">
                  <Lock className="h-4 w-4" />
                </div>
                <h4 className="font-heading text-base font-bold text-[#0D233A]">
                  Zero Spam & Privacy Guarantee
                </h4>
              </div>
              <p className="text-xs text-[#556980] leading-relaxed">
                Your phone number and property criteria are strictly guarded. We never sell, distribute, or leak your contact details to third-party telemarketers or builder sales centers.
              </p>
            </div>

            <div className="bg-[#FAF8F5] rounded-2xl border border-[#E8E2D9] p-6 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-[#FF7A00] border border-[#E8E2D9] shadow-2xs">
                  <Landmark className="h-4 w-4" />
                </div>
                <h4 className="font-heading text-base font-bold text-[#0D233A]">
                  Complete Revenue Custody
                </h4>
              </div>
              <p className="text-xs text-[#556980] leading-relaxed">
                Our responsibility extends through deed drafting, stamp duty calculation, sub-registrar execution, and official mutation (Namantaran) in revenue records.
              </p>
            </div>

            {/* Final Highlight Card */}
            <div className="bg-[#0D233A] rounded-2xl text-white p-6 space-y-3 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                  OUR PROMISE
                </span>
                <h4 className="font-heading text-base font-bold text-white mt-1">
                  100% Unbiased Advisory
                </h4>
                <p className="text-xs text-gray-300 mt-2 leading-relaxed">
                  If a property is overpriced by 15%, we show you the registry proofs. If a colony has a pending 90A obstacle, we advise walking away. Your capital safety is our singular metric of success.
                </p>
              </div>
              <div className="pt-2 text-xs font-semibold text-[#FF7A00]">
                Built on Trust. Proven in Jaipur.
              </div>
            </div>
          </div>
        </section>

        {/* 7. JAIPUR ROOTS & ON-GROUND FOOTPRINT */}
        <section className="space-y-6">
          <div className="rounded-3xl bg-white border border-[#E8E2D9] p-6 sm:p-10 lg:p-12 shadow-xs">
            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#FF7A00]" />
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                    ON-GROUND JAIPUR OPERATIONS
                  </p>
                </div>
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                  Headquartered in South Jaipur. Active Across Key Corridors.
                </h3>
                <p className="text-xs sm:text-sm text-[#556980] leading-relaxed">
                  PlotJi operates from the heart of Jaipur's high-growth southern corridor along Mahal Road, Jagatpura. Our team of local field surveyors, title lawyers, revenue record clerks, and valuation analysts live and work in the micro-markets we cover:
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    "Jagatpura (Mahal Road Belt)",
                    "Sitapura (RIICO & EPIP)",
                    "Pratap Nagar (RHB Sectors 8–26)",
                    "Malviya Nagar & Calgiri Marg",
                    "Mansarovar Extension",
                    "Tonk Road & Airport Zone",
                    "Ajmer Road Expressway",
                    "Jaipur Ring Road Corridor",
                  ].map((loc, i) => (
                    <span
                      key={i}
                      className="text-xs px-3 py-1 rounded-lg bg-[#FAF8F5] border border-[#E8E2D9] text-[#0D233A] font-medium"
                    >
                      {loc}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 bg-[#FAF8F5] border border-[#E8E2D9] rounded-2xl p-6 space-y-3.5">
                <h4 className="font-heading text-sm font-bold text-[#0D233A] uppercase tracking-wider">
                  Contact the Advisory Desk
                </h4>
                <div className="space-y-2 text-xs text-slate-700">
                  <p className="flex items-center gap-2">
                    <PhoneCall className="h-3.5 w-3.5 text-[#FF7A00]" />
                    <span className="font-bold">+91 80055 95460</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                    <span>WhatsApp Advisory Direct</span>
                  </p>
                  <p className="flex items-start gap-2 pt-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>PlotJi Headquarters, Mahal Road, Jagatpura, Jaipur, Rajasthan 302017</span>
                  </p>
                </div>
                <div className="pt-2 border-t border-[#E8E2D9]">
                  <a
                    href="https://wa.me/918005595460?text=Hi%20PlotJi,%20I%20want%20to%20discuss%20property%20advisory%20in%20Jaipur"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D233A] hover:bg-[#1a3854] text-white text-xs font-bold transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#FF7A00]" /> Chat with Senior Consultant
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 8. CALL TO ACTION BANNER ("Let’s make your next property decision simpler.") */}
      <section className="w-full bg-[#081B2E] border-t border-[#122B45] relative overflow-hidden py-9 sm:py-11 lg:py-12" data-testid="about-cta">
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
