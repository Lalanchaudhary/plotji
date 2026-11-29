import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { submitLead } from "@/lib/leadService";
import { PageHeader } from "@/components/Shared";
import { CheckCircle2, ArrowRight, Search, ClipboardCheck, MessageSquare, Rocket, Ear, Phone, Mail, MapPin, Award } from "lucide-react";

const STEPS = [
  { icon: Ear, title: "Understand", body: "We understand your investment objectives, capital horizon, and risk profile." },
  { icon: Search, title: "Research", body: "We evaluate high-potential Jaipur micro-markets, infrastructure growth corridors, and vetted assets." },
  { icon: ClipboardCheck, title: "Evaluate", body: "We stress-test shortlisted opportunities against our proprietary 8-component scoring model." },
  { icon: MessageSquare, title: "Advise", body: "We guide you to make an informed, data-driven investment decision with complete transparency." },
  { icon: Rocket, title: "Execute", body: "We assist through title diligence, acquisition, asset optimization, and exit planning." },
];

const CATEGORIES = [
  "Real-estate investment", "Buy a residential plot", "Commercial real estate", "Land parcel acquisition",
  "Mixed-use development", "Portfolio planning", "Sell a property", "Other",
];

export default function Consult() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", category: "Real-estate investment", budget: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!form.name.trim()) { toast.error("Please enter your name."); return; }
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) { toast.error("Please enter a valid email."); return; }
    setSubmitting(true);
    try {
      await submitLead({ ...form, source_page: "/invest" });
      setDone(true);
      toast.success("Enquiry received. Our investment team will reach out shortly.");
    } catch (err) {
      toast.error("Could not submit. Please try again or call +91 80055 95460.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div data-testid="consult-page" className="bg-[#FAF8F5] min-h-screen pb-20">
      <PageHeader
        eyebrow="INVEST WITH US · TALK TO PLOTJI"
        title="Make your next real-estate investment with PlotJi."
        sub="A structured investment advisory process — from identifying high-potential micro-markets to supporting acquisition and asset optimization. Backed by 15+ years of Jaipur ground intelligence."
      />

      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-12 md:py-16 grid lg:grid-cols-12 gap-12">
        {/* Process */}
        <div className="lg:col-span-5 space-y-6">
          <p className="eyebrow mb-4">How we work</p>
          <div className="space-y-0">
            {STEPS.map((s, i) => (
              <div key={s.title} className="flex gap-5">
                <div className="flex flex-col items-center">
                  <div className="h-11 w-11 rounded-xl bg-[rgba(255,122,0,0.1)] border border-[rgba(255,122,0,0.25)] flex items-center justify-center shrink-0">
                    <s.icon className="h-5 w-5 text-[#FF7A00]" />
                  </div>
                  {i < STEPS.length - 1 && <div className="w-px flex-1 bg-[#E2DBD1] my-1" />}
                </div>
                <div className="pb-8">
                  <p className="font-heading font-semibold text-[#0D233A] text-lg">{i + 1}. {s.title}</p>
                  <p className="text-sm text-[#64748B] mt-1 leading-6">{s.body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white border border-[#E8E3DC] p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-[#0D233A] font-bold text-sm">
              <Award className="h-5 w-5 text-[#FF7A00]" />
              15+ Years of Jaipur Ground Intelligence
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[#64748B]">
              Our research, proprietary valuations, and area intelligence are built on 15+ years of verified on-ground experience. We represent your interests with 100% fiduciary discipline.
            </p>
          </div>

          {/* Quick Contact Card */}
          <div className="rounded-2xl bg-[#0A1927] text-white p-6 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">Direct Investment Desk</p>
            <div className="space-y-2.5 text-sm">
              <a href="tel:+918005595460" className="flex items-center gap-3 text-[#CBD5E1] hover:text-white transition-colors">
                <Phone className="h-4 w-4 text-[#FF7A00]" />
                <span className="font-semibold text-white">+91 80055 95460</span>
              </a>
              <a href="mailto:invest@plotji.com" className="flex items-center gap-3 text-[#CBD5E1] hover:text-white transition-colors">
                <Mail className="h-4 w-4 text-[#FF7A00]" />
                <span>invest@plotji.com</span>
              </a>
              <div className="flex items-center gap-3 text-[#CBD5E1]">
                <MapPin className="h-4 w-4 text-[#FF7A00]" />
                <span>Jaipur, Rajasthan, India</span>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-7">
          <Card className="card-premium border border-[#E8E3DC] bg-white rounded-2xl shadow-md">
            <CardContent className="p-6 md:p-10">
              {done ? (
                <div className="flex flex-col items-center text-center py-14" data-testid="consult-success-state">
                  <div className="h-16 w-16 rounded-full bg-[rgba(31,122,77,0.1)] flex items-center justify-center">
                    <CheckCircle2 className="h-8 w-8 text-[#1F7A4D]" />
                  </div>
                  <h3 className="font-heading text-2xl font-bold text-[#0D233A] mt-5">Investment Inquiry Received</h3>
                  <p className="text-sm text-[#64748B] mt-2 max-w-sm">Thank you, {form.name.split(" ")[0]}. A senior PlotJi investment advisor will reach out on {form.email}{form.phone ? ` or ${form.phone}` : ""} shortly.</p>
                  <Button variant="outline" className="mt-6 border-[#D4CECA]" data-testid="consult-another-button" onClick={() => { setDone(false); setForm({ name: "", email: "", phone: "", category: "Real-estate investment", budget: "", message: "" }); }}>
                    Submit another inquiry
                  </Button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-5">
                  <h3 className="font-heading text-2xl font-bold text-[#0D233A]">Tell us what you're deciding</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="c-name" className="text-xs font-bold text-[#0D233A]">Name *</Label>
                      <Input id="c-name" data-testid="consult-name-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" className="h-11 rounded-xl bg-[#FAF8F5] border-[#DED7CE]" required />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="c-email" className="text-xs font-bold text-[#0D233A]">Email *</Label>
                      <Input id="c-email" type="email" data-testid="consult-email-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="h-11 rounded-xl bg-[#FAF8F5] border-[#DED7CE]" required />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="c-phone" className="text-xs font-bold text-[#0D233A]">Phone</Label>
                      <Input id="c-phone" data-testid="consult-phone-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 80055 95460" className="h-11 rounded-xl bg-[#FAF8F5] border-[#DED7CE]" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-[#0D233A]">What do you need help with? *</Label>
                      <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                        <SelectTrigger data-testid="consult-category-select" className="h-11 rounded-xl bg-[#FAF8F5] border-[#DED7CE]"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label className="text-xs font-bold text-[#0D233A]">Approximate budget</Label>
                      <Select value={form.budget || "unset"} onValueChange={(v) => setForm({ ...form, budget: v === "unset" ? "" : v })}>
                        <SelectTrigger data-testid="consult-budget-select" className="h-11 rounded-xl bg-[#FAF8F5] border-[#DED7CE]"><SelectValue placeholder="Select budget range" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="unset">Prefer not to say</SelectItem>
                          <SelectItem value="Under ₹25 L">Under ₹25 L</SelectItem>
                          <SelectItem value="₹25–50 L">₹25–50 L</SelectItem>
                          <SelectItem value="₹50 L–1 Cr">₹50 L–1 Cr</SelectItem>
                          <SelectItem value="₹1–2 Cr">₹1–2 Cr</SelectItem>
                          <SelectItem value="Above ₹2 Cr">Above ₹2 Cr</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="c-msg" className="text-xs font-bold text-[#0D233A]">Your situation</Label>
                      <Textarea id="c-msg" data-testid="consult-message-input" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="E.g. Evaluating a plot on Mahal Road, looking for high IRR opportunities in Jagatpura..." className="rounded-xl bg-[#FAF8F5] border-[#DED7CE]" />
                    </div>
                  </div>
                  <Button type="submit" disabled={submitting} data-testid="consult-submit-button" className="w-full h-12 bg-[#FF7A00] hover:bg-[#E56E00] text-white font-bold text-base shadow-sm">
                    {submitting ? "Sending…" : "Invest with PlotJi"} <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                  <p className="text-[11px] text-[#94A3B8] text-center">By submitting you agree to be contacted by PlotJi about your enquiry. We never share your details.</p>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

