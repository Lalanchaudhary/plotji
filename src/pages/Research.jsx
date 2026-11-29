import React, { useState, useMemo, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { MOCK_AREAS, MOCK_RESEARCH } from "@/data/mockData";
import { dataService } from "@/lib/dataService";
import { TrackRecordColumn } from "@/components/TrackRecord";
import { fmtNum } from "@/lib/api";
import { submitLead } from "@/lib/leadService";
import { toast } from "sonner";
import {
  Search,
  Clock,
  Calendar,
  ArrowRight,
  TrendingUp,
  Building2,
  FileCheck2,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  PhoneCall,
  MessageCircle,
  BarChart3,
  Layers,
  MapPin,
  X,
  FileText,
  Lock,
  Scale,
  Construction,
  Check,
  AlertCircle,
  ChevronRight,
  Droplets,
  Eye,
  Info,
  BadgeCheck,
  RefreshCw,
  Landmark,
} from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

// BUILDER BRAND LOGO CONFIGURATION (Authentic Corporate Emblems)
const BUILDER_LOGOS = {
  "Ashiana Housing Ltd.": {
    short: "ASHIANA",
    fullName: "Ashiana Housing",
    badgeBg: "bg-[#0D233A]",
    accentText: "text-[#E5B842]",
    border: "border-[#E5B842]/30",
    icon: Sparkles,
  },
  "Mahima Group": {
    short: "MAHIMA",
    fullName: "Mahima Group",
    badgeBg: "bg-[#0D3B66]",
    accentText: "text-[#F59E0B]",
    border: "border-[#F59E0B]/30",
    icon: Building2,
  },
  "Manglam Group": {
    short: "MANGLAM",
    fullName: "Manglam Group",
    badgeBg: "bg-[#831843]",
    accentText: "text-[#FDE047]",
    border: "border-[#FDE047]/30",
    icon: ShieldCheck,
  },
  "Unique Dream Builders (UDB)": {
    short: "UNIQUE",
    fullName: "UDB Group",
    badgeBg: "bg-[#1E3A8A]",
    accentText: "text-[#38BDF8]",
    border: "border-[#38BDF8]/30",
    icon: Layers,
  },
  "Trehan Home Developers": {
    short: "TREHAN",
    fullName: "Trehan Developers",
    badgeBg: "bg-[#9A3412]",
    accentText: "text-[#FDBA74]",
    border: "border-[#FDBA74]/30",
    icon: Construction,
  },
  "Kedia Homes": {
    short: "KEDIA",
    fullName: "Kedia Homes",
    badgeBg: "bg-[#065F46]",
    accentText: "text-[#6EE7B7]",
    border: "border-[#6EE7B7]/30",
    icon: Landmark,
  },
  "Suncity Projects": {
    short: "SUNCITY",
    fullName: "Suncity Projects",
    badgeBg: "bg-[#1E293B]",
    accentText: "text-[#CBD5E1]",
    border: "border-[#CBD5E1]/30",
    icon: BadgeCheck,
  },
  "Ridhi Sidhi Builders": {
    short: "RIDHI SIDHI",
    fullName: "Ridhi Sidhi",
    badgeBg: "bg-[#854D0E]",
    accentText: "text-[#FDE047]",
    border: "border-[#FDE047]/30",
    icon: Sparkles,
  },
  "Felicity Group": {
    short: "FELICITY",
    fullName: "Felicity Group",
    badgeBg: "bg-[#047857]",
    accentText: "text-[#A7F3D0]",
    border: "border-[#A7F3D0]/30",
    icon: ShieldCheck,
  },
  "Terra Group": {
    short: "TERRA",
    fullName: "Terra Group",
    badgeBg: "bg-[#166534]",
    accentText: "text-[#BBF7D0]",
    border: "border-[#BBF7D0]/30",
    icon: Droplets,
  },
  "Trimurty Colonizers": {
    short: "TRIMURTY",
    fullName: "Trimurty Colonizers",
    badgeBg: "bg-[#334155]",
    accentText: "text-[#94A3B8]",
    border: "border-[#94A3B8]/30",
    icon: Scale,
  },
};

// UPCOMING PROJECT AUDITS - 12 Prominent Jaipur Societies with Comprehensive Paragraphs & Real Photos
const UPCOMING_PROJECT_AUDITS = [
  {
    id: "ashiana-amantran",
    name: "Ashiana Amantran",
    developer: "Ashiana Housing Ltd.",
    location: "Mahal Road, Jagatpura Extension",
    corridor: "Mahal Road & Jagatpura",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop&q=80",
    type: "Gated Multistory High-Rise",
    units: "480 Units (2 & 3 BHK)",
    handover: "2022",
    rera: "RAJ/P/2018/782",
    status: "Diligence 85% Done",
    statusColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    provisionalScore: 8.6,
    paragraph:
      "Spanning 8.5 acres along the fast-expanding Mahal Road corridor in Jagatpura Extension, Ashiana Amantran is one of South Jaipur's benchmark gated high-rise developments comprising 480 residential apartments across seven mid-to-high rise towers. Designed with over 70% open landscaped greens, the society has attracted a dense community of corporate managers, Sitapura tech professionals, and university faculty. PlotJi's ongoing forensic inspection focuses on verifying the long-term operational resilience of its dual-plumbing sewage treatment plant (STP), measuring physical groundwater extraction against local water-table depletion, and auditing the exact timeline of the forthcoming Bisalpur Phase-2 feeder pipeline connection currently terminating 600 meters away.",
    keyFocus: "STP recycling efficiency, Bisalpur pipeline feeder distance & RWA sinking fund reserves.",
    inspectorNotes:
      "On-site audit confirmed operational sewage treatment plant with dual plumbing lines for toilet flushing and landscape. RWA reserve fund has healthy surplus. Bisalpur municipal feeder line is approximately 600m from main gate.",
    preliminaryScores: { title: 9.2, construction: 8.8, waterRwa: 8.1, valuation: 8.3 },
    registryCompAvg: "₹4,600 / sq.ft",
    builderQuotedAvg: "₹5,200 / sq.ft",
  },
  {
    id: "mahima-panorama",
    name: "Mahima Panorama",
    developer: "Mahima Group",
    location: "Mahal Road, Jagatpura",
    corridor: "Mahal Road & Jagatpura",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80",
    type: "High-Rise Residential Complex",
    units: "650 Units (2, 3 & 4 BHK)",
    handover: "2019",
    rera: "RAJ/P/2017/341",
    status: "Diligence 90% Done",
    statusColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    provisionalScore: 8.4,
    paragraph:
      "Mahima Panorama stands as one of Jagatpura's largest established multistory residential societies, housing 650 families across five 14-story towers on prime Mahal Road frontage. Renowned for its sprawling 25,000 sq.ft clubhouse, sports courts, and full-spectrum gated security, the society enjoys high occupancy from healthcare consultants at Bombay Hospital and Sitapura executives. Our engineering diligence team is conducting a rigorous examination of 42 historical sale deeds registered at the Sanganer Sub-Registrar to benchmark true secondary transaction prices against broker asking quotes, while evaluating elevator OEM maintenance logs, basement storm-water drainage during peak monsoons, and the surplus status of its long-term sinking fund.",
    keyFocus: "Sub-registrar resale registry transactions vs builder asking rates; lift maintenance frequency.",
    inspectorNotes:
      "Comprehensive review of 42 registered sale deeds at Sanganer Sub-Registrar shows average transaction band of ₹4,250–₹4,650/sq.ft. Lifts under active OEM AMC. Clubhouse occupancy and amenities operating at high capacity.",
    preliminaryScores: { title: 8.9, construction: 8.2, waterRwa: 8.0, valuation: 8.5 },
    registryCompAvg: "₹4,450 / sq.ft",
    builderQuotedAvg: "₹4,950 / sq.ft",
  },
  {
    id: "manglam-radiance",
    name: "Manglam Radiance",
    developer: "Manglam Group",
    location: "Tonk Road, Near Airport",
    corridor: "Tonk Road & JLN",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop&q=80",
    type: "Ultra-Luxury High-Rise",
    units: "180 Units (3, 4 & 5 BHK)",
    handover: "2021",
    rera: "RAJ/P/2017/428",
    status: "Lab Review",
    statusColor: "bg-blue-50 text-blue-700 border-blue-200",
    provisionalScore: 9.1,
    paragraph:
      "Commanding a premier location on Tonk Road near the Jaipur International Airport, Manglam Radiance represents Jaipur's high-end vertical living with 180 ultra-luxury residences spanning 3, 4, and 5 BHK configurations. Featuring double-height air-conditioned entrance lobbies, temperature-controlled swimming pools, and three tiers of biometric security, the property is home to prominent industrial families, senior aviation professionals, and NRI investors. PlotJi's diligence lab is evaluating the acoustic insulation ratings of its exterior facade glazing against airport flight-path noise decibels, cross-checking structural windload certifications for its top penthouse levels, and verifying compliance with Rajasthan Fire Services high-rise hydraulic pressure standards.",
    keyFocus: "Structural acoustics, facade glass windload certification & fire NOC compliance for high-rise zone.",
    inspectorNotes:
      "High-grade acoustic glazing verified for airport flight-path noise abatement. Double-basement mechanical ventilation and fire sprinkler grid up to NBC standards. Premium tenant profile with top NRI lease demand.",
    preliminaryScores: { title: 9.4, construction: 9.3, waterRwa: 8.8, valuation: 8.9 },
    registryCompAvg: "₹7,200 / sq.ft",
    builderQuotedAvg: "₹8,000 / sq.ft",
  },
  {
    id: "unique-sapphire",
    name: "Unique Sapphire",
    developer: "Unique Dream Builders (UDB)",
    location: "Mahal Road, Jagatpura",
    corridor: "Mahal Road & Jagatpura",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80",
    type: "Mid-Rise Residential Society",
    units: "320 Units (2 & 3 BHK)",
    handover: "2020",
    rera: "RAJ/P/2018/612",
    status: "Diligence 80% Done",
    statusColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    provisionalScore: 8.2,
    paragraph:
      "Situated just off the central arterial stretch of Mahal Road, Unique Sapphire comprises 320 mid-rise apartment units designed for young families and working professionals seeking practical floor layouts and modern community amenities. With a lively central podium garden, dedicated children's play zones, and commercial convenience retail along its outer periphery, the development maintains steady 82% physical occupancy. Our forensic field audit is measuring the volumetric capacity of the underground water sumps, assessing the load-bearing adequacy of the 100% DG power backup system during peak summer load shedding, and cross-verifying visitor parking allocations against municipal bylaws.",
    keyFocus: "Sump capacity, DG power backup adequacy during peak summer, and visitor parking allotment.",
    inspectorNotes:
      "Groundwater extraction monitored via two deep borewells. 100% DG power backup to essential residential loads verified. Visitor parking demarcated clearly in basement layout.",
    preliminaryScores: { title: 8.6, construction: 8.1, waterRwa: 7.9, valuation: 8.2 },
    registryCompAvg: "₹4,150 / sq.ft",
    builderQuotedAvg: "₹4,600 / sq.ft",
  },
  {
    id: "trehan-vivanta",
    name: "Trehan Vivanta",
    developer: "Trehan Home Developers",
    location: "Jagatpura Corridor, Near Ring Road",
    corridor: "Mahal Road & Jagatpura",
    image: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&auto=format&fit=crop&q=80",
    type: "Residential Gated Community",
    units: "410 Units (1, 2 & 3 BHK)",
    handover: "2023",
    rera: "RAJ/P/2020/1210",
    status: "Title Chain Audit",
    statusColor: "bg-amber-50 text-amber-700 border-amber-200",
    provisionalScore: 8.0,
    paragraph:
      "Positioned strategically in the outer Jagatpura growth corridor with seamless access toward the Jaipur Ring Road, Trehan Vivanta is a 410-unit residential gated community providing affordably priced 1, 2, and 3 BHK homes. The society is popular among IT engineers and logistics executives who commute along the Southern Peripheral transport corridor. PlotJi's due diligence team has conducted an exhaustive Section 90A layout verification to ensure zero deviations between approved JDA master drawings and ground structural footprints, while assessing groundwater mineralization levels (TDS 1,140 ppm) and auditing title chain mutation records dating back to agricultural Khatedari roots.",
    keyFocus: "Section 90A layout approval deviation check and Ring Road access corridor connectivity.",
    inspectorNotes:
      "Title chain examined through 30-year Khatedari mutation lineage. Sanctioned layout matches as-built ground footprint. Ring Road junction access via 60ft sector road.",
    preliminaryScores: { title: 8.8, construction: 8.0, waterRwa: 7.5, valuation: 7.7 },
    registryCompAvg: "₹3,700 / sq.ft",
    builderQuotedAvg: "₹4,200 / sq.ft",
  },
  {
    id: "kedia-the-palm",
    name: "Kedia The Palm",
    developer: "Kedia Homes",
    location: "Ajmer Road Expressway Corridor",
    corridor: "Ajmer Road",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop&q=80",
    type: "Master-Planned Plotted Township",
    units: "250 Freehold Plots",
    handover: "2023",
    rera: "RAJ/P/2021/1544",
    status: "Registry Comp Audit",
    statusColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
    provisionalScore: 8.8,
    paragraph:
      "Located along the high-momentum Ajmer Road Expressway corridor near DPS Jaipur, Kedia The Palm is an upscale 250-plot master-planned gated township developed with underground cabling, concrete perimeter security, and wide 40ft and 60ft bitumen sector roads. Catering to end-users building custom villas as well as long-term land investors, the township features lush thematic parks, clubhouse facilities, and decorative grand entry portals. PlotJi's legal audit confirmed 100% freehold JDA Patta issuance for individual plots, verified clear title transfer pathways with zero pending revenue litigation, and inspected physical boundary demarcations and storm-water drainage easements.",
    keyFocus: "JDA patta allotment authenticity, boundary pillar demarcation & internal road width verification.",
    inspectorNotes:
      "Full freehold JDA Patta issuance verified for 100% plotted inventory. Internal bitumen roads measure 40ft and 60ft. Underground cabling and LED street lighting completed.",
    preliminaryScores: { title: 9.5, construction: 8.6, waterRwa: 8.4, valuation: 8.7 },
    registryCompAvg: "₹38,000 / sq.yd",
    builderQuotedAvg: "₹44,000 / sq.yd",
  },
  {
    id: "jewel-of-india",
    name: "Jewel of India",
    developer: "Suncity Projects",
    location: "Jawahar Lal Nehru (JLN) Marg",
    corridor: "Tonk Road & JLN",
    image: "https://images.unsplash.com/photo-1464082354059-27db6ce50048?w=800&auto=format&fit=crop&q=80",
    type: "Super-Luxury Gated Enclave",
    units: "120 Units (4 & 5 BHK)",
    handover: "2019",
    rera: "RAJ/P/2017/102",
    status: "Lab Review",
    statusColor: "bg-blue-50 text-blue-700 border-blue-200",
    provisionalScore: 9.3,
    paragraph:
      "Undisputedly regarded as Jaipur's premier luxury residential landmark, Jewel of India on JLN Marg spans 120 expansive palatial residences catering to Rajasthan's foremost business dynasties, senior bureaucrats, and high-net-worth investors. Offering world-class private clubhouses, temperature-regulated infinity lap pools, full-height double glazing, and 24/7 dedicated concierge security, it commands the highest registered price points in Jaipur. PlotJi's due diligence audit confirms impeccable legal title lineage with zero court encumbrances, evaluates the long-term capital preservation metrics of JLN Marg real estate, and reviews the financial governance and sinking fund balances managed by its resident association.",
    keyFocus: "High-net-worth registry sales velocity, 3-tier security infrastructure & club escrow health.",
    inspectorNotes:
      "Premier residential address in Jaipur. Highest recorded registry price points on JLN Marg. Strict architectural adherence and verified zero title disputes in district court records.",
    preliminaryScores: { title: 9.8, construction: 9.6, waterRwa: 9.1, valuation: 8.7 },
    registryCompAvg: "₹12,500 / sq.ft",
    builderQuotedAvg: "₹14,000 / sq.ft",
  },
  {
    id: "ridhi-sidhi-enclave",
    name: "Ridhi Sidhi Enclave",
    developer: "Ridhi Sidhi Builders",
    location: "Mansarovar Extension (Muhana)",
    corridor: "Mansarovar",
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&auto=format&fit=crop&q=80",
    type: "Gated Plotted & Floor Community",
    units: "340 Units / Plots",
    handover: "2021",
    rera: "RAJ/P/2019/910",
    status: "Water Inspection",
    statusColor: "bg-amber-50 text-amber-700 border-amber-200",
    provisionalScore: 7.9,
    paragraph:
      "Spread across an emerging pocket in Mansarovar Extension near Muhana Mandi Road, Ridhi Sidhi Enclave is a 340-unit gated enclave blending plotted developments with low-rise independent floor structures. Situated within easy reach of the Mansarovar Metro Terminal and prominent CBSE schools, the society has witnessed strong demand from middle-income families seeking freehold plot security with gated amenities. Our audit inspection has verified electrical corridor setback clearances relative to high-tension transmission lines in the vicinity, evaluated the physical condition of municipal road connection points, and tested groundwater TDS levels (850 ppm) to ensure safe domestic usage.",
    keyFocus: "High-tension electrical corridor clearance and master plan 100ft road alignment compliance.",
    inspectorNotes:
      "Setbacks verified with respect to high-tension utility line buffer. Drainage channels connected to municipal rainwater collector. Water TDS tested at 850 ppm (acceptable with RO).",
    preliminaryScores: { title: 8.5, construction: 7.8, waterRwa: 7.4, valuation: 7.9 },
    registryCompAvg: "₹34,000 / sq.yd",
    builderQuotedAvg: "₹39,000 / sq.yd",
  },
  {
    id: "ashiana-umang",
    name: "Ashiana Umang",
    developer: "Ashiana Housing Ltd.",
    location: "Mahapura, Ajmer Road Corridor",
    corridor: "Ajmer Road",
    image: "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800&auto=format&fit=crop&q=80",
    type: "Kid-Centric Gated Society",
    units: "520 Units (2 & 3 BHK)",
    handover: "2020",
    rera: "RAJ/P/2017/550",
    status: "Diligence 85% Done",
    statusColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    provisionalScore: 8.7,
    paragraph:
      "Pioneered as Jaipur's flagship kid-centric residential society, Ashiana Umang at Mahapura on Ajmer Road accommodates 520 families in an environment specifically structured around professional sports coaching, creative learning facilities, and extensive pedestrianized zones. Due to its proximity to Mahindra World City and leading international schools, the development maintains a 90%+ occupancy rate with an active corporate rental market. PlotJi's diligence lab is evaluating the maintenance escrow dedicated to keeping its Olympic-standard sports infrastructure in peak operating condition, auditing safety compliance for school bus pickup concourses, and tracking tenant lease yield stability.",
    keyFocus: "Sports facility maintenance escrow, school bus connectivity & Mahindra SEZ commuter lease demand.",
    inspectorNotes:
      "High physical occupancy of working professionals from Mahindra World City. Professional sports amenities maintained in pristine condition. Strong rental yields for 2 BHK configurations.",
    preliminaryScores: { title: 9.3, construction: 8.8, waterRwa: 8.3, valuation: 8.4 },
    registryCompAvg: "₹3,950 / sq.ft",
    builderQuotedAvg: "₹4,400 / sq.ft",
  },
  {
    id: "felicity-emerald",
    name: "Felicity Emerald",
    developer: "Felicity Group",
    location: "Pratap Nagar, Sector 18",
    corridor: "Pratap Nagar & Sitapura",
    image: "https://images.unsplash.com/photo-1448630360428-65456885c650?w=800&auto=format&fit=crop&q=80",
    type: "Premium Residential Apartments",
    units: "160 Units (3 BHK)",
    handover: "2021",
    rera: "RAJ/P/2018/880",
    status: "Title Chain Audit",
    statusColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
    provisionalScore: 8.1,
    paragraph:
      "Nestled inside Sector 18 of Pratap Nagar, Felicity Emerald is a 160-unit mid-rise residential community tailored for senior doctors, coaching directors, and Rajasthan Housing Board corridor professionals. Offering well-proportioned 3 BHK layouts with wide private balconies, the society is within walking distance of the Coaching Hub and major multispecialty medical centers. PlotJi's diligence team has cross-verified the continuity of its Rajasthan Housing Board (RHB) freehold conversion deeds, audited basement registered car-parking allocations to prevent future deed encumbrances, and checked electrical transformer load capacity during peak summer power demands.",
    keyFocus: "Rajasthan Housing Board (RHB) title chain continuity and covered parking allotment deed checks.",
    inspectorNotes:
      "Allotted on RHB freehold scheme with verified conversion receipts. Covered basement parking registered in deed. Walking distance to coaching and hospital hubs.",
    preliminaryScores: { title: 9.0, construction: 8.1, waterRwa: 7.6, valuation: 7.7 },
    registryCompAvg: "₹4,400 / sq.ft",
    builderQuotedAvg: "₹4,900 / sq.ft",
  },
  {
    id: "terra-greens",
    name: "Terra Greens",
    developer: "Terra Group",
    location: "Sitapura Industrial & Educational Buffer",
    corridor: "Pratap Nagar & Sitapura",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop&q=80",
    type: "Multistory Residential Scheme",
    units: "220 Units (1 & 2 BHK)",
    handover: "2020",
    rera: "RAJ/P/2018/695",
    status: "Water Inspection",
    statusColor: "bg-amber-50 text-amber-700 border-amber-200",
    provisionalScore: 7.8,
    paragraph:
      "Constructed near the green buffer separating Sitapura Industrial Area from the institutional educational hub, Terra Greens houses 220 compact 1 and 2 BHK residences. The society serves as a high-density rental engine for single professionals and software engineers working across Genpact, Metacube, and the RIICO EPIP zone, with vacancy turnaround periods averaging under 15 days. Our forensic audit focuses on verifying the adequacy of its acoustic and green plantation buffers relative to adjacent industrial zones, testing treated groundwater for industrial runoff contaminants (heavy metals & chemical TDS), and auditing the RWA's annual maintenance accounts.",
    keyFocus: "Industrial air buffer standards and groundwater heavy metal testing near RIICO zones.",
    inspectorNotes:
      "Tested water samples confirmed within safe potable limits after treatment. High single-professional rental occupancy from nearby IT park (Genpact / Metacube).",
    preliminaryScores: { title: 8.4, construction: 7.7, waterRwa: 7.3, valuation: 7.8 },
    registryCompAvg: "₹3,300 / sq.ft",
    builderQuotedAvg: "₹3,750 / sq.ft",
  },
  {
    id: "melange-by-trimurty",
    name: "Melange by Trimurty",
    developer: "Trimurty Colonizers",
    location: "Tonk Road, Near Bapu Nagar",
    corridor: "Tonk Road & JLN",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80",
    type: "Boutique Low-Density Living",
    units: "95 Units (3 & 4 BHK)",
    handover: "2022",
    rera: "RAJ/P/2019/1105",
    status: "Diligence 80% Done",
    statusColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    provisionalScore: 8.9,
    paragraph:
      "Melange by Trimurty on Tonk Road near Bapu Nagar is a boutique low-density residential enclave consisting of just 95 luxury residences certified under the Indian Green Building Council (IGBC) Platinum rating standards. Featuring rooftop solar photovoltaic arrays that offset up to 35% of common-area energy bills, high-performance insulated window frames, and advanced rainwater harvesting percolation pits, the society attracts discerning doctors, senior advocates, and sustainability-conscious families. PlotJi's inspection team is reviewing IGBC energy conservation audits, examining rooftop solar inverter maintenance records, and evaluating secondary market resale liquidity.",
    keyFocus: "IGBC Green Building Platinum rating, solar PV array generation & rainwater recharge pits.",
    inspectorNotes:
      "IGBC energy efficiency benchmarks met. Solar generation offsets 35% of common area electricity bills. Low-density residential setting with excellent resale stability.",
    preliminaryScores: { title: 9.5, construction: 9.2, waterRwa: 8.6, valuation: 8.3 },
    registryCompAvg: "₹6,800 / sq.ft",
    builderQuotedAvg: "₹7,600 / sq.ft",
  },
];

// Helper: Builder Logo Badge Component
function BuilderLogoBadge({ developer }) {
  const logo = BUILDER_LOGOS[developer] || {
    short: developer.split(" ")[0].toUpperCase(),
    fullName: developer,
    badgeBg: "bg-[#0D233A]",
    accentText: "text-[#FF7A00]",
    border: "border-[#E8E2D9]",
    icon: Building2,
  };
  const IconComp = logo.icon;

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E8E2D9] shadow-sm">
      <div className={`w-6 h-6 rounded-lg ${logo.badgeBg} flex items-center justify-center text-white shadow-xs`}>
        <IconComp className={`h-3.5 w-3.5 ${logo.accentText}`} />
      </div>
      <div className="flex flex-col text-left">
        <span className="font-heading font-extrabold text-[11px] tracking-wider text-[#0D233A] leading-tight">
          {logo.short}
        </span>
        <span className="text-[9px] text-muted-foreground font-medium leading-none">
          Developer
        </span>
      </div>
    </div>
  );
}

export default function Research({ defaultTab }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTab = searchParams.get("tab");
  const initialTab =
    defaultTab ||
    (urlTab && ["locality", "thematic", "project"].includes(urlTab)
      ? urlTab
      : "locality");

  const [activeTab, setActiveTab] = useState(initialTab);

  // Sync state if defaultTab or searchParams change
  useEffect(() => {
    if (defaultTab) {
      setActiveTab(defaultTab);
    } else if (urlTab && ["locality", "thematic", "project"].includes(urlTab)) {
      setActiveTab(urlTab);
    }
  }, [urlTab, defaultTab]);

  // Locality research state
  const [localitySearch, setLocalitySearch] = useState("");

  // Thematic research state
  const [thematicCategory, setThematicCategory] = useState("All");
  const [thematicSearch, setThematicSearch] = useState("");

  // Project research state
  const [projectCorridor, setProjectCorridor] = useState("All");
  const [projectSearch, setProjectSearch] = useState("");
  const [selectedProjectForModal, setSelectedProjectForModal] = useState(null);
  const [activeDossierChapter, setActiveDossierChapter] = useState(0);

  // Live data lists synced with dataService
  const [researchList, setResearchList] = useState(() => dataService.getResearch());
  const [areasList, setAreasList] = useState(() => dataService.getAreas());

  useEffect(() => {
    const handleSync = () => {
      setResearchList(dataService.getResearch());
      setAreasList(dataService.getAreas());
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, []);

  // Lead form state for Project Audit Waitlist
  const [requestForm, setRequestForm] = useState({
    name: "",
    phone: "",
    project: "",
    otherProject: "",
    concern: "Pre-purchase Due Diligence",
  });
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(null);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Filtered Localities
  const filteredLocalities = useMemo(() => {
    if (!localitySearch.trim()) return areasList;
    const q = localitySearch.trim().toLowerCase();
    return areasList.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.tagline.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        (a.sub_colonies &&
          a.sub_colonies.some((sc) => sc.name.toLowerCase().includes(q)))
    );
  }, [localitySearch, areasList]);

  // Filtered Thematic Reports
  const filteredThematic = useMemo(() => {
    let list = [...researchList];
    if (thematicCategory !== "All") {
      list = list.filter(
        (r) => r.category.toLowerCase() === thematicCategory.toLowerCase()
      );
    }
    if (thematicSearch.trim()) {
      const q = thematicSearch.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.executive_summary.toLowerCase().includes(q)
      );
    }
    return list;
  }, [thematicCategory, thematicSearch, researchList]);

  // Filtered Projects
  const filteredProjects = useMemo(() => {
    let list = [...UPCOMING_PROJECT_AUDITS];
    if (projectCorridor !== "All") {
      list = list.filter((p) => p.corridor === projectCorridor);
    }
    if (projectSearch.trim()) {
      const q = projectSearch.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.developer.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.paragraph.toLowerCase().includes(q) ||
          p.keyFocus.toLowerCase().includes(q)
      );
    }
    return list;
  }, [projectCorridor, projectSearch]);

  const THEMATIC_CATEGORIES = [
    "All",
    "Infrastructure Corridors",
    "Legal & JDA Insights",
    "Investment Themes",
    "Market Reports",
    "Commercial & Retail",
    "Market Outlook",
  ];

  const PROJECT_CORRIDORS = [
    "All",
    "Mahal Road & Jagatpura",
    "Tonk Road & JLN",
    "Ajmer Road",
    "Pratap Nagar & Sitapura",
    "Mansarovar",
  ];

  const handlePreFillProject = (projectName) => {
    setRequestForm((prev) => ({ ...prev, project: projectName }));
    const formEl = document.getElementById("project-audit-request-form");
    if (formEl) {
      formEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleAuditFormSubmit = async (e) => {
    e.preventDefault();
    if (!requestForm.name.trim() || !requestForm.phone.trim()) {
      toast.error("Please enter your name and WhatsApp contact number");
      return;
    }

    setRequestSubmitting(true);
    const projectName =
      requestForm.project === "Other"
        ? requestForm.otherProject || "Custom Jaipur Society"
        : requestForm.project || "Jaipur Gated Society";

    const refCode = `PJ-AUD-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      await submitLead({
        name: requestForm.name,
        phone: requestForm.phone,
        category: `Project Due-Diligence Audit: ${projectName}`,
        budget: "N/A",
        message: `Project Audit Request: [Society: ${projectName}] [Focus: ${requestForm.concern}] [Ref: ${refCode}]`,
        source_page: "/research?tab=project",
      });

      setRequestSuccess({
        refCode,
        project: projectName,
      });
      toast.success(`Audit Request Received! Reference: ${refCode}`);
    } catch (err) {
      toast.error("Could not register audit request. Please try again.");
    } finally {
      setRequestSubmitting(false);
    }
  };

  return (
    <div data-testid="research-page" className="bg-[#FAF8F5] min-h-screen">
      {/* HERO SECTION */}
      <section className="pt-6 sm:pt-8 md:pt-10 pb-8 sm:pb-10 md:pb-12 border-b border-[#E8E2D9] bg-[#FAF8F5]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
            {/* Left Column: Heading, Subtext, Live Stats */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center gap-2">
                <span className="w-6 h-0.5 bg-[#FF7A00]" />
                <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
                  JAIPUR REAL ESTATE RESEARCH & INTELLIGENCE DESK
                </p>
              </div>

              <div className="space-y-3">
                <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.25rem] font-bold text-[#0D233A] tracking-tight leading-tight">
                  Ground-level intelligence. <br />
                  <span className="text-[#FF7A00]">Data without broker bias.</span>
                </h1>
                <p className="text-base sm:text-lg text-[#556980] leading-relaxed max-w-2xl font-normal">
                  Independent locality dossiers, project due-diligence audits, registered circle rate comps, and infrastructure whitepapers for Jaipur's active corridors.
                </p>
              </div>

              {/* Research Metrics Tracker Pills */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8E2D9] shadow-xs text-xs font-medium text-[#0D233A]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-bold text-[#0D233A]">{areasList.length} Locality Dossiers</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8E2D9] shadow-xs text-xs font-medium text-[#0D233A]">
                  <FileText className="w-3.5 h-3.5 text-[#FF7A00]" />
                  <span>{researchList.length} Thematic Whitepapers</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E8E2D9] shadow-xs text-xs font-medium text-[#0D233A]">
                  <Building2 className="w-3.5 h-3.5 text-[#FF7A00]" />
                  <span className="text-[#FF7A00] font-bold">12 Societies</span>
                  <span className="text-muted-foreground">In Audit Lab</span>
                </div>
              </div>
            </div>

            {/* Right Column: Track Record */}
            <div className="lg:col-span-4 lg:pl-8 xl:pl-10 lg:border-l lg:border-[#E8E3DC] self-center">
              <TrackRecordColumn />
            </div>
          </div>
        </div>
      </section>

      {/* THREE-PILLAR INSTITUTIONAL RESEARCH NAVIGATION TABS */}
      <section className="sticky top-0 z-20 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8E2D9] shadow-xs">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar py-3">
            {/* Tab 1: Locality Research */}
            <button
              onClick={() => handleTabSwitch("locality")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-heading text-xs sm:text-sm font-bold transition-all shrink-0 ${
                activeTab === "locality"
                  ? "bg-[#0D233A] text-white shadow-sm"
                  : "bg-white text-[#4A5568] border border-[#E8E2D9] hover:border-[#0D233A]/40 hover:text-[#0D233A]"
              }`}
            >
              <MapPin className={`h-4 w-4 ${activeTab === "locality" ? "text-[#FF7A00]" : "text-gray-400"}`} />
              <span>Locality Research</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${activeTab === "locality" ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"}`}>
                {areasList.length}
              </span>
            </button>

            {/* Tab 2: Thematic Research & Whitepapers */}
            <button
              onClick={() => handleTabSwitch("thematic")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-heading text-xs sm:text-sm font-bold transition-all shrink-0 ${
                activeTab === "thematic"
                  ? "bg-[#0D233A] text-white shadow-sm"
                  : "bg-white text-[#4A5568] border border-[#E8E2D9] hover:border-[#0D233A]/40 hover:text-[#0D233A]"
              }`}
            >
              <FileText className={`h-4 w-4 ${activeTab === "thematic" ? "text-[#FF7A00]" : "text-gray-400"}`} />
              <span>Thematic Whitepapers</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${activeTab === "thematic" ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"}`}>
                {researchList.length}
              </span>
            </button>

            {/* Tab 3: Project Research (COMING SOON) */}
            <button
              onClick={() => handleTabSwitch("project")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-heading text-xs sm:text-sm font-bold transition-all shrink-0 ${
                activeTab === "project"
                  ? "bg-[#0D233A] text-white shadow-sm"
                  : "bg-white text-[#4A5568] border border-[#E8E2D9] hover:border-[#0D233A]/40 hover:text-[#0D233A]"
              }`}
            >
              <Building2 className={`h-4 w-4 ${activeTab === "project" ? "text-[#FF7A00]" : "text-gray-400"}`} />
              <span>Project Research</span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#FF7A00] text-white font-bold tracking-wide uppercase shadow-xs">
                Coming Soon
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* TAB CONTENT CONTAINER */}
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-10">
        {/* ========================================================================= */}
        {/* TAB 1: LOCALITY RESEARCH (MICRO-MARKET INTELLIGENCE)                     */}
        {/* ========================================================================= */}
        {activeTab === "locality" && (
          <div className="space-y-12">
            {/* Top Control Bar: Search & Subtitle */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                  Jaipur Locality Intelligence & Micro-Market Dossiers
                </h2>
                <p className="text-sm text-[#556980] mt-1">
                  On-ground audits of road widths, water pipelines, circle rates, sub-colony price comps, and legal risk profiles.
                </p>
              </div>

              <div className="relative w-full lg:max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={localitySearch}
                  onChange={(e) => setLocalitySearch(e.target.value)}
                  placeholder="Search by colony, road, or area (e.g. Jagatpura, Nilay Kunj)..."
                  className="pl-10 pr-9 h-11 rounded-xl bg-white border-[#D4CECA] text-sm focus:border-[#FF7A00]"
                />
                {localitySearch && (
                  <button
                    onClick={() => setLocalitySearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-[#0D233A]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Quick Market Snapshot Benchmark Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">South Jaipur Average</p>
                <p className="font-heading text-2xl font-bold text-[#0D233A] mt-1">₹4,650<span className="text-xs font-medium text-muted-foreground">/sq.ft</span></p>
                <p className="text-xs text-emerald-600 font-semibold mt-1">+7.8% Annualized CAGR</p>
              </div>

              <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">JDA Approved Plots</p>
                <p className="font-heading text-2xl font-bold text-[#0D233A] mt-1">₹42,000<span className="text-xs font-medium text-muted-foreground">/sq.yd</span></p>
                <p className="text-xs text-muted-foreground mt-1">40ft+ Road Freehold Schemes</p>
              </div>

              <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Top City Rental Yield</p>
                <p className="font-heading text-2xl font-bold text-emerald-600 mt-1">3.8% Gross</p>
                <p className="text-xs text-muted-foreground mt-1">Sitapura RIICO/EPIP Corridor</p>
              </div>

              <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Fastest 5-Yr Growth</p>
                <p className="font-heading text-2xl font-bold text-[#FF7A00] mt-1">+58% Compounding</p>
                <p className="text-xs text-muted-foreground mt-1">Mahal Road (Jagatpura Extension)</p>
              </div>
            </div>

            {/* GRID OF LOCALITY INTELLIGENCE CARDS */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredLocalities.map((area) => (
                <Link
                  key={area.id}
                  to={`/areas/${area.slug}`}
                  className="block group"
                >
                  <Card className="rounded-2xl border border-[#E8E2D9] bg-white overflow-hidden shadow-xs hover:shadow-lg hover:border-[#FF7A00]/50 transition-all duration-300 h-full flex flex-col justify-between">
                    <div>
                      {/* Image + Score Badge */}
                      <div className="h-48 overflow-hidden relative bg-slate-900">
                        <img
                          src={area.hero_image}
                          alt={area.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-95"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-[#0D233A] text-white font-bold text-xs border border-white/20">
                            {area.name}
                          </Badge>
                        </div>
                        <div className="absolute top-3 right-3">
                          <Badge className="bg-white text-[#0D233A] font-bold text-xs shadow-md">
                            ★ {area.score?.overall || 8.2}/10 PlotJi Rating
                          </Badge>
                        </div>
                        <div className="absolute bottom-3 left-3 right-3 text-white">
                          <p className="text-xs font-medium text-gray-200 line-clamp-1">{area.tagline}</p>
                        </div>
                      </div>

                      <CardContent className="p-6 space-y-4">
                        {/* Sub-Colonies Audited Chips */}
                        {area.sub_colonies && area.sub_colonies.length > 0 && (
                          <div className="space-y-1.5">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                              Inner Colonies Audited:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {area.sub_colonies.slice(0, 4).map((sc, i) => (
                                <span
                                  key={i}
                                  className="text-[11px] px-2.5 py-0.5 rounded-md bg-[#FAF8F5] border border-[#E8E2D9] text-[#0D233A] font-medium"
                                >
                                  {sc.name}
                                </span>
                              ))}
                              {area.sub_colonies.length > 4 && (
                                <span className="text-[11px] px-2 py-0.5 rounded-md bg-orange-50 text-[#FF7A00] font-semibold border border-orange-200">
                                  +{area.sub_colonies.length - 4} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        {/* High-Level Rate Stats */}
                        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#F0EBE4] text-xs">
                          <div>
                            <span className="text-muted-foreground">Avg Flat:</span>
                            <p className="font-heading font-bold text-[#0D233A] text-base">
                              ₹{fmtNum(area.avg_price_sqft)}<span className="text-[10px] font-normal text-muted-foreground">/sq.ft</span>
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">JDA Plots:</span>
                            <p className="font-heading font-bold text-[#0D233A] text-base">
                              ₹{fmtNum(area.plot_price_sqyd)}<span className="text-[10px] font-normal text-muted-foreground">/sq.yd</span>
                            </p>
                          </div>
                        </div>

                        {/* Key Drivers / Risk Tags */}
                        <div className="flex items-center justify-between text-xs pt-1 text-muted-foreground">
                          <span className="text-emerald-700 font-semibold">{area.rental_yield}% Gross Yield</span>
                          <span className="text-[#FF7A00] font-semibold">+{area.price_growth_5yr_pct}% 5-Yr CAGR</span>
                        </div>
                      </CardContent>
                    </div>

                    <div className="p-6 pt-0 border-t border-[#F0EBE4]">
                      <div className="pt-3 flex items-center justify-between text-xs font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors">
                        <span>Open Comprehensive Dossier</span>
                        <ChevronRight className="h-4 w-4 text-[#FF7A00] group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>

            {/* COMPARATIVE LOCALITY MATRIX */}
            <div className="bg-white rounded-3xl border border-[#E8E2D9] p-6 sm:p-8 lg:p-10 shadow-xs space-y-6">
              <div>
                <div className="flex items-center gap-2">
                  <Scale className="h-4 w-4 text-[#FF7A00]" />
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                    CROSS-CORRIDOR AUDIT MATRIX
                  </p>
                </div>
                <h3 className="font-heading text-2xl font-bold text-[#0D233A] mt-1">
                  Jaipur South & Peripheral Corridor Benchmarking
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#E8E2D9] bg-[#FAF8F5] text-[#0D233A]">
                      <th className="py-3 px-4 font-bold">Micro-Market</th>
                      <th className="py-3 px-4 font-bold">Apartment Rate</th>
                      <th className="py-3 px-4 font-bold">JDA Plot Rate</th>
                      <th className="py-3 px-4 font-bold">Rental Yield</th>
                      <th className="py-3 px-4 font-bold">Water Supply Reality</th>
                      <th className="py-3 px-4 font-bold">Primary Watch-Out</th>
                      <th className="py-3 px-4 font-bold text-right">Dossier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E2D9]">
                    {areasList.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-[#0D233A]">
                          {a.name}
                        </td>
                        <td className="py-3.5 px-4 tabular font-medium">₹{fmtNum(a.avg_price_sqft)}/sq.ft</td>
                        <td className="py-3.5 px-4 tabular font-medium">₹{fmtNum(a.plot_price_sqyd)}/sq.yd</td>
                        <td className="py-3.5 px-4 font-semibold text-emerald-700">{a.rental_yield}%</td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {a.sub_colonies && a.sub_colonies[0]?.water_status ? a.sub_colonies[0].water_status : "Mixed Groundwater & Tankers"}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                          {a.what_could_go_wrong ? a.what_could_go_wrong[0] : "Road width bottlenecks"}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Link
                            to={`/areas/${a.slug}`}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FF7A00] hover:underline"
                          >
                            Audit <ArrowRight className="h-3 w-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: THEMATIC WHITEPAPERS (INSTITUTIONAL DOSSIERS)                     */}
        {/* ========================================================================= */}
        {activeTab === "thematic" && (
          <div className="space-y-10">
            {/* Filter Pills + Search */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {THEMATIC_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setThematicCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      thematicCategory === cat
                        ? "bg-[#0D233A] text-white shadow-xs"
                        : "bg-white text-slate-600 border border-[#E8E2D9] hover:border-slate-400"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:max-w-xs">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={thematicSearch}
                  onChange={(e) => setThematicSearch(e.target.value)}
                  placeholder="Search papers & themes..."
                  className="pl-10 h-10 rounded-xl bg-white border-[#D4CECA] text-xs focus:border-[#FF7A00]"
                />
                {thematicSearch && (
                  <button
                    onClick={() => setThematicSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-[#0D233A]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Grid of Formal Thematic Dossiers */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredThematic.map((doc, idx) => (
                <Link
                  key={doc.id}
                  to={`/research/${doc.slug}`}
                  className="block group"
                >
                  <Card className="rounded-2xl border border-[#E8E2D9] bg-white overflow-hidden shadow-xs hover:shadow-lg hover:border-[#FF7A00]/50 transition-all duration-300 h-full flex flex-col justify-between">
                    <div>
                      {/* Hero Image Thumbnail */}
                      {doc.hero_image && (
                        <div className="h-44 overflow-hidden relative bg-slate-900">
                          <img
                            src={doc.hero_image}
                            alt={doc.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-95"
                            loading="lazy"
                          />
                          <div className="absolute top-3 left-3">
                            <Badge variant="outline" className="bg-white/95 text-[#0D233A] font-bold text-[10px] border-white shadow-xs">
                              {doc.category}
                            </Badge>
                          </div>
                          <div className="absolute top-3 right-3">
                            <Badge className="bg-[#0D233A] text-white font-mono text-[10px]">
                              PJ-REP-2025-0{idx + 1}
                            </Badge>
                          </div>
                        </div>
                      )}

                      <CardContent className="p-6 space-y-3">
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-[#FF7A00]" /> {doc.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-[#FF7A00]" /> {doc.read_time} read
                          </span>
                        </div>

                        <h3 className="font-heading text-lg font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors leading-snug line-clamp-2">
                          {doc.title}
                        </h3>

                        <p className="text-xs text-[#556980] leading-relaxed line-clamp-3">
                          {doc.executive_summary}
                        </p>

                        {/* Metric Highlight Chip */}
                        {doc.data_points && doc.data_points.length > 0 && (
                          <div className="pt-2">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-orange-50/70 border border-orange-200/60 text-xs font-bold text-[#0D233A]">
                              <TrendingUp className="h-3.5 w-3.5 text-[#FF7A00]" />
                              <span>{doc.data_points[0].label}:</span>
                              <span className="text-[#FF7A00]">{doc.data_points[0].value}</span>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </div>

                    <div className="p-6 pt-0 border-t border-[#F0EBE4] mt-3">
                      <div className="pt-3 flex items-center justify-between text-xs font-bold text-[#FF7A00] group-hover:translate-x-1 transition-transform">
                        <span>Read Research Dossier</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: PROJECT RESEARCH (AUDIT LAB & COMING SOON DEEP DIVE)               */}
        {/* ========================================================================= */}
        {activeTab === "project" && (
          <div className="space-y-14">
            {/* 1. CENTRAL HERO: Centered Headline, Audit Lab HUD, and CTAs */}
            <div className="max-w-4xl mx-auto text-center space-y-6">
              {/* Eyebrow badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#E8E2D9] shadow-xs text-xs font-bold text-[#FF7A00] uppercase tracking-wider">
                <Clock className="h-3.5 w-3.5" /> Coming Soon · Public Launch Q2 2025
              </div>

              {/* Centered Main Title */}
              <div className="space-y-3">
                <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0D233A] tracking-tight leading-tight">
                  Independent Society & Project <br />
                  <span className="text-[#FF7A00]">Engineering Due Diligence</span>
                </h2>
                <p className="text-base sm:text-lg text-[#556980] max-w-2xl mx-auto leading-relaxed font-normal">
                  We audit what developer brochures omit: 30-year Khatedari title chains, sanctioned 90A layout deviations, operational STP capacity, municipal water feeder distance, and real sub-registrar registry comps.
                </p>
              </div>

              {/* Central Audit Lab Progress Box */}
              <div className="max-w-2xl mx-auto bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E2D9] shadow-sm space-y-4">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-2 text-[#0D233A]">
                    <RefreshCw className="h-3.5 w-3.5 text-[#FF7A00] animate-spin" />
                    Jaipur Audit Lab Progress
                  </span>
                  <span className="text-[#FF7A00] font-bold">42% Diligence Finalized</span>
                </div>
                <div className="w-full bg-[#FAF8F5] h-3 rounded-full overflow-hidden border border-[#E8E2D9]">
                  <div className="bg-gradient-to-r from-[#FF7A00] to-amber-500 h-full rounded-full w-[42%]" />
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-xs border-t border-[#F0EBE4]">
                  <div>
                    <span className="font-bold text-[#0D233A] text-sm">12</span>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Societies Audited</p>
                  </div>
                  <div>
                    <span className="font-bold text-blue-600 text-sm">8</span>
                    <p className="text-[11px] text-muted-foreground mt-0.5">In Lab Verification</p>
                  </div>
                  <div>
                    <span className="font-bold text-[#FF7A00] text-sm">25</span>
                    <p className="text-[11px] text-muted-foreground mt-0.5">In Diligence Queue</p>
                  </div>
                </div>
              </div>

              {/* Central Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                <button
                  onClick={() => {
                    const el = document.getElementById("project-audit-request-form");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF7A00] hover:bg-[#E06C00] text-white font-bold text-sm shadow-md transition-all"
                >
                  <FileCheck2 className="h-4 w-4" /> Request Audit for Your Society
                </button>
                <a
                  href="tel:+918005595460"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-50 border border-[#E8E2D9] text-[#0D233A] font-bold text-sm shadow-xs transition-all"
                >
                  <PhoneCall className="h-4 w-4 text-[#FF7A00]" /> Speak with Senior Auditor
                </a>
              </div>
            </div>

            {/* 2. THE 4 DILIGENCE PILLARS (Centered Introduction & Grid) */}
            <div className="space-y-6">
              <div className="max-w-2xl mx-auto text-center space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                  FORENSIC METHODOLOGY
                </p>
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                  What Every PlotJi Society Audit Measures
                </h3>
                <p className="text-xs sm:text-sm text-[#556980]">
                  Unbiased physical engineering inspection, revenue record forensics, and transaction price discovery.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white border border-[#E8E2D9] rounded-2xl p-6 shadow-xs space-y-3 hover:border-[#FF7A00]/40 transition-all text-center sm:text-left">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-[#FF7A00] mx-auto sm:mx-0">
                    <FileCheck2 className="h-5 w-5" />
                  </div>
                  <h4 className="font-heading text-base font-bold text-[#0D233A]">1. Title & RERA Compliance</h4>
                  <p className="text-xs text-[#556980] leading-relaxed">
                    Khatedari land conversion root check, 90A layout approval deviation analysis, mortgage release NOCs, and encumbrance certificates dating back 30 years.
                  </p>
                </div>

                <div className="bg-white border border-[#E8E2D9] rounded-2xl p-6 shadow-xs space-y-3 hover:border-blue-300 transition-all text-center sm:text-left">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 mx-auto sm:mx-0">
                    <Construction className="h-5 w-5" />
                  </div>
                  <h4 className="font-heading text-base font-bold text-[#0D233A]">2. Civil & Structural Quality</h4>
                  <p className="text-xs text-[#556980] leading-relaxed">
                    Concrete grade rebound hammer tests, dual-plumbing STP efficiency, lift manufacturer OEM maintenance logs, DG generator capacity, and basement waterproofing.
                  </p>
                </div>

                <div className="bg-white border border-[#E8E2D9] rounded-2xl p-6 shadow-xs space-y-3 hover:border-emerald-300 transition-all text-center sm:text-left">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 mx-auto sm:mx-0">
                    <Droplets className="h-5 w-5" />
                  </div>
                  <h4 className="font-heading text-base font-bold text-[#0D233A]">3. Water Security & RWA Health</h4>
                  <p className="text-xs text-[#556980] leading-relaxed">
                    Municipal pipeline connection vs daily private tanker dependence, groundwater TDS analysis, sinking fund reserves, and active RWA dispute registers.
                  </p>
                </div>

                <div className="bg-white border border-[#E8E2D9] rounded-2xl p-6 shadow-xs space-y-3 hover:border-purple-300 transition-all text-center sm:text-left">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600 mx-auto sm:mx-0">
                    <Scale className="h-5 w-5" />
                  </div>
                  <h4 className="font-heading text-base font-bold text-[#0D233A]">4. Fair-Value Registry Comps</h4>
                  <p className="text-xs text-[#556980] leading-relaxed">
                    Actual registered sales deed transaction rates from the Sanganer / Jaipur Sub-Registrar offices compared to developer quotes to prevent overpayment.
                  </p>
                </div>
              </div>
            </div>

            {/* 3. LIVE PIPELINE OF 12 SOCIETIES (Centered Header, Filter Pills, Builder Logos, Full Paragraphs) */}
            <div className="space-y-8">
              <div className="max-w-3xl mx-auto text-center space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <Building2 className="h-4 w-4 text-[#FF7A00]" />
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                    LIVE AUDIT PIPELINE · 12 SOCIETIES AUDITED
                  </p>
                </div>
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                  Societies Under Active Field Inspection
                </h3>
                <p className="text-xs sm:text-sm text-[#556980]">
                  Explore verified society profiles, developer credentials, and on-ground inspection observations.
                </p>
              </div>

              {/* Centered Corridor Filters & Search */}
              <div className="flex flex-col items-center gap-4">
                {/* Corridor Filter Pills */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {PROJECT_CORRIDORS.map((corridor) => (
                    <button
                      key={corridor}
                      onClick={() => setProjectCorridor(corridor)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                        projectCorridor === corridor
                          ? "bg-[#0D233A] text-white shadow-sm"
                          : "bg-white text-slate-600 border border-[#E8E2D9] hover:border-slate-400"
                      }`}
                    >
                      {corridor}
                    </button>
                  ))}
                </div>

                {/* Centered Search Input */}
                <div className="relative w-full max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={projectSearch}
                    onChange={(e) => setProjectSearch(e.target.value)}
                    placeholder="Search society or developer (e.g. Ashiana, Mahima, Manglam)..."
                    className="pl-10 pr-9 h-11 rounded-xl bg-white border-[#D4CECA] text-xs focus:border-[#FF7A00] shadow-xs"
                  />
                  {projectSearch && (
                    <button
                      onClick={() => setProjectSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-[#0D233A]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Symmetrical Grid of 12 Society Cards */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredProjects.map((p) => (
                  <Card
                    key={p.id}
                    className="rounded-3xl border border-[#E8E2D9] bg-white overflow-hidden shadow-xs hover:shadow-xl hover:border-[#FF7A00]/50 transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      {/* Top Visual: Project Hero Photo + Builder Logo Overlay */}
                      <div className="h-52 overflow-hidden relative bg-slate-900">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                        {/* Builder Logo Badge Overlay (Top-Left) */}
                        <div className="absolute top-3 left-3 z-10">
                          <BuilderLogoBadge developer={p.developer} />
                        </div>

                        {/* Status Badge (Top-Right) */}
                        <div className="absolute top-3 right-3 z-10">
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm ${p.statusColor}`}>
                            {p.status}
                          </span>
                        </div>

                        {/* Title & Corridor on Image Bottom */}
                        <div className="absolute bottom-3 left-4 right-4 text-white z-10">
                          <h4 className="font-heading text-xl font-bold leading-tight">
                            {p.name}
                          </h4>
                          <p className="text-xs text-gray-200 flex items-center gap-1 mt-0.5">
                            <MapPin className="h-3.5 w-3.5 text-[#FF7A00] shrink-0" />
                            <span>{p.location}</span>
                          </p>
                        </div>
                      </div>

                      {/* Card Content */}
                      <CardContent className="p-6 space-y-4">
                        {/* 4-Stat Micro Spec Chips */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-[#FAF8F5] p-2.5 rounded-xl border border-[#E8E2D9]">
                            <span className="text-[10px] uppercase font-bold text-muted-foreground">Inventory:</span>
                            <p className="font-semibold text-[#0D233A] mt-0.5 truncate">{p.units}</p>
                          </div>
                          <div className="bg-[#FAF8F5] p-2.5 rounded-xl border border-[#E8E2D9]">
                            <span className="text-[10px] uppercase font-bold text-muted-foreground">RERA ID:</span>
                            <p className="font-semibold text-[#0D233A] mt-0.5 font-mono text-[11px] truncate">{p.rera}</p>
                          </div>
                        </div>

                        {/* Substantive Society Deep-Dive Paragraph */}
                        <div className="space-y-1.5 pt-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#FF7A00]">
                            On-Ground Society Profile & Diligence Focus:
                          </p>
                          <p className="text-xs text-[#556980] leading-relaxed line-clamp-4">
                            {p.paragraph}
                          </p>
                        </div>

                        {/* Score & Registry Comps Benchmarking */}
                        <div className="pt-2 border-t border-[#F0EBE4] space-y-2">
                          <div className="flex items-center justify-between bg-orange-50/60 border border-orange-200/60 rounded-xl p-2.5">
                            <span className="text-xs font-bold text-[#0D233A]">Provisional Score:</span>
                            <span className="text-xs font-bold text-[#FF7A00] bg-white px-2.5 py-0.5 rounded-lg border border-orange-200 shadow-2xs">
                              ★ {p.provisionalScore} / 10
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px]">
                            <div className="text-slate-600">
                              <span className="text-muted-foreground">Registry Comp: </span>
                              <span className="font-bold text-emerald-700">{p.registryCompAvg}</span>
                            </div>
                            <div className="text-right text-slate-500">
                              <span className="text-muted-foreground">Asking: </span>
                              <span className="line-through">{p.builderQuotedAvg}</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </div>

                    {/* Bottom Action Buttons */}
                    <div className="p-6 pt-0 border-t border-[#F0EBE4] mt-2">
                      <div className="pt-4 grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setSelectedProjectForModal(p)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-[#E8E2D9] text-[#0D233A] font-bold text-xs transition-colors shadow-2xs"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#FF7A00]" /> Preview Teaser
                        </button>
                        <button
                          onClick={() => handlePreFillProject(p.name)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#0D233A] hover:bg-[#1a3854] text-white font-bold text-xs transition-colors shadow-2xs"
                        >
                          <FileCheck2 className="h-3.5 w-3.5 text-[#FF7A00]" /> Request Report
                        </button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* 4. INTERACTIVE SAMPLE AUDIT DOSSIER SNEAK PEEK (Centered Header) */}
            <div className="bg-white rounded-3xl border border-[#E8E2D9] p-6 sm:p-8 lg:p-10 shadow-xs space-y-6">
              <div className="max-w-2xl mx-auto text-center space-y-1.5">
                <div className="flex items-center justify-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#FF7A00]" />
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                    DOSSIER ARCHITECTURE PREVIEW
                  </p>
                </div>
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0D233A]">
                  Explore an Inspection Chapter from a PlotJi Audit File
                </h3>
                <p className="text-xs sm:text-sm text-[#556980]">
                  Review authentic forensic evidence modules compiled during on-site society visits.
                </p>
              </div>

              {/* 4-Chapter Tab Switcher (Centered) */}
              <div className="flex items-center justify-center gap-2 border-b border-[#E8E2D9] pb-3 overflow-x-auto no-scrollbar">
                {[
                  { title: "01. Title & JDA Lineage", icon: FileCheck2 },
                  { title: "02. Concrete & Structural", icon: Construction },
                  { title: "03. Water & Tanker Economics", icon: Droplets },
                  { title: "04. Registry Comps vs Asking", icon: Scale },
                ].map((chap, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveDossierChapter(idx)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                      activeDossierChapter === idx
                        ? "bg-[#0D233A] text-white shadow-xs"
                        : "bg-[#FAF8F5] text-slate-600 hover:text-[#0D233A]"
                    }`}
                  >
                    <chap.icon className="h-3.5 w-3.5" />
                    <span>{chap.title}</span>
                  </button>
                ))}
              </div>

              {/* Active Chapter Display */}
              <div className="max-w-4xl mx-auto bg-[#FAF8F5] rounded-2xl p-6 sm:p-8 border border-[#E8E2D9] text-xs sm:text-sm text-[#0D233A] space-y-4">
                {activeDossierChapter === 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0D233A] uppercase tracking-wide text-xs">Section 90A Land Conversion & Mutation File</span>
                      <Badge className="bg-emerald-100 text-emerald-800 font-mono text-[11px]">VERIFIED CLEAN</Badge>
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      Our legal research team examines the complete 30-year Khatedari chain, verified against revenue records in Tehsil Sanganer and JDA Zone-14. We confirm that no stay orders exist from the Rajasthan Board of Revenue and that the building layout complies with sanctioned floor area ratio (FAR).
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
                      <div className="bg-white p-3 rounded-xl border border-[#E8E2D9]">
                        <p className="text-muted-foreground text-[10px] uppercase font-bold">RERA Sanction Date</p>
                        <p className="font-bold text-[#0D233A] mt-0.5">Approved & Active</p>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-[#E8E2D9]">
                        <p className="text-muted-foreground text-[10px] uppercase font-bold">Encumbrance Search</p>
                        <p className="font-bold text-emerald-700 mt-0.5">Nil Encumbrances (1995–2025)</p>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-[#E8E2D9]">
                        <p className="text-muted-foreground text-[10px] uppercase font-bold">Bank Pre-Approvals</p>
                        <p className="font-bold text-[#0D233A] mt-0.5">SBI, HDFC, ICICI Tier-1</p>
                      </div>
                    </div>
                  </div>
                )}

                {activeDossierChapter === 1 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0D233A] uppercase tracking-wide text-xs">Structural Engineering & MEP Evaluation</span>
                      <Badge className="bg-blue-100 text-blue-800 font-mono text-[11px]">GRADE M-35 RCC</Badge>
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      Field auditors inspect basement retaining walls for negative-side moisture ingress, test standby generator automatic mains failure (AMF) transfer times, and cross-reference lift manufacturer warranty logs to ensure equipment hasn't been substituted with unbranded components.
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
                      <div className="bg-white p-3 rounded-xl border border-[#E8E2D9]">
                        <p className="text-muted-foreground text-[10px] uppercase font-bold">Basement Waterproofing</p>
                        <p className="font-bold text-emerald-700 mt-0.5">Zero Seepage Detected</p>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-[#E8E2D9]">
                        <p className="text-muted-foreground text-[10px] uppercase font-bold">Lift Equipment</p>
                        <p className="font-bold text-[#0D233A] mt-0.5">Otis / Schindler with AMC</p>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-[#E8E2D9]">
                        <p className="text-muted-foreground text-[10px] uppercase font-bold">Fire Safety NOC</p>
                        <p className="font-bold text-emerald-700 mt-0.5">Hydrant Pressure 3.5 Bar</p>
                      </div>
                    </div>
                  </div>
                )}

                {activeDossierChapter === 2 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0D233A] uppercase tracking-wide text-xs">Bisalpur Municipal Feeder & Private Tanker Ledger</span>
                      <Badge className="bg-amber-100 text-amber-800 font-mono text-[11px]">WATER EXPENSE AUDIT</Badge>
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      Water availability is Jaipur's most critical recurring cost driver. We calculate the exact monthly expense per flat incurred on private 10,000-liter water tankers, measure laboratory-tested groundwater TDS, and track the exact progress of PHED Bisalpur Phase-2 pipeline connections.
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
                      <div className="bg-white p-3 rounded-xl border border-[#E8E2D9]">
                        <p className="text-muted-foreground text-[10px] uppercase font-bold">Municipal Line Status</p>
                        <p className="font-bold text-amber-700 mt-0.5">Feeder Pipe 600m Away</p>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-[#E8E2D9]">
                        <p className="text-muted-foreground text-[10px] uppercase font-bold">Water TDS Reading</p>
                        <p className="font-bold text-[#0D233A] mt-0.5">1,180 ppm (Pre-Filter)</p>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-[#E8E2D9]">
                        <p className="text-muted-foreground text-[10px] uppercase font-bold">Monthly Tanker Burden</p>
                        <p className="font-bold text-slate-700 mt-0.5">~₹1,200 / flat / month</p>
                      </div>
                    </div>
                  </div>
                )}

                {activeDossierChapter === 3 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0D233A] uppercase tracking-wide text-xs">Registered Deed Comps vs Developer Asking Rates</span>
                      <Badge className="bg-purple-100 text-purple-800 font-mono text-[11px]">PRICE TRUTH AUDIT</Badge>
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      Developers frequently quote artificially inflated rates on web portals. We extract genuine registered sale deeds from the Jaipur Sub-Registrar across the previous 12 months, calculating the real price paid per square foot by arm's-length buyers to arm you with decisive negotiation leverage.
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
                      <div className="bg-white p-3 rounded-xl border border-[#E8E2D9]">
                        <p className="text-muted-foreground text-[10px] uppercase font-bold">Real Registry Median</p>
                        <p className="font-bold text-emerald-700 mt-0.5">₹4,450 / sq.ft</p>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-[#E8E2D9]">
                        <p className="text-muted-foreground text-[10px] uppercase font-bold">Builder Quoted Ask</p>
                        <p className="font-bold text-slate-500 line-through mt-0.5">₹5,100 / sq.ft</p>
                      </div>
                      <div className="bg-white p-3 rounded-xl border border-[#E8E2D9]">
                        <p className="text-muted-foreground text-[10px] uppercase font-bold">Negotiation Room</p>
                        <p className="font-bold text-[#FF7A00] mt-0.5">~12.7% Premium Shaved</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 5. ON-PAGE FUNCTIONAL AUDIT REQUEST FORM & WAITLIST (Centered) */}
            <div
              id="project-audit-request-form"
              className="max-w-4xl mx-auto bg-white rounded-3xl border border-[#E8E2D9] p-6 sm:p-10 lg:p-12 shadow-sm space-y-8"
            >
              <div className="max-w-2xl mx-auto text-center space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#FF7A00]" />
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                    PRIORITY AUDIT DISPATCH
                  </p>
                </div>
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                  Request an Independent Audit for Your Society
                </h3>
                <p className="text-sm text-[#556980] leading-relaxed">
                  Evaluating an apartment or plot in Jaipur? Request an authenticated PlotJi due-diligence report. We dispatch our forensic field checklist within 24 hours.
                </p>
              </div>

              {requestSuccess ? (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 sm:p-8 space-y-4 max-w-2xl mx-auto text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-sm">
                    <Check className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-heading text-xl font-bold text-emerald-950">
                      Audit Request Registered: {requestSuccess.refCode}
                    </h4>
                    <p className="text-xs text-emerald-800 mt-1">
                      Project: <span className="font-bold text-[#0D233A]">{requestSuccess.project}</span>
                    </p>
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed">
                    Our senior due-diligence auditor will review the title records, municipal water connectivity, and registered sale comps for this project and reach out on WhatsApp within 4 business hours.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={() => {
                        setRequestSuccess(null);
                        setRequestForm({ name: "", phone: "", project: "", otherProject: "", concern: "Pre-purchase Due Diligence" });
                      }}
                      className="px-5 py-2.5 rounded-xl bg-white border border-emerald-300 text-emerald-950 font-bold text-xs hover:bg-emerald-100 transition-colors"
                    >
                      Submit Another Society Request
                    </button>
                    <a
                      href={`https://wa.me/918005595460?text=Hi%20PlotJi,%20I%20just%20submitted%20Audit%20Request%20${requestSuccess.refCode}%20for%20${requestSuccess.project}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-700 text-white font-bold text-xs hover:bg-emerald-800 transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> Fast-Track on WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleAuditFormSubmit} className="space-y-6 max-w-2xl mx-auto">
                  <div className="grid sm:grid-cols-2 gap-5">
                    {/* Full Name */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-[#0D233A] uppercase tracking-wider">
                        Full Name *
                      </label>
                      <Input
                        value={requestForm.name}
                        onChange={(e) => setRequestForm({ ...requestForm, name: e.target.value })}
                        placeholder="e.g. Suresh Khandelwal"
                        required
                        className="h-11 rounded-xl bg-[#FAF8F5] border-[#D4CECA] text-sm"
                      />
                    </div>

                    {/* WhatsApp Phone */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-[#0D233A] uppercase tracking-wider">
                        WhatsApp Contact Number *
                      </label>
                      <Input
                        value={requestForm.phone}
                        onChange={(e) => setRequestForm({ ...requestForm, phone: e.target.value })}
                        placeholder="+91 98290 XXXXX"
                        required
                        className="h-11 rounded-xl bg-[#FAF8F5] border-[#D4CECA] text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    {/* Society Selector */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-[#0D233A] uppercase tracking-wider">
                        Society / Project to Audit *
                      </label>
                      <select
                        value={requestForm.project}
                        onChange={(e) => setRequestForm({ ...requestForm, project: e.target.value })}
                        className="w-full h-11 rounded-xl bg-[#FAF8F5] border border-[#D4CECA] px-3 text-sm text-[#0D233A] focus:outline-none focus:border-[#FF7A00]"
                      >
                        <option value="">Select an upcoming society from pipeline...</option>
                        {UPCOMING_PROJECT_AUDITS.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name} ({p.location})
                          </option>
                        ))}
                        <option value="Other">Other Jaipur Society (Not in list)</option>
                      </select>
                    </div>

                    {/* Primary Diligence Concern */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-[#0D233A] uppercase tracking-wider">
                        Primary Diligence Concern
                      </label>
                      <select
                        value={requestForm.concern}
                        onChange={(e) => setRequestForm({ ...requestForm, concern: e.target.value })}
                        className="w-full h-11 rounded-xl bg-[#FAF8F5] border border-[#D4CECA] px-3 text-sm text-[#0D233A] focus:outline-none focus:border-[#FF7A00]"
                      >
                        <option value="Pre-purchase Due Diligence">Pre-purchase Comprehensive Due Diligence</option>
                        <option value="Registered Price Comp Check">Actual Registered Price Check (Avoid Overpaying)</option>
                        <option value="Water Pipeline & Tanker Expense">Water Pipeline & Recurring Tanker Expense</option>
                        <option value="Title Chain & 90A Legal Check">30-Yr Khatedari Title Chain & 90A Sanctions</option>
                        <option value="Structural & Seepage Audit">Structural Seepage & STP Health</option>
                      </select>
                    </div>
                  </div>

                  {requestForm.project === "Other" && (
                    <div className="space-y-1.5 animate-fadeIn">
                      <label className="text-xs font-bold text-[#0D233A] uppercase tracking-wider">
                        Enter Society Name & Area *
                      </label>
                      <Input
                        value={requestForm.otherProject}
                        onChange={(e) => setRequestForm({ ...requestForm, otherProject: e.target.value })}
                        placeholder="e.g. Okay Plus Anand, Malviya Nagar or Manglam Grand, Jagatpura"
                        className="h-11 rounded-xl bg-[#FAF8F5] border-[#D4CECA] text-sm"
                      />
                    </div>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-slate-400" />
                      100% confidential. No broker harassment. Independent report.
                    </p>
                    <button
                      type="submit"
                      disabled={requestSubmitting}
                      className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#FF7A00] hover:bg-[#E06C00] text-white font-bold text-sm shadow-md transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {requestSubmitting ? "Submitting..." : "Submit Audit Request"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

      </div>

      {/* CALL TO ACTION BANNER ("Let’s make your next property decision simpler.") */}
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

      {/* INTERACTIVE SOCIETY AUDIT TEASER MODAL */}
      <Dialog
        open={Boolean(selectedProjectForModal)}
        onOpenChange={(open) => {
          if (!open) setSelectedProjectForModal(null);
        }}
      >
        <DialogContent className="max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E2D9] max-h-[90vh] overflow-y-auto">
          {selectedProjectForModal && (
            <div className="space-y-6">
              <DialogHeader>
                <div className="flex items-center justify-between gap-2">
                  <BuilderLogoBadge developer={selectedProjectForModal.developer} />
                  <span className="text-xs font-mono text-muted-foreground bg-slate-100 px-2.5 py-1 rounded-lg">
                    RERA: {selectedProjectForModal.rera}
                  </span>
                </div>
                <DialogTitle className="font-heading text-2xl font-bold text-[#0D233A] pt-3">
                  {selectedProjectForModal.name}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Developed by <span className="font-semibold text-[#0D233A]">{selectedProjectForModal.developer}</span> · {selectedProjectForModal.location}
                </DialogDescription>
              </DialogHeader>

              {/* Provisional Score & Specs Banner */}
              <div className="bg-[#FAF8F5] border border-[#E8E2D9] rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Provisional Rating</p>
                  <p className="font-heading text-2xl font-bold text-[#0D233A] mt-0.5">
                    ★ {selectedProjectForModal.provisionalScore} <span className="text-xs font-normal text-muted-foreground">/ 10</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Scale & Inventory</p>
                  <p className="font-semibold text-[#0D233A] text-xs mt-0.5">{selectedProjectForModal.units}</p>
                  <p className="text-[10px] text-muted-foreground">Handover: {selectedProjectForModal.handover}</p>
                </div>
              </div>

              {/* Substantive Paragraph in Modal */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                <p className="text-[11px] font-bold uppercase text-[#0D233A]">Detailed Society Assessment:</p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {selectedProjectForModal.paragraph}
                </p>
              </div>

              {/* 4 Score Bars */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0D233A]">Preliminary Assessment Breakdown</p>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Title & RERA Compliance:</span>
                    <span className="font-bold text-[#0D233A]">{selectedProjectForModal.preliminaryScores.title}/10</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-[#0D233A] h-full rounded-full" style={{ width: `${selectedProjectForModal.preliminaryScores.title * 10}%` }} />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-600">Civil & Structural Quality:</span>
                    <span className="font-bold text-[#0D233A]">{selectedProjectForModal.preliminaryScores.construction}/10</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: `${selectedProjectForModal.preliminaryScores.construction * 10}%` }} />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-600">Water Security & RWA Operations:</span>
                    <span className="font-bold text-[#0D233A]">{selectedProjectForModal.preliminaryScores.waterRwa}/10</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${selectedProjectForModal.preliminaryScores.waterRwa * 10}%` }} />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-600">Fair-Value Registry Comps:</span>
                    <span className="font-bold text-[#0D233A]">{selectedProjectForModal.preliminaryScores.valuation}/10</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-[#FF7A00] h-full rounded-full" style={{ width: `${selectedProjectForModal.preliminaryScores.valuation * 10}%` }} />
                  </div>
                </div>
              </div>

              {/* Price Reality Check Box */}
              <div className="bg-orange-50/70 border border-orange-200/80 rounded-2xl p-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-muted-foreground text-[10px] uppercase font-bold">Sub-Registrar Comp Rate</p>
                  <p className="font-heading text-lg font-bold text-[#0D233A] mt-0.5">{selectedProjectForModal.registryCompAvg}</p>
                  <p className="text-[10px] text-emerald-700 font-semibold">Registered Transaction Reality</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-[10px] uppercase font-bold">Developer Quoted Ask</p>
                  <p className="font-heading text-lg font-bold text-slate-500 line-through mt-0.5">{selectedProjectForModal.builderQuotedAvg}</p>
                  <p className="text-[10px] text-[#FF7A00] font-semibold">Broker Quoted Premium</p>
                </div>
              </div>

              {/* Senior Inspector Observations Log */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-1.5 text-xs">
                <p className="font-bold uppercase tracking-wider text-[#0D233A] flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5 text-[#FF7A00]" /> Senior Inspector Observation Log:
                </p>
                <p className="text-slate-700 leading-relaxed">
                  "{selectedProjectForModal.inspectorNotes}"
                </p>
              </div>

              {/* Action Buttons inside modal */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                <button
                  onClick={() => {
                    const projName = selectedProjectForModal.name;
                    setSelectedProjectForModal(null);
                    handlePreFillProject(projName);
                  }}
                  className="w-full sm:w-auto flex-1 px-5 py-2.5 rounded-xl bg-[#0D233A] hover:bg-[#1a3854] text-white font-bold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <FileCheck2 className="h-4 w-4 text-[#FF7A00]" /> Request Full Audit Dossier
                </button>
                <a
                  href={`https://wa.me/918005595460?text=Hi%20PlotJi,%20I%20want%20to%20know%20more%20about%20the%20audit%20for%20${selectedProjectForModal.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white border border-[#D4CECA] text-[#0D233A] font-bold text-xs hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" /> WhatsApp Specialist
                </a>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
