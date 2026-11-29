import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { api, fmtNum } from "@/lib/api";
import { dataService } from "@/lib/dataService";
import { MOCK_AREAS } from "@/data/mockData";
import { PageHeader, LoadingList, EmptyState, ErrorState, ScoreBar } from "@/components/Shared";
import { Search } from "lucide-react";

const AREA_IMAGE_MAP = {
  "jagatpura": "/images/jagatpura.webp",
  "malviya-nagar": "/images/malviya-nagar.jpg",
  "pratap-nagar": "/images/pratap-nagar.jpg",
  "vaishali-nagar": "/images/vaishali-nagar.jpg",
  "c-scheme": "/images/c-scheme.jpg",
};

export default function Areas() {
  const [areas, setAreas] = useState(() => dataService.getAreas());
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async (q = "") => {
    setLoading(true);
    setError(false);
    try {
      const res = await api.get("/areas", { params: q ? { search: q } : {} });
      if (res.data && res.data.length > 0) {
        setAreas(res.data);
      } else {
        setAreas(dataService.getAreas({ search: q }));
      }
    } catch (e) {
      setAreas(dataService.getAreas({ search: q }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const handleSync = (e) => {
      if (e?.detail?.entity === "areas" || e?.detail?.entity === "all") {
        load(search);
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, [load, search]);

  useEffect(() => {
    const t = setTimeout(() => load(search), 350);
    return () => clearTimeout(t);
  }, [search, load]);

  return (
    <div data-testid="areas-page">
      <PageHeader
        eyebrow="Explore · Real Estate Intelligence"
        title="Areas, scored and explained"
        sub="Every area carries a proprietary PlotJi Area Score across connectivity, infrastructure, pricing, growth, rental demand, liquidity, development activity and risk."
      >
        <div className="relative max-w-md mt-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            data-testid="areas-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search areas — e.g. Jagatpura"
            className="pl-10 h-11 rounded-xl bg-white"
          />
        </div>
      </PageHeader>

      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-12">
        {loading && <LoadingList count={4} />}
        {error && <ErrorState onRetry={() => load(search)} />}
        {!loading && !error && areas.length === 0 && <EmptyState title="No areas match" message="Try a different search term." />}
        {!loading && !error && (
          <div className="grid md:grid-cols-2 gap-8">
            {areas.map((a) => (
              <Link key={a.id} to={`/areas/${a.slug}`} data-testid={`area-card-${a.slug}`}>
                <Card className="card-premium card-hover border rounded-2xl overflow-hidden h-full">
                  <div className="grid sm:grid-cols-5 h-full">
                    <div className="sm:col-span-2 h-40 sm:h-auto overflow-hidden">
                      <img src={AREA_IMAGE_MAP[a.slug] || a.hero_image} alt={a.name} className="w-full h-full object-cover" loading="lazy" />
                    </div>
                    <CardContent className="sm:col-span-3 p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-heading text-xl font-semibold navy">{a.name}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">{a.city}, {a.state}</p>
                        </div>
                        <Badge className="bg-[#0D3B66] text-white hover:bg-[#0D3B66] tabular shrink-0" data-testid={`area-score-${a.slug}`}>{a.score?.overall}/10</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{a.tagline}</p>
                      <div className="mt-4 space-y-2.5">
                        <ScoreBar label="Future growth" value={a.score?.components?.future_growth || 0} />
                        <ScoreBar label="Rental demand" value={a.score?.components?.rental_demand || 0} />
                      </div>
                      <div className="mt-4 pt-3 border-t flex flex-wrap gap-x-5 gap-y-1 text-xs font-semibold text-muted-foreground">
                        <span className="tabular">₹{fmtNum(a.avg_price_sqft)}/sq.ft</span>
                        <span className="tabular">{a.rental_yield}% yield</span>
                        <span className="text-[#1F7A4D] tabular">+{a.price_growth_5yr_pct}% in 5 yrs</span>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
