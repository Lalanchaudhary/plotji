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
import { api, fmtNum } from "@/lib/api";
import { PageHeader, ScoreDonut, RecommendationBadge, ConsultBand } from "@/components/Shared";
import { ArrowRight, CheckCircle2, AlertTriangle, HelpCircle, Scale } from "lucide-react";

export default function ShouldIBuy() {
  const [areas, setAreas] = useState([]);
  const [form, setForm] = useState({
    area_slug: "", location: "", property_type: "apartment", purchase_price: "", size_sqft: "",
    expected_monthly_rent: "", road_width_ft: "", documentation_status: "unknown", developer_grade: "unknown",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/areas").then((r) => setAreas(r.data)).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.purchase_price || !form.size_sqft) {
      toast.error("Price and size are required for a verdict.");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        purchase_price: Number(form.purchase_price),
        size_sqft: Number(form.size_sqft),
        expected_monthly_rent: form.expected_monthly_rent === "" ? null : Number(form.expected_monthly_rent),
        road_width_ft: form.road_width_ft === "" ? null : Number(form.road_width_ft),
      };
      const res = await api.post("/tools/should-i-buy", payload);
      setResult(res.data);
      setTimeout(() => document.getElementById("sib-result")?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Could not assess. Check your inputs.");
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div data-testid="should-i-buy-page">
      <PageHeader
        eyebrow="Evaluate · Decision Support"
        title="Should I buy this property?"
        sub="Ninety seconds of inputs. A concise, rule-based verdict — score, strengths, weaknesses, risks and your next step."
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <Card className="card-premium border rounded-2xl">
          <CardContent className="p-6 md:p-8">
            <form onSubmit={submit}>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Where is it?</Label>
                  <Select value={form.area_slug || "other"} onValueChange={(v) => set("area_slug")(v === "other" ? "" : v)}>
                    <SelectTrigger data-testid="sib-area-select" className="h-11 rounded-xl"><SelectValue placeholder="Area" /></SelectTrigger>
                    <SelectContent>
                      {areas.map((a) => <SelectItem key={a.slug} value={a.slug}>{a.name}</SelectItem>)}
                      <SelectItem value="other">Other area</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">What is it?</Label>
                  <Select value={form.property_type} onValueChange={set("property_type")}>
                    <SelectTrigger data-testid="sib-type-select" className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="apartment">Apartment</SelectItem>
                      <SelectItem value="plot">Plot / Land</SelectItem>
                      <SelectItem value="villa">Villa / House</SelectItem>
                      <SelectItem value="commercial">Commercial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Asking price (₹) *</Label>
                  <Input type="number" data-testid="sib-price-input" value={form.purchase_price} onChange={(e) => set("purchase_price")(e.target.value)} className="h-11 rounded-xl tabular" placeholder="5400000" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Size (sq.ft) *</Label>
                  <Input type="number" data-testid="sib-size-input" value={form.size_sqft} onChange={(e) => set("size_sqft")(e.target.value)} className="h-11 rounded-xl tabular" placeholder="1350" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Expected rent (₹/mo)</Label>
                  <Input type="number" data-testid="sib-rent-input" value={form.expected_monthly_rent} onChange={(e) => set("expected_monthly_rent")(e.target.value)} className="h-11 rounded-xl tabular" placeholder="optional" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Road width (ft)</Label>
                  <Input type="number" data-testid="sib-road-input" value={form.road_width_ft} onChange={(e) => set("road_width_ft")(e.target.value)} className="h-11 rounded-xl tabular" placeholder="30" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Is the title clear?</Label>
                  <Select value={form.documentation_status} onValueChange={set("documentation_status")}>
                    <SelectTrigger data-testid="sib-docs-select" className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="clear">Yes, verified</SelectItem>
                      <SelectItem value="mostly_clear">Mostly, minor items pending</SelectItem>
                      <SelectItem value="pending">Approvals pending</SelectItem>
                      <SelectItem value="unknown">Not sure yet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Who is selling?</Label>
                  <Select value={form.developer_grade} onValueChange={set("developer_grade")}>
                    <SelectTrigger data-testid="sib-developer-select" className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="reputed">Reputed developer</SelectItem>
                      <SelectItem value="established_local">Established local builder</SelectItem>
                      <SelectItem value="local">Local builder</SelectItem>
                      <SelectItem value="individual">Individual owner</SelectItem>
                      <SelectItem value="unknown">Don't know</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button type="submit" disabled={loading} data-testid="sib-submit-button" className="w-full h-11 bg-[#FF7A00] hover:bg-[#e56e00] text-white">
                    {loading ? "Assessing…" : "Get My Verdict"} <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        <div id="sib-result" className="mt-10">
          {!result ? (
            <div className="rounded-2xl border border-dashed bg-white p-10 flex flex-col items-center text-center" data-testid="sib-empty-state">
              <Scale className="h-10 w-10 text-muted-foreground/40 mb-4" />
              <p className="font-heading text-lg font-semibold navy">Your verdict will appear here</p>
              <p className="text-sm text-muted-foreground mt-1">A score, the case for and against, and what to do next.</p>
            </div>
          ) : (
            <div className="space-y-6" data-testid="sib-result-panel">
              <Card className="card-premium border rounded-2xl overflow-hidden">
                <div className="grid md:grid-cols-3">
                  <div className="bg-[rgba(13,59,102,0.04)] p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r">
                    <ScoreDonut value={result.score} label="Verdict Score" testId="sib-score-value" />
                    <div className="mt-4"><RecommendationBadge value={result.recommendation} testId="sib-recommendation-badge" /></div>
                  </div>
                  <CardContent className="md:col-span-2 p-8">
                    <p className="font-heading text-xl md:text-2xl navy leading-relaxed" data-testid="sib-verdict-text">{result.verdict}</p>
                    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                      {result.price_per_sqft && <span>Your rate: <span className="font-semibold text-foreground tabular">₹{fmtNum(result.price_per_sqft)}/sq.ft</span></span>}
                      {result.benchmark_price_sqft && <span>Benchmark: <span className="font-semibold text-foreground tabular">₹{fmtNum(result.benchmark_price_sqft)}/sq.ft</span></span>}
                      {result.gross_rental_yield != null && <span>Yield: <span className="font-semibold text-foreground tabular">{result.gross_rental_yield}%</span></span>}
                    </div>
                    <p className="mt-5 text-sm font-semibold navy">Suggested next step</p>
                    <p className="text-sm text-muted-foreground mt-1 leading-6" data-testid="sib-next-step">{result.next_step}</p>
                  </CardContent>
                </div>
              </Card>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="rounded-2xl border bg-white p-6 card-premium">
                  <p className="text-sm font-bold text-[#1F7A4D] flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> Strengths</p>
                  <ul className="mt-3 space-y-2">{result.strengths.map((s, i) => <li key={i} className="text-sm leading-6 text-muted-foreground">{s}</li>)}</ul>
                </div>
                <div className="rounded-2xl border bg-white p-6 card-premium">
                  <p className="text-sm font-bold text-[#B45309] flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> Weaknesses & risks</p>
                  <ul className="mt-3 space-y-2">{[...result.weaknesses, ...result.key_risks].slice(0, 5).map((s, i) => <li key={i} className="text-sm leading-6 text-muted-foreground">{s}</li>)}</ul>
                </div>
                <div className="rounded-2xl border bg-white p-6 card-premium">
                  <p className="text-sm font-bold navy flex items-center gap-2"><HelpCircle className="h-4 w-4 text-[#FF7A00]" /> Investigate first</p>
                  <ul className="mt-3 space-y-2">{result.questions_to_investigate.map((s, i) => <li key={i} className="text-sm leading-6 text-muted-foreground">• {s}</li>)}</ul>
                </div>
              </div>

              <div className="rounded-2xl bg-[#0D3B66] p-6 md:p-8 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="font-heading text-lg md:text-xl">Want a human second opinion before you decide?</p>
                  <p className="text-sm text-white/70 mt-1">PlotJi consultants pressure-test the deal with you — benchmarks, negotiation levers and verification steps.</p>
                </div>
                <Button asChild className="bg-[#FF7A00] hover:bg-[#e56e00] text-white shrink-0" data-testid="sib-consult-button">
                  <Link to="/consult">Consult Us <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">{result.disclaimer}</p>
            </div>
          )}
        </div>
      </div>
      <ConsultBand testId="sib-cta" />
    </div>
  );
}
