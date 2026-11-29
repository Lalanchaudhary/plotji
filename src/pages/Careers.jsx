import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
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
import { submitLead } from "@/lib/leadService";
import {
  Briefcase,
  TrendingUp,
  Award,
  Users,
  ShieldCheck,
  MapPin,
  Clock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Mail,
  Phone,
  MessageCircle,
} from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

const OPEN_POSITIONS = [
  {
    id: "advisor",
    title: "Real Estate Investment Advisor",
    department: "Advisory & Sales",
    type: "Full-Time",
    location: "Jaipur, Rajasthan",
    description:
      "Guide high-intent investors and homebuyers through end-to-end property selection, site tours, and commercial negotiations across Jaipur's top growth corridors.",
    requirements: [
      "2+ years experience in Jaipur residential or commercial real estate advisory",
      "Strong communication, negotiation, and client relationship skills",
      "Deep familiarity with key corridors: Jagatpura, Malviya Nagar, Vaishali Nagar, and Tonk Road",
    ],
  },
  {
    id: "analyst",
    title: "Market Research & Valuation Analyst",
    department: "Intelligence & Research",
    type: "Full-Time / Hybrid",
    location: "Jaipur, Rajasthan",
    description:
      "Track micro-market price movements, corridor infrastructure growth, and assist in drafting PlotJi Intelligence Reports and property valuation models.",
    requirements: [
      "Degree in Finance, Real Estate, Economics, or related fields",
      "Strong analytical ability with Excel / financial modeling tools",
      "Passion for Jaipur urban infrastructure, master plans, and development trends",
    ],
  },
  {
    id: "sales-exec",
    title: "Client Relationship Executive",
    department: "Client Experience",
    type: "Full-Time",
    location: "Jaipur, Rajasthan",
    description:
      "Manage buyer, tenant, and property owner inquiries, coordinate property visits, and ensure seamless communication across all client touchpoints.",
    requirements: [
      "1-3 years experience in client relations, luxury hospitality, or real estate",
      "Proactive, organized, and customer-first mindset",
      "Fluent in English and Hindi with excellent phone etiquette",
    ],
  },
  {
    id: "legal-specialist",
    title: "Property Legal & Title Due Diligence Specialist",
    department: "Legal & Compliance",
    type: "Full-Time / Consultant",
    location: "Jaipur, Rajasthan",
    description:
      "Perform title search, JDA approval verification, RERA compliance audits, and assist clients in seamless sale deed and registry paperwork.",
    requirements: [
      "LLB or background in Rajasthan property law and revenue records",
      "Experience with JDA, Rajasthan Housing Board, and municipal registration processes",
      "Rigorous attention to detail and title verification accuracy",
    ],
  },
];

const PERKS = [
  {
    icon: TrendingUp,
    title: "High Growth & Learning",
    desc: "Work closely with 15+ years experienced real estate veterans on high-ticket landmark deals.",
  },
  {
    icon: Award,
    title: "Competitive Incentives",
    desc: "Attractive base salary with rewarding, uncapped commission structures and performance bonuses.",
  },
  {
    icon: ShieldCheck,
    title: "High-Trust Culture",
    desc: "A client-first, data-backed philosophy where transparency and integrity take top priority.",
  },
  {
    icon: Users,
    title: "Empowered Team",
    desc: "A collaborative, modern work environment where your ideas and ownership are valued.",
  },
];

export default function Careers() {
  const [selectedRole, setSelectedRole] = useState("Real Estate Investment Advisor");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Real Estate Investment Advisor",
    experience: "1-3 Years",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleApplyClick = (roleTitle) => {
    setSelectedRole(roleTitle);
    setForm((prev) => ({ ...prev, role: roleTitle }));
    const formElement = document.getElementById("application-form");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Please provide your name and contact phone number.");
      return;
    }

    setSubmitting(true);
    try {
      await submitLead({
        name: form.name,
        phone: form.phone,
        email: form.email || "",
        category: `Job Application: ${form.role}`,
        budget: `Exp: ${form.experience}`,
        message: `Career Application for [${form.role}] | Experience: ${form.experience} | Message: ${form.message || "None provided"}`,
        source_page: "/careers",
      });

      setSubmitted(true);
      toast.success("Application submitted successfully! Our team will get in touch.");
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit application. Please reach us via WhatsApp or Email.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0D233A]">
      {/* 1. HERO SECTION */}
      <section className="py-14 sm:py-20 lg:py-24 border-b border-[#EBE6E0] bg-white">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          
          {/* Back link */}
          <div className="mb-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#556980] hover:text-[#FF7A00] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Home
            </Link>
          </div>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF4EB] border border-[#FFE0CC] text-[#FF7A00] text-xs font-bold uppercase tracking-wider mb-4">
              <Briefcase className="h-3.5 w-3.5" /> Join Our Team
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0D233A] tracking-tight leading-[1.15]">
              Build the Future of Real Estate with <span className="text-[#FF7A00]">PlotJi</span>
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-[#556980] mt-4 leading-relaxed font-normal">
              PlotJi (by Tolani Properties) is reimagining property investment and advisory across Jaipur. We are always on the lookout for ambitious, driven professionals who value integrity, intelligence, and excellence.
            </p>

            <div className="mt-8 flex flex-wrap gap-4 items-center">
              <a
                href="#open-positions"
                className="inline-flex items-center justify-center gap-2 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold px-7 py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all text-sm sm:text-base"
              >
                View Open Positions <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="https://wa.me/918005595460?text=Hey!%20I%20am%20interested%20in%20career%20opportunities%20at%20PlotJi."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white border border-[#E8E3DC] hover:border-[#FF7A00] text-[#0D233A] hover:text-[#FF7A00] font-semibold px-6 py-3.5 rounded-xl shadow-2xs transition-all text-sm sm:text-base"
              >
                <MessageCircle className="h-4 w-4 text-[#FF7A00]" /> Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHY WORK WITH US */}
      <section className="py-14 sm:py-18 lg:py-20 w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
            WHY PLOTJI
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0D233A] mt-1.5">
            A Place Where You Can Grow and Excel
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PERKS.map((perk, i) => {
            const Icon = perk.icon;
            return (
              <motion.div
                key={perk.title}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.08 }}
                className="bg-white rounded-2xl border border-[#E8E3DC] p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="h-12 w-12 rounded-xl bg-[#FFF4EB] text-[#FF7A00] flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#0D233A]">
                    {perk.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#556980] mt-2 leading-relaxed">
                    {perk.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. OPEN POSITIONS */}
      <section id="open-positions" className="py-14 sm:py-18 bg-white border-y border-[#EBE6E0]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
                CURRENT OPENINGS
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0D233A] mt-1.5">
                Explore Available Roles
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Located in Jaipur, Rajasthan
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {OPEN_POSITIONS.map((pos, i) => (
              <motion.div
                key={pos.id}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.08 }}
                className="bg-[#FAF8F5] rounded-2xl border border-[#E8E3DC] p-6 sm:p-7 shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-md bg-white border border-[#E8E3DC] text-xs font-semibold text-[#0D233A]">
                      {pos.department}
                    </span>
                    <span className="text-xs font-medium text-[#64748B] flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#FF7A00]" /> {pos.type}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-heading text-xl font-bold text-[#0D233A]">
                      {pos.title}
                    </h3>
                    <p className="text-xs text-[#64748B] flex items-center gap-1 mt-1">
                      <MapPin className="h-3.5 w-3.5 text-[#FF7A00]" /> {pos.location}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-[#556980] leading-relaxed">
                    {pos.description}
                  </p>

                  <div className="pt-2">
                    <p className="text-xs font-bold text-[#0D233A] uppercase tracking-wider mb-2">
                      Key Qualifications:
                    </p>
                    <ul className="space-y-1.5">
                      {pos.requirements.map((req, rIdx) => (
                        <li key={rIdx} className="text-xs text-[#64748B] flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#FF7A00] shrink-0 mt-0.5" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E8E3DC] flex items-center justify-between">
                  <button
                    onClick={() => handleApplyClick(pos.title)}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#FF7A00] hover:text-[#E56E00] transition-colors"
                  >
                    Apply for this Role <ArrowRight className="h-4 w-4" />
                  </button>
                  <a
                    href={`mailto:careers@plotji.com?subject=Job Application - ${pos.title}`}
                    className="text-xs text-[#64748B] hover:text-[#0D233A] underline"
                  >
                    Email Resume
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. APPLICATION FORM SECTION */}
      <section id="application-form" className="py-14 sm:py-20 lg:py-24">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="bg-white rounded-3xl border border-[#E8E3DC] shadow-lg p-6 sm:p-10 lg:p-12">
            <div className="text-center max-w-xl mx-auto mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF4EB] border border-[#FFE0CC] text-[#FF7A00] text-xs font-bold uppercase tracking-wider mb-3">
                <Briefcase className="h-3.5 w-3.5" /> Application Form
              </div>
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0D233A]">
                Submit Your Application
              </h2>
              <p className="text-xs sm:text-sm text-[#556980] mt-2 leading-relaxed">
                Applying for: <strong className="text-[#0D233A]">{selectedRole}</strong>
              </p>
            </div>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-8 text-center space-y-4"
              >
                <div className="h-14 w-14 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="font-heading text-xl font-bold text-[#14532D]">
                  Application Received!
                </h3>
                <p className="text-xs sm:text-sm text-[#166534] max-w-md mx-auto leading-relaxed">
                  Thank you for your interest in joining PlotJi. Our talent team will review your profile and reach out within 2 business days.
                </p>
                <Button
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: "",
                      email: "",
                      phone: "",
                      role: "Real Estate Investment Advisor",
                      experience: "1-3 Years",
                      message: "",
                    });
                  }}
                  variant="outline"
                  className="mt-2 border-[#16A34A] text-[#16A34A] hover:bg-[#DCFCE7]"
                >
                  Submit Another Application
                </Button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#0D233A] block mb-1.5">
                      Full Name *
                    </label>
                    <Input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your full name"
                      className="bg-[#FAF8F5] border-[#DED7CE] focus:border-[#FF7A00] h-11 text-xs sm:text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#0D233A] block mb-1.5">
                      Contact Phone *
                    </label>
                    <Input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="bg-[#FAF8F5] border-[#DED7CE] focus:border-[#FF7A00] h-11 text-xs sm:text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[#0D233A] block mb-1.5">
                      Email Address
                    </label>
                    <Input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="bg-[#FAF8F5] border-[#DED7CE] focus:border-[#FF7A00] h-11 text-xs sm:text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#0D233A] block mb-1.5">
                      Role of Interest
                    </label>
                    <Select
                      value={form.role}
                      onValueChange={(val) => {
                        setSelectedRole(val);
                        setForm({ ...form, role: val });
                      }}
                    >
                      <SelectTrigger className="bg-[#FAF8F5] border-[#DED7CE] h-11 text-xs sm:text-sm">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Real Estate Investment Advisor">
                          Real Estate Investment Advisor
                        </SelectItem>
                        <SelectItem value="Market Research & Valuation Analyst">
                          Market Research & Valuation Analyst
                        </SelectItem>
                        <SelectItem value="Client Relationship Executive">
                          Client Relationship Executive
                        </SelectItem>
                        <SelectItem value="Property Legal & Title Due Diligence Specialist">
                          Property Legal Specialist
                        </SelectItem>
                        <SelectItem value="General / Open Application">
                          General / Open Application
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#0D233A] block mb-1.5">
                    Experience Level
                  </label>
                  <Select
                    value={form.experience}
                    onValueChange={(val) => setForm({ ...form, experience: val })}
                  >
                    <SelectTrigger className="bg-[#FAF8F5] border-[#DED7CE] h-11 text-xs sm:text-sm">
                      <SelectValue placeholder="Select experience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fresher / 0-1 Year">Fresher / 0-1 Year</SelectItem>
                      <SelectItem value="1-3 Years">1-3 Years</SelectItem>
                      <SelectItem value="3-5 Years">3-5 Years</SelectItem>
                      <SelectItem value="5+ Years">5+ Years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#0D233A] block mb-1.5">
                    Brief Background & LinkedIn / Portfolio Link
                  </label>
                  <Textarea
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us about your previous real estate or sales experience, skills, and paste your LinkedIn profile or portfolio link..."
                    className="bg-[#FAF8F5] border-[#DED7CE] focus:border-[#FF7A00] text-xs sm:text-sm leading-relaxed"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold h-12 rounded-xl text-sm sm:text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? "Submitting Application..." : (
                    <>
                      Submit Application <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            )}

            {/* Direct HR contact banner */}
            <div className="mt-8 pt-6 border-t border-[#E8E3DC] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
              <p>Prefer emailing your CV directly?</p>
              <div className="flex items-center gap-4">
                <a
                  href="mailto:careers@plotji.com"
                  className="font-bold text-[#FF7A00] hover:underline flex items-center gap-1.5"
                >
                  <Mail className="h-3.5 w-3.5" /> careers@plotji.com
                </a>
                <span>|</span>
                <a
                  href="tel:+918005595460"
                  className="font-bold text-[#0D233A] hover:underline flex items-center gap-1.5"
                >
                  <Phone className="h-3.5 w-3.5" /> +91 80055 95460
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
