"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function MarketingHeader() {
  const pathname = usePathname();
  const [isSticky, setIsSticky] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => !prev);
  };

  const toggleDropdown = (name: string) => {
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  const isActive = (href: string) => {
    if (href === "/" || href === "/home" || href === "/index.html") {
      return pathname === "/" || pathname === "/home";
    }
    return pathname.startsWith(href);
  };

  return (
    <header className={`header ${isSticky ? "sticky" : ""}`}>
      <div className="container nav-wrapper">
        {/* Logo */}
        <div className="logo">
          <Link href="/">
            <img src="/assets/images/Logo.png" alt="Windor Logo" />
          </Link>
        </div>

        {/* Right Side Buttons */}
        <div className="nav-actions">
          <nav className={`nav-menu ${mobileMenuOpen ? "active" : ""}`}>
            <ul>
              <li className={isActive("/") ? "active" : ""}>
                <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                  Home
                </Link>
              </li>

              <li className={isActive("/about-us") ? "active" : ""}>
                <Link href="/about-us" onClick={() => setMobileMenuOpen(false)}>
                  About Us
                </Link>
              </li>

              {/* Services Submenu */}
              <li
                className={`has-submenu ${
                  openDropdown === "services" ? "open" : ""
                }`}
              >
                <div
                  className="submenu-title"
                  onClick={() => toggleDropdown("services")}
                >
                  <Link
                    href="/services"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Services
                  </Link>
                  <span className="text-[#708090ee]">▾</span>
                </div>
                <ul className="submenu">
                  <li>
                    <Link
                      href="/verification-services"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      VERIFICATION
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/reporting"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      REPORTING SERVICES
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/documentation"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      DOCUMENTATION
                    </Link>
                  </li>
                </ul>
              </li>

              {/* We Serve Submenu */}
              <li
                className={`has-submenu ${
                  openDropdown === "we-serve" ? "open" : ""
                }`}
              >
                <div
                  className="submenu-title"
                  onClick={() => toggleDropdown("we-serve")}
                >
                  <span className="text-[#708090ee]">
                    WE SERVE <span className="arrow">▾</span>
                  </span>
                </div>
                <ul className="submenu">
                  <li>
                    <Link
                      href="/home-owner"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      HOME OWNERS
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/insurance-companies"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      INSURANCE COMPANIES
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/city-inspectors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      CITY INSPECTORS
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/contractor"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      CONTRACTORS
                    </Link>
                  </li>
                </ul>
              </li>

              {/* We Help Submenu */}
              <li
                className={`has-submenu ${
                  openDropdown === "we-help" ? "open" : ""
                }`}
              >
                <div
                  className="submenu-title"
                  onClick={() => toggleDropdown("we-help")}
                >
                  <span className="text-[#708090ee]">
                    WE HELP <span className="arrow">▾</span>
                  </span>
                </div>
                <ul className="submenu">
                  <li>
                    <Link
                      href="/realtors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      REALTORS
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/distributors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      DISTRIBUTORS
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/manufacturers"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      MANUFACTURERS
                    </Link>
                  </li>
                </ul>
              </li>

              {/* Resources Submenu */}
              <li
                className={`has-submenu ${
                  openDropdown === "resources" ? "open" : ""
                }`}
              >
                <div
                  className="submenu-title"
                  onClick={() => toggleDropdown("resources")}
                >
                  <Link
                    href="/resources"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Resources
                  </Link>
                  <span className="text-[#708090ee]">▾</span>
                </div>
                <ul className="submenu">
                  <li>
                    <Link href="/faq" onClick={() => setMobileMenuOpen(false)}>
                      FAQs
                    </Link>
                  </li>
                </ul>
              </li>

              <li className={isActive("/pricing") ? "active" : ""}>
                <Link href="/pricing" onClick={() => setMobileMenuOpen(false)}>
                  Plans
                </Link>
              </li>

              <li className={isActive("/contact") ? "active" : ""}>
                <Link href="/contact" onClick={() => setMobileMenuOpen(false)}>
                  Contact Us
                </Link>
              </li>
            </ul>
          </nav>

          <Link href="/login" className="btn login">
            Login
          </Link>
          <Link href="/register" className="btn signup">
            Signup
          </Link>

          <div className="menu-toggle" onClick={toggleMobileMenu}>
            <span className="menu-icon">{mobileMenuOpen ? "✕" : "☰"}</span>
            <span className="menu-text">
              {mobileMenuOpen ? "CLOSE" : "MENU"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
