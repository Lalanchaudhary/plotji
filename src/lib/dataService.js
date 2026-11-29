import {
  MOCK_PROPERTIES,
  MOCK_AREAS,
  MOCK_REVIEWS,
  MOCK_RESEARCH,
  MOCK_APARTMENTS,
} from "@/data/mockData";
import { getLocalLeads } from "./leadService";

// Default infrastructure records based on Jaipur's primary catalysts
export const DEFAULT_INFRASTRUCTURE = [
  {
    id: "infra-1",
    slug: "jaipur-metro-phase-2",
    name: "Jaipur Metro Phase 2 (Sitapura–Ambabari Corridor)",
    project_type: "Metro",
    location: "Sitapura to Ambabari via Tonk Road",
    status: "Approved",
    expected_completion: "2028 (phased)",
    description:
      "The proposed ~23 km north-south metro corridor connects Sitapura's industrial belt to Ambabari through Tonk Road, passing the airport influence zone. DPR approvals have progressed and land-marking activity has begun on sections of the alignment.",
    areas_affected: ["Sitapura", "Sanganer", "Jagatpura (western edge)", "Tonk Road corridor"],
    connectivity_impact:
      "Converts a 45-60 minute peak commute across the city into a predictable ~35 minute metro ride; directly links South Jaipur's employment belt to the city core.",
    demand_impact:
      "Metro-adjacent housing within 1-1.5 km of stations typically sees a demand re-rating: broader tenant pools, faster absorption and improved price discovery.",
    real_estate_impact:
      "We estimate delivered metro access is worth a 10-18% locational premium for well-positioned residential stock, based on comparable Indian metro corridors.",
    plotji_assessment:
      "The single most important infrastructure catalyst for South Jaipur. Our base case builds in delivery risk — timelines in Indian metro projects slip — but the direction is unambiguous. Positions along the alignment bought before construction visibly starts carry the best risk-reward.",
    impact_level: "Transformational",
    featured: true,
    published: true,
    approval_status: "approved",
    submitted_by: "Admin",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "infra-2",
    slug: "jaipur-ring-road-southern",
    name: "Jaipur Ring Road (Southern Corridor)",
    project_type: "Highway",
    location: "Ajmer Road to Agra Road via Tonk Road interchange",
    status: "Operational",
    expected_completion: "Operational (interchange upgrades ongoing)",
    description:
      "The 47 km southern ring road decongests city arterials by routing through-traffic around Jaipur. The Tonk Road interchange sits close to the Sitapura-Jagatpura belt, cutting access times to Ajmer Road and Agra Road corridors.",
    areas_affected: ["Jagatpura", "Sitapura", "Sanganer", "Mahal Road (Jagatpura Extension)"],
    connectivity_impact:
      "Direct high-speed access from South Jaipur to both western (Ajmer Road) and eastern (Agra Road) growth corridors without crossing the city.",
    demand_impact:
      "Improves logistics viability for Sitapura industry and widens the residential catchment that considers South Jaipur accessible.",
    real_estate_impact:
      "Already partially priced in; incremental upside now comes from interchange-adjacent commercial and warehousing land.",
    plotji_assessment:
      "A delivered asset rather than a promise — which is precisely its value. The ring road underwrites South Jaipur's long-term case even if other projects slip.",
    impact_level: "High",
    featured: true,
    published: true,
    approval_status: "approved",
    submitted_by: "Admin",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "infra-3",
    slug: "jaipur-airport-expansion",
    name: "Jaipur International Airport Expansion",
    project_type: "Airport",
    location: "Sanganer",
    status: "In Progress",
    expected_completion: "2026-2027 (terminal capacity works)",
    description:
      "Under its long-term concession, the airport operator is expanding terminal capacity, upgrading passenger infrastructure and adding international connections. Passenger traffic has recovered well beyond pre-2020 levels.",
    areas_affected: ["Sanganer", "Jagatpura", "Malviya Nagar", "Tonk Road corridor"],
    connectivity_impact:
      "More direct flights improve Jaipur's business connectivity, supporting corporate and hospitality demand across South Jaipur.",
    demand_impact:
      "Airport-linked employment (crew, logistics, hospitality) adds a steady tenant base within a 5-6 km radius.",
    real_estate_impact:
      "Supports rental demand and commercial viability in Sanganer and the airport-facing edge of Jagatpura; noise-corridor pockets remain discounted.",
    plotji_assessment:
      "A quiet compounder. Airport expansions rarely create overnight jumps, but they steadily deepen demand. We treat it as supporting evidence, not a standalone thesis.",
    impact_level: "Medium",
    featured: false,
    published: true,
    approval_status: "approved",
    submitted_by: "Admin",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "infra-4",
    slug: "riico-epip-sitapura-expansion",
    name: "RIICO EPIP Sitapura — IT & Industrial Expansion",
    project_type: "Industrial Park",
    location: "Sitapura",
    status: "In Progress",
    expected_completion: "Ongoing (phased allotments)",
    description:
      "RIICO continues to allot and develop plots in the Export Promotion Industrial Park, including IT/ITES blocks, apparel units and gems & jewellery SEZ zones. New allotments keep adding employers to the belt.",
    areas_affected: ["Sitapura", "Jagatpura", "Sanganer"],
    connectivity_impact:
      "Concentrates employment at the southern anchor of Tonk Road, reinforcing the case for the metro terminal at Sitapura.",
    demand_impact:
      "Every new operational unit adds direct housing demand within a 4-5 km radius — the core driver of Jagatpura and Sitapura rentals.",
    real_estate_impact:
      "Structural support for rental yields; affordable and mid-segment housing near EPIP gates benefits most.",
    plotji_assessment:
      "The employment engine behind our South Jaipur coverage. As long as EPIP keeps absorbing units, the rental floor under this market keeps rising.",
    impact_level: "High",
    featured: true,
    published: true,
    approval_status: "approved",
    submitted_by: "Admin",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "infra-5",
    slug: "mahal-road-widening",
    name: "Mahal Road Widening & Drainage Works",
    project_type: "Road",
    location: "Jagatpura to Tonk Road",
    status: "Operational",
    expected_completion: "Completed (maintenance ongoing)",
    description:
      "The widening of Mahal Road to a divided carriageway with drainage transformed access into the Jagatpura Extension belt, unlocking plotted development along the corridor.",
    areas_affected: ["Mahal Road (Jagatpura Extension)", "Jagatpura"],
    connectivity_impact:
      "Cut Jagatpura-to-Tonk Road travel time roughly in half; enabled public transport routes into the extension.",
    demand_impact:
      "Directly triggered the plotted-scheme boom along the corridor; wide-road frontage plots re-rated fastest.",
    real_estate_impact:
      "A worked example of infrastructure-led appreciation — corridor plot prices rose ~58% over five years following the upgrade cycle.",
    plotji_assessment:
      "Already delivered and priced in substantially; we cite it as the template for what Metro Phase 2 could do at larger scale.",
    impact_level: "High",
    featured: false,
    published: true,
    approval_status: "approved",
    submitted_by: "Admin",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "infra-6",
    slug: "mahindra-world-city-jaipur",
    name: "Mahindra World City Jaipur (SEZ) — Continued Build-out",
    project_type: "SEZ / Business District",
    location: "Off Ajmer Road (~15 km from Jagatpura via Ring Road)",
    status: "Operational",
    expected_completion: "Ongoing build-out",
    description:
      "One of India's largest operational multi-product SEZs, hosting IT/ITES and manufacturing tenants. The Ring Road materially shortened its effective distance from South Jaipur.",
    areas_affected: ["Jagatpura", "Sitapura", "Ajmer Road corridor"],
    connectivity_impact:
      "Ring Road access puts MWC within a ~30-minute drive of the Jagatpura belt.",
    demand_impact:
      "White-collar SEZ employment adds a quality tenant segment to South Jaipur's rental pool.",
    real_estate_impact:
      "Broadens the employment thesis beyond Sitapura; supports premium rental stock demand in Jagatpura.",
    plotji_assessment:
      "An underappreciated demand source for South Jaipur housing now that the Ring Road links the two belts efficiently.",
    impact_level: "Medium",
    featured: false,
    published: true,
    approval_status: "approved",
    submitted_by: "Admin",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Storage keys
const KEYS = {
  PROPERTIES: "plotji_properties",
  APARTMENTS: "plotji_apartments",
  AREAS: "plotji_areas",
  INFRASTRUCTURE: "plotji_infrastructure",
  RESEARCH: "plotji_research",
  REVIEWS: "plotji_reviews",
  ROLE: "plotji_user_role",
};

// Helper: Slugify string
export function slugify(text) {
  if (!text) return "";
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Storage helpers
function getStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch (e) {
    console.error(`Error reading ${key} from storage:`, e);
    return fallback;
  }
}

function setStored(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Error saving ${key} to storage:`, e);
  }
}

// Event notification for two-way live reactivity
function notifyUpdate(entity, action, data) {
  try {
    window.dispatchEvent(
      new CustomEvent("plotji_data_updated", {
        detail: { entity, action, data, timestamp: Date.now() },
      })
    );
  } catch (e) {
    // ignore outside browser
  }
}

export const dataService = {
  // ================= ROLE MANAGEMENT =================
  getCurrentRole() {
    return (
      localStorage.getItem(KEYS.ROLE) ||
      sessionStorage.getItem(KEYS.ROLE) ||
      "admin"
    );
  },

  setCurrentRole(role) {
    localStorage.setItem(KEYS.ROLE, role);
    sessionStorage.setItem(KEYS.ROLE, role);
  },

  isAdmin() {
    return this.getCurrentRole() === "admin";
  },

  isEmployee() {
    return this.getCurrentRole() === "employee";
  },

  getApartments({ search, active_only = false } = {}) {
    let list = getStored(KEYS.APARTMENTS, MOCK_APARTMENTS);
    if (active_only) list = list.filter((apartment) => apartment.status === "Active");
    if (search) {
      const query = search.toLowerCase();
      list = list.filter((apartment) => (apartment.apartment_name || "").toLowerCase().includes(query));
    }
    return list;
  },

  createApartment(payload) {
    const now = new Date().toISOString();
    const id = `apt-${Date.now()}`;
    const apartment = { ...payload, id, _id: id, created_at: now, updated_at: now };
    setStored(KEYS.APARTMENTS, [apartment, ...this.getApartments()]);
    notifyUpdate("apartments", "create", apartment);
    return apartment;
  },

  updateApartment(id, payload) {
    let updatedItem = null;
    const list = this.getApartments().map((apartment) => {
      if (apartment.id === id) {
        updatedItem = { ...apartment, ...payload, id, updated_at: new Date().toISOString() };
        return updatedItem;
      }
      return apartment;
    });
    setStored(KEYS.APARTMENTS, list);
    notifyUpdate("apartments", "update", updatedItem);
    return updatedItem;
  },

  toggleApartmentStatus(id, status) {
    const updated = this.getApartments().map((apartment) =>
      apartment.id === id ? { ...apartment, status, updated_at: new Date().toISOString() } : apartment
    );
    setStored(KEYS.APARTMENTS, updated);
    notifyUpdate("apartments", "status", { id, status });
    return updated.find((apartment) => apartment.id === id);
  },

  deleteApartment(id) {
    const linked = this.getProperties({ include_unpublished: true }).some(
      (property) => property.details?.apartment_id === id
    );
    if (linked) throw new Error("Apartment is linked to one or more flats and cannot be deleted.");
    setStored(KEYS.APARTMENTS, this.getApartments().filter((apartment) => apartment.id !== id));
    notifyUpdate("apartments", "delete", { id });
    return true;
  },

  // ================= PROPERTIES =================
  getProperties({ search, property_type, purpose, locality, area_slug, min_price, max_price, min_area, max_area, include_unpublished, filter_approval } = {}) {
    let list = getStored(KEYS.PROPERTIES, MOCK_PROPERTIES).map((property) => {
      const apartment = this.getApartments().find((item) => item.id === property.details?.apartment_id);
      return property.property_type === "Flat" && apartment
        ? { ...property, apartment, address: apartment.full_address, latitude: apartment.latitude, longitude: apartment.longitude }
        : property;
    });
    if (!include_unpublished) {
      list = list.filter(
        (p) =>
          p.published !== false &&
          p.approval_status !== "pending" &&
          p.approval_status !== "rejected"
      );
    }
    if (filter_approval) {
      list = list.filter((p) => p.approval_status === filter_approval);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          (p.title && p.title.toLowerCase().includes(q)) ||
          (p.address && p.address.toLowerCase().includes(q)) ||
          (p.locality && p.locality.toLowerCase().includes(q))
      );
    }
    if (property_type && property_type !== "all") {
      list = list.filter((p) => p.property_type?.toLowerCase() === property_type.toLowerCase());
    }
    if (locality && locality !== "all") {
      list = list.filter((p) => (p.locality || "").toLowerCase() === locality.toLowerCase());
    } else if (area_slug && area_slug !== "all") {
      list = list.filter((p) => slugify(p.locality) === area_slug);
    }
    if (purpose && purpose !== "all") {
      list = list.filter((p) => p.purpose?.toLowerCase() === purpose.toLowerCase());
    }
    if (min_price) {
      list = list.filter((p) => Number(p.price) >= Number(min_price));
    }
    if (max_price) {
      list = list.filter((p) => Number(p.price) <= Number(max_price));
    }
    if (min_area) list = list.filter((p) => Number(p.area) >= Number(min_area));
    if (max_area) list = list.filter((p) => Number(p.area) <= Number(max_area));
    return list;
  },

  getPropertyBySlugOrId(slugOrId) {
    if (!slugOrId) return null;
    const clean = String(slugOrId).trim().toLowerCase();
    const list = this.getProperties({ include_unpublished: true });
    return (
      list.find((p) => p.slug === slugOrId || p.id === slugOrId) ||
      list.find((p) => p.slug?.toLowerCase() === clean || p.id?.toLowerCase() === clean) ||
      list.find((p) => slugify(p.title) === slugOrId || slugify(p.title)?.toLowerCase() === clean) ||
      null
    );
  },

  createProperty(payload) {
    const list = getStored(KEYS.PROPERTIES, MOCK_PROPERTIES);
    const newId = payload.id || `prop-${Date.now()}`;
    const generatedSlug = payload.slug || slugify(payload.title) || newId;
    const role = this.getCurrentRole();
    const isEmp = role === "employee";
    const legalStatus = payload.legal_status || (!["approved", "pending", "rejected"].includes(payload.approval_status) ? payload.approval_status : "JDA Approved");

    const newProp = {
      ...payload,
      id: newId,
      slug: generatedSlug,
      legal_status: legalStatus,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      submitted_by: isEmp ? "Employee" : "Admin",
      submitted_at: new Date().toISOString(),
      approval_status: isEmp ? "pending" : (["pending", "rejected", "approved"].includes(payload.approval_status) ? payload.approval_status : "approved"),
      published: isEmp ? false : (payload.published !== undefined ? payload.published : true),
    };
    const updated = [newProp, ...list];
    setStored(KEYS.PROPERTIES, updated);
    notifyUpdate("properties", "create", newProp);
    if (isEmp) notifyUpdate("approvals", "pending_new", newProp);
    return newProp;
  },

  updateProperty(id, payload) {
    const list = getStored(KEYS.PROPERTIES, MOCK_PROPERTIES);
    const role = this.getCurrentRole();
    const isEmp = role === "employee";
    let updatedItem = null;

    const updated = list.map((p) => {
      if (p.id === id || p.slug === id) {
        const legalStatus = payload.legal_status || (!["approved", "pending", "rejected"].includes(payload.approval_status) ? payload.approval_status : (p.legal_status || p.approval_status || "JDA Approved"));
        updatedItem = {
          ...p,
          ...payload,
          id: p.id,
          legal_status: legalStatus,
          slug: payload.slug || p.slug || slugify(payload.title || p.title),
          updated_at: new Date().toISOString(),
          submitted_by: isEmp ? "Employee" : (p.submitted_by || "Admin"),
          approval_status: isEmp ? "pending" : (["pending", "rejected", "approved"].includes(payload.approval_status) ? payload.approval_status : (p.approval_status || "approved")),
          published: isEmp ? false : (payload.published !== undefined ? payload.published : p.published),
        };
        return updatedItem;
      }
      return p;
    });
    setStored(KEYS.PROPERTIES, updated);
    notifyUpdate("properties", "update", updatedItem);
    if (isEmp) notifyUpdate("approvals", "pending_new", updatedItem);
    return updatedItem;
  },

  toggleProperty(id, field) {
    const list = getStored(KEYS.PROPERTIES, MOCK_PROPERTIES);
    let updatedItem = null;
    const updated = list.map((p) => {
      if (p.id === id || p.slug === id) {
        updatedItem = { ...p, [field]: !p[field], updated_at: new Date().toISOString() };
        return updatedItem;
      }
      return p;
    });
    setStored(KEYS.PROPERTIES, updated);
    notifyUpdate("properties", "toggle", updatedItem);
    return updatedItem;
  },

  setPropertyPublished(id, published) {
    return this.updateProperty(id, { published });
  },

  setPropertyStatus(id, status) {
    return this.updateProperty(id, { status });
  },

  deleteProperty(id) {
    const list = getStored(KEYS.PROPERTIES, MOCK_PROPERTIES);
    const filtered = list.filter((p) => p.id !== id && p.slug !== id);
    setStored(KEYS.PROPERTIES, filtered);
    notifyUpdate("properties", "delete", { id });
    return true;
  },

  // ================= AREAS =================
  getAreas({ search, include_unpublished, filter_approval } = {}) {
    let list = getStored(KEYS.AREAS, MOCK_AREAS);
    if (!include_unpublished) {
      list = list.filter(
        (a) =>
          a.published !== false &&
          a.approval_status !== "pending" &&
          a.approval_status !== "rejected"
      );
    }
    if (filter_approval) {
      list = list.filter((a) => a.approval_status === filter_approval);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          (a.name && a.name.toLowerCase().includes(q)) ||
          (a.tagline && a.tagline.toLowerCase().includes(q)) ||
          (a.city && a.city.toLowerCase().includes(q))
      );
    }
    return list;
  },

  getAreaBySlugOrId(slugOrId) {
    if (!slugOrId) return null;
    const list = getStored(KEYS.AREAS, MOCK_AREAS);
    return (
      list.find((a) => a.slug === slugOrId || a.id === slugOrId) ||
      list.find((a) => slugify(a.name) === slugOrId) ||
      null
    );
  },

  createArea(payload) {
    const list = getStored(KEYS.AREAS, MOCK_AREAS);
    const newId = payload.id || `area-${Date.now()}`;
    const generatedSlug = payload.slug || slugify(payload.name) || newId;
    const role = this.getCurrentRole();
    const isEmp = role === "employee";

    const newArea = {
      ...payload,
      id: newId,
      slug: generatedSlug,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      submitted_by: isEmp ? "Employee" : "Admin",
      submitted_at: new Date().toISOString(),
      approval_status: isEmp ? "pending" : (payload.approval_status || "approved"),
      published: isEmp ? false : (payload.published !== undefined ? payload.published : true),
    };
    const updated = [newArea, ...list];
    setStored(KEYS.AREAS, updated);
    notifyUpdate("areas", "create", newArea);
    if (isEmp) notifyUpdate("approvals", "pending_new", newArea);
    return newArea;
  },

  updateArea(id, payload) {
    const list = getStored(KEYS.AREAS, MOCK_AREAS);
    const role = this.getCurrentRole();
    const isEmp = role === "employee";
    let updatedItem = null;

    const updated = list.map((a) => {
      if (a.id === id || a.slug === id) {
        updatedItem = {
          ...a,
          ...payload,
          id: a.id,
          slug: payload.slug || a.slug || slugify(payload.name || a.name),
          updated_at: new Date().toISOString(),
          submitted_by: isEmp ? "Employee" : (a.submitted_by || "Admin"),
          approval_status: isEmp ? "pending" : (payload.approval_status || a.approval_status || "approved"),
          published: isEmp ? false : (payload.published !== undefined ? payload.published : a.published),
        };
        return updatedItem;
      }
      return a;
    });
    setStored(KEYS.AREAS, updated);
    notifyUpdate("areas", "update", updatedItem);
    if (isEmp) notifyUpdate("approvals", "pending_new", updatedItem);
    return updatedItem;
  },

  toggleArea(id, field) {
    const list = getStored(KEYS.AREAS, MOCK_AREAS);
    let updatedItem = null;
    const updated = list.map((a) => {
      if (a.id === id || a.slug === id) {
        updatedItem = { ...a, [field]: !a[field], updated_at: new Date().toISOString() };
        return updatedItem;
      }
      return p;
    });
    setStored(KEYS.AREAS, updated);
    notifyUpdate("areas", "toggle", updatedItem);
    return updatedItem;
  },

  deleteArea(id) {
    const list = getStored(KEYS.AREAS, MOCK_AREAS);
    const filtered = list.filter((a) => a.id !== id && a.slug !== id);
    setStored(KEYS.AREAS, filtered);
    notifyUpdate("areas", "delete", { id });
    return true;
  },

  // ================= INFRASTRUCTURE =================
  getInfrastructure({ search, project_type, status, include_unpublished, filter_approval } = {}) {
    let list = getStored(KEYS.INFRASTRUCTURE, DEFAULT_INFRASTRUCTURE);
    if (!include_unpublished) {
      list = list.filter(
        (i) =>
          i.published !== false &&
          i.approval_status !== "pending" &&
          i.approval_status !== "rejected"
      );
    }
    if (filter_approval) {
      list = list.filter((i) => i.approval_status === filter_approval);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (i) =>
          (i.name && i.name.toLowerCase().includes(q)) ||
          (i.location && i.location.toLowerCase().includes(q)) ||
          (i.description && i.description.toLowerCase().includes(q))
      );
    }
    if (project_type && project_type !== "all") {
      list = list.filter(
        (i) =>
          i.project_type &&
          i.project_type.toLowerCase() === project_type.toLowerCase()
      );
    }
    if (status && status !== "all") {
      list = list.filter(
        (i) => i.status && i.status.toLowerCase() === status.toLowerCase()
      );
    }
    return list;
  },

  getInfrastructureBySlugOrId(slugOrId) {
    if (!slugOrId) return null;
    const list = getStored(KEYS.INFRASTRUCTURE, DEFAULT_INFRASTRUCTURE);
    return (
      list.find((i) => i.slug === slugOrId || i.id === slugOrId) ||
      list.find((i) => slugify(i.name) === slugOrId) ||
      null
    );
  },

  createInfrastructure(payload) {
    const list = getStored(KEYS.INFRASTRUCTURE, DEFAULT_INFRASTRUCTURE);
    const newId = payload.id || `infra-${Date.now()}`;
    const generatedSlug = payload.slug || slugify(payload.name) || newId;
    const role = this.getCurrentRole();
    const isEmp = role === "employee";

    const newInfra = {
      ...payload,
      id: newId,
      slug: generatedSlug,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      submitted_by: isEmp ? "Employee" : "Admin",
      submitted_at: new Date().toISOString(),
      approval_status: isEmp ? "pending" : (payload.approval_status || "approved"),
      published: isEmp ? false : (payload.published !== undefined ? payload.published : true),
    };
    const updated = [newInfra, ...list];
    setStored(KEYS.INFRASTRUCTURE, updated);
    notifyUpdate("infrastructure", "create", newInfra);
    if (isEmp) notifyUpdate("approvals", "pending_new", newInfra);
    return newInfra;
  },

  updateInfrastructure(id, payload) {
    const list = getStored(KEYS.INFRASTRUCTURE, DEFAULT_INFRASTRUCTURE);
    const role = this.getCurrentRole();
    const isEmp = role === "employee";
    let updatedItem = null;

    const updated = list.map((i) => {
      if (i.id === id || i.slug === id) {
        updatedItem = {
          ...i,
          ...payload,
          id: i.id,
          slug: payload.slug || i.slug || slugify(payload.name || i.name),
          updated_at: new Date().toISOString(),
          submitted_by: isEmp ? "Employee" : (i.submitted_by || "Admin"),
          approval_status: isEmp ? "pending" : (payload.approval_status || i.approval_status || "approved"),
          published: isEmp ? false : (payload.published !== undefined ? payload.published : i.published),
        };
        return updatedItem;
      }
      return i;
    });
    setStored(KEYS.INFRASTRUCTURE, updated);
    notifyUpdate("infrastructure", "update", updatedItem);
    if (isEmp) notifyUpdate("approvals", "pending_new", updatedItem);
    return updatedItem;
  },

  toggleInfrastructure(id, field) {
    const list = getStored(KEYS.INFRASTRUCTURE, DEFAULT_INFRASTRUCTURE);
    let updatedItem = null;
    const updated = list.map((i) => {
      if (i.id === id || i.slug === id) {
        updatedItem = { ...i, [field]: !i[field], updated_at: new Date().toISOString() };
        return updatedItem;
      }
      return i;
    });
    setStored(KEYS.INFRASTRUCTURE, updated);
    notifyUpdate("infrastructure", "toggle", updatedItem);
    return updatedItem;
  },

  deleteInfrastructure(id) {
    const list = getStored(KEYS.INFRASTRUCTURE, DEFAULT_INFRASTRUCTURE);
    const filtered = list.filter((i) => i.id !== id && i.slug !== id);
    setStored(KEYS.INFRASTRUCTURE, filtered);
    notifyUpdate("infrastructure", "delete", { id });
    return true;
  },

  // ================= RESEARCH =================
  getResearch({ search, category, include_unpublished, filter_approval } = {}) {
    let list = getStored(KEYS.RESEARCH, MOCK_RESEARCH);
    if (!include_unpublished) {
      list = list.filter(
        (r) =>
          r.published !== false &&
          r.approval_status !== "pending" &&
          r.approval_status !== "rejected"
      );
    }
    if (filter_approval) {
      list = list.filter((r) => r.approval_status === filter_approval);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (r) =>
          (r.title && r.title.toLowerCase().includes(q)) ||
          (r.executive_summary && r.executive_summary.toLowerCase().includes(q)) ||
          (r.conclusion && r.conclusion.toLowerCase().includes(q))
      );
    }
    if (category && category !== "all") {
      list = list.filter(
        (r) => r.category && r.category.toLowerCase() === category.toLowerCase()
      );
    }
    return list;
  },

  getResearchBySlugOrId(slugOrId) {
    if (!slugOrId) return null;
    const list = getStored(KEYS.RESEARCH, MOCK_RESEARCH);
    return (
      list.find((r) => r.slug === slugOrId || r.id === slugOrId) ||
      list.find((r) => slugify(r.title) === slugOrId) ||
      null
    );
  },

  createResearch(payload) {
    const list = getStored(KEYS.RESEARCH, MOCK_RESEARCH);
    const newId = payload.id || `res-${Date.now()}`;
    const generatedSlug = payload.slug || slugify(payload.title) || newId;
    const role = this.getCurrentRole();
    const isEmp = role === "employee";

    const newResearch = {
      ...payload,
      id: newId,
      slug: generatedSlug,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      submitted_by: isEmp ? "Employee" : "Admin",
      submitted_at: new Date().toISOString(),
      approval_status: isEmp ? "pending" : (payload.approval_status || "approved"),
      published: isEmp ? false : (payload.published !== undefined ? payload.published : true),
    };
    const updated = [newResearch, ...list];
    setStored(KEYS.RESEARCH, updated);
    notifyUpdate("research", "create", newResearch);
    if (isEmp) notifyUpdate("approvals", "pending_new", newResearch);
    return newResearch;
  },

  updateResearch(id, payload) {
    const list = getStored(KEYS.RESEARCH, MOCK_RESEARCH);
    const role = this.getCurrentRole();
    const isEmp = role === "employee";
    let updatedItem = null;

    const updated = list.map((r) => {
      if (r.id === id || r.slug === id) {
        updatedItem = {
          ...r,
          ...payload,
          id: r.id,
          slug: payload.slug || r.slug || slugify(payload.title || r.title),
          updated_at: new Date().toISOString(),
          submitted_by: isEmp ? "Employee" : (r.submitted_by || "Admin"),
          approval_status: isEmp ? "pending" : (payload.approval_status || r.approval_status || "approved"),
          published: isEmp ? false : (payload.published !== undefined ? payload.published : r.published),
        };
        return updatedItem;
      }
      return r;
    });
    setStored(KEYS.RESEARCH, updated);
    notifyUpdate("research", "update", updatedItem);
    if (isEmp) notifyUpdate("approvals", "pending_new", updatedItem);
    return updatedItem;
  },

  toggleResearch(id, field) {
    const list = getStored(KEYS.RESEARCH, MOCK_RESEARCH);
    let updatedItem = null;
    const updated = list.map((r) => {
      if (r.id === id || r.slug === id) {
        updatedItem = { ...r, [field]: !r[field], updated_at: new Date().toISOString() };
        return updatedItem;
      }
      return r;
    });
    setStored(KEYS.RESEARCH, updated);
    notifyUpdate("research", "toggle", updatedItem);
    return updatedItem;
  },

  deleteResearch(id) {
    const list = getStored(KEYS.RESEARCH, MOCK_RESEARCH);
    const filtered = list.filter((r) => r.id !== id && r.slug !== id);
    setStored(KEYS.RESEARCH, filtered);
    notifyUpdate("research", "delete", { id });
    return true;
  },

  // ================= REVIEWS =================
  getReviews({ role, include_unpublished, filter_approval } = {}) {
    let list = getStored(KEYS.REVIEWS, MOCK_REVIEWS);
    if (!include_unpublished) {
      list = list.filter(
        (rev) =>
          rev.published !== false &&
          rev.approval_status !== "pending" &&
          rev.approval_status !== "rejected"
      );
    }
    if (filter_approval) {
      list = list.filter((rev) => rev.approval_status === filter_approval);
    }
    if (role && role !== "all") {
      list = list.filter(
        (rev) =>
          rev.user_role && rev.user_role.toLowerCase() === role.toLowerCase()
      );
    }
    return list;
  },

  getReviewById(id) {
    const list = getStored(KEYS.REVIEWS, MOCK_REVIEWS);
    return list.find((rev) => rev.id === id) || null;
  },

  createReview(payload) {
    const list = getStored(KEYS.REVIEWS, MOCK_REVIEWS);
    const role = this.getCurrentRole();
    const isEmp = role === "employee";

    const newReview = {
      ...payload,
      id: payload.id || `rev-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      submitted_by: isEmp ? "Employee" : "Admin",
      submitted_at: new Date().toISOString(),
      approval_status: isEmp ? "pending" : (payload.approval_status || "approved"),
      published: isEmp ? false : (payload.published !== undefined ? payload.published : true),
    };
    const updated = [newReview, ...list];
    setStored(KEYS.REVIEWS, updated);
    notifyUpdate("reviews", "create", newReview);
    if (isEmp) notifyUpdate("approvals", "pending_new", newReview);
    return newReview;
  },

  updateReview(id, payload) {
    const list = getStored(KEYS.REVIEWS, MOCK_REVIEWS);
    const role = this.getCurrentRole();
    const isEmp = role === "employee";
    let updatedItem = null;

    const updated = list.map((rev) => {
      if (rev.id === id) {
        updatedItem = {
          ...rev,
          ...payload,
          id: rev.id,
          updated_at: new Date().toISOString(),
          submitted_by: isEmp ? "Employee" : (rev.submitted_by || "Admin"),
          approval_status: isEmp ? "pending" : (payload.approval_status || rev.approval_status || "approved"),
          published: isEmp ? false : (payload.published !== undefined ? payload.published : rev.published),
        };
        return updatedItem;
      }
      return rev;
    });
    setStored(KEYS.REVIEWS, updated);
    notifyUpdate("reviews", "update", updatedItem);
    if (isEmp) notifyUpdate("approvals", "pending_new", updatedItem);
    return updatedItem;
  },

  toggleReview(id, field) {
    const list = getStored(KEYS.REVIEWS, MOCK_REVIEWS);
    let updatedItem = null;
    const updated = list.map((rev) => {
      if (rev.id === id) {
        updatedItem = { ...rev, [field]: !rev[field], updated_at: new Date().toISOString() };
        return updatedItem;
      }
      return rev;
    });
    setStored(KEYS.REVIEWS, updated);
    notifyUpdate("reviews", "toggle", updatedItem);
    return updatedItem;
  },

  deleteReview(id) {
    const list = getStored(KEYS.REVIEWS, MOCK_REVIEWS);
    const filtered = list.filter((rev) => rev.id !== id);
    setStored(KEYS.REVIEWS, filtered);
    notifyUpdate("reviews", "delete", { id });
    return true;
  },

  // ================= APPROVAL WORKFLOW =================
  getPendingApprovals() {
    const properties = getStored(KEYS.PROPERTIES, MOCK_PROPERTIES)
      .filter((p) => p.approval_status === "pending")
      .map((p) => ({ ...p, entityType: "properties", entityLabel: "Property Listing" }));

    const areas = getStored(KEYS.AREAS, MOCK_AREAS)
      .filter((a) => a.approval_status === "pending")
      .map((a) => ({ ...a, entityType: "areas", entityLabel: "Area Dossier" }));

    const infrastructure = getStored(KEYS.INFRASTRUCTURE, DEFAULT_INFRASTRUCTURE)
      .filter((i) => i.approval_status === "pending")
      .map((i) => ({ ...i, entityType: "infrastructure", entityLabel: "Infrastructure Project" }));

    const research = getStored(KEYS.RESEARCH, MOCK_RESEARCH)
      .filter((r) => r.approval_status === "pending")
      .map((r) => ({ ...r, entityType: "research", entityLabel: "Research Whitepaper" }));

    const reviews = getStored(KEYS.REVIEWS, MOCK_REVIEWS)
      .filter((rev) => rev.approval_status === "pending")
      .map((rev) => ({ ...rev, entityType: "reviews", entityLabel: "Client Review" }));

    const total =
      properties.length +
      areas.length +
      infrastructure.length +
      research.length +
      reviews.length;

    return {
      total,
      properties,
      areas,
      infrastructure,
      research,
      reviews,
      all: [...properties, ...areas, ...infrastructure, ...research, ...reviews],
    };
  },

  approveItem(entity, id) {
    const keyMap = {
      properties: KEYS.PROPERTIES,
      areas: KEYS.AREAS,
      infrastructure: KEYS.INFRASTRUCTURE,
      research: KEYS.RESEARCH,
      reviews: KEYS.REVIEWS,
    };
    const key = keyMap[entity];
    if (!key) return false;
    const list = getStored(key, []);
    let approvedItem = null;

    const updated = list.map((item) => {
      if (item.id === id || item.slug === id) {
        approvedItem = {
          ...item,
          approval_status: "approved",
          published: true,
          reviewed_by: "Admin",
          reviewed_at: new Date().toISOString(),
          review_notes: "",
        };
        return approvedItem;
      }
      return item;
    });

    setStored(key, updated);
    notifyUpdate(entity, "approve", approvedItem);
    notifyUpdate("approvals", "approve", approvedItem);
    return approvedItem;
  },

  rejectItem(entity, id, reason = "") {
    const keyMap = {
      properties: KEYS.PROPERTIES,
      areas: KEYS.AREAS,
      infrastructure: KEYS.INFRASTRUCTURE,
      research: KEYS.RESEARCH,
      reviews: KEYS.REVIEWS,
    };
    const key = keyMap[entity];
    if (!key) return false;
    const list = getStored(key, []);
    let rejectedItem = null;

    const updated = list.map((item) => {
      if (item.id === id || item.slug === id) {
        rejectedItem = {
          ...item,
          approval_status: "rejected",
          published: false,
          reviewed_by: "Admin",
          reviewed_at: new Date().toISOString(),
          review_notes: reason,
        };
        return rejectedItem;
      }
      return item;
    });

    setStored(key, updated);
    notifyUpdate(entity, "reject", rejectedItem);
    notifyUpdate("approvals", "reject", rejectedItem);
    return rejectedItem;
  },

  // ================= SUMMARY & RESEED =================
  getSummary() {
    const properties = getStored(KEYS.PROPERTIES, MOCK_PROPERTIES);
    const areas = getStored(KEYS.AREAS, MOCK_AREAS);
    const infra = getStored(KEYS.INFRASTRUCTURE, DEFAULT_INFRASTRUCTURE);
    const research = getStored(KEYS.RESEARCH, MOCK_RESEARCH);
    const reviews = getStored(KEYS.REVIEWS, MOCK_REVIEWS);
    const leads = getLocalLeads();
    const pending = this.getPendingApprovals();

    return {
      properties: properties.length,
      properties_published: properties.filter((p) => p.published !== false && p.approval_status !== "pending").length,
      areas: areas.length,
      areas_published: areas.filter((a) => a.published !== false && a.approval_status !== "pending").length,
      infrastructure: infra.length,
      infrastructure_published: infra.filter((i) => i.published !== false && i.approval_status !== "pending").length,
      research: research.length,
      research_published: research.filter((r) => r.published !== false && r.approval_status !== "pending").length,
      reviews: reviews.length,
      enquiries: leads.length,
      enquiries_new: leads.filter((l) => (l.status || "new").toLowerCase() === "new").length,
      pending_approvals: pending.total,
    };
  },

  reseedAll() {
    setStored(KEYS.PROPERTIES, MOCK_PROPERTIES);
    setStored(KEYS.AREAS, MOCK_AREAS);
    setStored(KEYS.INFRASTRUCTURE, DEFAULT_INFRASTRUCTURE);
    setStored(KEYS.RESEARCH, MOCK_RESEARCH);
    setStored(KEYS.REVIEWS, MOCK_REVIEWS);
    notifyUpdate("all", "reseed", null);
    return true;
  },
};
