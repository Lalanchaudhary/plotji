// Page Visibility & Development Status Service
// Controls which pages are live vs. marked 'Under Development'

const STORAGE_KEY = "plotji_page_status";

export const DEFAULT_PAGES = [
  // Core Business
  {
    id: "buy",
    name: "Buy Property",
    path: "/buy",
    category: "Core Pages",
    description: "Main property buying guide and curated recommendations",
    status: "live",
    customMessage: "",
  },
  {
    id: "sell",
    name: "Sell Property",
    path: "/sell",
    category: "Core Pages",
    description: "Property seller guidance and direct selling options",
    status: "live",
    customMessage: "",
  },
  {
    id: "rent",
    name: "Rent Property",
    path: "/rent",
    category: "Core Pages",
    description: "Rental homes, commercial leases, and tenant matchmaking",
    status: "live",
    customMessage: "",
  },
  {
    id: "loan",
    name: "Home Loan Assistance",
    path: "/loan",
    category: "Core Pages",
    description: "Home loan eligibility, bank rate comparisons, and application",
    status: "live",
    customMessage: "",
  },
  {
    id: "research",
    name: "Market Research & Reports",
    path: "/research",
    category: "Core Pages",
    description: "Jaipur micro-market intelligence, growth corridors, and reports",
    status: "live",
    customMessage: "",
  },

  // Interactive Questionnaires & Listing Forms
  {
    id: "buy_preferences",
    name: "Buyer Match Questionnaire",
    path: "/buy/preferences",
    category: "Forms & Flows",
    description: "Step-by-step buyer preference questionnaire",
    status: "live",
    customMessage: "",
  },
  {
    id: "invest_preferences",
    name: "Investor Match Questionnaire",
    path: "/invest/preferences",
    category: "Forms & Flows",
    description: "High-yield investment profile and capital planner form",
    status: "live",
    customMessage: "",
  },
  {
    id: "sell_listing",
    name: "List Property for Sale",
    path: "/sell/listing",
    category: "Forms & Flows",
    description: "Owner and broker property listing submission form",
    status: "live",
    customMessage: "",
  },
  {
    id: "rent_tenant",
    name: "Rent Finder Form (Tenant)",
    path: "/rent/find",
    category: "Forms & Flows",
    description: "Tenant rental requirements and preference intake",
    status: "live",
    customMessage: "",
  },
  {
    id: "rent_owner",
    name: "List Rental Property (Owner)",
    path: "/rent/list",
    category: "Forms & Flows",
    description: "Property owner rental listing and lease onboarding form",
    status: "live",
    customMessage: "",
  },
  {
    id: "consult",
    name: "Investment Consultation",
    path: "/consult",
    category: "Forms & Flows",
    description: "Direct investment advisory intake form",
    status: "live",
    customMessage: "",
  },

  // Calculators & Decision Tools
  {
    id: "calculators",
    name: "Financial Calculators",
    path: "/plan/calculators",
    category: "Tools & Calculators",
    description: "EMI calculator, stamp duty estimator, and rental yield tools",
    status: "live",
    customMessage: "",
  },
  {
    id: "wealth",
    name: "Real Estate Wealth Planner",
    path: "/plan/wealth",
    category: "Tools & Calculators",
    description: "Long-term compounding and plotted asset wealth builder",
    status: "live",
    customMessage: "",
  },
  {
    id: "evaluate",
    name: "Evaluate Property Tool",
    path: "/evaluate",
    category: "Tools & Calculators",
    description: "Property valuation and pricing benchmark estimator",
    status: "live",
    customMessage: "",
  },
  {
    id: "should_i_buy",
    name: "Should I Buy? Decision Engine",
    path: "/should-i-buy",
    category: "Tools & Calculators",
    description: "Affordability, rent vs buy analysis, and readiness score",
    status: "live",
    customMessage: "",
  },

  // Discovery & Catalogs
  {
    id: "opportunities",
    name: "Opportunities & Listings",
    path: "/opportunities",
    category: "Catalog",
    description: "Verified Jaipur residential plots, villas, and commercial units",
    status: "live",
    customMessage: "",
  },
  {
    id: "areas",
    name: "Jaipur Localities Guide",
    path: "/areas",
    category: "Catalog",
    description: "Jagatpura, Pratap Nagar, Malviya Nagar, and key growth hubs",
    status: "live",
    customMessage: "",
  },
  {
    id: "infrastructure",
    name: "Infrastructure Catalysts",
    path: "/infrastructure",
    category: "Catalog",
    description: "Metro phase 2, Ring Road, AIIMS, and expressway projects",
    status: "live",
    customMessage: "",
  },

  // Informational Pages
  {
    id: "about",
    name: "About Us",
    path: "/about",
    category: "Company",
    description: "PlotJi mission, story, leadership, and ground methodology",
    status: "live",
    customMessage: "",
  },
  {
    id: "careers",
    name: "Careers & Hiring",
    path: "/careers",
    category: "Company",
    description: "Open roles and advisor application portal",
    status: "live",
    customMessage: "",
  },
  {
    id: "home",
    name: "Homepage",
    path: "/",
    category: "Core Pages",
    description: "Main website landing page",
    status: "live",
    customMessage: "",
  },
];

export const pageStatusService = {
  // Read all pages from storage, seeded with defaults
  getAllPages() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_PAGES;
      const stored = JSON.parse(raw);
      if (!Array.isArray(stored)) return DEFAULT_PAGES;

      // Merge with defaults to ensure any new pages in codebase exist
      const storedMap = new Map(stored.map((p) => [p.id, p]));
      return DEFAULT_PAGES.map((def) => {
        const existing = storedMap.get(def.id);
        return existing ? { ...def, ...existing } : def;
      });
    } catch (e) {
      return DEFAULT_PAGES;
    }
  },

  // Save all pages to storage and notify all tabs/listeners
  saveAllPages(pages) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("plotji_page_status_updated"));
      }
    } catch (e) {
      console.error("Could not save page statuses", e);
    }
  },

  // Get specific page details
  getPage(pageId) {
    if (!pageId) return null;
    const pages = this.getAllPages();
    return pages.find((p) => p.id === pageId) || null;
  },

  // Check if a page is marked under development
  isUnderDevelopment(pageId) {
    if (!pageId) return false;
    const page = this.getPage(pageId);
    return Boolean(page && page.status === "under_development");
  },

  // Toggle page status between 'live' and 'under_development'
  togglePageStatus(pageId) {
    if (!pageId) return "live";
    const pages = this.getAllPages();
    const updated = pages.map((p) => {
      if (p.id === pageId) {
        const nextStatus = p.status === "under_development" ? "live" : "under_development";
        return { ...p, status: nextStatus };
      }
      return p;
    });
    this.saveAllPages(updated);
    const toggled = updated.find((p) => p.id === pageId);
    return toggled ? toggled.status : "live";
  },

  // Set explicit status and optional custom notice message
  setPageStatus(pageId, status, customMessage = undefined) {
    if (!pageId) return;
    const pages = this.getAllPages();
    const updated = pages.map((p) => {
      if (p.id === pageId) {
        return {
          ...p,
          status,
          customMessage: customMessage !== undefined ? customMessage : (p.customMessage || ""),
        };
      }
      return p;
    });
    this.saveAllPages(updated);
  },

  // Count how many pages are currently in development
  getUnderDevelopmentCount() {
    const pages = this.getAllPages();
    return pages.filter((p) => p.status === "under_development").length;
  },

  // Reset all pages to Live
  resetAllToLive() {
    const pages = this.getAllPages();
    const updated = pages.map((p) => ({ ...p, status: "live" }));
    this.saveAllPages(updated);
  },
};
