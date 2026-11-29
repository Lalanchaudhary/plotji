import React from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Linkedin, Instagram, MessageCircle } from "lucide-react";

export const Footer = () => (
  <footer className="bg-[#FAF8F5] text-[#0D233A] relative overflow-hidden border-t border-[#EBE6E0]">
    {/* Subtle Jaipur Skyline Watermark SVG */}
    <div className="absolute right-0 bottom-0 pointer-events-none opacity-30 select-none hidden lg:block">
      <svg width="480" height="200" viewBox="0 0 480 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M40 200V120L60 100L80 120V200M120 200V80L150 50L180 80V200M220 200V100L240 80L260 100V200M300 200V60L340 20L380 60V200M420 200V110L440 90L460 110V200" stroke="#DDD7CE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M135 90C135 81.7157 141.716 75 150 75C158.284 75 165 81.7157 165 90V130H135V90Z" stroke="#DDD7CE" strokeWidth="1.5"/>
        <path d="M320 80C320 68.9543 328.954 60 340 60C351.046 60 360 68.9543 360 80V130H320V80Z" stroke="#DDD7CE" strokeWidth="1.5"/>
        <circle cx="150" cy="40" r="4" fill="#DDD7CE"/>
        <circle cx="340" cy="14" r="5" fill="#DDD7CE"/>
      </svg>
    </div>

    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 pt-10 pb-8 sm:pt-16 sm:pb-12 relative z-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Brand Col */}
        <div className="lg:col-span-4 space-y-5">
          <Link to="/" className="inline-block">
            <img src="/plotji-logo.png" alt="PlotJi" className="h-10 sm:h-12 w-auto object-contain" />
          </Link>
          <p className="text-sm leading-relaxed text-[#556980] max-w-sm">
            PlotJi is a Jaipur-based real estate investment and development advisory firm. Backed by 15+ years of on-ground experience. Building value. Delivering trust.
          </p>

          <div className="flex items-center gap-3 pt-2">
            {/* 1. WhatsApp (1st Icon) */}
            <a
              href="https://wa.me/918005595460?text=Hey!%20I%20want%20to%20enquire%20about%20Real%20Estate"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="h-9 w-9 rounded-full bg-white border border-[#E8E3DC] hover:bg-[#FF7A00] hover:border-[#FF7A00] flex items-center justify-center text-[#556980] hover:text-white transition-all shadow-2xs"
            >
              <MessageCircle className="h-4 w-4" />
            </a>

            {/* 2. LinkedIn */}
            <a
              href="https://www.linkedin.com/company/plotji/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="h-9 w-9 rounded-full bg-white border border-[#E8E3DC] hover:bg-[#FF7A00] hover:border-[#FF7A00] flex items-center justify-center text-[#556980] hover:text-white transition-all shadow-2xs"
            >
              <Linkedin className="h-4 w-4" />
            </a>

            {/* 3. Instagram */}
            <a
              href="https://www.instagram.com/plotji"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="h-9 w-9 rounded-full bg-white border border-[#E8E3DC] hover:bg-[#FF7A00] hover:border-[#FF7A00] flex items-center justify-center text-[#556980] hover:text-white transition-all shadow-2xs"
            >
              <Instagram className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Company Links */}
        <div className="lg:col-span-2 space-y-4">
          <p className="text-sm font-bold text-[#0D233A] uppercase tracking-wider font-heading">Company</p>
          <ul className="space-y-2.5 text-sm text-[#556980]">
            <li><Link to="/about" className="hover:text-[#FF7A00] transition-colors">About Us</Link></li>
            <li><Link to="/careers" className="hover:text-[#FF7A00] transition-colors">Careers</Link></li>
            <li><Link to="/invest" className="hover:text-[#FF7A00] transition-colors">Invest with Us</Link></li>
            <li><Link to="/invest" className="hover:text-[#FF7A00] transition-colors">Contact Us</Link></li>
          </ul>
        </div>

        {/* Investment Focus */}
        <div className="lg:col-span-2 space-y-4">
          <p className="text-sm font-bold text-[#0D233A] uppercase tracking-wider font-heading">Investment Focus</p>
          <ul className="space-y-2.5 text-sm text-[#556980]">
            <li><Link to="/buy" className="hover:text-[#FF7A00] transition-colors">Buy Properties & Plots</Link></li>
            <li><Link to="/sell" className="hover:text-[#FF7A00] transition-colors">Sell Your Property</Link></li>
            <li><Link to="/rent" className="hover:text-[#FF7A00] transition-colors">Rent Homes & Spaces</Link></li>
            <li><Link to="/opportunities" className="hover:text-[#FF7A00] transition-colors">All Opportunities</Link></li>
          </ul>
        </div>

        {/* Resources */}
        <div className="lg:col-span-2 space-y-4">
          <p className="text-sm font-bold text-[#0D233A] uppercase tracking-wider font-heading">Resources</p>
          <ul className="space-y-2.5 text-sm text-[#556980]">
            <li><Link to="/research" className="hover:text-[#FF7A00] transition-colors">Insights & Research</Link></li>
            <li><Link to="/areas" className="hover:text-[#FF7A00] transition-colors">Jaipur Area Intelligence</Link></li>
            <li><Link to="/loan" className="hover:text-[#FF7A00] transition-colors">Home Loans & Eligibility</Link></li>
            <li><Link to="/plan/calculators" className="hover:text-[#FF7A00] transition-colors">Investment Calculators</Link></li>
          </ul>
        </div>

        {/* Contact info */}
        <div className="lg:col-span-2 space-y-4">
          <p className="text-sm font-bold text-[#0D233A] uppercase tracking-wider font-heading">Contact</p>
          <ul className="space-y-3 text-xs sm:text-sm text-[#556980]">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#FF7A00] shrink-0" />
              <a href="tel:+918005595460" className="hover:text-[#FF7A00] transition-colors tabular font-medium text-[#0D233A]">
                +91 80055 95460
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#FF7A00] shrink-0" />
              <a href="mailto:invest@plotji.com" className="hover:text-[#FF7A00] transition-colors truncate">
                invest@plotji.com
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-[#FF7A00] shrink-0 mt-0.5" />
              <a
                href="https://maps.app.goo.gl/vBgNNpCzwz75sF578"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FF7A00] transition-colors leading-snug"
              >
                C31, Nilay Kunj, Jaipur
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-10 sm:mt-14 pt-6 sm:pt-8 border-t border-[#EBE6E0] flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#8C9BAE]">
        <p>© {new Date().getFullYear()} PlotJi. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <Link to="/privacy" className="hover:text-[#FF7A00] transition-colors">Privacy Policy</Link>
        </div>
      </div>
    </div>
  </footer>
);
