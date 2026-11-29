import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";

import Home from "@/pages/Home";
import Areas from "@/pages/Areas";
import AreaDetail from "@/pages/AreaDetail";
import Infrastructure from "@/pages/Infrastructure";
import InfrastructureDetail from "@/pages/InfrastructureDetail";
import Opportunities from "@/pages/Opportunities";
import OpportunityDetail from "@/pages/OpportunityDetail";
import Research from "@/pages/Research";
import ResearchDetail from "@/pages/ResearchDetail";
import Calculators from "@/pages/Calculators";
import WealthPlanner from "@/pages/WealthPlanner";
import EvaluateProperty from "@/pages/EvaluateProperty";
import ShouldIBuy from "@/pages/ShouldIBuy";
import Consult from "@/pages/Consult";
import HomeLoan from "@/pages/HomeLoan";
import Sell from "@/pages/Sell";
import SellListing from "@/pages/SellListing";
import BrokerPropertySubmission from "@/pages/BrokerPropertySubmission";
import Rent from "@/pages/Rent";
import RentTenantForm from "@/pages/RentTenantForm";
import RentOwnerForm from "@/pages/RentOwnerForm";
import Buy from "@/pages/Buy";
import BuyPreferences from "@/pages/BuyPreferences";
import InvestPreferences from "@/pages/InvestPreferences";
import About from "@/pages/About";
import Careers from "@/pages/Careers";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import AdminLayout from "@/pages/admin/AdminLayout";
import PageStatusGuard from "@/components/PageStatusGuard";

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
};

const PublicLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-background">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
    <FloatingWhatsApp />
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/admin/*" element={<AdminLayout />} />
        <Route
          path="*"
          element={
            <PublicLayout>
              <Routes>
                <Route path="/" element={<PageStatusGuard key="home" pageId="home"><Home /></PageStatusGuard>} />
                <Route path="/areas" element={<PageStatusGuard key="areas" pageId="areas"><Areas /></PageStatusGuard>} />
                <Route path="/areas/:slug" element={<PageStatusGuard key="area_detail" pageId="areas"><AreaDetail /></PageStatusGuard>} />
                <Route path="/infrastructure" element={<PageStatusGuard key="infrastructure" pageId="infrastructure"><Infrastructure /></PageStatusGuard>} />
                <Route path="/infrastructure/:slug" element={<PageStatusGuard key="infra_detail" pageId="infrastructure"><InfrastructureDetail /></PageStatusGuard>} />
                <Route path="/opportunities" element={<PageStatusGuard key="opportunities" pageId="opportunities"><Opportunities /></PageStatusGuard>} />
                <Route path="/opportunities/:slug" element={<PageStatusGuard key="opp_detail" pageId="opportunities"><OpportunityDetail /></PageStatusGuard>} />
                <Route path="/properties" element={<PageStatusGuard key="properties" pageId="opportunities"><Opportunities /></PageStatusGuard>} />
                <Route path="/properties/:slug" element={<PageStatusGuard key="prop_detail" pageId="opportunities"><OpportunityDetail /></PageStatusGuard>} />
                <Route path="/research" element={<PageStatusGuard key="research" pageId="research"><Research /></PageStatusGuard>} />
                <Route path="/research/:slug" element={<PageStatusGuard key="res_detail" pageId="research"><ResearchDetail /></PageStatusGuard>} />
                <Route path="/project-research" element={<PageStatusGuard key="proj_res" pageId="research"><Research defaultTab="project" /></PageStatusGuard>} />
                <Route path="/projects" element={<PageStatusGuard key="projects" pageId="research"><Research defaultTab="project" /></PageStatusGuard>} />
                <Route path="/research/projects" element={<PageStatusGuard key="res_projects" pageId="research"><Research defaultTab="project" /></PageStatusGuard>} />
                <Route path="/coming-soon" element={<PageStatusGuard key="coming_soon" pageId="research"><Research defaultTab="project" /></PageStatusGuard>} />
                <Route path="/plan/calculators" element={<PageStatusGuard key="calculators" pageId="calculators"><Calculators /></PageStatusGuard>} />
                <Route path="/plan/wealth" element={<PageStatusGuard key="wealth" pageId="wealth"><WealthPlanner /></PageStatusGuard>} />
                <Route path="/evaluate" element={<PageStatusGuard key="evaluate" pageId="evaluate"><EvaluateProperty /></PageStatusGuard>} />
                <Route path="/should-i-buy" element={<PageStatusGuard key="should_i_buy" pageId="should_i_buy"><ShouldIBuy /></PageStatusGuard>} />
                <Route path="/consult" element={<PageStatusGuard key="consult" pageId="consult"><Consult /></PageStatusGuard>} />
                <Route path="/contact" element={<PageStatusGuard key="contact" pageId="consult"><Consult /></PageStatusGuard>} />
                <Route path="/invest" element={<PageStatusGuard key="invest" pageId="consult"><Consult /></PageStatusGuard>} />
                <Route path="/buy" element={<PageStatusGuard key="buy" pageId="buy"><Buy /></PageStatusGuard>} />
                <Route path="/buy-property" element={<PageStatusGuard key="buy_prop" pageId="buy"><Buy /></PageStatusGuard>} />
                <Route path="/buy/preferences" element={<PageStatusGuard key="buy_pref" pageId="buy_preferences"><BuyPreferences /></PageStatusGuard>} />
                <Route path="/buy-form" element={<PageStatusGuard key="buy_form" pageId="buy_preferences"><BuyPreferences /></PageStatusGuard>} />
                <Route path="/buy-preferences" element={<PageStatusGuard key="buy_prefs" pageId="buy_preferences"><BuyPreferences /></PageStatusGuard>} />
                <Route path="/invest/preferences" element={<PageStatusGuard key="inv_pref" pageId="invest_preferences"><InvestPreferences /></PageStatusGuard>} />
                <Route path="/invest-form" element={<PageStatusGuard key="inv_form" pageId="invest_preferences"><InvestPreferences /></PageStatusGuard>} />
                <Route path="/sell" element={<PageStatusGuard key="sell" pageId="sell"><Sell /></PageStatusGuard>} />
                <Route path="/sell-property" element={<PageStatusGuard key="sell_prop" pageId="sell"><Sell /></PageStatusGuard>} />
                <Route path="/sell/listing" element={<PageStatusGuard key="sell_list" pageId="sell_listing"><SellListing /></PageStatusGuard>} />
                <Route path="/sell-form" element={<PageStatusGuard key="sell_form" pageId="sell_listing"><SellListing /></PageStatusGuard>} />
                <Route path="/broker/property-submission" element={<PageStatusGuard key="broker_property_submission" pageId="sell_listing"><BrokerPropertySubmission /></PageStatusGuard>} />
                <Route path="/rent" element={<PageStatusGuard key="rent" pageId="rent"><Rent /></PageStatusGuard>} />
                <Route path="/rent-property" element={<PageStatusGuard key="rent_prop" pageId="rent"><Rent /></PageStatusGuard>} />
                <Route path="/rent/find" element={<PageStatusGuard key="rent_find" pageId="rent_tenant"><RentTenantForm /></PageStatusGuard>} />
                <Route path="/rent/tenant" element={<PageStatusGuard key="rent_ten" pageId="rent_tenant"><RentTenantForm /></PageStatusGuard>} />
                <Route path="/rent-tenant" element={<PageStatusGuard key="rent_tenant_alias" pageId="rent_tenant"><RentTenantForm /></PageStatusGuard>} />
                <Route path="/rent/list" element={<PageStatusGuard key="rent_list" pageId="rent_owner"><RentOwnerForm /></PageStatusGuard>} />
                <Route path="/rent/owner" element={<PageStatusGuard key="rent_own" pageId="rent_owner"><RentOwnerForm /></PageStatusGuard>} />
                <Route path="/rent-owner" element={<PageStatusGuard key="rent_owner_alias" pageId="rent_owner"><RentOwnerForm /></PageStatusGuard>} />
                <Route path="/loan" element={<PageStatusGuard key="loan" pageId="loan"><HomeLoan /></PageStatusGuard>} />
                <Route path="/home-loan" element={<PageStatusGuard key="home_loan" pageId="loan"><HomeLoan /></PageStatusGuard>} />
                <Route path="/about" element={<PageStatusGuard key="about" pageId="about"><About /></PageStatusGuard>} />
                <Route path="/careers" element={<PageStatusGuard key="careers" pageId="careers"><Careers /></PageStatusGuard>} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="*" element={<Research defaultTab="project" />} />
              </Routes>
            </PublicLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
