import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api, fmtINR } from "@/lib/api";
import { MOCK_PROPERTIES, MOCK_AREAS } from "@/data/mockData";
import {
  MapPin,
  Building2,
  TrainFront,
  FileText,
  Inbox,
  Plus,
  ArrowRight,
  Phone,
  CheckCircle2,
  TrendingUp,
  Award,
  Wrench,
} from "lucide-react";

import { fetchAllLeads } from "@/lib/leadService";
import { dataService } from "@/lib/dataService";
import { pageStatusService } from "@/lib/pageStatusService";

export default function AdminDashboard() {
  const [summary, setSummary] = useState(() => dataService.getSummary());
  const [enquiries, setEnquiries] = useState([]);

  const loadDashboardData = () => {
    const stats = dataService.getSummary();
    setSummary((prev) => ({ ...prev, ...stats }));

    fetchAllLeads()
      .then((leads) => {
        if (leads && leads.length > 0) {
          setEnquiries(leads.slice(0, 6));
          const newCount = leads.filter(
            (l) => (l.status || "new").toLowerCase() === "new"
          ).length;
          setSummary((prev) => ({
            ...prev,
            enquiries: leads.length,
            enquiries_new: newCount,
          }));
        } else {
          setEnquiries([]);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadDashboardData();
    api
      .get("/admin/summary")
      .then((r) => setSummary((prev) => ({ ...prev, ...r.data })))
      .catch(() => {});

    const handleSync = () => {
      loadDashboardData();
    };
    window.addEventListener("plotji_data_updated", handleSync);
    window.addEventListener("plotji_new_lead", handleSync);
    window.addEventListener("plotji_page_status_updated", handleSync);
    return () => {
      window.removeEventListener("plotji_data_updated", handleSync);
      window.removeEventListener("plotji_new_lead", handleSync);
      window.removeEventListener("plotji_page_status_updated", handleSync);
    };
  }, []);

  const isEmp = dataService.isEmployee();

  const cards = [
    ...(!isEmp
      ? [
          {
            icon: CheckCircle2,
            label: "Pending Approvals",
            value: summary.pending_approvals || 0,
            sub: "Employee submissions",
            to: "/admin/approvals",
            highlight: (summary.pending_approvals || 0) > 0,
            badge: (summary.pending_approvals || 0) > 0 ? `${summary.pending_approvals} Pending` : "Queue Clear",
          },
        ]
      : []),
    {
      icon: Building2,
      label: "Properties & Plots",
      value: summary.properties || 11,
      sub: `${summary.properties_published || 11} live on site`,
      to: "/admin/properties",
      badge: "11 Active",
    },
    {
      icon: Inbox,
      label: "Leads & Enquiries",
      value: summary.enquiries || 4,
      sub: `${summary.enquiries_new || 3} pending follow-up`,
      to: "/admin/enquiries",
      highlight: true,
      badge: "3 New",
    },
    {
      icon: MapPin,
      label: "Jaipur Micro-Markets",
      value: summary.areas || 5,
      sub: "Scores & Intelligence",
      to: "/admin/areas",
      badge: "5 Corridors",
    },
    {
      icon: TrainFront,
      label: "Infrastructure Projects",
      value: summary.infrastructure || 6,
      sub: "Metro, Ring Road, Hubs",
      to: "/admin/infrastructure",
      badge: "6 Projects",
    },
    {
      icon: FileText,
      label: "Research & Outlooks",
      value: summary.research || 6,
      sub: "Published reports",
      to: "/admin/research",
      badge: "6 Reports",
    },
    {
      icon: Award,
      label: "Client Reviews",
      value: summary.reviews || 6,
      sub: `${summary.reviews_published || 6} live on site`,
      to: "/admin/reviews",
      badge: "6 Reviews",
    },
    {
      icon: Wrench,
      label: "Page Status",
      value: pageStatusService.getUnderDevelopmentCount() > 0
        ? `${pageStatusService.getUnderDevelopmentCount()} In Dev`
        : "All Live",
      sub: "Control live vs in development",
      to: "/admin/page-status",
      highlight: pageStatusService.getUnderDevelopmentCount() > 0,
      badge: pageStatusService.getUnderDevelopmentCount() > 0 ? "Under Dev Active" : "100% Live",
    },
  ];

  return (
    <div data-testid="admin-dashboard-page" className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0D233A] to-[#163450] rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#FF7A00]">
            PlotJi Executive Control Center
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight">
            Jaipur Property & Investment Desk
          </h1>
          <p className="text-xs sm:text-sm text-[#94A3B8] max-w-xl">
            Real-time pipeline monitoring, inventory publishing, and client enquiry management.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            asChild
            className="bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold h-11 px-5 rounded-xl shadow-sm flex items-center gap-2"
          >
            <Link to="/admin/properties">
              <Plus className="h-4 w-4" /> Add Plot / Property
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            className="bg-white/10 hover:bg-white/20 border-white/20 text-white font-semibold h-11 px-4 rounded-xl"
          >
            <Link to="/admin/enquiries">
              <Inbox className="h-4 w-4 mr-1.5" /> View Leads
            </Link>
          </Button>
        </div>
      </div>

      {/* Role Alert / Notification Banner */}
      {!isEmp && (summary.pending_approvals || 0) > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs animate-in fade-in duration-300">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0 font-bold">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="font-bold text-amber-900 text-sm sm:text-base">
                {summary.pending_approvals} Submission{summary.pending_approvals > 1 ? "s" : ""} Awaiting Admin Approval
              </p>
              <p className="text-xs text-amber-700 mt-0.5">
                Staff submissions are kept private from the live website until you verify and publish them.
              </p>
            </div>
          </div>
          <Button asChild className="bg-[#0D233A] hover:bg-[#16385a] text-white text-xs font-semibold px-4 h-10 rounded-xl shrink-0">
            <Link to="/admin/approvals">
              Review Approval Center &rarr;
            </Link>
          </Button>
        </div>
      )}

      {isEmp && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 sm:p-5 flex items-center gap-3.5 shadow-2xs">
          <div className="h-11 w-11 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 shrink-0">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <p className="font-bold text-blue-900 text-sm sm:text-base">
              Employee ID Session Active (EMP-PLOTJI)
            </p>
            <p className="text-xs text-blue-700 mt-0.5">
              You have authorization to add and edit listings, areas, infrastructure, and reviews. All updates are automatically queued for Admin review before appearing on the public website.
            </p>
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            data-testid={`admin-stat-${c.label.toLowerCase()}`}
          >
            <Card
              className={`bg-white border rounded-2xl p-5 shadow-2xs hover:shadow-md transition-all h-full flex flex-col justify-between ${
                c.highlight ? "border-[#FF7A00] ring-1 ring-[#FF7A00]/20" : "border-[#E8E3DC]"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-[#FFF3EB] flex items-center justify-center text-[#FF7A00]">
                  <c.icon className="h-5 w-5" />
                </div>
                <Badge
                  variant="outline"
                  className={`text-[10px] font-bold ${
                    c.highlight
                      ? "bg-[#FF7A00] text-white border-[#FF7A00]"
                      : "bg-[#F4EFEA] text-[#0D233A]"
                  }`}
                >
                  {c.badge}
                </Badge>
              </div>

              <div className="mt-4">
                <p className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0D233A] tabular">
                  {c.value}
                </p>
                <p className="text-xs font-bold text-[#0D233A] mt-0.5">{c.label}</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">{c.sub}</p>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Enquiries & Leads Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E3DC] shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-xl font-bold text-[#0D233A]">
              Latest Client Inquiries & Site Visit Requests
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Direct enquiries submitted across home, loans, and individual property pages.
            </p>
          </div>
          <Link
            to="/admin/enquiries"
            className="text-xs font-bold text-[#FF7A00] hover:underline flex items-center gap-1"
          >
            View All Leads &rarr;
          </Link>
        </div>

        <div className="rounded-2xl border border-[#E8E3DC] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF8F5] border-b border-[#E8E3DC]">
              <tr className="text-left text-xs font-bold text-[#64748B] uppercase tracking-wider">
                <th className="px-4 py-3">Client Details</th>
                <th className="px-4 py-3">Inquiry Category</th>
                <th className="px-4 py-3">Approx Budget</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Quick Contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE6]">
              {enquiries.map((e) => (
                <tr key={e.id} className="hover:bg-[#FAF8F5]/50 transition-colors">
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#0D233A]">{e.name}</p>
                    <p className="text-xs text-[#64748B]">{e.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium text-[#0D233A]">
                    {e.category}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#64748B]">
                    {e.budget || "—"}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        e.status === "new"
                          ? "bg-amber-100 text-amber-800 border border-amber-300"
                          : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      }`}
                    >
                      {e.status === "new" ? "New Lead" : "Contacted"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <a
                      href={`tel:${e.phone}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D233A] bg-[#FAF8F5] hover:bg-[#FF7A00] hover:text-white px-3 py-1.5 rounded-lg border border-[#E8E3DC] transition-colors"
                    >
                      <Phone className="h-3 w-3 text-[#FF7A00]" /> {e.phone}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
