import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { dataService } from "@/lib/dataService";
import { ErrorState, StatusBadge, ImpactChain, ConsultBand } from "@/components/Shared";
import { ArrowRight, MapPin, CalendarClock, Waypoints, TrendingUp, Building2 } from "lucide-react";

export default function InfrastructureDetail() {
  const { slug } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await api.get(`/infrastructure/${slug}`);
      if (res.data) {
        setItem(res.data);
        setLoading(false);
        return;
      }
    } catch (e) {
      // fallback
    }

    const found = dataService.getInfrastructureBySlugOrId(slug);
    if (found) {
      setItem(found);
    } else {
      setError(true);
    }
    setLoading(false);
  }, [slug]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const handleSync = (e) => {
      if (e?.detail?.entity === "infrastructure" || e?.detail?.entity === "all") {
        load();
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, [load]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12 space-y-6">
        <Skeleton className="h-10 w-96" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }
  if (error || !item) return <div className="max-w-7xl mx-auto px-4 py-12"><ErrorState onRetry={load} message="This project could not be loaded." /></div>;

  const IMPACTS = [
    { icon: Waypoints, title: "Connectivity impact", body: item.connectivity_impact },
    { icon: TrendingUp, title: "Demand impact", body: item.demand_impact },
    { icon: Building2, title: "Real-estate impact", body: item.real_estate_impact },
  ];

  return (
    <div data-testid="infrastructure-detail-page">
      <div className="hero-wash border-b">
        <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-12 md:py-16">
          <p className="text-xs text-muted-foreground">
            <Link to="/infrastructure" className="hover:text-[#FF7A00]" data-testid="breadcrumb-infrastructure-link">Infrastructure Tracker</Link> / {item.name}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <StatusBadge value={item.status} testId="infra-detail-status-badge" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">{item.impact_level} impact</span>
          </div>
          <h1 className="mt-3 font-heading text-3xl md:text-5xl font-semibold tracking-[-0.02em] navy max-w-3xl">{item.name}</h1>
          <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[#FF7A00]" /> {item.location}</span>
            <span className="flex items-center gap-1.5"><CalendarClock className="h-4 w-4 text-[#FF7A00]" /> {item.expected_completion}</span>
            <span>{item.project_type}</span>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-12 md:py-16 space-y-12">
        <div className="max-w-3xl">
          <p className="text-base md:text-lg leading-8 text-muted-foreground">{item.description}</p>
        </div>

        <div>
          <p className="eyebrow mb-3">How infrastructure becomes real-estate impact</p>
          <ImpactChain />
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {IMPACTS.map((im) => (
            <div key={im.title} className="rounded-2xl border bg-white p-6 md:p-7 card-premium">
              <im.icon className="h-6 w-6 text-[#FF7A00]" />
              <h4 className="font-heading font-semibold navy mt-3">{im.title}</h4>
              <p className="text-sm leading-6 text-muted-foreground mt-2">{im.body}</p>
            </div>
          ))}
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#0D3B66] mb-3">Areas affected</p>
          <div className="flex flex-wrap gap-2">
            {item.areas_affected?.map((a) => (
              <span key={a} className="text-sm font-semibold bg-muted rounded-full px-4 py-1.5 text-[#0D3B66]">{a}</span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[rgba(255,122,0,0.05)] border border-[rgba(255,122,0,0.2)] p-6 md:p-10" data-testid="infra-plotji-assessment">
          <p className="eyebrow mb-2">PlotJi assessment</p>
          <p className="font-heading text-lg md:text-2xl leading-relaxed navy max-w-4xl">{item.plotji_assessment}</p>
        </div>

        <div className="flex flex-wrap gap-4">
          <Button asChild className="bg-[#0D3B66] hover:bg-[#0a2f52] text-white" data-testid="infra-explore-areas-button">
            <Link to="/areas">Explore affected areas <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
          <Button asChild variant="outline" data-testid="infra-consult-button">
            <Link to="/consult">Discuss with PlotJi</Link>
          </Button>
        </div>
      </div>

      <ConsultBand testId="infra-detail-cta" />
    </div>
  );
}
