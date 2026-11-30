"use client";

import React from "react";
import Link from "next/link";

export function MarketingFooter() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-menu">
            <Link href="/">HOME</Link>
            <Link href="/about-us">ABOUT US</Link>
            <Link href="/services">SERVICES</Link>
            <Link href="/contact">CONTACT US</Link>
          </div>

          <div className="footer-email">
            <img src="/assets/images/ic_round-email.png" alt="Email Icon" />
            <a href="mailto:info@windorllc.com">info@windorllc.com</a>
          </div>
        </div>

        <hr />

        <div className="footer-content">
          <div className="footer-col">
            <h2 className="logo">
              <Link href="/">
                <img
                  src="/assets/images/footer-logo-new.png"
                  alt="Windor Footer Logo"
                />
              </Link>
            </h2>

            <p className="footer-description">
              We transform upgrade history into verified intelligence— so
              insurers reduce unnecessary payouts, city officials ensure
              compliance, and property owners receive the protection they
              deserve.
            </p>
          </div>

          <div className="footer-col support">
            <h4>SUPPORT</h4>
            <Link href="#">Help Center</Link>
            <Link href="#">Support</Link>
            <Link href="/resources">Resources</Link>
            <Link href="/faq">FAQs</Link>
          </div>

          <div className="footer-col">
            <h4>COMPANY</h4>
            <Link href="#">Blog</Link>
            <Link href="/careers">Career</Link>
            <Link href="/login">Sell Property</Link>
          </div>

          <div className="footer-col">
            <h4>CONTACT US</h4>
            <p className="address">HAM LAKE, MN 55449, US</p>

            <p className="email">
              <a href="mailto:info@windorllc.com">info@windorllc.com</a>
            </p>

            <div className="social">
              <a href="#">
                <img
                  src="/assets/images/entypo-social_facebook-with-circle.png"
                  alt="Facebook"
                />
              </a>
              <a href="#">
                <img
                  src="/assets/images/mage_instagram-circle.png"
                  alt="Instagram"
                />
              </a>
            </div>
          </div>
        </div>

        <hr />

        <div className="footer-bottom">
          <p>
            Copyright © {new Date().getFullYear()} Windor Verifications, LLC. -
            All Rights Reserved.
          </p>

          <div className="footer-links">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/terms">Term & Services</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
