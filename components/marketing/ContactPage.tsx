"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { submitContactMessage } from "@/lib/marketing-api";
import { CmsParagraphs, CmsUnavailableState, hasCmsData } from "./cms-helpers";

interface ContactPageProps {
  initialData?: any;
}

export function ContactPageComponent({ initialData }: ContactPageProps) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!hasCmsData(initialData)) {
    return <CmsUnavailableState pageName="Contact Us" />;
  }

  const data = initialData.data;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const payload = {
      name: formData.name.trim(),
      phone_number: formData.phone.trim(),
      email: formData.email.trim(),
      company: formData.company.trim(),
      subject: formData.subject.trim(),
      message: formData.message.trim(),
    };

    if (
      !payload.name ||
      !payload.phone_number ||
      !payload.email ||
      !payload.company ||
      !payload.subject ||
      !payload.message
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitContactMessage(payload);
      toast.success(
        result?.message ||
          "Thank you for reaching out! We will get back to you shortly.",
      );
      setFormData({
        name: "",
        phone: "",
        email: "",
        company: "",
        subject: "",
        message: "",
      });
    } catch (err: any) {
      toast.error(
        err?.message || "Failed to send message. Please try again later.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="contact-page">
      {/* PAGE BANNER + BREADCRUMB */}
      <section className="page-banner">
        <div className="container page-banner-grid">
          <div className="page-banner-content">
            <nav className="breadcrumb">
              <Link href="/">HOME</Link>
              <span className="sep">›</span>
              <span className="current">CONTACT</span>
            </nav>
            {data?.banner?.title && <h1>{data.banner.title}</h1>}
            <CmsParagraphs text={data?.banner?.description} />
          </div>

          <div className="page-banner-image">
            <Image
              src="/images/contact-img.png"
              alt="Contact Windor"
              width={600}
              height={400}
              priority
            />
          </div>
        </div>
      </section>

      {/* CONTACT FORM + INFO CARD */}
      <section className="contact-section">
        <div className="container contact-grid">
          {/* Left: Form card */}
          <div className="contact-form-card">
            <h2>SEND US A MESSAGE</h2>
            <p className="contact-intro">
              Contact us about anything related to our company or services.
              We'll do our best to get back to you as soon as possible.
            </p>

            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <label htmlFor="c-name">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="c-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <label htmlFor="c-phone">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  id="c-phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <label htmlFor="c-email">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  id="c-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <label htmlFor="c-company">
                  Company <span className="text-red-500">*</span>
                </label>
                <input
                  id="c-company"
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={(e) =>
                    setFormData({ ...formData, company: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <label htmlFor="c-subject">
                  Subject <span className="text-red-500">*</span>
                </label>
                <input
                  id="c-subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <label htmlFor="c-service">
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="c-service"
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  required
                ></textarea>
              </div>

              <div className="form-row form-row-submit">
                <button
                  type="submit"
                  className="btn-submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "Send"}
                </button>
              </div>
            </form>
          </div>

          {/* Right: Info card */}
          <div className="contact-info-card">
            <h3>Hi, we are always here to help you.</h3>

            <div className="info-row">
              <span className="info-icon">
                <Image
                  src="/images/famicons_location.png"
                  alt=""
                  width={32}
                  height={32}
                  aria-hidden="true"
                />
              </span>
              <div className="info-text">
                <strong>Windor Verifications LLC</strong>
              </div>
            </div>

            <div className="info-row">
              <span className="info-icon">
                <Image
                  src="/images/ic_round-email.png"
                  alt=""
                  width={32}
                  height={32}
                  aria-hidden="true"
                />
              </span>
              <div className="info-text">
                <a href="mailto:info@windor.app">info@windor.app</a>
              </div>
            </div>

            <div className="contact-social">
              <a href="#" aria-label="Facebook">
                <Image
                  src="/images/entypo-social_facebook-with-circle.png"
                  alt="Facebook"
                  width={36}
                  height={36}
                />
              </a>
              <a href="#" aria-label="Instagram">
                <Image
                  src="/images/mage_instagram-circle.png"
                  alt="Instagram"
                  width={36}
                  height={36}
                />
              </a>
            </div>
          </div>
        </div>

        <Image
          className="contact-deco-arc"
          src="/images/Vector_3.png"
          alt=""
          width={220}
          height={220}
          aria-hidden="true"
        />
      </section>
    </main>
  );
}
