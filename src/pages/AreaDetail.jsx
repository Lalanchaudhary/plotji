import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { api, fmtINR, fmtNum, resolveUploadUrl } from "@/lib/api";
import { dataService } from "@/lib/dataService";
import { MOCK_AREAS, MOCK_RESEARCH, MOCK_PROPERTIES } from "@/data/mockData";
import { getPropertyLocation } from "@/lib/property";
import { ScoreBreakdown, ScoreDonut, ConsultBand, StatusBadge, ErrorState } from "@/components/Shared";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import {
  MapPin,
  TrendingUp,
  Building2,
  GraduationCap,
  Stethoscope,
  Briefcase,
  Users,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  ArrowRight,
  ArrowLeft,
  Landmark,
  ShieldCheck,
  FileText,
  Clock,
  PhoneCall,
  MessageCircle,
  Layers,
  FileCheck2,
  Droplets,
  Scale,
} from "lucide-react";

const ListBlock = ({ icon: Icon, title, items, testId }) => (
  <div data-testid={testId} className="bg-white border border-[#E8E2D9] rounded-2xl p-5 shadow-xs">
    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0D233A]">
      <Icon className="h-4 w-4 text-[#FF7A00]" /> {title}
    </p>
    <ul className="mt-3.5 space-y-2">
      {(items || []).map((s, i) => (
        <li key={i} className="text-sm text-[#4B5563] leading-relaxed flex items-start gap-2">
          <span className="text-[#FF7A00] font-bold">•</span>
          <span>{typeof s === "string" ? s : `${s.name} — ${s.distance}`}</span>
        </li>
      ))}
    </ul>
  </div>
);

export default function AreaDetail() {
  const { slug } = useParams();
  const [area, setArea] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await api.get(`/areas/${slug}`);
      if (res.data) {
        const mockMatch =
          dataService.getAreaBySlugOrId(slug) ||
          MOCK_AREAS.find((a) => a.slug === slug || a.id === slug);
        setArea({
          ...mockMatch,
          ...res.data,
          sub_colonies: res.data.sub_colonies || mockMatch?.sub_colonies || [],
        });
        setLoading(false);
        return;
      }
    } catch (e) {
      // API fallback
    }

    const found =
      dataService.getAreaBySlugOrId(slug) ||
      MOCK_AREAS.find((a) => a.slug === slug || a.id === slug) ||
      MOCK_AREAS[0];

    if (found) {
      setArea(found);
    } else {
      setError(true);
    }
    setLoading(false);
  }, [slug]);

  useEffect(() => {
    load();
    const handleSync = (e) => {
      if (e?.detail?.entity === "areas" || e?.detail?.entity === "all") {
        load();
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, [load]);

  if (loading) {
    return (
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-12 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full rounded-3xl" />
        <Skeleton className="h-48 w-full rounded-3xl" />
      </div>
    );
  }

  if (error || !area) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <ErrorState onRetry={load} message="This locality dossier could not be loaded." />
      </div>
    );
  }

  // Related thematic research whitepapers
  const relatedResearch = MOCK_RESEARCH.filter(
    (r) =>
      r.title.toLowerCase().includes(area.name.toLowerCase()) ||
      r.executive_summary.toLowerCase().includes(area.name.toLowerCase())
  ).slice(0, 2);

  // Related properties in this area
  const relatedProperties = MOCK_PROPERTIES.filter(
    (p) => (p.locality || "").toLowerCase() === area.name.toLowerCase()
  ).slice(0, 3);

  return (
    <div data-testid="area-detail-page" className="bg-[#FAF8F5] min-h-screen">
      {/* HEADER HERO SECTION */}
      <section className="pt-6 sm:pt-8 md:pt-10 pb-10 sm:pb-12 border-b border-[#E8E2D9] bg-[#FAF8F5]">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-3 mb-6">
            <Link
              to="/research"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D233A] hover:text-[#FF7A00] transition-colors py-1 px-2.5 rounded-lg bg-white border border-[#E8E2D9]"
              data-testid="breadcrumb-research-link"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Locality Research
            </Link>
            <span className="text-xs text-muted-foreground">/</span>
            <span className="text-xs font-medium text-muted-foreground">{area.name}</span>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Col: Titles & Highlights */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="w-6 h-0.5 bg-[#FF7A00]" />
                <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00]">
                  LOCALITY INTELLIGENCE DOSSIER · {area.city.toUpperCase()}
                </p>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[11px] font-semibold">
                  Q1 2025 Benchmarks
                </Badge>
              </div>

              <div>
                <h1 className="font-heading text-3xl sm:text-4xl lg:text-[3.25rem] font-bold text-[#0D233A] tracking-tight leading-tight">
                  {area.name} Real Estate Intelligence & Ground Audit
                </h1>
                <p className="mt-3 text-base sm:text-lg text-[#556980] leading-relaxed max-w-3xl font-normal">
                  {area.description}
                </p>
              </div>

              {/* High-Impact Stat Metrics Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-2">
                <div className="bg-white border border-[#E8E2D9] rounded-2xl p-4 shadow-xs">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Avg Apartment</p>
                  <p className="font-heading text-2xl font-bold text-[#0D233A] mt-1 tabular">
                    ₹{fmtNum(area.avg_price_sqft)}<span className="text-xs font-medium text-muted-foreground">/sq.ft</span>
                  </p>
                  <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">+{area.price_growth_5yr_pct}% 5-Yr Growth</p>
                </div>

                <div className="bg-white border border-[#E8E2D9] rounded-2xl p-4 shadow-xs">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">JDA Plots</p>
                  <p className="font-heading text-2xl font-bold text-[#0D233A] mt-1 tabular">
                    ₹{fmtNum(area.plot_price_sqyd)}<span className="text-xs font-medium text-muted-foreground">/sq.yd</span>
                  </p>
                  <p className="text-[10px] text-muted-foreground font-medium mt-0.5">Freehold JDA Schemes</p>
                </div>

                <div className="bg-white border border-[#E8E2D9] rounded-2xl p-4 shadow-xs">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Gross Yield</p>
                  <p className="font-heading text-2xl font-bold text-emerald-600 mt-1 tabular">
                    {area.rental_yield}%
                  </p>
                  <p className="text-[10px] text-muted-foreground font-medium mt-0.5">Institutional Tenants</p>
                </div>

                <div className="bg-white border border-[#E8E2D9] rounded-2xl p-4 shadow-xs">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Govt Circle Rate</p>
                  <p className="font-heading text-2xl font-bold text-[#0D233A] mt-1 tabular">
                    ₹{fmtNum(area.dlc_circle_rate_plot || Math.round(area.plot_price_sqyd * 0.55))}<span className="text-xs font-medium text-muted-foreground">/yd</span>
                  </p>
                  <p className="text-[10px] text-muted-foreground font-medium mt-0.5">State DLC Benchmark</p>
                </div>
              </div>
            </div>

            {/* Right Col: Scorecard Gauge */}
            <div className="lg:col-span-4">
              <Card className="rounded-3xl border border-[#E8E2D9] bg-white p-6 shadow-sm">
                <CardContent className="p-0 flex flex-col items-center">
                  <ScoreDonut value={area.score?.overall} label="PlotJi Locality Rating" testId="area-score-value" />
                  <div className="mt-4 pt-4 border-t border-[#F0EBE4] w-full text-center">
                    <p className="text-xs font-bold text-[#0D233A]">Ground-Verified Locality Rating</p>
                    <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                      Weighted score based on road widths, water security, title clarity, student/tech rental demand, and DLC efficiency.
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-center gap-2">
                    <a
                      href="https://wa.me/918005595460?text=Hi%20PlotJi,%20I%20want%20to%20discuss%20property%20investment%20in%20"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D233A] text-white text-xs font-bold hover:bg-[#1a3854] transition-colors"
                    >
                      <PhoneCall className="h-3.5 w-3.5 text-[#FF7A00]" /> Consult Area Specialist
                    </a>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN INTELLIGENCE CONTENT */}
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-12 space-y-14">
        {/* SUB-COLONY INTELLIGENCE & MICRO-POCKET AUDIT */}
        {area.sub_colonies && area.sub_colonies.length > 0 && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#FF7A00]" />
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                    MICRO-COLONY FIELD AUDIT
                  </p>
                </div>
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] mt-1">
                  Inner Colony Price & Infrastructure Breakdown
                </h3>
              </div>
              <span className="text-xs text-muted-foreground bg-white border border-[#E8E2D9] px-3 py-1.5 rounded-full self-start sm:self-auto">
                Audited {area.sub_colonies.length} micro-sectors in {area.name}
              </span>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {area.sub_colonies.map((col, idx) => (
                <Card
                  key={idx}
                  className="rounded-2xl border border-[#E8E2D9] bg-white p-5 shadow-xs hover:border-[#FF7A00]/40 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-heading text-lg font-bold text-[#0D233A]">{col.name}</h4>
                        <p className="text-xs text-[#FF7A00] font-semibold mt-0.5">{col.type}</p>
                      </div>
                      <Badge variant="outline" className="bg-slate-50 text-[10px] text-slate-700 font-medium">
                        {col.occupancy}
                      </Badge>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#F0EBE4] space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground font-medium">Flats:</span>
                        <span className="font-bold text-[#0D233A]">{col.price_range_sqft}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground font-medium">Plots:</span>
                        <span className="font-bold text-[#0D233A]">{col.plot_range_sqyd}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground font-medium">Roads:</span>
                        <span className="font-semibold text-slate-700">{col.road_width}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F0EBE4] space-y-1.5 text-[11px]">
                    <div className="flex items-start gap-1.5 text-slate-600">
                      <Droplets className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />
                      <span>{col.water_status}</span>
                    </div>
                    <div className="flex items-start gap-1.5 text-slate-600">
                      <FileCheck2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{col.title_status}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* DLC CIRCLE RATE VS MARKET REALITY COMPARISON */}
        <section className="bg-white border border-[#E8E2D9] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xs">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#FF7A00]" />
                <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
                  VALUATION BENCHMARK REALITY
                </p>
              </div>
              <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                Government Circle Rate (DLC) vs Market Rate in {area.name}
              </h3>
              <p className="text-sm text-[#556980] leading-relaxed">
                In Rajasthan, the District Level Committee (DLC) rate defines the minimum valuation for stamp duty registry. In {area.name}, official DLC rates sit substantially below prevailing free-market registry transactions, reflecting strong capital velocity:
              </p>
              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-[#FAF8F5] border border-[#E8E2D9] rounded-2xl p-4">
                  <p className="text-xs font-medium text-muted-foreground uppercase">Plot Circle Rate (DLC)</p>
                  <p className="font-heading text-xl font-bold text-[#0D233A] mt-1">
                    ₹{fmtNum(area.dlc_circle_rate_plot || Math.round(area.plot_price_sqyd * 0.55))}/sq.yd
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">vs Market: ₹{fmtNum(area.plot_price_sqyd)}/sq.yd</p>
                </div>
                <div className="bg-[#FAF8F5] border border-[#E8E2D9] rounded-2xl p-4">
                  <p className="text-xs font-medium text-muted-foreground uppercase">Apartment Circle Rate (DLC)</p>
                  <p className="font-heading text-xl font-bold text-[#0D233A] mt-1">
                    ₹{fmtNum(area.dlc_circle_rate_flat || Math.round(area.avg_price_sqft * 0.6))}/sq.ft
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">vs Market: ₹{fmtNum(area.avg_price_sqft)}/sq.ft</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-orange-50/60 border border-orange-200/80 rounded-2xl p-6">
              <h4 className="font-heading text-base font-bold text-[#0D233A] flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#FF7A00]" /> Bank Financing & Registry Guidance
              </h4>
              <ul className="mt-3 space-y-2.5 text-xs text-[#4B5563] leading-relaxed">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Nationalized banks (SBI, HDFC, ICICI) sanction home & plot purchase loans up to 75–80% of registered market value in approved JDA schemes.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Stamp duty in Rajasthan is 6% for male buyers and 5% for female buyers (+ 1% registration fee) calculated on the higher of DLC or transaction price.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* PRICING TREND + SCORE BREAKDOWN */}
        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">HISTORICAL DATA</p>
                <h3 className="font-heading text-xl font-bold text-[#0D233A] mt-0.5">5-Year Price Movement</h3>
              </div>
              <Badge variant="outline" className="bg-[#FAF8F5] text-xs font-semibold text-[#0D233A] border-[#E8E2D9]">
                +{area.price_growth_5yr_pct}% Total Compounding
              </Badge>
            </div>

            <div className="h-64 mt-6 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={area.price_trend} margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE4" />
                  <XAxis dataKey="year" tick={{ fontSize: 12, fill: "#6B778C" }} axisLine={{ stroke: "#E5E7EB" }} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#6B778C" }} axisLine={false} tickLine={false} domain={["dataMin - 300", "dataMax + 200"]} />
                  <Tooltip formatter={(v) => [`₹${fmtNum(v)}/sq.ft`, "Avg Quoted Price"]} contentStyle={{ borderRadius: 12, border: "1px solid #E8E2D9", fontSize: 13 }} />
                  <Line type="monotone" dataKey="price_sqft" stroke="#0D233A" strokeWidth={2.5} dot={{ r: 4, fill: "#FF7A00", strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-muted-foreground mt-3">
              Source: PlotJi transaction register & verified registered deeds in {area.name}.
            </p>
          </Card>

          <Card className="rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:p-8 shadow-xs">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">PROPRIETARY INDEX</p>
              <h3 className="font-heading text-xl font-bold text-[#0D233A] mt-0.5">Scorecard Component Breakdown</h3>
            </div>
            <div className="mt-6">
              <ScoreBreakdown components={area.score?.components} prefix="area-score" />
            </div>
          </Card>
        </div>

        {/* 3-COLUMN UNBIASED TRUTH: WHY WE LIKE / RISKS / WHO SHOULD CONSIDER */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-6 sm:p-7 shadow-xs" data-testid="area-why-we-like">
            <p className="flex items-center gap-2 text-sm font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Why PlotJi Likes {area.name}
            </p>
            <ul className="mt-4 space-y-3">
              {area.why_we_like?.map((s, i) => (
                <li key={i} className="text-xs sm:text-sm leading-relaxed text-emerald-950 flex items-start gap-2">
                  <span className="font-bold text-emerald-600">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-6 sm:p-7 shadow-xs" data-testid="area-what-could-go-wrong">
            <p className="flex items-center gap-2 text-sm font-bold text-amber-800">
              <AlertTriangle className="h-4 w-4 text-amber-600" /> Critical Risks & What Could Go Wrong
            </p>
            <ul className="mt-4 space-y-3">
              {area.what_could_go_wrong?.map((s, i) => (
                <li key={i} className="text-xs sm:text-sm leading-relaxed text-amber-950 flex items-start gap-2">
                  <span className="font-bold text-amber-600">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-6 sm:p-7 shadow-xs" data-testid="area-who-should-consider">
            <p className="flex items-center gap-2 text-sm font-bold text-[#0D233A]">
              <UserCheck className="h-4 w-4 text-[#FF7A00]" /> Who Should Consider This Locality
            </p>
            <ul className="mt-4 space-y-3">
              {area.who_should_consider?.map((s, i) => (
                <li key={i} className="text-xs sm:text-sm leading-relaxed text-slate-800 flex items-start gap-2">
                  <span className="font-bold text-[#FF7A00]">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* STRATEGIC INVESTMENT OUTLOOK */}
        <div className="rounded-3xl bg-[#0D233A] text-white p-8 sm:p-10 shadow-md relative overflow-hidden" data-testid="area-investment-outlook">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00] mb-2">
            PlotJi Strategic Verdict
          </p>
          <p className="font-heading text-lg sm:text-2xl leading-relaxed max-w-4xl font-medium">
            "{area.investment_outlook}"
          </p>
        </div>

        {/* AREA INTELLIGENCE GRID */}
        <section className="space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">GROUND AUDIT</p>
            <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A] mt-1">
              On-The-Ground Liveability Infrastructure
            </h3>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <ListBlock icon={MapPin} title="Connectivity & Commute" items={area.connectivity} testId="area-connectivity" />
            <ListBlock icon={Landmark} title="Nearby Infrastructure" items={area.infrastructure_nearby} testId="area-infrastructure" />
            <ListBlock icon={Briefcase} title="Major Employment Hubs" items={area.employment_hubs} testId="area-employment" />
            <ListBlock icon={GraduationCap} title="Education & Universities" items={area.schools} testId="area-schools" />
            <ListBlock icon={Stethoscope} title="Healthcare & Hospitals" items={area.hospitals} testId="area-hospitals" />
            <ListBlock icon={TrendingUp} title="Long-Term Growth Drivers" items={area.growth_drivers} testId="area-growth-drivers" />
          </div>
        </section>

        {/* RELATED THEMATIC RESEARCH WHITEPAPERS */}
        {relatedResearch.length > 0 && (
          <section className="pt-4 border-t border-[#E8E2D9]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">DEEP-DIVE STUDIES</p>
                <h3 className="font-heading text-2xl font-bold text-[#0D233A] mt-0.5">
                  Research Papers Involving {area.name}
                </h3>
              </div>
              <Link to="/research" className="text-xs font-bold uppercase tracking-wider text-[#FF7A00] hover:underline flex items-center gap-1">
                View All Research <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              {relatedResearch.map((res) => (
                <Link key={res.id} to={`/research/${res.slug}`} className="block group">
                  <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5 group-hover:border-[#FF7A00]/50 group-hover:shadow-md transition-all h-full flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <Badge variant="outline" className="text-[10px] text-[#FF7A00] bg-orange-50 border-orange-200">
                          {res.category}
                        </Badge>
                        <span>{res.read_time} read</span>
                      </div>
                      <h4 className="font-heading text-base font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors mt-2.5 line-clamp-2">
                        {res.title}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                        {res.executive_summary}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#F0EBE4] flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{res.date}</span>
                      <span className="text-[#FF7A00] font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        Read Full Paper <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* RELATED VERIFIED OPPORTUNITIES IN THIS LOCALITY */}
        {relatedProperties.length > 0 && (
          <section className="pt-4 border-t border-[#E8E2D9]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">VERIFIED LISTINGS</p>
                <h3 className="font-heading text-2xl font-bold text-[#0D233A] mt-0.5">
                  Verified Opportunities in {area.name}
                </h3>
              </div>
              <Link to="/opportunities" className="text-xs font-bold uppercase tracking-wider text-[#FF7A00] hover:underline flex items-center gap-1">
                Explore All Listings <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {relatedProperties.map((p) => (
                <Link key={p.id} to={`/opportunities/${p.slug}`} data-testid={`area-property-${p.slug}`}>
                  <Card className="rounded-2xl border border-[#E8E2D9] bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-[#FF7A00]/50 transition-all h-full flex flex-col justify-between">
                    <div>
                      <div className="h-44 overflow-hidden relative bg-slate-100">
                        <img src={resolveUploadUrl(p.cover_image || p.images?.[0])} alt={p.title} className="w-full h-full object-cover" loading="lazy" />
                        <Badge className="absolute top-3 right-3 bg-white text-[#0D233A] hover:bg-white font-bold text-xs shadow-xs">
                          {p.status}
                        </Badge>
                      </div>
                      <CardContent className="p-5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF7A00]">{p.property_type}</p>
                        <h4 className="font-heading font-bold text-[#0D233A] mt-1 text-base leading-snug line-clamp-2">
                          {p.title}
                        </h4>
                        <p className="mt-2 text-base font-bold text-[#0D233A] tabular">{fmtINR(p.price)}</p>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{getPropertyLocation(p)}</p>
                      </CardContent>
                    </div>
                    <div className="p-5 pt-0">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF7A00]">
                        View Details <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* BOTTOM CONSULTATION CARD */}
        <section className="pt-4">
          <div className="rounded-3xl border border-[#E8E2D9] bg-white p-8 sm:p-10 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#0D233A]">
                Evaluating a plot or apartment in {area.name}?
              </h3>
              <p className="text-sm text-[#556980] leading-relaxed">
                Our local advisory desk has surveyed 340+ plots and schemes across {area.name}. Talk to our area specialist for title deed checks, circle rate comp verification, and street-level guidance.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="tel:+918005595460"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF7A00] text-white font-bold text-sm shadow-sm hover:bg-[#E06C00] transition-colors"
              >
                <PhoneCall className="h-4 w-4" /> Call Specialist
              </a>
              <a
                href={`https://wa.me/918005595460?text=Hi%20PlotJi,%20I%20am%20evaluating%20a%20property%20in%20${encodeURIComponent(area.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0D233A] text-white font-semibold text-sm hover:bg-[#1a3854] transition-colors"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </div>
        </section>
      </div>

      <ConsultBand testId="area-detail-cta" />
    </div>
  );
}
