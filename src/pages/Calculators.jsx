import React, { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fmtINR, fmtPct } from "@/lib/api";
import { PageHeader, ConsultBand } from "@/components/Shared";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const Field = ({ label, value, onChange, testId, suffix, step = "any" }) => (
  <div className="space-y-1.5">
    <Label className="text-xs font-semibold text-muted-foreground">{label}</Label>
    <div className="relative">
      <Input
        type="number"
        step={step}
        data-testid={testId}
        value={value}
        onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        className="h-11 rounded-xl bg-white pr-16 tabular"
      />
      {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-semibold">{suffix}</span>}
    </div>
  </div>
);

const Result = ({ label, value, highlight, testId }) => (
  <div data-testid={testId} className={`rounded-xl p-4 ${highlight ? "bg-[#0D3B66] text-white" : "bg-muted"}`}>
    <p className={`text-[11px] uppercase tracking-wider font-semibold ${highlight ? "text-white/70" : "text-muted-foreground"}`}>{label}</p>
    <p className={`font-heading text-xl md:text-2xl font-bold mt-1 tabular ${highlight ? "text-white" : "text-[#0D3B66]"}`}>{value}</p>
  </div>
);

const CalcShell = ({ title, desc, children }) => (
  <Card className="card-premium border rounded-2xl">
    <CardContent className="p-6 md:p-8">
      <h3 className="font-heading text-xl md:text-2xl font-semibold navy">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1.5 max-w-xl">{desc}</p>
      <div className="mt-6">{children}</div>
    </CardContent>
  </Card>
);

// ---------- financial helpers ----------
const emi = (P, annualRate, years) => {
  if (!P || !annualRate || !years) return 0;
  const r = annualRate / 1200;
  const n = years * 12;
  return (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
};
const outstanding = (P, annualRate, tenureYears, elapsedYears) => {
  if (!P) return 0;
  if (!annualRate) return Math.max(0, P * (1 - elapsedYears / tenureYears));
  const r = annualRate / 1200;
  const n = tenureYears * 12;
  const m = Math.min(elapsedYears * 12, n);
  const e = emi(P, annualRate, tenureYears);
  return Math.max(0, P * Math.pow(1 + r, m) - e * ((Math.pow(1 + r, m) - 1) / r));
};

function ROICalc() {
  const [price, setPrice] = useState(6800000);
  const [down, setDown] = useState(2000000);
  const [rate, setRate] = useState(8.5);
  const [tenure, setTenure] = useState(20);
  const [rent, setRent] = useState(19500);
  const [expenses, setExpenses] = useState(2500);
  const [saleValue, setSaleValue] = useState(9500000);
  const [holding, setHolding] = useState(6);

  const res = useMemo(() => {
    const loan = Math.max(0, (price || 0) - (down || 0));
    const m = emi(loan, rate, tenure);
    const months = Math.min(holding || 0, tenure || 0) * 12;
    const emiPaid = m * months;
    const out = outstanding(loan, rate, tenure, holding);
    const netRent = ((rent || 0) - (expenses || 0)) * 12 * (holding || 0);
    const invested = (down || 0) + emiPaid;
    const equityAtSale = (saleValue || 0) - out;
    const gain = equityAtSale + netRent - invested;
    const roi = invested > 0 ? (gain / invested) * 100 : 0;
    const totalReturn = invested > 0 ? (equityAtSale + netRent) / invested : 0;
    const cagr = invested > 0 && holding > 0 && totalReturn > 0 ? (Math.pow(totalReturn, 1 / holding) - 1) * 100 : 0;
    const grossYield = price > 0 ? ((rent || 0) * 12 / price) * 100 : 0;
    return { loan, m, gain, roi, cagr, grossYield, emiPaid, out, netRent };
  }, [price, down, rate, tenure, rent, expenses, saleValue, holding]);

  return (
    <CalcShell title="Property ROI Calculator" desc="Full return picture: loan, rent, expenses and eventual sale — everything in one calculation.">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Purchase price" value={price} onChange={setPrice} testId="roi-price-input" suffix="₹" />
          <Field label="Down payment" value={down} onChange={setDown} testId="roi-down-input" suffix="₹" />
          <Field label="Interest rate" value={rate} onChange={setRate} testId="roi-rate-input" suffix="% p.a." />
          <Field label="Loan tenure" value={tenure} onChange={setTenure} testId="roi-tenure-input" suffix="yrs" />
          <Field label="Monthly rent" value={rent} onChange={setRent} testId="roi-rent-input" suffix="₹/mo" />
          <Field label="Monthly expenses" value={expenses} onChange={setExpenses} testId="roi-expenses-input" suffix="₹/mo" />
          <Field label="Expected sale value" value={saleValue} onChange={setSaleValue} testId="roi-sale-input" suffix="₹" />
          <Field label="Holding period" value={holding} onChange={setHolding} testId="roi-holding-input" suffix="yrs" />
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Result label="Total ROI on invested capital" value={fmtPct(res.roi)} highlight testId="roi-result-roi" />
            <Result label="Equity CAGR" value={fmtPct(res.cagr)} testId="roi-result-cagr" />
            <Result label="Gross rental yield" value={fmtPct(res.grossYield)} testId="roi-result-yield" />
            <Result label="Estimated net gain" value={fmtINR(res.gain)} testId="roi-result-gain" />
          </div>
          <div className="rounded-xl border bg-white p-4 text-sm space-y-1.5">
            <p className="text-muted-foreground">Loan amount: <span className="font-semibold text-foreground tabular">{fmtINR(res.loan)}</span> · EMI: <span className="font-semibold text-foreground tabular">{fmtINR(res.m)}/mo</span></p>
            <p className="text-muted-foreground">EMIs paid over holding: <span className="font-semibold text-foreground tabular">{fmtINR(res.emiPaid)}</span></p>
            <p className="text-muted-foreground">Outstanding loan at sale: <span className="font-semibold text-foreground tabular">{fmtINR(res.out)}</span> · Net rent collected: <span className="font-semibold text-foreground tabular">{fmtINR(res.netRent)}</span></p>
          </div>
          <p className="text-[11px] text-muted-foreground">Excludes stamp duty, registration, brokerage and taxes. Informational only.</p>
        </div>
      </div>
    </CalcShell>
  );
}

function YieldCalc() {
  const [price, setPrice] = useState(3900000);
  const [rent, setRent] = useState(13000);
  const [annualExp, setAnnualExp] = useState(25000);
  const gross = price > 0 ? (rent * 12 / price) * 100 : 0;
  const net = price > 0 ? ((rent * 12 - annualExp) / price) * 100 : 0;
  return (
    <CalcShell title="Rental Yield Calculator" desc="Gross and net yield — the first number every income investor should know.">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="grid grid-cols-1 gap-4">
          <Field label="Property price" value={price} onChange={setPrice} testId="yield-price-input" suffix="₹" />
          <Field label="Monthly rent" value={rent} onChange={setRent} testId="yield-rent-input" suffix="₹/mo" />
          <Field label="Annual expenses (maintenance, tax)" value={annualExp} onChange={setAnnualExp} testId="yield-expenses-input" suffix="₹/yr" />
        </div>
        <div className="grid grid-cols-2 gap-3 content-start">
          <Result label="Gross rental yield" value={fmtPct(gross, 2)} highlight testId="yield-result-gross" />
          <Result label="Net rental yield" value={fmtPct(net, 2)} testId="yield-result-net" />
          <div className="col-span-2 rounded-xl border bg-white p-4 text-sm text-muted-foreground">
            Jaipur residential benchmark: 2.9–3.8% gross. Above 3.5% is strong; below 2% means you are buying appreciation, not income.
          </div>
        </div>
      </div>
    </CalcShell>
  );
}

function CAGRCalc() {
  const [buy, setBuy] = useState(3200);
  const [sell, setSell] = useState(4650);
  const [years, setYears] = useState(5);
  const cagr = buy > 0 && years > 0 && sell > 0 ? (Math.pow(sell / buy, 1 / years) - 1) * 100 : 0;
  const total = buy > 0 ? ((sell - buy) / buy) * 100 : 0;
  return (
    <CalcShell title="Property CAGR Calculator" desc="What a property's price movement actually compounds to, per year.">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="grid grid-cols-1 gap-4">
          <Field label="Purchase price / rate" value={buy} onChange={setBuy} testId="cagr-buy-input" suffix="₹" />
          <Field label="Current / sale price" value={sell} onChange={setSell} testId="cagr-sell-input" suffix="₹" />
          <Field label="Years held" value={years} onChange={setYears} testId="cagr-years-input" suffix="yrs" />
        </div>
        <div className="grid grid-cols-2 gap-3 content-start">
          <Result label="CAGR" value={fmtPct(cagr, 2)} highlight testId="cagr-result-cagr" />
          <Result label="Total appreciation" value={fmtPct(total, 1)} testId="cagr-result-total" />
          <div className="col-span-2 rounded-xl border bg-white p-4 text-sm text-muted-foreground">
            Compare against Jaipur's ~8–10% recent corridor CAGRs and fixed-income alternatives before concluding.
          </div>
        </div>
      </div>
    </CalcShell>
  );
}

function FutureValueCalc() {
  const [value, setValue] = useState(7800000);
  const [growth, setGrowth] = useState(9);
  const [years, setYears] = useState(8);
  const fv = value * Math.pow(1 + (growth || 0) / 100, years || 0);
  const series = useMemo(() => {
    const out = [];
    for (let y = 0; y <= (years || 0); y++) {
      out.push({ year: `Yr ${y}`, value: Math.round(value * Math.pow(1 + (growth || 0) / 100, y)) });
    }
    return out;
  }, [value, growth, years]);
  return (
    <CalcShell title="Future Property Value Calculator" desc="Project a property's value forward at an assumed growth rate.">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="grid grid-cols-1 gap-4">
          <Field label="Current value" value={value} onChange={setValue} testId="fv-value-input" suffix="₹" />
          <Field label="Expected annual growth" value={growth} onChange={setGrowth} testId="fv-growth-input" suffix="% p.a." />
          <Field label="Years" value={years} onChange={setYears} testId="fv-years-input" suffix="yrs" />
          <Result label={`Projected value in ${years || 0} years`} value={fmtINR(fv)} highlight testId="fv-result-value" />
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-sm font-semibold navy mb-2">Projection curve</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(230,226,220,0.6)" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#6B778C" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#6B778C" }} axisLine={false} tickLine={false} tickFormatter={(v) => fmtINR(v)} width={70} />
                <Tooltip formatter={(v) => [fmtINR(v), "Value"]} contentStyle={{ borderRadius: 10, border: "1px solid #E6E2DC", fontSize: 12 }} />
                <Line type="monotone" dataKey="value" stroke="#FF7A00" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </CalcShell>
  );
}

function BuyVsRentCalc() {
  const [price, setPrice] = useState(6800000);
  const [down, setDown] = useState(2000000);
  const [rate, setRate] = useState(8.5);
  const [tenure, setTenure] = useState(20);
  const [rent, setRent] = useState(19500);
  const [rentInfl, setRentInfl] = useState(5);
  const [appr, setAppr] = useState(7);
  const [horizon, setHorizon] = useState(10);

  const res = useMemo(() => {
    const loan = Math.max(0, price - down);
    const m = emi(loan, rate, tenure);
    const months = Math.min(horizon, tenure) * 12;
    const emiPaid = m * months;
    const out = outstanding(loan, rate, tenure, horizon);
    const futureValue = price * Math.pow(1 + appr / 100, horizon);
    const buyerNet = futureValue - out - (down + emiPaid);
    let rentPaid = 0;
    let currentRent = rent;
    for (let y = 0; y < horizon; y++) {
      rentPaid += currentRent * 12;
      currentRent *= 1 + rentInfl / 100;
    }
    const renterNet = -rentPaid;
    const advantage = buyerNet - renterNet;
    return { buyerNet, rentPaid, advantage, futureValue, out, emiPaid };
  }, [price, down, rate, tenure, rent, rentInfl, appr, horizon]);

  const verdict = res.advantage > 0 ? "Buying works out better under these assumptions." : "Renting works out better under these assumptions.";

  return (
    <CalcShell title="Buy vs Rent Calculator" desc="An honest comparison over your horizon — ownership economics vs total rent outflow.">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Home price" value={price} onChange={setPrice} testId="bvr-price-input" suffix="₹" />
          <Field label="Down payment" value={down} onChange={setDown} testId="bvr-down-input" suffix="₹" />
          <Field label="Loan interest" value={rate} onChange={setRate} testId="bvr-rate-input" suffix="%" />
          <Field label="Loan tenure" value={tenure} onChange={setTenure} testId="bvr-tenure-input" suffix="yrs" />
          <Field label="Current monthly rent" value={rent} onChange={setRent} testId="bvr-rent-input" suffix="₹/mo" />
          <Field label="Rent inflation" value={rentInfl} onChange={setRentInfl} testId="bvr-rentinfl-input" suffix="%/yr" />
          <Field label="Property appreciation" value={appr} onChange={setAppr} testId="bvr-appr-input" suffix="%/yr" />
          <Field label="Horizon" value={horizon} onChange={setHorizon} testId="bvr-horizon-input" suffix="yrs" />
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Result label="Buyer net position" value={fmtINR(res.buyerNet)} testId="bvr-result-buyer" />
            <Result label="Total rent paid" value={fmtINR(res.rentPaid)} testId="bvr-result-rent" />
            <Result label="Buying advantage" value={fmtINR(res.advantage)} highlight testId="bvr-result-advantage" />
            <Result label={`Home value in ${horizon} yrs`} value={fmtINR(res.futureValue)} testId="bvr-result-fv" />
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm font-bold navy" data-testid="bvr-verdict">{verdict}</p>
            <p className="text-xs text-muted-foreground mt-1.5">Ignores maintenance, tax benefits on home loans, and returns the renter could earn by investing the difference. Use as a directional guide only.</p>
          </div>
        </div>
      </div>
    </CalcShell>
  );
}

export default function Calculators() {
  const [searchParams] = useSearchParams();
  const initial = searchParams.get("tab") || "roi";
  return (
    <div data-testid="calculators-page">
      <PageHeader
        eyebrow="Plan · Calculators"
        title="Run the numbers before the numbers run you."
        sub="Five genuinely functional calculators — ROI, yield, CAGR, future value and buy-vs-rent — tuned to Indian real-estate conventions."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <Tabs defaultValue={initial}>
          <TabsList className="flex flex-wrap h-auto gap-1 bg-muted rounded-xl p-1.5 justify-start">
            <TabsTrigger value="roi" data-testid="calc-tab-roi">Property ROI</TabsTrigger>
            <TabsTrigger value="yield" data-testid="calc-tab-yield">Rental Yield</TabsTrigger>
            <TabsTrigger value="cagr" data-testid="calc-tab-cagr">CAGR</TabsTrigger>
            <TabsTrigger value="fv" data-testid="calc-tab-fv">Future Value</TabsTrigger>
            <TabsTrigger value="bvr" data-testid="calc-tab-bvr">Buy vs Rent</TabsTrigger>
          </TabsList>
          <TabsContent value="roi" className="mt-8"><ROICalc /></TabsContent>
          <TabsContent value="yield" className="mt-8"><YieldCalc /></TabsContent>
          <TabsContent value="cagr" className="mt-8"><CAGRCalc /></TabsContent>
          <TabsContent value="fv" className="mt-8"><FutureValueCalc /></TabsContent>
          <TabsContent value="bvr" className="mt-8"><BuyVsRentCalc /></TabsContent>
        </Tabs>
      </div>
      <ConsultBand testId="calculators-cta" />
    </div>
  );
}
