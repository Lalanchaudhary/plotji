import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { api } from "@/lib/api";
import { dataService } from "@/lib/dataService";
import { MOCK_RESEARCH } from "@/data/mockData";
import { ErrorState, ConsultBand } from "@/components/Shared";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { AlertTriangle, CheckCircle2, ArrowLeft, ArrowRight, Clock, Calendar, Building2 } from "lucide-react";

export default function ResearchDetail() {
  const { slug } = useParams();
  const [r, setR] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await api.get(`/research/${slug}`);
      if (res.data) {
        setR(res.data);
        setLoading(false);
        return;
      }
    } catch (e) {
      // fallback
    }

    const found =
      dataService.getResearchBySlugOrId(slug) ||
      MOCK_RESEARCH.find((item) => item.slug === slug || item.id === slug);

    if (found) {
      setR(found);
    } else {
      setError(true);
    }
    setLoading(false);
  }, [slug]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const handleSync = (e) => {
      if (e?.detail?.entity === "research" || e?.detail?.entity === "all") {
        load();
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, [load]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-60 w-full rounded-2xl" />
      </div>
    );
  }
  if (error || !r) return <div className="max-w-4xl mx-auto px-4 py-12"><ErrorState onRetry={load} message="This article could not be loaded." /></div>;

  return (
    <div data-testid="research-detail-page">
      <div className="hero-wash border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 md:py-14">
          <div className="flex items-center gap-3">
            <Link
              to="/research"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D233A] hover:text-[#FF7A00] transition-colors py-1 px-2.5 rounded-lg bg-white border border-[#E8E2D9]"
              data-testid="breadcrumb-research-link"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Research
            </Link>
            <span className="text-xs text-muted-foreground">/</span>
            <span className="text-xs font-medium text-muted-foreground">{r.category}</span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Badge variant="outline" className="text-[11px] font-semibold text-[#FF7A00] bg-[rgba(255,122,0,0.08)] border-[rgba(255,122,0,0.25)]">
              {r.category}
            </Badge>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> {r.date}
            </span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {r.read_time} read
            </span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs font-medium text-[#0D233A]">{r.author || "PlotJi Research Desk"}</span>
          </div>

          <h1 className="mt-4 font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#0D233A] leading-tight">
            {r.title}
          </h1>

          {r.hero_image && (
            <div className="mt-8 rounded-2xl overflow-hidden border border-[#E8E2D9] shadow-sm max-h-[420px]">
              <img src={r.hero_image} alt={r.title} className="w-full h-full object-cover max-h-[420px]" />
            </div>
          )}
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 md:py-16">
        {/* Executive summary */}
        <div className="rounded-2xl bg-white border border-[#0D233A]/15 p-6 md:p-8 shadow-sm" data-testid="research-exec-summary">
          <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00] mb-2">Executive Summary</p>
          <p className="text-base sm:text-lg leading-relaxed text-[#1F2937] font-normal">{r.executive_summary}</p>
        </div>

        {/* Key findings */}
        <div className="mt-10" data-testid="research-key-findings">
          <h3 className="font-heading text-2xl font-bold text-[#0D233A]">Key Findings & Ground Realities</h3>
          <ul className="mt-5 space-y-3.5">
            {r.key_findings?.map((f, i) => (
              <li key={i} className="flex items-start gap-3 bg-white border border-[#E8E2D9] p-3.5 rounded-xl shadow-xs">
                <CheckCircle2 className="h-5 w-5 text-[#FF7A00] mt-0.5 shrink-0" />
                <span className="text-sm sm:text-base leading-relaxed text-[#374151]">{f}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Data points */}
        {r.data_points?.length > 0 && (
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {r.data_points.map((d, i) => (
              <div key={i} className="rounded-2xl border border-[#E8E2D9] bg-white p-5 text-center shadow-xs">
                <p className="font-heading text-2xl font-bold text-[#0D233A]">{d.value}</p>
                <p className="text-xs font-medium text-muted-foreground mt-1.5">{d.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Chart */}
        {r.chart_data?.length > 0 && (
          <div className="mt-10 rounded-2xl border border-[#E8E2D9] bg-white p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-base font-bold text-[#0D233A] font-heading">{r.chart_label}</p>
              <span className="text-xs text-muted-foreground font-medium">Source: PlotJi Comp Index</span>
            </div>
            <div className="h-72 mt-6 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={r.chart_data} margin={{ top: 12, right: 12, bottom: 4, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#4B5563" }} axisLine={{ stroke: "#E5E7EB" }} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#4B5563" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E8E2D9", fontSize: 13, boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }} />
                  <Bar dataKey="value" fill="#0D233A" radius={[6, 6, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Sections */}
        <div className="mt-12 space-y-10">
          {r.sections?.map((s, i) => (
            <div key={i} className="bg-white border border-[#E8E2D9] rounded-2xl p-6 sm:p-8 shadow-xs">
              <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0D233A]">{s.heading}</h3>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#4B5563]">{s.body}</p>
            </div>
          ))}
        </div>

        <Separator className="my-12 border-[#E8E2D9]" />

        {/* Risks */}
        <div data-testid="research-risks" className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6 sm:p-8">
          <h3 className="font-heading text-xl font-bold text-[#92400E] flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" /> Honest Risks & Watch Items
          </h3>
          <ul className="mt-4 space-y-2.5">
            {r.risks?.map((risk, i) => (
              <li key={i} className="text-sm sm:text-base leading-relaxed text-[#78350F] flex items-start gap-2">
                <span className="font-bold">•</span>
                <span>{risk}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Conclusion */}
        <div className="mt-8 rounded-2xl bg-gradient-to-r from-orange-50 to-orange-50/30 border border-[#FF7A00]/25 p-6 sm:p-8 shadow-xs" data-testid="research-conclusion">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF7A00] mb-2">PlotJi Bottom Line Conclusion</p>
          <p className="font-heading text-lg sm:text-xl font-medium leading-relaxed text-[#0D233A]">{r.conclusion}</p>
        </div>

        {/* Related Research Reports */}
        <div className="mt-16 pt-10 border-t border-[#E8E2D9]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-heading text-2xl font-bold text-[#0D233A]">More Jaipur Research</h3>
            <Link to="/research" className="text-xs font-bold uppercase tracking-wider text-[#FF7A00] hover:underline flex items-center gap-1">
              View All 9 Reports <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {MOCK_RESEARCH.filter((item) => item.slug !== r.slug).slice(0, 2).map((rel) => (
              <Link key={rel.id} to={`/research/${rel.slug}`} className="block group">
                <div className="bg-white border border-[#E8E2D9] rounded-2xl p-5 group-hover:border-[#FF7A00]/50 group-hover:shadow-md transition-all h-full flex flex-col justify-between">
                  <div>
                    <Badge variant="outline" className="text-[10px] text-[#FF7A00] bg-orange-50/50 border-orange-200">
                      {rel.category}
                    </Badge>
                    <h4 className="font-heading text-base font-bold text-[#0D233A] group-hover:text-[#FF7A00] transition-colors mt-2.5 line-clamp-2">
                      {rel.title}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                      {rel.executive_summary}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#F0EBE4] flex items-center justify-between text-xs text-muted-foreground">
                    <span>{rel.read_time} read</span>
                    <span className="text-[#FF7A00] font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      Read Report <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </article>

      <ConsultBand testId="research-detail-cta" />
    </div>
  );
}
