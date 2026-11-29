import React, { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { dataService, slugify } from "@/lib/dataService";
import { TextField, AreaField, linesToArray, arrayToLines, pairsToArray, arrayToPairs, F } from "@/pages/admin/adminUtils";
import { Plus, Pencil, Trash2, ExternalLink, Search } from "lucide-react";

const CATEGORIES = [
  "All Categories",
  "Market Reports",
  "Area Reports",
  "Investment Themes",
  "Developer Analysis",
  "Infrastructure-led Opportunities",
  "Infrastructure Corridors",
  "Corridor Outlook",
  "Supply & Absorption",
  "Market Outlook",
  "Real Estate Insights",
];

const emptyForm = {
  title: "", category: "Real Estate Insights", date: "", author: "PlotJi Research", read_time: "5 min",
  hero_image: "", executive_summary: "", key_findings: "", sections: "", risks: "",
  conclusion: "", chart_label: "", chart_data: "", data_points: "", featured: false, published: true,
};

const sectionsToText = (sections) => (sections || []).map((s) => `${s.heading} | ${s.body}`).join("\n");
const textToSections = (text) => linesToArray(text).map((line) => {
  const idx = line.indexOf("|");
  if (idx === -1) return { heading: line.trim(), body: "" };
  return { heading: line.slice(0, idx).trim(), body: line.slice(idx + 1).trim() };
});

const dpToText = (dp) => (dp || []).map((d) => `${d.label}:${d.value}`).join("\n");
const textToDp = (text) => linesToArray(text).map((line) => {
  const idx = line.indexOf(":");
  if (idx === -1) return null;
  return { label: line.slice(0, idx).trim(), value: line.slice(idx + 1).trim() };
}).filter(Boolean);

export default function AdminResearch() {
  const isEmp = dataService.isEmployee();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  const load = useCallback(async () => {
    try {
      const res = await api.get("/research", { params: { include_unpublished: true } });
      setItems(res.data && res.data.length > 0 ? res.data : dataService.getResearch({ include_unpublished: true }));
    } catch (e) {
      setItems(dataService.getResearch({ include_unpublished: true }));
    }
  }, []);

  useEffect(() => {
    load();
    const handleSync = (e) => {
      if (e?.detail?.entity === "research" || e?.detail?.entity === "all" || e?.detail?.entity === "approvals") {
        load();
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, [load]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  
  const openEdit = (r) => {
    setEditing(r);
    setForm({
      title: r.title || "",
      category: r.category || "Real Estate Insights",
      date: r.date || "",
      author: r.author || "PlotJi Research",
      read_time: r.read_time || "5 min",
      hero_image: r.hero_image || "",
      executive_summary: r.executive_summary || "",
      key_findings: arrayToLines(r.key_findings),
      sections: sectionsToText(r.sections),
      risks: arrayToLines(r.risks),
      conclusion: r.conclusion || "",
      chart_label: r.chart_label || "",
      chart_data: arrayToPairs(r.chart_data),
      data_points: dpToText(r.data_points),
      featured: !!r.featured,
      published: r.published !== undefined ? !!r.published : true,
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.title.trim()) { toast.error("Title is required"); return; }
    setSaving(true);
    const generatedSlug = editing?.slug || slugify(form.title) || `res-${Date.now()}`;
    const payload = {
      ...(editing || {}),
      title: form.title,
      slug: generatedSlug,
      category: form.category,
      date: form.date || new Date().toISOString().split("T")[0],
      author: form.author,
      read_time: form.read_time,
      hero_image: form.hero_image,
      executive_summary: form.executive_summary,
      key_findings: linesToArray(form.key_findings),
      sections: textToSections(form.sections),
      risks: linesToArray(form.risks),
      conclusion: form.conclusion,
      chart_label: form.chart_label,
      chart_data: pairsToArray(form.chart_data),
      data_points: textToDp(form.data_points),
      featured: form.featured,
      published: isEmp ? false : form.published,
      approval_status: isEmp ? "pending" : (editing?.approval_status || "approved"),
    };

    try {
      if (editing) {
        await api.put(`/research/${editing.id}`, payload);
        dataService.updateResearch(editing.id, payload);
        toast.success(isEmp ? "Research report edits submitted for Admin approval!" : "Article updated live!");
      } else {
        await api.post("/research", payload);
        dataService.createResearch(payload);
        toast.success(isEmp ? "New research whitepaper submitted for Admin approval!" : "Article published live!");
      }
      setOpen(false);
      load();
    } catch (e) {
      if (editing) {
        dataService.updateResearch(editing.id, payload);
        toast.success(isEmp ? "Research report edits submitted for Admin approval!" : "Article updated live!");
      } else {
        dataService.createResearch(payload);
        toast.success(isEmp ? "New research whitepaper submitted for Admin approval!" : "Article published live!");
      }
      setOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (r, field) => {
    if (isEmp && field === "published") {
      toast.error("Employee cannot toggle live publishing. Admin approval is required.");
      return;
    }
    try {
      await api.patch(`/research/${r.id}/toggle`, null, { params: { field } });
      dataService.toggleResearch(r.id, field);
      load();
      toast.success(`Updated ${field}`);
    } catch (e) {
      dataService.toggleResearch(r.id, field);
      load();
    }
  };

  const remove = async (r) => {
    if (!window.confirm(`Delete article "${r.title}"?`)) return;
    try {
      await api.delete(`/research/${r.id}`);
      dataService.deleteResearch(r.id);
      toast.success("Article deleted");
      load();
    } catch (e) {
      dataService.deleteResearch(r.id);
      toast.success("Article deleted");
      load();
    }
  };

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const filteredItems = items.filter((r) => {
    if (search) {
      const q = search.toLowerCase();
      const matchTitle = (r.title || "").toLowerCase().includes(q);
      const matchSumm = (r.executive_summary || "").toLowerCase().includes(q);
      if (!matchTitle && !matchSumm) return false;
    }
    if (categoryFilter !== "All Categories") {
      if (r.category !== categoryFilter) return false;
    }
    return true;
  });

  return (
    <div data-testid="admin-research-page" className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0D233A]">
            Research & Whitepapers
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Publish thematic whitepapers, market comps, infrastructure studies & macroeconomic outlooks.
          </p>
        </div>
        <Button
          onClick={openCreate}
          data-testid="admin-research-add-button"
          className="bg-[#FF7A00] hover:bg-[#e56e00] text-white font-semibold cursor-pointer shadow-sm"
        >
          <Plus className="h-4 w-4 mr-1.5" /> New Whitepaper
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#E8E3DC] rounded-2xl p-4 flex flex-col sm:flex-row gap-3 shadow-2xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search whitepapers by title or summary keywords..."
            className="pl-10 h-10 rounded-xl bg-slate-50 border-slate-200"
          />
        </div>

        <div className="flex items-center gap-3">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-52 h-10 rounded-xl bg-slate-50 border-slate-200 text-xs font-medium">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {(search || categoryFilter !== "All Categories") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setSearch(""); setCategoryFilter("All Categories"); }}
              className="text-xs text-slate-500"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#E8E3DC] bg-white overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF8F5] border-b border-[#E8E3DC]">
              <tr>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-left">Whitepaper Title</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-left">Category</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-left">Date</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-center">Workflow</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-center">Featured</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-center">Published</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    No research reports match the search criteria.
                  </td>
                </tr>
              ) : (
                filteredItems.map((r) => {
                  const targetSlug = r.slug || slugify(r.title) || r.id;
                  const isPending = r.approval_status === "pending";
                  const isRejected = r.approval_status === "rejected";

                  return (
                    <tr key={r.id} className="hover:bg-slate-50/70 transition-colors" data-testid={`admin-research-row-${targetSlug}`}>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-[#0D233A] line-clamp-1">{r.title}</p>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{r.executive_summary}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="outline" className="text-xs bg-slate-50 font-medium">
                          {r.category}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{r.date || "Recent"}</td>
                      <td className="px-4 py-3.5 text-center">
                        {isPending ? (
                          <Badge className="bg-amber-100 text-amber-900 border-amber-300 font-semibold text-[11px] whitespace-nowrap">
                            Pending Approval
                          </Badge>
                        ) : isRejected ? (
                          <Badge className="bg-rose-100 text-rose-800 border-rose-300 font-semibold text-[11px] whitespace-nowrap" title={r.review_notes || ""}>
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
                          checked={!!r.featured}
                          onCheckedChange={() => toggle(r, "featured")}
                          data-testid={`admin-research-featured-${targetSlug}`}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <Switch
                          checked={r.published !== false && !isPending && !isRejected}
                          disabled={isEmp}
                          onCheckedChange={() => toggle(r, "published")}
                          data-testid={`admin-research-published-${targetSlug}`}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex justify-end items-center gap-1.5">
                          {!isEmp && isPending && (
                            <Button
                              size="sm"
                              onClick={() => {
                                dataService.approveItem("research", r.id);
                                load();
                                toast.success(`Approved report "${r.title}" live!`);
                              }}
                              className="h-8 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg"
                              title="Directly Approve & Publish Live"
                            >
                              Approve
                            </Button>
                          )}
                          <a
                            href={`/research/${targetSlug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-[#FF7A00]/10 text-slate-600 hover:text-[#FF7A00] transition-colors"
                            title="View Live Research Article"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(r)}
                            className="h-8 w-8 rounded-lg text-slate-600 hover:text-[#0D233A] hover:bg-slate-100"
                            data-testid={`admin-research-edit-${targetSlug}`}
                            title="Edit Whitepaper"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(r)}
                            className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                            data-testid={`admin-research-delete-${targetSlug}`}
                            title="Delete Whitepaper"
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
                ? `Edit Whitepaper: ${editing.title}`
                : isEmp
                ? "Submit Research Whitepaper for Admin Approval"
                : "New Research Whitepaper"}
            </DialogTitle>
            <DialogDescription>
              {isEmp
                ? "As Employee, your research paper will be reviewed by Admin before publishing live."
                : "Structured editorial content — maps directly to live publication layout."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid sm:grid-cols-2 gap-4 mt-2">
            <TextField label="Title *" value={form.title} onChange={set("title")} testId="admin-research-title-input" span={2} />
            <F label="Category">
              <Select value={form.category} onValueChange={set("category")}>
                <SelectTrigger data-testid="admin-research-category-select" className="h-10 rounded-lg"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.filter((c) => c !== "All Categories").map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </F>
            <TextField label="Date (YYYY-MM-DD)" value={form.date} onChange={set("date")} testId="admin-research-date-input" placeholder="2025-01-15" />
            <TextField label="Author" value={form.author} onChange={set("author")} />
            <TextField label="Read Time" value={form.read_time} onChange={set("read_time")} placeholder="e.g. 6 min read" />
            <TextField label="Hero Image URL" value={form.hero_image} onChange={set("hero_image")} span={2} placeholder="https://…" />
            <AreaField label="Executive Summary" value={form.executive_summary} onChange={set("executive_summary")} rows={3} />
            <AreaField label="Key Findings (one per line)" value={form.key_findings} onChange={set("key_findings")} rows={3} />
            <AreaField label="Sections (Heading | Body per line)" value={form.sections} onChange={set("sections")} rows={4} />
            <AreaField label="Risks & Caveats (one per line)" value={form.risks} onChange={set("risks")} rows={2} />
            <AreaField label="Conclusion / Recommendation" value={form.conclusion} onChange={set("conclusion")} rows={2} />
            <TextField label="Chart Label" value={form.chart_label} onChange={set("chart_label")} placeholder="e.g. 5-Yr Price Appreciation (%)" />
            <AreaField label="Chart Data (label:value per line)" value={form.chart_data} onChange={set("chart_data")} rows={2} />
            <AreaField label="Key Metrics (label:value per line)" value={form.data_points} onChange={set("data_points")} rows={2} />

            <div className="flex items-center gap-6 sm:col-span-2 pt-2 border-t">
              <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <Switch checked={form.featured} onCheckedChange={set("featured")} data-testid="admin-research-form-featured" />
                <span>Featured Whitepaper</span>
              </label>
              <label className={`flex items-center gap-2 text-sm font-semibold ${isEmp ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}>
                <Switch
                  checked={isEmp ? false : form.published}
                  disabled={isEmp}
                  onCheckedChange={set("published")}
                  data-testid="admin-research-form-published"
                />
                <span>{isEmp ? "Published Live (Requires Admin Approval)" : "Published Live"}</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <Button variant="outline" onClick={() => setOpen(false)} data-testid="admin-research-cancel-button">
              Cancel
            </Button>
            <Button onClick={save} disabled={saving} className="bg-[#0D233A] hover:bg-[#16385a] text-white font-semibold" data-testid="admin-research-save-button">
              {saving
                ? "Saving…"
                : isEmp
                ? "Submit for Admin Approval"
                : editing
                ? "Save Changes"
                : "Save Whitepaper"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
