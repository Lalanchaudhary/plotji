import React from "react";
import { Calendar, MapPin, Users } from "lucide-react";

export const TrackRecordStats = ({ className = "" }) => (
  <div className={`space-y-3 ${className}`}>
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
);

export const TrackRecordColumn = ({ className = "" }) => (
  <div className={`space-y-6 ${className}`}>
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
    <TrackRecordStats />
  </div>
);

export const TrackRecordBand = ({
  className = "",
  bg = "bg-white",
  border = "border-y border-[#E8E2D9]",
}) => (
  <section className={`py-12 md:py-16 ${bg} ${border} ${className}`}>
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 lg:gap-14">
        {/* Left Heading Block */}
        <div className="max-w-md space-y-2.5 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-6 h-0.5 bg-[#FF7A00]" />
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
              OUR TRACK RECORD
            </p>
          </div>
          <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] leading-snug">
            Trusted by hundreds of <br className="hidden sm:inline" />
            <span className="text-[#FF7A00]">Investors and Home Buyers.</span>
          </h3>
          <p className="text-sm text-[#556980] leading-relaxed">
            Over 15 years of transparent advisory, uncompromised due diligence, and verified real estate transactions across Jaipur.
          </p>
        </div>

        {/* 3 Stat Cards in a responsive 3-column row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-5 flex-1">
          {/* Stat 1 */}
          <div className="flex items-center gap-4 bg-[#FFFAF6] border border-[#FFE8D0] rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-[#FF7A00]/10 border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center shrink-0">
              <Calendar className="h-6 w-6 stroke-[2.4]" />
            </div>
            <div>
              <p className="font-heading text-2xl sm:text-3xl font-black text-[#FF7A00] leading-none tracking-tight">15+</p>
              <p className="text-xs sm:text-[13px] font-semibold text-[#556980] mt-1">Years of Local Experience</p>
            </div>
          </div>

          {/* Stat 2 */}
          <div className="flex items-center gap-4 bg-[#FFFAF6] border border-[#FFE8D0] rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-[#FF7A00]/10 border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center shrink-0">
              <MapPin className="h-6 w-6 stroke-[2.4]" />
            </div>
            <div>
              <p className="font-heading text-2xl sm:text-3xl font-black text-[#FF7A00] leading-none tracking-tight">20+</p>
              <p className="text-xs sm:text-[13px] font-semibold text-[#556980] mt-1">Localities Covered</p>
            </div>
          </div>

          {/* Stat 3 */}
          <div className="flex items-center gap-4 bg-[#FFFAF6] border border-[#FFE8D0] rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-xs transition-shadow">
            <div className="h-12 w-12 rounded-xl bg-[#FF7A00]/10 border border-[#FFE0CC] text-[#FF7A00] flex items-center justify-center shrink-0">
              <Users className="h-6 w-6 stroke-[2.4]" />
            </div>
            <div>
              <p className="font-heading text-2xl sm:text-3xl font-black text-[#FF7A00] leading-none tracking-tight">1000+</p>
              <p className="text-xs sm:text-[13px] font-semibold text-[#556980] mt-1">Happy Clients</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default TrackRecordBand;
