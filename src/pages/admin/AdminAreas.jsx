import React, { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { api, fmtNum } from "@/lib/api";
import { dataService, slugify } from "@/lib/dataService";
import { TextField, AreaField, linesToArray, arrayToLines, pairsToArray, arrayToPairs } from "@/pages/admin/adminUtils";
import { Plus, Pencil, Trash2, ExternalLink, Search } from "lucide-react";

const SCORE_KEYS = ["connectivity", "infrastructure", "price_attractiveness", "future_growth", "rental_demand", "liquidity", "development_activity", "risk"];

const emptyForm = {
  name: "", city: "Jaipur", state: "Rajasthan", tagline: "", description: "", hero_image: "",
  avg_price_sqft: "", plot_price_sqyd: "", rental_yield: "", price_growth_5yr_pct: "",
  overall: "", scores: Object.fromEntries(SCORE_KEYS.map((k) => [k, ""])),
  why_we_like: "", what_could_go_wrong: "", who_should_consider: "", investment_outlook: "",
  growth_drivers: "", risks: "", price_trend: "", featured: false, published: true,
};

export default function AdminAreas() {
  const isEmp = dataService.isEmployee();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await api.get("/areas", { params: { include_unpublished: true } });
      setItems(res.data && res.data.length > 0 ? res.data : dataService.getAreas({ include_unpublished: true }));
    } catch (e) {
      setItems(dataService.getAreas({ include_unpublished: true }));
    }
  }, []);

  useEffect(() => {
    load();
    const handleSync = (e) => {
      if (e?.detail?.entity === "areas" || e?.detail?.entity === "all" || e?.detail?.entity === "approvals") {
        load();
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, [load]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setOpen(true); };

  const openEdit = (a) => {
    setEditing(a);
    setForm({
      name: a.name || "",
      city: a.city || "Jaipur",
      state: a.state || "Rajasthan",
      tagline: a.tagline || "",
      description: a.description || "",
      hero_image: a.hero_image || "",
      avg_price_sqft: a.avg_price_sqft ?? "",
      plot_price_sqyd: a.plot_price_sqyd ?? "",
      rental_yield: a.rental_yield ?? "",
      price_growth_5yr_pct: a.price_growth_5yr_pct ?? "",
      overall: a.score?.overall ?? "",
      scores: Object.fromEntries(SCORE_KEYS.map((k) => [k, a.score?.components?.[k] ?? ""])),
      why_we_like: arrayToLines(a.why_we_like),
      what_could_go_wrong: arrayToLines(a.what_could_go_wrong),
      who_should_consider: arrayToLines(a.who_should_consider),
      investment_outlook: a.investment_outlook || "",
      growth_drivers: arrayToLines(a.growth_drivers),
      risks: arrayToLines(a.risks),
      price_trend: arrayToPairs(a.price_trend, "year", "price_sqft"),
      featured: !!a.featured,
      published: a.published !== undefined ? !!a.published : true,
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) { toast.error("Area name is required"); return; }
    setSaving(true);
    const generatedSlug = editing?.slug || slugify(form.name) || `area-${Date.now()}`;
    const payload = {
      ...(editing || {}),
      name: form.name,
      slug: generatedSlug,
      city: form.city,
      state: form.state,
      tagline: form.tagline,
      description: form.description,
      hero_image: form.hero_image,
      avg_price_sqft: form.avg_price_sqft === "" ? null : Number(form.avg_price_sqft),
      plot_price_sqyd: form.plot_price_sqyd === "" ? null : Number(form.plot_price_sqyd),
      rental_yield: form.rental_yield === "" ? null : Number(form.rental_yield),
      price_growth_5yr_pct: form.price_growth_5yr_pct === "" ? null : Number(form.price_growth_5yr_pct),
      score: {
        overall: form.overall === "" ? 8.0 : Number(form.overall),
        components: Object.fromEntries(SCORE_KEYS.map((k) => [k, form.scores[k] === "" ? 8.0 : Number(form.scores[k])])),
      },
      why_we_like: linesToArray(form.why_we_like),
      what_could_go_wrong: linesToArray(form.what_could_go_wrong),
      who_should_consider: linesToArray(form.who_should_consider),
      investment_outlook: form.investment_outlook,
      growth_drivers: linesToArray(form.growth_drivers),
      risks: linesToArray(form.risks),
      price_trend: pairsToArray(form.price_trend, "year", "price_sqft").map((p) => ({ year: String(p.year), price_sqft: Number(p.price_sqft) || 0 })),
      featured: form.featured,
      published: isEmp ? false : form.published,
      approval_status: isEmp ? "pending" : (editing?.approval_status || "approved"),
    };

    try {
      if (editing) {
        await api.put(`/areas/${editing.id}`, payload);
        dataService.updateArea(editing.id, payload);
        toast.success(isEmp ? "Area dossier edits submitted for Admin approval!" : "Area dossier updated live!");
      } else {
        await api.post("/areas", payload);
        dataService.createArea(payload);
        toast.success(isEmp ? "New area dossier submitted for Admin approval!" : "Area dossier created and published!");
      }
      setOpen(false);
      load();
    } catch (e) {
      if (editing) {
        dataService.updateArea(editing.id, payload);
        toast.success(isEmp ? "Area dossier edits submitted for Admin approval!" : "Area dossier updated live!");
      } else {
        dataService.createArea(payload);
        toast.success(isEmp ? "New area dossier submitted for Admin approval!" : "Area dossier created and published!");
      }
      setOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (a, field) => {
    if (isEmp && field === "published") {
      toast.error("Employee cannot toggle live publishing. Admin approval is required.");
      return;
    }
    try {
      await api.patch(`/areas/${a.id}/toggle`, null, { params: { field } });
      dataService.toggleArea(a.id, field);
      load();
      toast.success(`Updated ${field}`);
    } catch (e) {
      dataService.toggleArea(a.id, field);
      load();
    }
  };

  const remove = async (a) => {
    if (!window.confirm(`Delete area "${a.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/areas/${a.id}`);
      dataService.deleteArea(a.id);
      toast.success("Area deleted");
      load();
    } catch (e) {
      dataService.deleteArea(a.id);
      toast.success("Area deleted");
      load();
    }
  };

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const filteredItems = items.filter((a) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (a.name || "").toLowerCase().includes(q) ||
      (a.tagline || "").toLowerCase().includes(q) ||
      (a.city || "").toLowerCase().includes(q)
    );
  });

  return (
    <div data-testid="admin-areas-page" className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0D233A]">
            Jaipur Micro-Markets & Areas
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Dossiers, 5-year growth rates, rental yields, investment theses & corridor outlooks.
          </p>
        </div>
        <Button
          onClick={openCreate}
          data-testid="admin-area-add-button"
          className="bg-[#FF7A00] hover:bg-[#e56e00] text-white font-semibold cursor-pointer shadow-sm"
        >
          <Plus className="h-4 w-4 mr-1.5" /> Add New Area
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-[#E8E3DC] rounded-2xl p-4 flex gap-3 shadow-2xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search areas by name, tagline, or corridor..."
            className="pl-10 h-10 rounded-xl bg-slate-50 border-slate-200"
          />
        </div>
        {search && (
          <Button variant="ghost" size="sm" onClick={() => setSearch("")} className="text-xs text-slate-500">
            Clear
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#E8E3DC] bg-white overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF8F5] border-b border-[#E8E3DC]">
              <tr>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-left">Area / Corridor</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-right">Avg Price (₹/sq.ft)</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-right">Plot Rate</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-right">Score</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-center">Workflow</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-center">Featured</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-center">Published</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-400">
                    No areas found.
                  </td>
                </tr>
              ) : (
                filteredItems.map((a) => {
                  const targetSlug = a.slug || slugify(a.name) || a.id;
                  const isPending = a.approval_status === "pending";
                  const isRejected = a.approval_status === "rejected";

                  return (
                    <tr key={a.id} className="hover:bg-slate-50/70 transition-colors" data-testid={`admin-area-row-${targetSlug}`}>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-[#0D233A]">{a.name}</p>
                        <p className="text-xs text-slate-500 line-clamp-1">{a.tagline || `${a.city}, ${a.state}`}</p>
                      </td>
                      <td className="px-4 py-3.5 text-right tabular font-bold text-[#0D233A]">
                        {fmtNum(a.avg_price_sqft)}
                      </td>
                      <td className="px-4 py-3.5 text-right tabular text-slate-600">
                        ₹{fmtNum(a.plot_price_sqyd)}/yd
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Badge className="bg-[#0D233A] text-white hover:bg-[#0D233A] tabular font-bold">
                          {a.score?.overall || "8.0"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {isPending ? (
                          <Badge className="bg-amber-100 text-amber-900 border-amber-300 font-semibold text-[11px] whitespace-nowrap">
                            Pending Approval
                          </Badge>
                        ) : isRejected ? (
                          <Badge className="bg-rose-100 text-rose-800 border-rose-300 font-semibold text-[11px] whitespace-nowrap" title={a.review_notes || ""}>
                            Rejected
                          </Badge>
                        ) : (
                          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold text-[11px] whitespace-nowrap">
                            Live / Approved
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <Switch
                          checked={!!a.featured}
                          onCheckedChange={() => toggle(a, "featured")}
                          data-testid={`admin-area-featured-${targetSlug}`}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <Switch
                          checked={a.published !== false && !isPending && !isRejected}
                          disabled={isEmp}
                          onCheckedChange={() => toggle(a, "published")}
                          data-testid={`admin-area-published-${targetSlug}`}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex justify-end items-center gap-1.5">
                          {!isEmp && isPending && (
                            <Button
                              size="sm"
                              onClick={() => {
                                dataService.approveItem("areas", a.id);
                                load();
                                toast.success(`Approved area "${a.name}" live!`);
                              }}
                              className="h-8 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg"
                              title="Directly Approve & Publish Live"
                            >
                              Approve
                            </Button>
                          )}
                          <a
                            href={`/areas/${targetSlug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-[#FF7A00]/10 text-slate-600 hover:text-[#FF7A00] transition-colors"
                            title="View Live Area Dossier"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(a)}
                            className="h-8 w-8 rounded-lg text-slate-600 hover:text-[#0D233A] hover:bg-slate-100"
                            data-testid={`admin-area-edit-${targetSlug}`}
                            title="Edit Area"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(a)}
                            className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                            data-testid={`admin-area-delete-${targetSlug}`}
                            title="Delete Area"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto bg-white rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-[#0D233A]">
              {editing
                ? `Edit Area: ${editing.name}`
                : isEmp
                ? "Submit Area Dossier for Admin Approval"
                : "Add Area Dossier"}
            </DialogTitle>
            <DialogDescription>
              {isEmp
                ? "As Employee, your dossier submission will be verified by the Admin before publishing live."
                : "All fields update the live site immediately on save."}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid sm:grid-cols-2 gap-4 mt-2">
            <TextField label="Name *" value={form.name} onChange={set("name")} testId="admin-area-name-input" />
            <TextField label="City" value={form.city} onChange={set("city")} testId="admin-area-city-input" />
            <TextField label="Tagline" value={form.tagline} onChange={set("tagline")} testId="admin-area-tagline-input" span={2} />
            <AreaField label="Description" value={form.description} onChange={set("description")} testId="admin-area-description-input" rows={3} />
            <TextField label="Hero image URL" value={form.hero_image} onChange={set("hero_image")} testId="admin-area-image-input" span={2} placeholder="https://…" />
            <TextField label="Avg price (₹/sq.ft)" type="number" value={form.avg_price_sqft} onChange={set("avg_price_sqft")} testId="admin-area-price-input" />
            <TextField label="Plot price (₹/sq.yd)" type="number" value={form.plot_price_sqyd} onChange={set("plot_price_sqyd")} testId="admin-area-plotprice-input" />
            <TextField label="Rental yield (%)" type="number" value={form.rental_yield} onChange={set("rental_yield")} testId="admin-area-yield-input" />
            <TextField label="5-yr growth (%)" type="number" value={form.price_growth_5yr_pct} onChange={set("price_growth_5yr_pct")} testId="admin-area-growth-input" />
            <TextField label="Overall score (0-10)" type="number" value={form.overall} onChange={set("overall")} testId="admin-area-overall-input" />
            
            <div className="sm:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-3">
              {SCORE_KEYS.map((k) => (
                <TextField key={k} label={k.replace(/_/g, " ")} type="number" value={form.scores[k]}
                  onChange={(v) => setForm((f) => ({ ...f, scores: { ...f.scores, [k]: v } }))}
                  testId={`admin-area-score-${k}-input`} />
              ))}
            </div>

            <AreaField label="Why we like (one per line)" value={form.why_we_like} onChange={set("why_we_like")} testId="admin-area-why-input" />
            <AreaField label="What could go wrong (one per line)" value={form.what_could_go_wrong} onChange={set("what_could_go_wrong")} testId="admin-area-wrong-input" />
            <AreaField label="Who should consider (one per line)" value={form.who_should_consider} onChange={set("who_should_consider")} testId="admin-area-who-input" />
            <AreaField label="Investment outlook" value={form.investment_outlook} onChange={set("investment_outlook")} testId="admin-area-outlook-input" />
            <AreaField label="Growth drivers (one per line)" value={form.growth_drivers} onChange={set("growth_drivers")} testId="admin-area-drivers-input" rows={2} />
            <AreaField label="Risks (one per line)" value={form.risks} onChange={set("risks")} testId="admin-area-risks-input" rows={2} />
            <AreaField label="Price trend (year:price per line, e.g. 2024:4400)" value={form.price_trend} onChange={set("price_trend")} testId="admin-area-trend-input" rows={3} />
            
            <div className="flex items-center gap-6 sm:col-span-2 pt-2 border-t">
              <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <Switch checked={form.featured} onCheckedChange={set("featured")} data-testid="admin-area-form-featured" />
                <span>Featured Corridor</span>
              </label>
              <label className={`flex items-center gap-2 text-sm font-semibold ${isEmp ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}>
                <Switch
                  checked={isEmp ? false : form.published}
                  disabled={isEmp}
                  onCheckedChange={set("published")}
                  data-testid="admin-area-form-published"
                />
                <span>{isEmp ? "Published Live (Requires Admin Approval)" : "Published Live"}</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <Button variant="outline" onClick={() => setOpen(false)} data-testid="admin-area-cancel-button">
              Cancel
            </Button>
            <Button onClick={save} disabled={saving} className="bg-[#0D233A] hover:bg-[#16385a] text-white font-semibold" data-testid="admin-area-save-button">
              {saving
                ? "Saving…"
                : isEmp
                ? "Submit for Admin Approval"
                : editing
                ? "Save Changes"
                : "Save Area"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
