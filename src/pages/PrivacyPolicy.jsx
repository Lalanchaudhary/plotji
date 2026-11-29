import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck, Lock, Eye, Phone, Mail, ArrowLeft } from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0D233A] py-12 sm:py-16 lg:py-20">
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <motion.div {...fadeUp} className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#556980] hover:text-[#FF7A00] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
        </motion.div>

        {/* Page Header */}
        <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.05 }} className="mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF4EB] border border-[#FFE0CC] text-[#FF7A00] text-xs font-bold uppercase tracking-wider mb-3">
            <ShieldCheck className="h-3.5 w-3.5" /> Privacy & Trust
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0D233A] tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-[#556980] mt-3 max-w-2xl leading-relaxed">
            PlotJi (by Tolani Properties) is committed to protecting your privacy. This policy explains how we collect, handle, and safeguard your personal information when using our website and services.
          </p>
          <p className="text-xs text-[#94A3B8] mt-2">
            Last Updated: {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </p>
        </motion.div>

        {/* Policy Content Card */}
        <motion.div
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: 0.1 }}
          className="bg-white rounded-2xl border border-[#E8E3DC] shadow-xs p-6 sm:p-10 space-y-8 text-sm sm:text-base text-[#475569] leading-relaxed"
        >
          {/* 1. Information Collection */}
          <section className="space-y-3">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-[#0D233A] flex items-center gap-2.5">
              <span className="h-7 w-7 rounded-lg bg-[#FFF4EB] text-[#FF7A00] flex items-center justify-center text-xs font-bold shrink-0">1</span>
              Information We Collect
            </h2>
            <p>
              We collect information that you directly provide to us when submitting inquiries, booking consultations, or filling property preference forms across our platform:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-[#556980] pl-2">
              <li><strong>Contact Details:</strong> Full name, phone number, and email address.</li>
              <li><strong>Real Estate Preferences:</strong> Preferred localities, property types, budget range, investment horizon, and property specifications.</li>
              <li><strong>Loan & Financial Inquiries:</strong> Estimated loan requirement, employment type, and eligibility parameters when requested.</li>
            </ul>
          </section>

          <hr className="border-[#F0ECE6]" />

          {/* 2. How We Use Information */}
          <section className="space-y-3">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-[#0D233A] flex items-center gap-2.5">
              <span className="h-7 w-7 rounded-lg bg-[#FFF4EB] text-[#FF7A00] flex items-center justify-center text-xs font-bold shrink-0">2</span>
              How We Use Your Information
            </h2>
            <p>
              We use your information exclusively to provide real estate advisory and facilitation services:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-[#556980] pl-2">
              <li>Shortlisting verified properties matching your specific requirements.</li>
              <li>Connecting you with our on-ground property specialists via Call or WhatsApp.</li>
              <li>Assisting with site visits, legal title verification, and documentation.</li>
              <li>Facilitating home loan processing with accredited banking partners upon your request.</li>
            </ul>
          </section>

          <hr className="border-[#F0ECE6]" />

          {/* 3. Data Protection & Sharing */}
          <section className="space-y-3">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-[#0D233A] flex items-center gap-2.5">
              <span className="h-7 w-7 rounded-lg bg-[#FFF4EB] text-[#FF7A00] flex items-center justify-center text-xs font-bold shrink-0">3</span>
              Data Protection & Privacy Guarantee
            </h2>
            <p>
              Your trust is our cornerstone. We uphold strict confidentiality standards:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-[#FAF8F5] border border-[#EBE6E0] rounded-xl p-4 flex items-start gap-3">
                <Lock className="h-5 w-5 text-[#FF7A00] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-[#0D233A]">No Spam or Data Reselling</h4>
                  <p className="text-xs text-[#64748B] mt-1">We never sell, rent, or trade your contact data to third-party telemarketers.</p>
                </div>
              </div>
              <div className="bg-[#FAF8F5] border border-[#EBE6E0] rounded-xl p-4 flex items-start gap-3">
                <Eye className="h-5 w-5 text-[#FF7A00] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-[#0D233A]">Consent-Based Sharing</h4>
                  <p className="text-xs text-[#64748B] mt-1">Details are only shared with partner banks or verified owners with your explicit permission.</p>
                </div>
              </div>
            </div>
          </section>

          <hr className="border-[#F0ECE6]" />

          {/* 4. Your Rights & Contact */}
          <section className="space-y-3">
            <h2 className="font-heading text-lg sm:text-xl font-bold text-[#0D233A] flex items-center gap-2.5">
              <span className="h-7 w-7 rounded-lg bg-[#FFF4EB] text-[#FF7A00] flex items-center justify-center text-xs font-bold shrink-0">4</span>
              Contact Us & Data Inquiries
            </h2>
            <p>
              If you have any questions regarding your data or wish to update or delete your contact records, please connect with us:
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8 pt-2 text-xs sm:text-sm font-medium text-[#0D233A]">
              <a
                href="tel:+918005595460"
                className="flex items-center gap-2 text-[#556980] hover:text-[#FF7A00] transition-colors"
              >
                <Phone className="h-4 w-4 text-[#FF7A00]" /> +91 80055 95460
              </a>
              <a
                href="mailto:invest@plotji.com"
                className="flex items-center gap-2 text-[#556980] hover:text-[#FF7A00] transition-colors"
              >
                <Mail className="h-4 w-4 text-[#FF7A00]" /> invest@plotji.com
              </a>
            </div>
          </section>
        </motion.div>

      </div>
    </div>
  );
}
