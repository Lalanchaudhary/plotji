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
import { StatusBadge } from "@/components/Shared";
import { TextField, AreaField, linesToArray, arrayToLines, F } from "@/pages/admin/adminUtils";
import { Plus, Pencil, Trash2, ExternalLink, Search } from "lucide-react";

const emptyForm = {
  name: "", project_type: "Road", location: "", status: "Planned", expected_completion: "",
  description: "", areas_affected: "", connectivity_impact: "", demand_impact: "",
  real_estate_impact: "", plotji_assessment: "", impact_level: "Medium", featured: false, published: true,
};

export default function AdminInfrastructure() {
  const isEmp = dataService.isEmployee();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const load = useCallback(async () => {
    try {
      const res = await api.get("/infrastructure", { params: { include_unpublished: true } });
      setItems(res.data && res.data.length > 0 ? res.data : dataService.getInfrastructure({ include_unpublished: true }));
    } catch (e) {
      setItems(dataService.getInfrastructure({ include_unpublished: true }));
    }
  }, []);

  useEffect(() => {
    load();
    const handleSync = (e) => {
      if (e?.detail?.entity === "infrastructure" || e?.detail?.entity === "all" || e?.detail?.entity === "approvals") {
        load();
      }
    };
    window.addEventListener("plotji_data_updated", handleSync);
    return () => window.removeEventListener("plotji_data_updated", handleSync);
  }, [load]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  
  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || "",
      project_type: p.project_type || "Road",
      location: p.location || "",
      status: p.status || "Planned",
      expected_completion: p.expected_completion || "",
      description: p.description || "",
      areas_affected: arrayToLines(p.areas_affected),
      connectivity_impact: p.connectivity_impact || "",
      demand_impact: p.demand_impact || "",
      real_estate_impact: p.real_estate_impact || "",
      plotji_assessment: p.plotji_assessment || "",
      impact_level: p.impact_level || "Medium",
      featured: !!p.featured,
      published: p.published !== undefined ? !!p.published : true,
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) { toast.error("Project name is required"); return; }
    setSaving(true);
    const generatedSlug = editing?.slug || slugify(form.name) || `infra-${Date.now()}`;
    const payload = {
      ...(editing || {}),
      ...form,
      slug: generatedSlug,
      areas_affected: linesToArray(form.areas_affected),
      published: isEmp ? false : form.published,
      approval_status: isEmp ? "pending" : (editing?.approval_status || "approved"),
    };

    try {
      if (editing) {
        await api.put(`/infrastructure/${editing.id}`, payload);
        dataService.updateInfrastructure(editing.id, payload);
        toast.success(isEmp ? "Infrastructure project edits submitted for Admin approval!" : "Infrastructure project updated live!");
      } else {
        await api.post("/infrastructure", payload);
        dataService.createInfrastructure(payload);
        toast.success(isEmp ? "New infrastructure project submitted for Admin approval!" : "Infrastructure project created and tracked!");
      }
      setOpen(false);
      load();
    } catch (e) {
      if (editing) {
        dataService.updateInfrastructure(editing.id, payload);
        toast.success(isEmp ? "Infrastructure project edits submitted for Admin approval!" : "Infrastructure project updated live!");
      } else {
        dataService.createInfrastructure(payload);
        toast.success(isEmp ? "New infrastructure project submitted for Admin approval!" : "Infrastructure project created and tracked!");
      }
      setOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (p, field) => {
    if (isEmp && field === "published") {
      toast.error("Employee cannot toggle live publishing. Admin approval is required.");
      return;
    }
    try {
      await api.patch(`/infrastructure/${p.id}/toggle`, null, { params: { field } });
      dataService.toggleInfrastructure(p.id, field);
      load();
      toast.success(`Updated ${field}`);
    } catch (e) {
      dataService.toggleInfrastructure(p.id, field);
      load();
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete project "${p.name}"?`)) return;
    try {
      await api.delete(`/infrastructure/${p.id}`);
      dataService.deleteInfrastructure(p.id);
      toast.success("Project deleted");
      load();
    } catch (e) {
      dataService.deleteInfrastructure(p.id);
      toast.success("Project deleted");
      load();
    }
  };

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const filteredItems = items.filter((p) => {
    if (search) {
      const q = search.toLowerCase();
      const matchName = (p.name || "").toLowerCase().includes(q);
      const matchLoc = (p.location || "").toLowerCase().includes(q);
      const matchDesc = (p.description || "").toLowerCase().includes(q);
      if (!matchName && !matchLoc && !matchDesc) return false;
    }
    if (typeFilter !== "all") {
      if ((p.project_type || "").toLowerCase() !== typeFilter.toLowerCase()) return false;
    }
    return true;
  });

  return (
    <div data-testid="admin-infrastructure-page" className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0D233A]">
            Infrastructure Projects
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track metro, ring roads, expressways, SEZs & assessed real estate demand catalysts.
          </p>
        </div>
        <Button
          onClick={openCreate}
          data-testid="admin-infra-add-button"
          className="bg-[#FF7A00] hover:bg-[#e56e00] text-white font-semibold cursor-pointer shadow-sm"
        >
          <Plus className="h-4 w-4 mr-1.5" /> Add Project
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#E8E3DC] rounded-2xl p-4 flex flex-col sm:flex-row gap-3 shadow-2xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by name, location, or impact keywords..."
            className="pl-10 h-10 rounded-xl bg-slate-50 border-slate-200"
          />
        </div>

        <div className="flex items-center gap-3">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-44 h-10 rounded-xl bg-slate-50 border-slate-200 text-xs font-medium">
              <SelectValue placeholder="All Project Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Project Types</SelectItem>
              <SelectItem value="Metro">Metro</SelectItem>
              <SelectItem value="Highway">Highway</SelectItem>
              <SelectItem value="Road">Road</SelectItem>
              <SelectItem value="Airport">Airport</SelectItem>
              <SelectItem value="Industrial Park">Industrial Park</SelectItem>
              <SelectItem value="SEZ / Business District">SEZ / Business District</SelectItem>
            </SelectContent>
          </Select>

          {(search || typeFilter !== "all") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setSearch(""); setTypeFilter("all"); }}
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
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-left">Project Name</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-left">Type</th>
                <th className="px-4 py-3.5 text-xs uppercase tracking-wider text-[#64748B] font-semibold text-left">Status</th>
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
                    No infrastructure projects found.
                  </td>
                </tr>
              ) : (
                filteredItems.map((p) => {
                  const targetSlug = p.slug || slugify(p.name) || p.id;
                  const isPending = p.approval_status === "pending";
                  const isRejected = p.approval_status === "rejected";

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors" data-testid={`admin-infra-row-${targetSlug}`}>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-[#0D233A] line-clamp-1">{p.name}</p>
                        <p className="text-xs text-slate-500">{p.location}</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        <Badge variant="outline" className="text-xs bg-slate-50 font-medium">
                          {p.project_type}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge value={p.status} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {isPending ? (
                          <Badge className="bg-amber-100 text-amber-900 border-amber-300 font-semibold text-[11px] whitespace-nowrap">
                            Pending Approval
                          </Badge>
                        ) : isRejected ? (
                          <Badge className="bg-rose-100 text-rose-800 border-rose-300 font-semibold text-[11px] whitespace-nowrap" title={p.review_notes || ""}>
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
                          checked={!!p.featured}
                          onCheckedChange={() => toggle(p, "featured")}
                          data-testid={`admin-infra-featured-${targetSlug}`}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <Switch
                          checked={p.published !== false && !isPending && !isRejected}
                          disabled={isEmp}
                          onCheckedChange={() => toggle(p, "published")}
                          data-testid={`admin-infra-published-${targetSlug}`}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex justify-end items-center gap-1.5">
                          {!isEmp && isPending && (
                            <Button
                              size="sm"
                              onClick={() => {
                                dataService.approveItem("infrastructure", p.id);
                                load();
                                toast.success(`Approved project "${p.name}" live!`);
                              }}
                              className="h-8 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg"
                              title="Directly Approve & Publish Live"
                            >
                              Approve
                            </Button>
                          )}
                          <a
                            href={`/infrastructure/${targetSlug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-[#FF7A00]/10 text-slate-600 hover:text-[#FF7A00] transition-colors"
                            title="View Live Infrastructure Page"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(p)}
                            className="h-8 w-8 rounded-lg text-slate-600 hover:text-[#0D233A] hover:bg-slate-100"
                            data-testid={`admin-infra-edit-${targetSlug}`}
                            title="Edit Project"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(p)}
                            className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                            data-testid={`admin-infra-delete-${targetSlug}`}
                            title="Delete Project"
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
                ? `Edit: ${editing.name}`
                : isEmp
                ? "Submit Infrastructure Project for Admin Approval"
                : "Add Infrastructure Project"}
            </DialogTitle>
            <DialogDescription>
              {isEmp
                ? "As Employee, your project submission will be vetted by the Admin before publishing live."
                : "Changes reflect immediately on the tracker and area dossiers."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid sm:grid-cols-2 gap-4 mt-2">
            <TextField label="Project name *" value={form.name} onChange={set("name")} testId="admin-infra-name-input" span={2} />
            <F label="Type">
              <Select value={form.project_type} onValueChange={set("project_type")}>
                <SelectTrigger data-testid="admin-infra-type-select" className="h-10 rounded-lg"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Road", "Highway", "Metro", "Airport", "Industrial Park", "SEZ / Business District", "Commercial", "Education", "Hospital", "Government"].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </F>
            <F label="Status">
              <Select value={form.status} onValueChange={set("status")}>
                <SelectTrigger data-testid="admin-infra-status-select" className="h-10 rounded-lg"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Planned", "Approved", "In Progress", "Operational"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </F>
            <TextField label="Location" value={form.location} onChange={set("location")} testId="admin-infra-location-input" span={2} />
            <TextField label="Expected completion" value={form.expected_completion} onChange={set("expected_completion")} placeholder="e.g. 2027 (phased)" />
            <F label="Impact Level">
              <Select value={form.impact_level} onValueChange={set("impact_level")}>
                <SelectTrigger className="h-10 rounded-lg"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Transformational", "High", "Medium", "Local"].map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </F>
            <AreaField label="Description" value={form.description} onChange={set("description")} testId="admin-infra-desc-input" rows={3} />
            <AreaField label="Areas affected (one per line)" value={form.areas_affected} onChange={set("areas_affected")} testId="admin-infra-areas-input" rows={2} />
            <AreaField label="Connectivity impact" value={form.connectivity_impact} onChange={set("connectivity_impact")} rows={2} />
            <AreaField label="Demand impact" value={form.demand_impact} onChange={set("demand_impact")} rows={2} />
            <AreaField label="Real-estate impact" value={form.real_estate_impact} onChange={set("real_estate_impact")} rows={2} />
            <AreaField label="PlotJi assessment" value={form.plotji_assessment} onChange={set("plotji_assessment")} rows={2} />

            <div className="flex items-center gap-6 sm:col-span-2 pt-2 border-t">
              <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <Switch checked={form.featured} onCheckedChange={set("featured")} data-testid="admin-infra-form-featured" />
                <span>Featured Project</span>
              </label>
              <label className={`flex items-center gap-2 text-sm font-semibold ${isEmp ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}>
                <Switch
                  checked={isEmp ? false : form.published}
                  disabled={isEmp}
                  onCheckedChange={set("published")}
                  data-testid="admin-infra-form-published"
                />
                <span>{isEmp ? "Published Live (Requires Admin Approval)" : "Published Live"}</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <Button variant="outline" onClick={() => setOpen(false)} data-testid="admin-infra-cancel-button">
              Cancel
            </Button>
            <Button onClick={save} disabled={saving} className="bg-[#0D233A] hover:bg-[#16385a] text-white font-semibold" data-testid="admin-infra-save-button">
              {saving
                ? "Saving…"
                : isEmp
                ? "Submit for Admin Approval"
                : editing
                ? "Save Changes"
                : "Save Project"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
