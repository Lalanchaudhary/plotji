import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { api, fmtINR } from "@/lib/api";
import { PageHeader, ConsultBand } from "@/components/Shared";
import { ArrowRight, Target, Clock, ShieldCheck, ListChecks, MapPin } from "lucide-react";

export default function WealthPlanner() {
  const [form, setForm] = useState({
    capital: 5000000,
    horizon_years: 7,
    risk_tolerance: "moderate",
    objective: "balanced",
    rental_income_preference: false,
    existing_exposure: "none",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.capital || form.capital <= 0) {
      toast.error("Enter your available capital.");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/tools/wealth-plan", form);
      setResult(res.data);
      setTimeout(() => document.getElementById("wealth-result")?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (err) {
      toast.error("Could not generate the plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="wealth-planner-page">
      <PageHeader
        eyebrow="Plan · Wealth Planning"
        title="Build your real-estate strategy"
        sub="Answer six questions. Get a high-level, rule-based strategy matched to your capital, horizon and risk tolerance — with suggested areas from our coverage."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <Card className="card-premium border rounded-2xl sticky top-24">
            <CardContent className="p-6 md:p-8">
              <form onSubmit={submit} className="space-y-5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Available capital (₹)</Label>
                  <Input type="number" data-testid="wealth-capital-input" value={form.capital}
                    onChange={(e) => setForm({ ...form, capital: Number(e.target.value) })} className="h-11 rounded-xl tabular" />
                  <p className="text-[11px] text-muted-foreground">{fmtINR(form.capital)}</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Investment horizon (years)</Label>
                  <Input type="number" data-testid="wealth-horizon-input" value={form.horizon_years}
                    onChange={(e) => setForm({ ...form, horizon_years: Number(e.target.value) })} className="h-11 rounded-xl tabular" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Risk tolerance</Label>
                  <Select value={form.risk_tolerance} onValueChange={(v) => setForm({ ...form, risk_tolerance: v })}>
                    <SelectTrigger data-testid="wealth-risk-select" className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="conservative">Conservative — protect capital first</SelectItem>
                      <SelectItem value="moderate">Moderate — balanced risk</SelectItem>
                      <SelectItem value="aggressive">Aggressive — growth first</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Primary objective</Label>
                  <Select value={form.objective} onValueChange={(v) => setForm({ ...form, objective: v })}>
                    <SelectTrigger data-testid="wealth-objective-select" className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="appreciation">Capital appreciation</SelectItem>
                      <SelectItem value="rental">Rental income</SelectItem>
                      <SelectItem value="balanced">Balanced growth + income</SelectItem>
                      <SelectItem value="land_banking">Land / plot investment</SelectItem>
                      <SelectItem value="commercial">Commercial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between rounded-xl border p-4">
                  <div>
                    <Label className="text-sm font-semibold">Regular rental income matters to me</Label>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Tilts the strategy toward ready, tenanted assets</p>
                  </div>
                  <Switch data-testid="wealth-rental-switch" checked={form.rental_income_preference}
                    onCheckedChange={(v) => setForm({ ...form, rental_income_preference: v })} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Existing real-estate exposure</Label>
                  <Select value={form.existing_exposure} onValueChange={(v) => setForm({ ...form, existing_exposure: v })}>
                    <SelectTrigger data-testid="wealth-exposure-select" className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None — first investment</SelectItem>
                      <SelectItem value="residential">Residential property</SelectItem>
                      <SelectItem value="commercial">Commercial property</SelectItem>
                      <SelectItem value="multiple">Multiple holdings</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" disabled={loading} data-testid="wealth-submit-button" className="w-full h-12 bg-[#FF7A00] hover:bg-[#e56e00] text-white text-base">
                  {loading ? "Building strategy…" : "Build My Strategy"} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7" id="wealth-result">
          {!result ? (
            <div className="rounded-2xl border border-dashed bg-white p-10 h-full flex flex-col items-center justify-center text-center" data-testid="wealth-empty-state">
              <Target className="h-10 w-10 text-muted-foreground/40 mb-4" />
              <p className="font-heading text-lg font-semibold navy">Your strategy will appear here</p>
              <p className="text-sm text-muted-foreground mt-1 max-w-sm">Fill the form and PlotJi's rule-based planner will assemble a high-level real-estate strategy for you.</p>
            </div>
          ) : (
            <div className="space-y-6" data-testid="wealth-result-panel">
              <div className="rounded-2xl bg-[#0D3B66] p-8 text-white">
                <p className="text-xs uppercase tracking-widest text-white/60 font-semibold">Recommended strategy</p>
                <h3 className="font-heading text-2xl md:text-3xl font-semibold mt-2" data-testid="wealth-primary-strategy">{result.primary_strategy}</h3>
                <p className="text-sm text-white/70 mt-2">For {fmtINR(result.capital)} over ~{result.horizon_years} years</p>
              </div>

              <Card className="card-premium border rounded-2xl">
                <CardContent className="p-6 md:p-8">
                  <p className="eyebrow mb-4">Suggested allocation</p>
                  <div className="space-y-4">
                    {result.allocation.map((a, i) => (
                      <div key={i}>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="text-muted-foreground">{a.bucket}</span>
                          <span className="font-bold navy tabular">{a.pct}%</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${a.pct}%`, backgroundColor: i === 0 ? "#FF7A00" : i === 1 ? "#0D3B66" : "#A35E26" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-3 gap-4">
                {[[ShieldCheck, "Risk guidance", result.risk_note], [Clock, "Horizon fit", result.horizon_note], [Target, "Portfolio note", result.exposure_note]].map(([Icon, t, b], i) => (
                  <div key={i} className="rounded-xl border bg-white p-5">
                    <Icon className="h-5 w-5 text-[#FF7A00]" />
                    <p className="text-sm font-bold navy mt-2">{t}</p>
                    <p className="text-xs leading-5 text-muted-foreground mt-1.5">{b}</p>
                  </div>
                ))}
              </div>

              {result.suggested_areas?.length > 0 && (
                <Card className="card-premium border rounded-2xl">
                  <CardContent className="p-6 md:p-8">
                    <p className="eyebrow mb-4 flex items-center gap-2"><MapPin className="h-4 w-4" /> Areas that fit this strategy</p>
                    <div className="space-y-3">
                      {result.suggested_areas.map((a) => (
                        <Link key={a.slug} to={`/areas/${a.slug}`} data-testid={`wealth-area-${a.slug}`} className="flex items-center justify-between rounded-xl border p-4 card-hover">
                          <div>
                            <p className="font-semibold navy">{a.name}</p>
                            <p className="text-xs text-muted-foreground">{a.tagline}</p>
                          </div>
                          <span className="font-bold text-[#FF7A00] tabular shrink-0">{a.score?.overall}/10</span>
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card className="card-premium border rounded-2xl">
                <CardContent className="p-6 md:p-8">
                  <p className="eyebrow mb-4 flex items-center gap-2"><ListChecks className="h-4 w-4" /> Action steps</p>
                  <ol className="space-y-3">
                    {result.action_steps.map((s, i) => (
                      <li key={i} className="flex gap-3 text-sm leading-6 text-muted-foreground">
                        <span className="h-6 w-6 rounded-full bg-[rgba(255,122,0,0.12)] text-[#FF7A00] text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                        {s}
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>

              <p className="text-xs text-muted-foreground" data-testid="wealth-disclaimer">{result.disclaimer}</p>

              <Button asChild size="lg" className="bg-[#0D3B66] hover:bg-[#0a2f52] text-white" data-testid="wealth-consult-button">
                <Link to="/consult">Discuss this strategy with PlotJi <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
          )}
        </div>
      </div>
      <ConsultBand testId="wealth-cta" />
    </div>
  );
}
