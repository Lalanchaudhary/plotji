import { api } from "./api";

const STORAGE_KEY = "plotji_enquiries";

const DEFAULT_SAMPLE_LEADS = [
  {
    id: "enq-1",
    name: "Rajesh Sharma",
    phone: "+91 98290 12345",
    email: "rajesh.sharma@example.com",
    category: "Site Visit: 150 sq.yd Plot, Jagatpura Approved Scheme",
    budget: "₹50 L – ₹1 Cr",
    message: "Interested in evaluating plot #42 for construction in 2026. Please arrange a morning site visit.",
    status: "new",
    source_page: "/opportunities/plot-150-jagatpura-corner",
    created_at: "Today, 11:30 AM",
  },
  {
    id: "enq-2",
    name: "Vikram Singhania",
    phone: "+91 99887 76655",
    email: "vikram@singhaniagroup.in",
    category: "Home Loan: New Home Loan",
    budget: "Above ₹2 Cr",
    message: "Estimated eligibility ₹48,00,000 calculated for villa construction. Need best interest rate comparison.",
    status: "new",
    source_page: "/loan",
    created_at: "Today, 10:15 AM",
  },
  {
    id: "enq-3",
    name: "Pooja Khandelwal",
    phone: "+91 94140 55443",
    email: "pooja.k@gmail.com",
    category: "Commercial: C-Scheme High-Street Unit",
    budget: "₹2–3 Cr",
    message: "Looking for pre-leased commercial asset with 7%+ yield.",
    status: "contacted",
    source_page: "/invest",
    created_at: "Yesterday",
  },
  {
    id: "enq-4",
    name: "Anil Choudhary",
    phone: "+91 98281 99887",
    email: "anil.choudhary@outlook.com",
    category: "Land Parcel: Ajmer Road Expressway",
    budget: "Above ₹3 Cr",
    message: "Interested in 500 sq.yd plotted layout for long term investment.",
    status: "closed",
    source_page: "/opportunities",
    created_at: "2 days ago",
  },
];

// Deduplicate an array of leads based on phone, name, category, and message
export function deduplicateLeads(leads) {
  if (!Array.isArray(leads)) return [];
  const seenFingerprints = new Set();
  const seenIds = new Set();
  const result = [];

  for (const lead of leads) {
    if (!lead) continue;

    // Direct ID check
    if (lead.id) {
      if (seenIds.has(lead.id)) continue;
      seenIds.add(lead.id);
    }
    if (lead.backend_id) {
      if (seenIds.has(lead.backend_id)) continue;
      seenIds.add(lead.backend_id);
    }

    // Normalized content fingerprint
    const normPhone = (lead.phone || "").replace(/\D/g, "").slice(-10);
    const normName = (lead.name || "").trim().toLowerCase();
    const normCategory = (lead.category || "").trim().toLowerCase();
    const normMessage = (lead.message || "").trim().slice(0, 40).toLowerCase();

    // Fingerprint: only build if we have at least phone or name+category
    if (normPhone || (normName && normCategory)) {
      const fingerprint = `${normPhone}_${normName}_${normCategory}_${normMessage}`;
      if (seenFingerprints.has(fingerprint)) {
        continue; // duplicate, skip!
      }
      seenFingerprints.add(fingerprint);
    }

    result.push(lead);
  }

  return result;
}

// Helper to get local leads with automatic deduplication & self-healing cleanup
export function getLocalLeads() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const deduped = deduplicateLeads(parsed);
    // If duplicates were pruned, sync back immediately to clean localStorage
    if (deduped.length !== parsed.length) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(deduped));
      } catch (err) {}
    }
    return deduped;
  } catch (e) {
    return [];
  }
}

// Helper to save local leads
export function saveLocalLeads(leads) {
  try {
    const cleanLeads = deduplicateLeads(leads);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanLeads));
  } catch (e) {
    console.error("Could not save to localStorage", e);
  }
}

// In-memory debounce cache to block rapid double-click submissions
const recentSubmissions = new Map();

// Submit a new lead with zero-failure dual persistence & strict deduplication
export async function submitLead(payload) {
  const normPhone = (payload.phone || "").replace(/\D/g, "").slice(-10);
  const normName = (payload.name || "").trim().toLowerCase();
  const normCategory = (payload.category || "").trim().toLowerCase();
  const dedupKey = `${normPhone}_${normName}_${normCategory}`;

  const now = Date.now();
  const lastTime = recentSubmissions.get(dedupKey);

  // If identical lead was submitted within the last 8 seconds, treat as duplicate and return existing
  if (lastTime && now - lastTime < 8000) {
    const existing = getLocalLeads().find((l) => {
      const lp = (l.phone || "").replace(/\D/g, "").slice(-10);
      const ln = (l.name || "").trim().toLowerCase();
      const lc = (l.category || "").trim().toLowerCase();
      return lp === normPhone && ln === normName && lc === normCategory;
    });
    if (existing) return existing;
  }
  recentSubmissions.set(dedupKey, now);

  const newLead = {
    id: `lead_${now}_${Math.random().toString(36).substr(2, 5)}`,
    name: payload.name || "Anonymous",
    phone: payload.phone || "",
    email: payload.email || "",
    category: payload.category || "General Inquiry",
    budget: payload.budget || "",
    message: payload.message || "",
    source_page: payload.source_page || (typeof window !== "undefined" ? window.location.pathname : ""),
    status: "new",
    created_at: new Date().toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
  };

  // 1. Immediately write to localStorage so the lead is NEVER lost
  const current = getLocalLeads();
  // Filter out any identical entry within the last few minutes
  const filteredCurrent = current.filter((l) => {
    const lp = (l.phone || "").replace(/\D/g, "").slice(-10);
    const ln = (l.name || "").trim().toLowerCase();
    const lc = (l.category || "").trim().toLowerCase();
    return !(normPhone && lp === normPhone && ln === normName && lc === normCategory);
  });
  const updated = [newLead, ...filteredCurrent];
  saveLocalLeads(updated);

  // 2. Dispatch custom event so any open Admin tabs or components instantly refresh
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("plotji_new_lead"));
  }

  // 3. Post to backend API
  try {
    const res = await api.post("/enquiries", {
      name: newLead.name,
      phone: newLead.phone,
      email: newLead.email || "",
      category: newLead.category,
      budget: newLead.budget,
      message: newLead.message,
      source_page: newLead.source_page,
    });
    if (res?.data?.id && res.data.id !== newLead.id) {
      newLead.backend_id = res.data.id;
      const latest = getLocalLeads().map((l) => (l.id === newLead.id ? { ...l, backend_id: res.data.id } : l));
      saveLocalLeads(latest);
    }
    return newLead;
  } catch (err) {
    // If backend actively rejected the lead (e.g. 400 Bad Request, 429 Rate Limit, or 503 DB unavailable):
    if (err.response) {
      // Roll back the optimistic local lead since server rejected/failed persistence
      const rolledBack = getLocalLeads().filter((l) => l.id !== newLead.id);
      saveLocalLeads(rolledBack);
      const detail = err.response.data?.detail || "Could not save your inquiry. Please try again.";
      throw new Error(detail);
    }
    // Only if network is offline (!err.response in local development), retain local copy
    console.warn("Backend offline; inquiry stored in local browser store:", err);
    return newLead;
  }
}

// Fetch all leads (combines backend DB + localStorage + sample defaults)
export async function fetchAllLeads() {
  const local = getLocalLeads();
  let serverLeads = [];

  try {
    const res = await api.get("/enquiries");
    if (Array.isArray(res?.data) && res.data.length > 0) {
      serverLeads = res.data.map((d) => ({
        id: d.id,
        name: d.name,
        phone: d.phone || "",
        email: d.email || "",
        category: d.category || "General Inquiry",
        budget: d.budget || "",
        message: d.message || "",
        status: d.status || "new",
        source_page: d.source_page || "",
        created_at: d.created_at
          ? new Date(d.created_at).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })
          : "Recently",
      }));
    }
  } catch (e) {
    // Backend unreachable, local leads will be used
  }

  // Combine and deduplicate
  const combined = [...local];

  for (const s of serverLeads) {
    const sPhone = (s.phone || "").replace(/\D/g, "").slice(-10);
    const sName = (s.name || "").trim().toLowerCase();
    const sCat = (s.category || "").trim().toLowerCase();

    const existsInLocal = combined.some(
      (l) =>
        l.id === s.id ||
        l.backend_id === s.id ||
        (sPhone && (l.phone || "").replace(/\D/g, "").slice(-10) === sPhone && (l.name || "").trim().toLowerCase() === sName && (l.category || "").trim().toLowerCase() === sCat)
    );

    if (!existsInLocal) {
      combined.push(s);
    }
  }

  const deduped = deduplicateLeads(combined);

  // If no leads exist at all, populate default samples
  if (deduped.length === 0) {
    return DEFAULT_SAMPLE_LEADS;
  }

  return deduped;
}

// Update lead status
export async function updateLeadStatus(id, newStatus) {
  // Update local
  const current = getLocalLeads();
  const updated = current.map((l) =>
    l.id === id || l.backend_id === id ? { ...l, status: newStatus } : l
  );
  saveLocalLeads(updated);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("plotji_new_lead"));
    window.dispatchEvent(
      new CustomEvent("plotji_data_updated", { detail: { entity: "enquiries" } })
    );
  }

  // Update backend
  try {
    await api.patch(`/enquiries/${id}/status`, { status: newStatus });
  } catch (e) {
    // Ignore backend error
  }
}

// Delete lead
export async function deleteLead(id) {
  // Remove local
  const current = getLocalLeads();
  const updated = current.filter((l) => l.id !== id && l.backend_id !== id);
  saveLocalLeads(updated);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("plotji_new_lead"));
    window.dispatchEvent(
      new CustomEvent("plotji_data_updated", { detail: { entity: "enquiries" } })
    );
  }

  // Delete from backend
  try {
    await api.delete(`/enquiries/${id}`);
  } catch (e) {
    // Ignore backend error
  }
}
