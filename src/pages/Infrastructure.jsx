import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/api";
import { dataService } from "@/lib/dataService";
import { PageHeader, LoadingList, EmptyState, ErrorState, StatusBadge, ImpactChain } from "@/components/Shared";
import { Search, ArrowRight, Building2, TrainFront, Plane, Factory, Landmark, Waypoints } from "lucide-react";

const TYPE_ICONS = {
  Metro: TrainFront, Highway: Waypoints, Airport: Plane, "Industrial Park": Factory,
  Road: Waypoints, "SEZ / Business District": Building2,
};

export default function Infrastructure() {
  const [items, setItems] = useState(() => dataService.getInfrastructure());
  const [search, setSearch] = useState("");
  const [ptype, setPtype] = useState("all");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const filterParams = { search: search || undefined, project_type: ptype, status };
    try {
      const res = await api.get("/infrastructure", { params: filterParams });
      if (res.data && res.data.length > 0) {
        setItems(res.data);
      } else {
        setItems(dataService.getInfrastructure(filterParams));
      }
    } catch (e) {
      setItems(dataService.getInfrastructure(filterParams));
    } finally {
      setLoading(false);
    }
  }, [search, ptype, status]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    const handleSync = (e) => {
      if (e?.detail?.entity === "infrastructure" || e?.detail?.entity === "all") {
        load();
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, [load]);

  return (
    <div data-testid="infrastructure-page">
      <PageHeader
        eyebrow="Explore · Infrastructure Tracker"
        title="Infrastructure moves real estate. Track it here."
        sub="Roads, metro, airports, industrial parks and business districts — each assessed for its connectivity, demand and real-estate impact."
      >
        <div className="mt-8"><ImpactChain /></div>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 max-w-3xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input data-testid="infra-search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects" className="pl-10 h-11 rounded-xl bg-white" />
          </div>
          <Select value={ptype} onValueChange={setPtype}>
            <SelectTrigger data-testid="infra-type-select" className="w-full sm:w-52 h-11 rounded-xl bg-white">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="Metro">Metro</SelectItem>
              <SelectItem value="Highway">Highway</SelectItem>
              <SelectItem value="Road">Road</SelectItem>
              <SelectItem value="Airport">Airport</SelectItem>
              <SelectItem value="Industrial Park">Industrial Park</SelectItem>
              <SelectItem value="SEZ">SEZ / Business District</SelectItem>
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger data-testid="infra-status-select" className="w-full sm:w-48 h-11 rounded-xl bg-white">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="Planned">Planned</SelectItem>
              <SelectItem value="Approved">Approved</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Operational">Operational</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-12">
        {loading && <LoadingList count={4} />}
        {error && <ErrorState onRetry={load} />}
        {!loading && !error && items.length === 0 && <EmptyState title="No projects match" message="Adjust the filters or search." />}
        {!loading && !error && (
          <div className="space-y-5">
            {items.map((p) => {
              const Icon = TYPE_ICONS[p.project_type] || Building2;
              return (
                <Link key={p.id} to={`/infrastructure/${p.slug}`} className="block" data-testid={`infra-card-${p.slug}`}>
                  <div className="rounded-2xl border bg-card p-6 md:p-7 card-premium card-hover">
                    <div className="flex flex-col md:flex-row md:items-start gap-5">
                      <div className="h-12 w-12 rounded-xl bg-[rgba(13,59,102,0.07)] flex items-center justify-center shrink-0">
                        <Icon className="h-6 w-6 text-[#0D3B66]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-heading text-lg font-semibold navy">{p.name}</h3>
                          <StatusBadge value={p.status} testId={`infra-status-badge-${p.slug}`} />
                          {p.impact_level === "Transformational" && (
                            <span className="text-[11px] font-bold text-[#FF7A00] uppercase tracking-wider">Transformational</span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{p.project_type} · {p.location} · Expected: {p.expected_completion}</p>
                        <p className="text-sm text-muted-foreground mt-3 leading-6 line-clamp-2">{p.description}</p>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {p.areas_affected?.map((a) => (
                            <span key={a} className="text-[11px] font-semibold bg-muted rounded-full px-2.5 py-1 text-muted-foreground">{a}</span>
                          ))}
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground/50 shrink-0 hidden md:block" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
