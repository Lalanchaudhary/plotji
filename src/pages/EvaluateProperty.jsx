import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { api, fmtNum, fmtINR } from "@/lib/api";
import { PageHeader, ScoreBreakdown, ScoreDonut, RecommendationBadge, ConsultBand } from "@/components/Shared";
import { ArrowRight, CheckCircle2, AlertTriangle, HelpCircle, FileText, ClipboardCheck } from "lucide-react";

export default function EvaluateProperty() {
  const [areas, setAreas] = useState([]);
  const [form, setForm] = useState({
    area_slug: "", location: "", property_type: "apartment", purchase_price: "", size_sqft: "",
    property_age_years: "", expected_monthly_rent: "", road_width_ft: "",
    developer_grade: "unknown", documentation_status: "unknown",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/areas").then((r) => setAreas(r.data)).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.purchase_price || !form.size_sqft) {
      toast.error("Purchase price and size are required.");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        purchase_price: Number(form.purchase_price),
        size_sqft: Number(form.size_sqft),
        property_age_years: form.property_age_years === "" ? null : Number(form.property_age_years),
        expected_monthly_rent: form.expected_monthly_rent === "" ? null : Number(form.expected_monthly_rent),
        road_width_ft: form.road_width_ft === "" ? null : Number(form.road_width_ft),
      };
      const res = await api.post("/tools/evaluate-property", payload);
      setResult(res.data);
      setTimeout(() => document.getElementById("eval-result")?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Could not evaluate. Check your inputs.");
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div data-testid="evaluate-page">
      <PageHeader
        eyebrow="Evaluate · Property Evaluation"
        title="Evaluate a property before you commit"
        sub="A structured, rule-based evaluation: PlotJi Property Score, value assessment, risks, questions to ask, documents to verify — and an honest recommendation."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 grid lg:grid-cols-12 gap-10">
        {/* Form */}
        <div className="lg:col-span-5">
          <Card className="card-premium border rounded-2xl lg:sticky lg:top-24">
            <CardContent className="p-6 md:p-8">
              <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5 col-span-2">
                    <Label className="text-xs font-semibold text-muted-foreground">Area / location</Label>
                    <Select value={form.area_slug || "other"} onValueChange={(v) => set("area_slug")(v === "other" ? "" : v)}>
                      <SelectTrigger data-testid="eval-area-select" className="h-11 rounded-xl"><SelectValue placeholder="Select area" /></SelectTrigger>
                      <SelectContent>
                        {areas.map((a) => <SelectItem key={a.slug} value={a.slug}>{a.name}, {a.city}</SelectItem>)}
                        <SelectItem value="other">Other / not listed</SelectItem>
                      </SelectContent>
                    </Select>
                    {!form.area_slug && (
                      <Input data-testid="eval-location-input" placeholder="Type the locality name" value={form.location} onChange={(e) => set("location")(e.target.value)} className="h-11 rounded-xl mt-2" />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground">Property type</Label>
                    <Select value={form.property_type} onValueChange={set("property_type")}>
                      <SelectTrigger data-testid="eval-type-select" className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="apartment">Apartment</SelectItem>
                        <SelectItem value="plot">Plot / Land</SelectItem>
                        <SelectItem value="villa">Villa / House</SelectItem>
                        <SelectItem value="commercial">Commercial</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground">Purchase price (₹) *</Label>
                    <Input type="number" data-testid="eval-price-input" value={form.purchase_price} onChange={(e) => set("purchase_price")(e.target.value)} className="h-11 rounded-xl tabular" placeholder="6800000" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground">Size (sq.ft) *</Label>
                    <Input type="number" data-testid="eval-size-input" value={form.size_sqft} onChange={(e) => set("size_sqft")(e.target.value)} className="h-11 rounded-xl tabular" placeholder="1450" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground">Property age (years)</Label>
                    <Input type="number" data-testid="eval-age-input" value={form.property_age_years} onChange={(e) => set("property_age_years")(e.target.value)} className="h-11 rounded-xl tabular" placeholder="0 for new / plot" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground">Expected monthly rent (₹)</Label>
                    <Input type="number" data-testid="eval-rent-input" value={form.expected_monthly_rent} onChange={(e) => set("expected_monthly_rent")(e.target.value)} className="h-11 rounded-xl tabular" placeholder="optional" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground">Road width (ft)</Label>
                    <Input type="number" data-testid="eval-road-input" value={form.road_width_ft} onChange={(e) => set("road_width_ft")(e.target.value)} className="h-11 rounded-xl tabular" placeholder="30" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground">Developer / owner</Label>
                    <Select value={form.developer_grade} onValueChange={set("developer_grade")}>
                      <SelectTrigger data-testid="eval-developer-select" className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reputed">Reputed developer</SelectItem>
                        <SelectItem value="established_local">Established local builder</SelectItem>
                        <SelectItem value="local">Local builder</SelectItem>
                        <SelectItem value="individual">Individual seller</SelectItem>
                        <SelectItem value="unknown">Don't know yet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5 col-span-2">
                    <Label className="text-xs font-semibold text-muted-foreground">Documentation status</Label>
                    <Select value={form.documentation_status} onValueChange={set("documentation_status")}>
                      <SelectTrigger data-testid="eval-docs-select" className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="clear">Clear title, approvals verified</SelectItem>
                        <SelectItem value="mostly_clear">Mostly clear, minor items pending</SelectItem>
                        <SelectItem value="pending">Approvals pending</SelectItem>
                        <SelectItem value="unknown">Not verified yet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button type="submit" disabled={loading} data-testid="eval-submit-button" className="w-full h-12 bg-[#FF7A00] hover:bg-[#e56e00] text-white text-base">
                  {loading ? "Evaluating…" : "Generate Evaluation"} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <p className="text-[11px] text-muted-foreground text-center">Rule-based assessment — no data leaves PlotJi. Not financial advice.</p>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Result */}
        <div className="lg:col-span-7" id="eval-result">
          {!result ? (
            <div className="rounded-2xl border border-dashed bg-white p-10 h-full flex flex-col items-center justify-center text-center" data-testid="eval-empty-state">
              <ClipboardCheck className="h-10 w-10 text-muted-foreground/40 mb-4" />
              <p className="font-heading text-lg font-semibold navy">Your evaluation report will appear here</p>
              <p className="text-sm text-muted-foreground mt-1 max-w-md">We assess pricing vs benchmark, rental economics, location fundamentals, documentation and structural risk — then give you a clear recommendation.</p>
              <div className="mt-6 grid grid-cols-2 gap-2 text-left text-xs text-muted-foreground max-w-sm">
                {["Overall assessment", "PlotJi Property Score", "Value & location assessment", "Risks & concerns", "Questions to ask", "Documents to verify", "Comparable properties", "PlotJi recommendation"].map((s) => (
                  <span key={s} className="flex items-center gap-1.5"><CheckCircle2 className="h-3 w-3 text-[#FF7A00]" /> {s}</span>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6" data-testid="eval-result-panel">
              <Card className="card-premium border rounded-2xl">
                <CardContent className="p-6 md:p-8">
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <ScoreDonut value={result.overall_score} label="Property Score" testId="eval-score-value" />
                    <div className="flex-1 text-center sm:text-left">
                      <RecommendationBadge value={result.recommendation} testId="eval-recommendation-badge" />
                      <p className="mt-3 text-sm leading-7 text-muted-foreground">{result.assessment}</p>
                    </div>
                  </div>
                  <div className="mt-6 grid grid-cols-3 gap-3 border-t pt-5 text-center">
                    <div>
                      <p className="font-bold navy tabular">{result.price_per_sqft ? `₹${fmtNum(result.price_per_sqft)}` : "—"}</p>
                      <p className="text-[11px] text-muted-foreground">your price / sq.ft</p>
                    </div>
                    <div>
                      <p className="font-bold navy tabular">{result.benchmark_price_sqft ? `₹${fmtNum(result.benchmark_price_sqft)}` : "—"}</p>
                      <p className="text-[11px] text-muted-foreground">{result.area_matched || "city"} benchmark</p>
                    </div>
                    <div>
                      <p className="font-bold navy tabular">{result.gross_rental_yield != null ? `${result.gross_rental_yield}%` : "—"}</p>
                      <p className="text-[11px] text-muted-foreground">gross yield</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="card-premium border rounded-2xl">
                <CardContent className="p-6 md:p-8">
                  <p className="eyebrow mb-4">Score breakdown</p>
                  <ScoreBreakdown components={result.components} prefix="eval-score" />
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="rounded-2xl border bg-white p-6 card-premium">
                  <p className="text-sm font-bold text-[#1F7A4D] flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> What works</p>
                  <ul className="mt-3 space-y-2">{result.strengths.map((s, i) => <li key={i} className="text-sm leading-6 text-muted-foreground">{s}</li>)}</ul>
                </div>
                <div className="rounded-2xl border bg-white p-6 card-premium">
                  <p className="text-sm font-bold text-[#B45309] flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> Concerns & risks</p>
                  <ul className="mt-3 space-y-2">{[...result.concerns, ...result.risks].map((s, i) => <li key={i} className="text-sm leading-6 text-muted-foreground">{s}</li>)}</ul>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="rounded-2xl border bg-white p-6 card-premium">
                  <p className="text-sm font-bold navy flex items-center gap-2"><HelpCircle className="h-4 w-4 text-[#FF7A00]" /> Questions to ask before buying</p>
                  <ul className="mt-3 space-y-2">{result.questions_to_ask.map((s, i) => <li key={i} className="text-sm leading-6 text-muted-foreground">• {s}</li>)}</ul>
                </div>
                <div className="rounded-2xl border bg-white p-6 card-premium">
                  <p className="text-sm font-bold navy flex items-center gap-2"><FileText className="h-4 w-4 text-[#FF7A00]" /> Documents to verify</p>
                  <ul className="mt-3 space-y-2">{result.documents_to_verify.map((s, i) => <li key={i} className="text-sm leading-6 text-muted-foreground">• {s}</li>)}</ul>
                </div>
              </div>

              {result.comparable_properties?.length > 0 && (
                <Card className="card-premium border rounded-2xl">
                  <CardContent className="p-6 md:p-8">
                    <p className="eyebrow mb-4">Comparable PlotJi opportunities in {result.area_matched}</p>
                    <div className="space-y-3">
                      {result.comparable_properties.map((c) => (
                        <Link key={c.slug} to={`/opportunities/${c.slug}`} className="flex items-center justify-between rounded-xl border p-4 card-hover" data-testid={`eval-comp-${c.slug}`}>
                          <div>
                            <p className="text-sm font-semibold navy">{c.title}</p>
                            <p className="text-xs text-muted-foreground">{c.property_type} · {c.size_display}</p>
                          </div>
                          <span className="font-bold navy tabular text-sm shrink-0">{fmtINR(c.price)}</span>
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="rounded-2xl bg-[#0D3B66] p-6 md:p-8 text-white">
                <p className="text-xs uppercase tracking-widest text-white/60 font-semibold">Suggested next step</p>
                <p className="font-heading text-lg md:text-xl mt-2 leading-relaxed" data-testid="eval-next-step">{result.next_step}</p>
                <Button asChild className="mt-5 bg-[#FF7A00] hover:bg-[#e56e00] text-white" data-testid="eval-consult-button">
                  <Link to="/consult">Consult PlotJi on this property <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              </div>

              <p className="text-xs text-muted-foreground" data-testid="eval-disclaimer">{result.disclaimer}</p>
            </div>
          )}
        </div>
      </div>
      <ConsultBand testId="evaluate-cta" />
    </div>
  );
}
