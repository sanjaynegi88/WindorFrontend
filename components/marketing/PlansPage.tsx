"use client";

import React, { useState, useEffect, useCallback } from "react";
import { RefreshCw, AlertTriangle, Loader2 } from "lucide-react";
import { RolePlansSection } from "./RolePlansSection";
import {
  getApiBaseUrl,
  normalizeMembershipData,
} from "@/lib/marketing-api";

interface RoleConfig {
  id: string;
  name: string;
  heading: string;
  description: string;
  apiKey: string;
}

const ROLE_DEFINITIONS: RoleConfig[] = [
  {
    id: "contractor",
    name: "Contractors",
    heading: "Contractor Plans",
    description:
      "Access the tools you need to manage jobs, track installations, and grow your contracting business.",
    apiKey: "CONTRACTOR",
  },
  {
    id: "manufacturer",
    name: "Manufacturers",
    heading: "Manufacturer Plans",
    description:
      "Centralize documentation, warranty tracking, and product verification across all distributed projects.",
    apiKey: "MANUFACTURER",
  },
  {
    id: "home-owner",
    name: "Home Owners",
    heading: "Home Owner Plans",
    description:
      "Monitor your properties, review installation reports, and stay informed at every step.",
    apiKey: "PROPERTY_OWNER",
  },
  {
    id: "insurance-company",
    name: "Insurance Companies",
    heading: "Insurance Company Plans",
    description:
      "Get detailed property verification reports and streamlined data access for faster underwriting decisions.",
    apiKey: "INSURANCE_COMPANY",
  },
  {
    id: "realtor",
    name: "Realtors",
    heading: "Realtor Plans",
    description:
      "Access verified reports and property histories to support smooth real estate transactions.",
    apiKey: "REALTOR",
  },
];

export function PlansPageComponent({
  initialData,
}: {
  initialData?: Record<string, any>;
  roles?: any[];
}) {
  const hasInitial = Boolean(
    initialData && Object.keys(initialData).length > 0,
  );
  const [plansData, setPlansData] = useState<Record<string, any>>(() =>
    hasInitial ? normalizeMembershipData({ ...initialData }) : {},
  );
  const [isLoading, setIsLoading] = useState<boolean>(!hasInitial);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadPlansFromApi = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const baseUrl = getApiBaseUrl();
      const url = baseUrl
        ? `${baseUrl}/api/membership-plans/public`
        : "/api/membership-plans/public";
      const res = await fetch(url, {
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) {
        throw new Error(`Plans API returned status ${res.status}`);
      }
      const json = await res.json();
      if (json?.data && Object.keys(json.data).length > 0) {
        setPlansData(normalizeMembershipData(json.data));
      } else {
        setPlansData({});
        setLoadError("No membership plans were returned by the API.");
      }
    } catch (err: any) {
      setLoadError(
        err?.message || "Unable to load membership plans from the API.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasInitial) {
      loadPlansFromApi();
    }
  }, [hasInitial, loadPlansFromApi]);

  // Extract plans for a given role from the dataset
  const getPlansForRole = (role: RoleConfig) => {
    const direct =
      plansData[role.apiKey] ||
      plansData[role.id] ||
      plansData[role.apiKey.toLowerCase()] ||
      plansData[role.id.replace(/-/g, "_")];

    if (direct && Array.isArray(direct) && direct.length > 0) {
      return direct;
    }

    return [];
  };

  const rolesWithPlans = ROLE_DEFINITIONS.map((role) => ({
    role,
    plans: getPlansForRole(role),
  })).filter((entry) => entry.plans.length > 0);

  return (
    <main
      className="plans-page"
      style={{
        background: "#f8fbff",
        paddingTop: "190px",
        paddingBottom: "120px",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "1240px",
          margin: "0 auto",
          padding: "0 20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* PAGE HEADER (CLEAR OF NAVBAR WITH GENEROUS TOP PADDING) */}
        <div className="flex flex-col items-center mb-16 space-y-3 text-center max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl text-foreground">
            Choose Your Plan
          </h1>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
            Simple, <span className="text-primary italic">transparent</span>{" "}
            pricing
          </h2>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Manage users, memberships, and platform settings across your entire
            organization.
          </p>

          {/* Auto-Pay Info Badge */}
          <div className="flex items-center gap-2 bg-muted/40 p-2.5 px-4 rounded-2xl border border-border/50 backdrop-blur-sm shadow-inner text-xs font-medium text-muted-foreground mt-2">
            <RefreshCw className="w-4 h-4 text-primary shrink-0" />
            <span>
              Auto-Pay: Enabled by default for new subscriptions (cancel
              anytime)
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <Loader2 className="w-8 h-8 text-[#1CA7A6] animate-spin" />
            <p className="text-sm text-slate-500">
              Loading membership plans...
            </p>
          </div>
        ) : loadError || rolesWithPlans.length === 0 ? (
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#1f2a44]">
              Plans Unavailable
            </h3>
            <p className="text-sm text-slate-600">
              {loadError ||
                "No membership plans were returned by the server. Please try again shortly."}
            </p>
            <button
              type="button"
              onClick={loadPlansFromApi}
              className="btn primary inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Retry
            </button>
          </div>
        ) : (
          /* CONTINUOUS SCROLLABLE ROLE SECTIONS (EACH FULLY CENTERED) */
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "96px",
              width: "100%",
              alignItems: "center",
            }}
          >
            {rolesWithPlans.map(({ role, plans: rolePlans }) => (
              <section
                key={role.id}
                id={role.id}
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <RolePlansSection
                  roleId={role.id}
                  heading={role.heading}
                  description={role.description}
                  plans={rolePlans}
                />
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
