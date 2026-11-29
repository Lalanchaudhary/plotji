import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, SearchX, AlertTriangle } from "lucide-react";
import { COMPONENT_LABELS, RECOMMENDATION_STYLES, STATUS_STYLES } from "@/lib/api";

export const SectionHead = ({ eyebrow, title, sub, className = "" }) => (
  <div className={`max-w-2xl ${className}`}>
    {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
    <h3 className="font-heading text-2xl md:text-4xl font-semibold tracking-[-0.01em] navy">{title}</h3>
    {sub && <p className="mt-3 text-sm md:text-base leading-7 text-muted-foreground">{sub}</p>}
  </div>
);

export const ScoreBar = ({ label, value, testId }) => {
  const pct = Math.max(0, Math.min(100, (value / 10) * 100));
  const isTop = value >= 8.4;
  return (
    <div data-testid={testId} className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold tabular navy">{value?.toFixed ? value.toFixed(1) : value}</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${pct}%`, backgroundColor: isTop ? "#FF7A00" : "#0D3B66" }}
        />
      </div>
    </div>
  );
};

export const ScoreBreakdown = ({ components, prefix = "score" }) => (
  <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
    {Object.entries(components || {}).map(([key, val]) => (
      <ScoreBar key={key} label={COMPONENT_LABELS[key] || key} value={val} testId={`${prefix}-${key}`} />
    ))}
  </div>
);

export const ScoreDonut = ({ value, size = 120, label = "PlotJi Score", testId }) => {
  const r = (size - 14) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / 10));
  return (
    <div className="flex flex-col items-center" data-testid={testId}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F3F1ED" strokeWidth="10" />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#FF7A00" strokeWidth="10"
            strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)}
            style={{ transition: "stroke-dashoffset 700ms cubic-bezier(0.2,0.8,0.2,1)" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-heading text-3xl font-bold navy tabular">{value?.toFixed ? value.toFixed(1) : value}</span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">/ 10</span>
        </div>
      </div>
      <span className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
    </div>
  );
};

export const RecommendationBadge = ({ value, testId }) => (
  <Badge data-testid={testId} variant="outline" className={`text-sm px-3 py-1 font-semibold ${RECOMMENDATION_STYLES[value] || "bg-muted"}`}>
    {value}
  </Badge>
);

export const StatusBadge = ({ value, testId }) => (
  <Badge data-testid={testId} variant="outline" className={`font-medium ${STATUS_STYLES[value] || "bg-muted text-muted-foreground"}`}>
    {value}
  </Badge>
);

export const LoadingList = ({ count = 3 }) => (
  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="space-y-3 p-6 border rounded-xl bg-card">
        <Skeleton className="h-40 w-full rounded-lg" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    ))}
  </div>
);

export const EmptyState = ({ title = "Nothing found", message = "Try adjusting your filters or search.", testId = "empty-state" }) => (
  <div data-testid={testId} className="flex flex-col items-center justify-center py-20 text-center">
    <SearchX className="h-10 w-10 text-muted-foreground/50 mb-4" />
    <p className="font-heading text-lg font-semibold navy">{title}</p>
    <p className="text-sm text-muted-foreground mt-1">{message}</p>
  </div>
);

export const ErrorState = ({ message = "Something went wrong. Please try again.", onRetry }) => (
  <div data-testid="error-state" className="flex flex-col items-center justify-center py-20 text-center">
    <AlertTriangle className="h-10 w-10 text-[#B45309] mb-4" />
    <p className="font-heading text-lg font-semibold navy">Unable to load</p>
    <p className="text-sm text-muted-foreground mt-1">{message}</p>
    {onRetry && (
      <Button data-testid="error-retry-button" variant="outline" className="mt-4" onClick={onRetry}>Retry</Button>
    )}
  </div>
);

export const ConsultBand = ({ title = "Make your next real-estate decision with PlotJi.", sub = "Professional research, evaluation and advisory — before you commit capital.", testId = "consult-band" }) => (
  <section data-testid={testId} className="bg-[#0D3B66]">
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-14 md:py-20 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
      <div>
        <h3 className="font-heading text-2xl md:text-4xl font-semibold text-white">{title}</h3>
        <p className="mt-2 text-sm md:text-base text-white/70 max-w-xl">{sub}</p>
      </div>
      <Button asChild size="lg" data-testid={`${testId}-cta-button`} className="bg-[#FF7A00] hover:bg-[#e56e00] text-white h-12 px-8 text-base shrink-0">
        <Link to="/consult">Talk to PlotJi <ArrowRight className="ml-2 h-4 w-4" /></Link>
      </Button>
    </div>
  </section>
);

export const PageHeader = ({ eyebrow, title, sub, children }) => (
  <div className="hero-wash border-b">
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-12 md:py-16">
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h1 className="font-heading text-3xl md:text-5xl font-semibold tracking-[-0.02em] navy max-w-3xl">{title}</h1>
      {sub && <p className="mt-4 text-sm md:text-lg leading-7 text-muted-foreground max-w-2xl">{sub}</p>}
      {children}
    </div>
  </div>
);

export const ImpactChain = ({ compact = false }) => {
  const steps = ["Infrastructure", "Connectivity", "Demand", "Area attractiveness", "Real-estate impact"];
  return (
    <div data-testid="impact-chain" className="flex flex-wrap items-center gap-2">
      {steps.map((s, i) => (
        <React.Fragment key={s}>
          <span className={`rounded-full border px-3 ${compact ? "py-1 text-xs" : "py-1.5 text-sm"} font-medium ${i === 0 ? "bg-[rgba(255,122,0,0.10)] border-[rgba(255,122,0,0.3)] text-[#B45309]" : i === steps.length - 1 ? "bg-[rgba(13,59,102,0.08)] border-[rgba(13,59,102,0.25)] text-[#0D3B66]" : "bg-white border-border text-muted-foreground"}`}>
            {s}
          </span>
          {i < steps.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />}
        </React.Fragment>
      ))}
    </div>
  );
};
