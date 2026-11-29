import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Wrench,
  ArrowRight,
  Home,
  MessageCircle,
  Building2,
  Clock,
  CheckCircle2,
  Phone,
  Sparkles,
  ShieldCheck,
  Compass,
  Users,
  Layers,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { submitLead } from "@/lib/leadService";
import { pageStatusService } from "@/lib/pageStatusService";

export const UnderDevelopmentPage = ({ pageId, customTitle, customMessage }) => {
  const page = pageStatusService.getPage(pageId);
  const pageName = customTitle || page?.name || "This Section";
  const displayMessage =
    customMessage ||
    page?.customMessage ||
    `We are actively upgrading the ${pageName} section with verified ground inventory, institutional due diligence, and refreshed micro-market analytics.`;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [requirement, setRequirement] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notified, setNotified] = useState(false);

  const handleNotifySubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!name.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    if (!phone.trim()) {
      toast.error("Please enter your phone number.");
      return;
    }

    setSubmitting(true);
    try {
      await submitLead({
        name: name.trim(),
        phone: phone.trim(),
        category: `Advisory Request: ${pageName}`,
        message: requirement.trim()
          ? `Visitor requested assistance on '${pageName}' (${page?.path || window.location.pathname}): ${requirement.trim()}`
          : `Visitor requested immediate assistance & priority access while visiting '${pageName}' (${page?.path || window.location.pathname}).`,
        source_page: page?.path || window.location.pathname,
      });
      setNotified(true);
      toast.success("Thank you! Our Jaipur investment desk will connect with you shortly.");
    } catch (err) {
      toast.error("Could not register request. Please connect on WhatsApp directly.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hi PlotJi, I was visiting the "${pageName}" section on your website. Could you please share available options and assist me directly?`
  );
  const whatsappUrl = `https://wa.me/918005595460?text=${whatsappMessage}`;

  return (
    <div
      data-testid="under-development-screen"
      className="bg-[#FAF8F5] text-[#1E293B] min-h-[calc(100vh-5rem)] relative overflow-x-hidden"
    >
      {/* Subtle Dot Grid Background matching Home page */}
      <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(#E2D9CC_1px,transparent_1px)] [background-size:24px_24px]" />

      {/* Warm Ambient Radial Gradient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-80 bg-gradient-to-b from-[#FFF2E5]/70 via-[#FAF8F5]/40 to-transparent pointer-events-none" />

      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 relative z-10">
        {/* Top Breadcrumb / Back link */}
        <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B] mb-6">
          <Link to="/" className="hover:text-[#FF7A00] transition-colors flex items-center gap-1">
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>
          <ChevronRight className="h-3 w-3 text-slate-400" />
          <span className="text-[#0D233A] font-bold">{pageName}</span>
          <span className="ml-2 px-2 py-0.5 rounded-full bg-[#FFF1E5] text-[#FF7A00] font-extrabold uppercase text-[10px] tracking-wider border border-[#FFD8BD]">
            In Progress
          </span>
        </div>

        {/* Main Hero Card */}
        <div className="bg-white rounded-3xl border border-[#E8E2D9] shadow-[0_12px_48px_rgba(13,35,58,0.06)] p-6 sm:p-12 text-center relative overflow-hidden">
          {/* Subtle brand orange stripe at top of card */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#FF7A00] via-[#FF9E40] to-[#FF7A00]" />

          {/* Eyebrow Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF4EB] border border-[#FFE0CC] text-[#FF7A00] text-xs font-extrabold uppercase tracking-widest mb-5 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-[#FF7A00]" />
            <span>PlotJi Advisory Experience Upgrade</span>
          </div>

          {/* Heading with deliberate breathing room between line 1 and line 2 */}
          <h1 className="font-heading text-2xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#0D233A] tracking-tight max-w-3xl mx-auto">
            <span className="block text-slate-700 font-medium text-xl sm:text-3xl lg:text-[2.1rem] mb-2.5 sm:mb-3.5">
              We&apos;re Upgrading Our
            </span>
            <span className="block text-[#0D233A] leading-tight sm:leading-snug">
              <span className="text-[#FF7A00]">{pageName}</span> Experience
            </span>
          </h1>

          {/* Subtitle / Description */}
          <p className="text-sm sm:text-base lg:text-lg text-[#556980] max-w-2xl mx-auto mt-4 leading-relaxed">
            {displayMessage}
          </p>

          <p className="text-xs sm:text-sm font-semibold text-[#0D233A] mt-2">
            In the meantime, our Jaipur ground team is fully active and ready to assist you directly.
          </p>

          {/* Quick Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mt-8 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20BD5A] text-white font-bold px-7 py-3.5 rounded-xl shadow-sm hover:shadow transition-all text-sm cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>

            <a
              href="tel:+918005595460"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0D233A] hover:bg-[#163450] text-white font-bold px-7 py-3.5 rounded-xl shadow-sm hover:shadow transition-all text-sm cursor-pointer"
            >
              <Phone className="h-4 w-4 text-[#FF7A00]" />
              Call +91 80055 95460
            </a>

            <Button
              asChild
              className="w-full sm:w-auto bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold px-7 py-3.5 rounded-xl shadow-sm hover:shadow transition-all text-sm"
            >
              <Link to="/opportunities">
                <Building2 className="h-4 w-4 mr-1.5" />
                Explore Live Properties
              </Link>
            </Button>
          </div>

          {/* 3 Value Pillars (Real Ground Assistance) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mt-12 pt-10 border-t border-[#EFE9DF] text-left">
            <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-[#E8E2D9] transition-transform hover:-translate-y-0.5">
              <div className="h-10 w-10 rounded-xl bg-[#FFF4EB] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center mb-3">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="font-heading text-sm sm:text-base font-bold text-[#0D233A]">
                Verified Off-Market Deals
              </h3>
              <p className="text-xs sm:text-sm text-[#556980] mt-1.5 leading-relaxed">
                Looking for residential plots, villas, or commercial units? Our Jaipur desk maintains pre-vetted options ready for private inspection.
              </p>
            </div>

            <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-[#E8E2D9] transition-transform hover:-translate-y-0.5">
              <div className="h-10 w-10 rounded-xl bg-[#FFF4EB] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center mb-3">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="font-heading text-sm sm:text-base font-bold text-[#0D233A]">
                100% Legal Due Diligence
              </h3>
              <p className="text-xs sm:text-sm text-[#556980] mt-1.5 leading-relaxed">
                Every opportunity undergoes title verification, JDA 90A verification, and master plan check so you never face legal uncertainty.
              </p>
            </div>

            <div className="bg-[#FAF8F5] rounded-2xl p-5 border border-[#E8E2D9] transition-transform hover:-translate-y-0.5">
              <div className="h-10 w-10 rounded-xl bg-[#FFF4EB] border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center mb-3">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="font-heading text-sm sm:text-base font-bold text-[#0D233A]">
                Dedicated Local Advisor
              </h3>
              <p className="text-xs sm:text-sm text-[#556980] mt-1.5 leading-relaxed">
                Connect 1-on-1 with an experienced Jaipur property consultant who understands micro-market appreciation and realistic pricing.
              </p>
            </div>
          </div>

          {/* Lead Capture / Early Access Card */}
          <div className="mt-10 pt-8 border-t border-[#EFE9DF] text-left">
            <div className="max-w-3xl mx-auto bg-gradient-to-br from-[#FFFFFF] to-[#FAF8F5] rounded-3xl p-6 sm:p-9 border border-[#E5DFD5] shadow-[0_8px_32px_rgba(13,35,58,0.05)]">
              {notified ? (
                <div className="bg-[#F0FDF4] border border-[#BBF7D0] rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-4 text-emerald-800">
                  <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 text-emerald-600">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-heading text-base font-bold text-emerald-900">
                      Request Received Successfully!
                    </h4>
                    <p className="text-xs sm:text-sm text-emerald-700 mt-1">
                      Our senior Jaipur property advisor has received your request regarding <strong>{pageName}</strong> and will reach out to your number shortly.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleNotifySubmit} className="space-y-4">
                  <div className="space-y-1 pb-3 border-b border-[#F0ECE4]">
                    <div className="flex items-center gap-2">
                      <span className="p-1 rounded-md bg-[#FF7A00]/10 text-[#FF7A00]">
                        <Sparkles className="h-4 w-4" />
                      </span>
                      <h3 className="font-heading text-lg sm:text-xl font-bold text-[#0D233A]">
                        Need immediate details for {pageName}?
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-[#556980] leading-relaxed">
                      Tell us what you are looking for and our Jaipur desk will share handpicked, verified options.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                    <div>
                      <label className="block text-xs font-bold text-[#0D233A] uppercase tracking-wider mb-1.5">
                        Your Full Name <span className="text-[#FF7A00]">*</span>
                      </label>
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Ramesh Khandelwal"
                        required
                        className="h-11 sm:h-12 rounded-xl bg-white border-[#D8D2C9] text-xs sm:text-sm focus-visible:ring-[#FF7A00] shadow-2xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#0D233A] uppercase tracking-wider mb-1.5">
                        Phone Number <span className="text-[#FF7A00]">*</span>
                      </label>
                      <Input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +91 98290 12345"
                        required
                        className="h-11 sm:h-12 rounded-xl bg-white border-[#D8D2C9] text-xs sm:text-sm focus-visible:ring-[#FF7A00] shadow-2xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0D233A] uppercase tracking-wider mb-1.5">
                      Your Requirement or Question <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <Textarea
                      rows={3}
                      value={requirement}
                      onChange={(e) => setRequirement(e.target.value)}
                      placeholder={
                        pageId === "research" || pageName.toLowerCase().includes("research")
                          ? "e.g. Need price trends for Jagatpura / Ring Road, upcoming project analysis, or JDA master plan verification..."
                          : pageId === "loan" || pageName.toLowerCase().includes("loan")
                          ? "e.g. Estimated loan amount needed, preferred bank, or plot purchase + construction eligibility query..."
                          : "e.g. Looking for 200 sq.yd JDA approved plot in Jagatpura or loan advice..."
                      }
                      className="rounded-xl bg-white border-[#D8D2C9] text-xs sm:text-sm focus-visible:ring-[#FF7A00] shadow-2xs leading-relaxed"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#F0ECE4]">
                    <div className="flex items-center gap-2 text-xs text-[#64748B]">
                      <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Zero spam guarantee. Your details are strictly used for verified real estate advisory.</span>
                    </div>

                    <Button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto bg-[#0D233A] hover:bg-[#163450] text-white font-bold text-xs sm:text-sm px-7 py-3.5 h-11 sm:h-12 rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      {submitting ? (
                        <span>Sending Request...</span>
                      ) : (
                        <>
                          <span>Request Immediate Assistance</span>
                          <ArrowRight className="h-4 w-4 ml-0.5" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Quick links to active sections */}
          <div className="mt-8 pt-6 border-t border-[#EFE9DF] text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
              Explore Live Sections of PlotJi:
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Link
                to="/opportunities"
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#FFF4EB] border border-[#DED7CE] hover:border-[#FF7A00] text-xs font-semibold text-[#0D233A] hover:text-[#FF7A00] transition-colors"
              >
                Verified Listings &rarr;
              </Link>
              <Link
                to="/areas"
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#FFF4EB] border border-[#DED7CE] hover:border-[#FF7A00] text-xs font-semibold text-[#0D233A] hover:text-[#FF7A00] transition-colors"
              >
                Jaipur Localities &rarr;
              </Link>
              <Link
                to="/research"
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#FFF4EB] border border-[#DED7CE] hover:border-[#FF7A00] text-xs font-semibold text-[#0D233A] hover:text-[#FF7A00] transition-colors"
              >
                Micro-Market Research &rarr;
              </Link>
              <Link
                to="/plan/calculators"
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#FFF4EB] border border-[#DED7CE] hover:border-[#FF7A00] text-xs font-semibold text-[#0D233A] hover:text-[#FF7A00] transition-colors"
              >
                Financial Calculators &rarr;
              </Link>
              <Link
                to="/"
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#FFF4EB] border border-[#DED7CE] hover:border-[#FF7A00] text-xs font-semibold text-[#0D233A] hover:text-[#FF7A00] transition-colors"
              >
                Return to Homepage &rarr;
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Social Proof Strip */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left text-xs text-[#556980]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#FF7A00]" />
            <span>Trusted by <strong>200+</strong> Jaipur property buyers and investors</span>
          </div>
          <span className="hidden sm:inline">&bull;</span>
          <div>
            Backed by <strong>15+ years</strong> of local market expertise
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnderDevelopmentPage;
