import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Phone } from "lucide-react";

const NAV_LINKS = [
  { label: "Buy", to: "/buy" },
  { label: "Sell", to: "/sell" },
  { label: "Rent", to: "/rent" },
  { label: "Loan", to: "/loan" },
  { label: "Research", to: "/research" },
  { label: "About Us", to: "/about" },
];

export const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleInvestClick = () => {
    if (location.pathname === "/buy") {
      const el = document.getElementById("property-goals");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      navigate("/buy#property-goals");
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#E8E4DF] bg-[#FCFBF9]/95 backdrop-blur-md transition-all">
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 h-16 md:h-20 flex items-center justify-between gap-6 relative">
        {/* Logo */}
        <Link to="/" data-testid="navbar-logo-link" className="flex items-center shrink-0 py-1 group z-10">
          <img
            src="/plotji-logo.png"
            alt="PlotJi — Real Estate: Buy, Sell, Rent, Loan"
            className="h-9 sm:h-12 md:h-15 w-auto object-contain transition-transform group-hover:scale-105"
          />
        </Link>

        {/* Desktop Navigation (Exactly Centered) */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2 absolute left-1/2 -translate-x-1/2 z-10">
          {NAV_LINKS.map((item) => {
            const isActive =
              location.pathname === item.to ||
              (item.to.includes("?") &&
                location.pathname + location.search === item.to);
            return (
              <Link
                key={item.label}
                to={item.to}
                data-testid={`navbar-${item.label.toLowerCase().replace(/\s+/g, "-")}-link`}
                className={`px-3.5 sm:px-4 py-2 text-[15px] lg:text-base font-semibold transition-colors rounded-lg ${
                  isActive
                    ? "text-[#FF7A00]"
                    : "text-[#1C2C3E] hover:text-[#FF7A00] hover:bg-[#0D3B66]/5"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Action Button */}
        <div className="flex items-center gap-3 z-10">
          <Button
            onClick={handleInvestClick}
            data-testid="navbar-invest-with-us-button"
            className="hidden sm:inline-flex bg-[#FF7A00] hover:bg-[#E56E00] text-white font-semibold text-sm px-6 py-2.5 rounded-lg shadow-sm hover:shadow transition-all"
          >
            Invest with us
          </Button>

          {/* Mobile Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="md:hidden border-[#D4CECA] text-[#1C2C3E] h-10 w-10 rounded-xl"
                data-testid="navbar-mobile-menu-button"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-xs sm:max-w-sm bg-[#FCFBF9] overflow-y-auto p-5 sm:p-6">
              <div className="mt-4 flex flex-col gap-4">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 mb-2"
                >
                  <img
                    src="/plotji-logo.png"
                    alt="PlotJi"
                    className="h-10 sm:h-12 w-auto object-contain"
                  />
                </Link>
                <div className="flex flex-col space-y-1">
                  {NAV_LINKS.map((item) => {
                    const isActive = location.pathname === item.to;
                    return (
                      <Link
                        key={item.label}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        data-testid={`mobile-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}-link`}
                        className={`px-3.5 py-2.5 rounded-xl text-base font-semibold transition-colors flex items-center justify-between ${
                          isActive
                            ? "bg-[#FFF4EB] text-[#FF7A00] font-bold"
                            : "text-[#1C2C3E] hover:bg-[#0D3B66]/5 hover:text-[#FF7A00]"
                        }`}
                      >
                        <span>{item.label}</span>
                        {isActive && <span className="h-2 w-2 rounded-full bg-[#FF7A00]" />}
                      </Link>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-[#E8E4DF] space-y-2.5">
                  <Button
                    onClick={() => {
                      setMobileOpen(false);
                      handleInvestClick();
                    }}
                    className="w-full bg-[#FF7A00] hover:bg-[#E56E00] text-white font-semibold py-3 rounded-xl shadow-sm"
                    data-testid="mobile-nav-invest-button"
                  >
                    Invest with us
                  </Button>

                  <a
                    href="tel:+918005595460"
                    className="flex items-center justify-center gap-2 w-full h-11 rounded-xl border border-[#D4CECA] text-[#0D233A] font-bold text-sm bg-white hover:bg-[#FAF8F5] transition-colors"
                  >
                    <Phone className="h-4 w-4 text-[#FF7A00]" />
                    <span>+91 80055 95460</span>
                  </a>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
