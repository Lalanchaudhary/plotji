import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { api, fmtINR, fmtNum, resolveUploadUrl } from "@/lib/api";
import { dataService } from "@/lib/dataService";
import { MOCK_PROPERTIES } from "@/data/mockData";
import { getPropertyAreaLabel, getPropertyLocation, getPropertyUnitNumber, getPropertyUnitPriceLabel } from "@/lib/property";
import { LoadingList, EmptyState, ErrorState } from "@/components/Shared";
import { TrackRecordColumn } from "@/components/TrackRecord";
import { Search, MapPin, MessageCircle, ArrowRight, BarChart3, ShieldCheck } from "lucide-react";

export default function Opportunities() {
  const [items, setItems] = useState([]);
  const [areas, setAreas] = useState([]);
  const [search, setSearch] = useState("");
  const [ptype, setPtype] = useState("all");
  const [locality, setLocality] = useState("all");
  const [budget, setBudget] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    api
      .get("/areas")
      .then((r) => setAreas(r.data && r.data.length ? r.data : dataService.getAreas()))
      .catch(() => setAreas(dataService.getAreas()));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const filterParams = { search: search || undefined, property_type: ptype, locality };
    if (budget === "under50") filterParams.max_price = 5000000;
    if (budget === "50to1cr") { filterParams.min_price = 5000000; filterParams.max_price = 10000000; }
    if (budget === "above1cr") filterParams.min_price = 10000000;

    try {
      const res = await api.get("/properties", { params: filterParams });
      if (res.data && res.data.length > 0) {
        setItems(res.data);
      } else {
        setItems(dataService.getProperties(filterParams));
      }
    } catch (e) {
      setItems(dataService.getProperties(filterParams));
    } finally {
      setLoading(false);
    }
  }, [search, ptype, locality, budget]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    const handleUpdate = (e) => {
      if (e?.detail?.entity === "properties" || e?.detail?.entity === "all") {
        load();
      }
    };
    window.addEventListener("plotji_data_updated", handleUpdate);
    return () => window.removeEventListener("plotji_data_updated", handleUpdate);
  }, [load]);

  return (
    <div data-testid="opportunities-page" className="bg-[#FAF8F5] min-h-screen">
      {/* TOP HERO SECTION */}
      <section className="py-6 sm:py-8 lg:py-10 bg-gradient-to-b from-[#FBF9F6] via-[#F8F5F0] to-[#FAF8F5] border-b border-[#E8E2D9]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-start">
            {/* Left Column: Heading, Subtext, Filters */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center gap-2">
                <span className="w-6 h-0.5 bg-[#FF7A00]" />
                <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
                  EXPLORE · PROPERTY OPPORTUNITIES
                </p>
              </div>

              {/* Main Headline */}
              <div className="space-y-3 sm:space-y-4">
                <h1 className="font-heading text-3xl sm:text-5xl lg:text-[3.65rem] font-bold text-[#0D233A] tracking-tight leading-tight flex flex-col gap-1.5 sm:gap-2.5">
                  <span>Find Your Next Property.</span>
                  <span>
                    <span className="text-[#FF7A00]">With Confidence.</span>
                  </span>
                </h1>
                <p className="text-base sm:text-lg text-[#556980] leading-relaxed font-normal max-w-none whitespace-normal xl:whitespace-nowrap">
                  Explore property opportunities across promising locations, projects and price points — all in one place.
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

              {/* Filters */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input data-testid="opportunities-search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" className="pl-10 h-11 rounded-xl bg-white border-[#D4CECA]" />
                </div>
                <Select value={ptype} onValueChange={setPtype}>
                  <SelectTrigger data-testid="opportunities-type-select" className="h-11 rounded-xl bg-white border-[#D4CECA]"><SelectValue placeholder="Type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value="Plot">Plot</SelectItem>
                    <SelectItem value="Flat">Flat</SelectItem>
                    <SelectItem value="Villa">Villa</SelectItem>
                    <SelectItem value="Commercial">Commercial</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={locality} onValueChange={setLocality}>
                  <SelectTrigger data-testid="opportunities-area-select" className="h-11 rounded-xl bg-white border-[#D4CECA]"><SelectValue placeholder="Area" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All areas</SelectItem>
                    {areas.map((a) => <SelectItem key={a.slug} value={a.name}>{a.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={budget} onValueChange={setBudget}>
                  <SelectTrigger data-testid="opportunities-budget-select" className="h-11 rounded-xl bg-white border-[#D4CECA]"><SelectValue placeholder="Budget" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any budget</SelectItem>
                    <SelectItem value="under50">Under ₹50 L</SelectItem>
                    <SelectItem value="50to1cr">₹50 L – ₹1 Cr</SelectItem>
                    <SelectItem value="above1cr">Above ₹1 Cr</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Right Column: Track Record */}
            <div className="lg:col-span-4 lg:pl-8 xl:pl-10 lg:border-l lg:border-[#E8E3DC]">
              <TrackRecordColumn />
            </div>
          </div>
        </div>
      </section>

      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-10">
        {loading && <LoadingList count={4} />}
        {error && <ErrorState onRetry={load} />}
        {!loading && !error && items.length === 0 && <EmptyState title="No opportunities match" message="Try widening the filters — or ask PlotJi to source for you." />}
        {!loading && !error && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((p) => (
              <Link key={p.id} to={`/opportunities/${p.slug}`} data-testid={`opportunity-card-${p.slug}`}>
                <Card className="card-premium card-hover border border-[#E8E3DC] rounded-2xl overflow-hidden h-full flex flex-col justify-between bg-white shadow-xs hover:shadow-md transition-all">
                  <div>
                    <div className="h-52 overflow-hidden relative">
                      <img src={resolveUploadUrl(p.cover_image || p.images?.[0])} alt={p.title} className="w-full h-full object-cover" loading="lazy" />
                      <div className="absolute top-3 left-3 flex gap-2">
                        <Badge className="bg-white/95 text-[#0D3B66] hover:bg-white font-bold text-xs">{p.property_type || "Plot"}</Badge>
                        {p.featured && <Badge className="bg-[#FF7A00] text-white hover:bg-[#FF7A00] text-xs">Featured</Badge>}
                      </div>
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-heading text-lg font-bold text-[#0D233A] leading-snug line-clamp-2">{p.title}</h3>
                      <p className="flex items-center gap-1.5 text-xs text-[#64748B] mt-1.5 line-clamp-1">
                        <MapPin className="h-3.5 w-3.5 text-[#FF7A00] shrink-0" />
                        {getPropertyUnitNumber(p) ? `${getPropertyUnitNumber(p)}, ` : ""}{getPropertyLocation(p)}
                      </p>
                      <div className="mt-4 grid grid-cols-3 gap-2 text-xs border-t border-[#F0ECE6] pt-3 text-center">
                        <div>
                          <p className="font-bold text-[#FF7A00] tabular text-sm">{fmtINR(p.price)}</p>
                          <p className="text-[10px] text-[#64748B]">price</p>
                        </div>
                        <div className="border-l border-[#F0ECE6]">
                          <p className="font-bold text-[#0D233A] tabular text-sm">{getPropertyUnitPriceLabel(p)}</p>
                          <p className="text-[10px] text-[#64748B]">per unit</p>
                        </div>
                        <div className="border-l border-[#F0ECE6]">
                          <p className="font-bold text-[#0D233A] text-sm truncate">{getPropertyAreaLabel(p)}</p>
                          <p className="text-[10px] text-[#64748B]">area</p>
                        </div>
                      </div>
                    </CardContent>
                  </div>
                  <div className="p-5 pt-0">
                    <p className="text-xs text-[#64748B] line-clamp-2">{p.description}</p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* 4. CALL TO ACTION BANNER ("Looking for more options?") */}
      <section className="w-full bg-[#081B2E] border-t border-[#122B45] relative overflow-hidden py-9 sm:py-11 lg:py-12">
        <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16 xl:px-20 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 lg:gap-14">
            {/* Headline & Subtext Block */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl shrink-0"
            >
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl xl:text-[42px] font-bold text-white tracking-tight leading-tight flex flex-col gap-0.5 sm:gap-1">
                <span>Looking for</span>
                <span><span className="text-[#FF7A00]">more options?</span></span>
              </h2>
              
              {/* Sleek Orange Dash */}
              <div className="w-12 sm:w-14 h-1 bg-[#FF7A00] rounded-full my-3.5" />

              <p className="text-sm sm:text-base text-[#A2B5CA] leading-relaxed max-w-md font-normal">
                Connect with us for access to a wider range of properties through our trusted network.
              </p>
            </motion.div>

            {/* Right CTA Block: Divider + Guidance Prompt + WhatsApp Button */}
            <div className="flex flex-col sm:flex-row lg:items-center gap-6 sm:gap-8 lg:gap-10 shrink-0">
              {/* Subtle Vertical Divider */}
              <div className="hidden lg:block w-px h-32 bg-[#183656] self-center shrink-0" />

              {/* Action Unit */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
                className="shrink-0 flex flex-col items-start gap-3.5 lg:pl-6 xl:pl-8"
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
                  href="https://wa.me/918005595460?text=Hey!%20I%20want%20to%20enquire%20about%20more%20property%20options"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-3 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold px-9 sm:px-11 py-4 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-orange-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all text-base sm:text-lg tracking-wide whitespace-nowrap cursor-pointer"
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
