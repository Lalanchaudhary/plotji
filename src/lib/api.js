import axios from "axios";
import { dataService } from "./dataService";
import { getLocalLeads } from "./leadService";

const BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL !== undefined
    ? process.env.REACT_APP_BACKEND_URL
    : process.env.NODE_ENV === "production"
    ? ""
    : "http://localhost:8000";
export const API = `${BACKEND_URL}/api`;
const PUBLIC_UPLOAD_URL = (process.env.REACT_APP_PUBLIC_UPLOAD_URL || "/uploads").replace(/\/$/, "");
export const resolveUploadUrl = (url) => {
  if (!url || /^(https?:|data:|blob:)/i.test(url)) return url || "";
  if (!url.startsWith(`${PUBLIC_UPLOAD_URL}/`) && !url.startsWith("/api/")) return url;
  return `${BACKEND_URL}${url.startsWith("/") ? url : `/${url}`}`;
};

export const api = axios.create({ baseURL: API, timeout: 8000 });

// Attach JWT Bearer token to all outgoing requests
api.interceptors.request.use((config) => {
  const token =
    sessionStorage.getItem("plotji_auth_token") ||
    localStorage.getItem("plotji_auth_token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Helper to handle all client-side fallbacks via dataService
function handleMockRouteFallback(config) {
  const method = (config.method || "get").toLowerCase();
  const url = config.url || "";
  const params = config.params || {};
  let body = {};
  if (typeof config.data === "string" && config.data.length > 0) {
    try {
      body = JSON.parse(config.data);
    } catch (e) {
      body = {};
    }
  } else if (config.data && typeof config.data === "object") {
    body = config.data;
  }

  // --- GET Requests ---
  if (method === "get") {
    if (url === "/apartments/active" || url === "apartments/active") {
      return dataService.getApartments({ search: params.search, active_only: true });
    }
    if (url === "/apartments" || url === "apartments") {
      return dataService.getApartments({ search: params.search, active_only: params.active_only !== false && params.active_only !== "false" });
    }
    const apartmentMatch = url.match(/^\/?apartments\/([^/]+)$/);
    if (apartmentMatch) {
      return dataService.getApartments().find((apartment) => apartment.id === apartmentMatch[1]) || null;
    }

    // Properties
    if (url === "/properties" || url === "properties") {
      return dataService.getProperties(params);
    }
    const propMatch = url.match(/^\/?properties\/([^/]+)$/);
    if (propMatch) {
      return dataService.getPropertyBySlugOrId(propMatch[1]);
    }

    // Areas
    if (url === "/areas" || url === "areas") {
      return dataService.getAreas(params);
    }
    const areaMatch = url.match(/^\/?areas\/([^/]+)$/);
    if (areaMatch) {
      return dataService.getAreaBySlugOrId(areaMatch[1]);
    }

    // Infrastructure
    if (url === "/infrastructure" || url === "infrastructure") {
      return dataService.getInfrastructure(params);
    }
    const infraMatch = url.match(/^\/?infrastructure\/([^/]+)$/);
    if (infraMatch) {
      return dataService.getInfrastructureBySlugOrId(infraMatch[1]);
    }

    // Research
    if (url === "/research" || url === "research") {
      return dataService.getResearch(params);
    }
    const resMatch = url.match(/^\/?research\/([^/]+)$/);
    if (resMatch) {
      return dataService.getResearchBySlugOrId(resMatch[1]);
    }

    // Reviews
    if (url === "/reviews" || url === "reviews") {
      return dataService.getReviews(params);
    }
    const revMatch = url.match(/^\/?reviews\/([^/]+)$/);
    if (revMatch) {
      return dataService.getReviewById(revMatch[1]);
    }

    // Admin Summary
    if (url === "/admin/summary" || url === "admin/summary") {
      return dataService.getSummary();
    }

    // Enquiries (direct local leads without circular recursive call)
    if (url === "/enquiries" || url === "enquiries") {
      return getLocalLeads();
    }
  }

  // --- POST Requests ---
  if (method === "post") {
    if (url === "/apartments" || url === "apartments") {
      return dataService.createApartment(body);
    }
    if (url === "/properties" || url === "properties") {
      return dataService.createProperty(body);
    }
    if (url === "/areas" || url === "areas") {
      return dataService.createArea(body);
    }
    if (url === "/infrastructure" || url === "infrastructure") {
      return dataService.createInfrastructure(body);
    }
    if (url === "/research" || url === "research") {
      return dataService.createResearch(body);
    }
    if (url === "/reviews" || url === "reviews") {
      return dataService.createReview(body);
    }
    if (url === "/enquiries" || url === "enquiries") {
      // Offline fallback: already saved in local lead store by submitLead; do not re-invoke submitLead
      return { success: true, local_sync: true };
    }
    if (url === "/reseed" || url === "reseed") {
      return dataService.reseedAll();
    }
  }

  // --- PUT Requests ---
  if (method === "put") {
    const apartmentMatch = url.match(/^\/?apartments\/([^/]+)$/);
    if (apartmentMatch) return dataService.updateApartment(apartmentMatch[1], body);

    const propMatch = url.match(/^\/?properties\/([^/]+)$/);
    if (propMatch) return dataService.updateProperty(propMatch[1], body);

    const areaMatch = url.match(/^\/?areas\/([^/]+)$/);
    if (areaMatch) return dataService.updateArea(areaMatch[1], body);

    const infraMatch = url.match(/^\/?infrastructure\/([^/]+)$/);
    if (infraMatch) return dataService.updateInfrastructure(infraMatch[1], body);

    const resMatch = url.match(/^\/?research\/([^/]+)$/);
    if (resMatch) return dataService.updateResearch(resMatch[1], body);

    const revMatch = url.match(/^\/?reviews\/([^/]+)$/);
    if (revMatch) return dataService.updateReview(revMatch[1], body);
  }

  // --- PATCH Requests ---
  if (method === "patch") {
    const apartmentStatus = url.match(/^\/?apartments\/([^/]+)\/status$/);
    if (apartmentStatus) return dataService.toggleApartmentStatus(apartmentStatus[1], body.status);

    const propertyPublish = url.match(/^\/?properties\/([^/]+)\/publish$/);
    if (propertyPublish) return dataService.setPropertyPublished(propertyPublish[1], body.published);

    const propertyStatus = url.match(/^\/?properties\/([^/]+)\/status$/);
    if (propertyStatus) return dataService.setPropertyStatus(propertyStatus[1], body.status);

    const propertyApproval = url.match(/^\/?properties\/([^/]+)\/approval$/);
    if (propertyApproval) {
      return body.approval_status === "approved"
        ? dataService.approveItem("properties", propertyApproval[1])
        : dataService.rejectItem("properties", propertyApproval[1], body.review_notes);
    }

    const propToggle = url.match(/^\/?properties\/([^/]+)\/toggle$/);
    if (propToggle) return dataService.toggleProperty(propToggle[1], params.field);

    const areaToggle = url.match(/^\/?areas\/([^/]+)\/toggle$/);
    if (areaToggle) return dataService.toggleArea(areaToggle[1], params.field);

    const infraToggle = url.match(/^\/?infrastructure\/([^/]+)\/toggle$/);
    if (infraToggle) return dataService.toggleInfrastructure(infraToggle[1], params.field);

    const resToggle = url.match(/^\/?research\/([^/]+)\/toggle$/);
    if (resToggle) return dataService.toggleResearch(resToggle[1], params.field);

    const revToggle = url.match(/^\/?reviews\/([^/]+)\/toggle$/);
    if (revToggle) return dataService.toggleReview(revToggle[1], params.field);

    const enqStatus = url.match(/^\/?enquiries\/([^/]+)\/status$/);
    if (enqStatus) return { success: true };
  }

  // --- DELETE Requests ---
  if (method === "delete") {
    const apartmentMatch = url.match(/^\/?apartments\/([^/]+)$/);
    if (apartmentMatch) return dataService.deleteApartment(apartmentMatch[1]);

    const propMatch = url.match(/^\/?properties\/([^/]+)$/);
    if (propMatch) return dataService.deleteProperty(propMatch[1]);

    const areaMatch = url.match(/^\/?areas\/([^/]+)$/);
    if (areaMatch) return dataService.deleteArea(areaMatch[1]);

    const infraMatch = url.match(/^\/?infrastructure\/([^/]+)$/);
    if (infraMatch) return dataService.deleteInfrastructure(infraMatch[1]);

    const resMatch = url.match(/^\/?research\/([^/]+)$/);
    if (resMatch) return dataService.deleteResearch(resMatch[1]);

    const revMatch = url.match(/^\/?reviews\/([^/]+)$/);
    if (revMatch) return dataService.deleteReview(revMatch[1]);

    const enqMatch = url.match(/^\/?enquiries\/([^/]+)$/);
    if (enqMatch) return { success: true };
  }

  return null;
}

// Interceptor: Handle auth expiration and graceful fallback only when backend is genuinely unreachable
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // If backend returns 401 Unauthorized, token has expired or is invalid
    if (error.response?.status === 401) {
      sessionStorage.removeItem("plotji_auth_token");
      sessionStorage.removeItem("plotji_admin_auth");
      sessionStorage.removeItem("plotji_admin_role");
      localStorage.removeItem("plotji_auth_token");
      localStorage.removeItem("plotji_admin_auth");
      localStorage.removeItem("plotji_admin_role");
      return Promise.reject(error);
    }

    // Only invoke mock fallback if backend is genuinely unreachable (network down / server offline)
    // Do NOT swallow HTTP 400, 401, 403, 404, 422, or 429 errors from live backend!
    if (!error.response) {
      const config = error?.config;
      if (config) {
        try {
          const fallbackData = handleMockRouteFallback(config);
          if (fallbackData !== null && fallbackData !== undefined) {
            return {
              data: fallbackData,
              status: 200,
              statusText: "OK (Client Store Sync)",
              headers: {},
              config,
            };
          }
        } catch (err) {
          console.warn("api fallback handled error:", err);
        }
      }
    }
    return Promise.reject(error);
  }
);

// Method attached for form components calling api.getReviews()
api.getReviews = async function (params = {}) {
  try {
    const res = await api.get("/reviews", { params });
    return res.data;
  } catch (e) {
    return dataService.getReviews(params);
  }
};

export { dataService };

// ---- formatters ----
export function fmtINR(value) {
  if (value === null || value === undefined || isNaN(value)) return "—";
  const abs = Math.abs(value);
  if (abs >= 10000000) return `₹${(value / 10000000).toFixed(value % 10000000 === 0 ? 0 : 2)} Cr`;
  if (abs >= 100000) return `₹${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 1)} L`;
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

export function fmtNum(value) {
  if (value === null || value === undefined || isNaN(value)) return "—";
  return Math.round(value).toLocaleString("en-IN");
}

export function fmtPct(value, digits = 1) {
  if (value === null || value === undefined || isNaN(value)) return "—";
  return `${Number(value).toFixed(digits)}%`;
}

export const COMPONENT_LABELS = {
  connectivity: "Connectivity",
  infrastructure: "Infrastructure",
  price_attractiveness: "Price attractiveness",
  future_growth: "Future growth",
  rental_demand: "Rental demand",
  liquidity: "Liquidity",
  development_activity: "Development activity",
  risk: "Risk (higher = safer)",
  location: "Location",
  price_value: "Price / value",
  demand: "Demand",
  appreciation_potential: "Appreciation potential",
  rental_potential: "Rental potential",
  developer_quality: "Developer / owner quality",
  documentation: "Documentation",
};

export const RECOMMENDATION_STYLES = {
  "Strong Opportunity": "bg-[rgba(31,122,77,0.10)] text-[#1F7A4D] border-[rgba(31,122,77,0.25)]",
  "Worth Considering": "bg-[rgba(13,59,102,0.08)] text-[#0D3B66] border-[rgba(13,59,102,0.2)]",
  "Needs Further Evaluation": "bg-[rgba(180,83,9,0.10)] text-[#B45309] border-[rgba(180,83,9,0.25)]",
  "High Risk": "bg-[rgba(180,35,24,0.10)] text-[#B42318] border-[rgba(180,35,24,0.25)]",
};

export const STATUS_STYLES = {
  Planned: "bg-muted text-muted-foreground border-border",
  Approved: "bg-[rgba(13,59,102,0.08)] text-[#0D3B66] border-[rgba(13,59,102,0.2)]",
  "In Progress": "bg-[rgba(180,83,9,0.10)] text-[#B45309] border-[rgba(180,83,9,0.25)]",
  Operational: "bg-[rgba(31,122,77,0.10)] text-[#1F7A4D] border-[rgba(31,122,77,0.25)]",
};
