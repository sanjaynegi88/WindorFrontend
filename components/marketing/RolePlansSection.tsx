"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Check, Crown, Star } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export interface PlanCardItem {
  id?: string;
  name?: string;
  title?: string;
  description?: string | null;
  monthlyAmount?: string | number | null;
  yearlyAmount?: string | number | null;
  monthlyPriceId?: string | null;
  annualyPriceId?: string | null;
  amount?: string;
  period?: string;
  planType?: "monthly" | "annualy" | "both" | string;
  billedAnnually?: boolean | string;
  rolePill?: string;
  targetRole?: string;
  level?: string;
  level_info?: {
    id?: string;
    name?: string;
    role?: string;
    priority?: number;
    is_free?: boolean;
    features?: Record<string, any>;
  };
  features?: any;
  link?: string;
  buttonLink?: string;
  buttonText?: string;
  [key: string]: any;
}

export interface RolePlansSectionProps {
  roleId?: string;
  heading?: string;
  description?: string;
  plans?: any[];
  cards?: any[];
  defaultAnnual?: boolean;
  className?: string;
  hideHeader?: boolean;
}

const roleDisplayNames: Record<string, string> = {
  contractor: "CONTRACTORS",
  CONTRACTOR: "CONTRACTORS",
  property_owner: "HOME OWNERS",
  PROPERTY_OWNER: "HOME OWNERS",
  home_owner: "HOME OWNERS",
  insurance_company: "INSURANCE COMPANIES",
  INSURANCE_COMPANY: "INSURANCE COMPANIES",
  insurance: "INSURANCE COMPANIES",
  realtor: "REALTORS",
  REALTOR: "REALTORS",
  manufacturer: "MANUFACTURERS",
  MANUFACTURER: "MANUFACTURERS",
};

export function RolePlansSection({
  roleId,
  heading,
  description,
  plans,
  cards,
  defaultAnnual = false,
  className = "",
  hideHeader = false,
}: RolePlansSectionProps) {
  const rawList: PlanCardItem[] =
    plans && plans.length > 0 ? plans : cards && cards.length > 0 ? cards : [];

  // Determine availability of monthly vs annual plans
  const hasMonthlyPlans = rawList.some((p) => {
    if (p.planType) return p.planType === "monthly" || p.planType === "both";
    return p.monthlyAmount !== null && p.monthlyAmount !== undefined;
  });

  const hasAnnualPlans = rawList.some((p) => {
    if (p.planType) return p.planType === "annualy" || p.planType === "both";
    return p.yearlyAmount !== null && p.yearlyAmount !== undefined;
  });

  const showBillingToggle = hasMonthlyPlans && hasAnnualPlans;

  // Exact toggle default logic from protected plans page
  const [isAnnual, setIsAnnual] = useState<boolean>(() => {
    if (!hasMonthlyPlans && hasAnnualPlans) return true;
    if (hasMonthlyPlans && !hasAnnualPlans) return false;
    return defaultAnnual;
  });

  useEffect(() => {
    if (!hasMonthlyPlans && hasAnnualPlans) {
      setIsAnnual(true);
    } else if (hasMonthlyPlans && !hasAnnualPlans) {
      setIsAnnual(false);
    }
  }, [hasMonthlyPlans, hasAnnualPlans]);

  // Filter plans based on the toggle
  const visiblePlans = rawList.filter((plan) => {
    if (plan.planType) {
      if (plan.planType === "both") return true;
      return isAnnual
        ? plan.planType === "annualy"
        : plan.planType === "monthly";
    }
    const amount = isAnnual ? plan.yearlyAmount : plan.monthlyAmount;
    return amount !== null && amount !== undefined;
  });

  if (rawList.length === 0) {
    return null;
  }

  const roleName =
    (roleId && roleDisplayNames[roleId]) ||
    (rawList[0]?.targetRole && roleDisplayNames[rawList[0].targetRole]) ||
    "MEMBERS";

  return (
    <div
      className={`w-full flex flex-col items-center justify-center ${className}`}
      data-role={roleId}
      style={{ width: "100%" }}
    >
      {/* SECTION HEADER & BILLING TOGGLE (PERFECTLY CENTERED) */}
      {!hideHeader && (heading || showBillingToggle) && (
        <div className="flex flex-col items-center justify-center text-center mb-12 space-y-3 max-w-3xl mx-auto">
          {heading && (
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {heading}
            </h2>
          )}
          {description && (
            <p className="text-base text-muted-foreground max-w-xl mx-auto">
              {description}
            </p>
          )}

          {showBillingToggle && (
            <div className="flex items-center gap-4 bg-muted/40 p-2 px-5 rounded-2xl border border-border/50 backdrop-blur-sm shadow-inner mt-3">
              <span
                className={cn(
                  "text-sm font-medium transition-colors",
                  !isAnnual
                    ? "text-foreground font-semibold"
                    : "text-muted-foreground",
                )}
              >
                Monthly
              </span>
              <Switch
                checked={isAnnual}
                onCheckedChange={setIsAnnual}
                className="data-[state=checked]:bg-primary"
                aria-label={`Toggle annual billing for ${heading || "plans"}`}
              />
              <span
                className={cn(
                  "text-sm font-medium transition-colors",
                  isAnnual
                    ? "text-foreground font-semibold"
                    : "text-muted-foreground",
                )}
              >
                Annual
              </span>
            </div>
          )}
        </div>
      )}

      {/* CARDS CONTAINER (FLEX CENTERED SO 1, 2, 3, OR 4 CARDS ARE ALWAYS IN THE MIDDLE) */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "stretch",
          gap: "28px",
          width: "100%",
          maxWidth: "1240px",
          margin: "0 auto",
        }}
      >
        {visiblePlans.map((plan, index) => {
          const planName = plan.name || plan.title || "Standard Plan";
          const planLevel = plan.level_info?.name || plan.level;

          const targetRoleStr = (plan.targetRole || roleId || "").toUpperCase();
          const isContractor = targetRoleStr.includes("CONTRACTOR");

          // Extract amount
          let amountStr: string | null = null;
          if (plan.planType) {
            amountStr = (plan.amount || "").replace(/^\$/, "");
          } else {
            const rawAmount = isAnnual ? plan.yearlyAmount : plan.monthlyAmount;
            if (rawAmount !== null && rawAmount !== undefined) {
              amountStr = String(rawAmount);
            }
          }

          const numAmount = amountStr ? parseFloat(amountStr) : 0;
          const isFree = isNaN(numAmount) || numAmount === 0;

          // Price label
          let priceDisplay = `$${amountStr}`;
          if (isFree) {
            priceDisplay = isContractor ? "15-day free trial" : "Free";
          }

          // Register Link with plan_id and price_id
          const roleSlug = (plan.targetRole || roleId || "contractor")
            .toLowerCase()
            .replace(/s$/, "");
          const priceId = isAnnual
            ? plan.annualyPriceId || plan.annualy_price_id
            : plan.monthlyPriceId || plan.monthly_price_id;

          const registerHref =
            plan.buttonLink ||
            plan.link ||
            `/register?role=${roleSlug}${plan.id ? `&plan_id=${plan.id}` : ""}${
              priceId ? `&price_id=${priceId}` : ""
            }`;

          // Level subtitle text inside the role pill
          let levelSubtitle: string | null = null;
          if (
            isContractor &&
            (planLevel?.toLowerCase().includes("free") || isFree)
          ) {
            levelSubtitle = "15-day free trial";
          } else if (planLevel) {
            levelSubtitle = `${planLevel} level`;
          } else if (targetRoleStr.includes("INSURANCE") && plan.maxReports) {
            levelSubtitle = `${plan.maxReports} reports/mo`;
          }

          // Features from plan.features exactly matching protected page
          const rawFeatures = plan.features || {};
          let featureEntries: Array<{
            label: string;
            displayValue: string | null;
          }> = [];

          if (Array.isArray(plan.features)) {
            featureEntries = plan.features.map((f: any) => ({
              label: f.text || f.title || f.name || String(f),
              displayValue: f.small || f.detail || null,
            }));
          } else if (typeof rawFeatures === "object" && rawFeatures !== null) {
            for (const [key, value] of Object.entries(rawFeatures)) {
              if (
                value === false ||
                value === "false" ||
                value === "no" ||
                value === null ||
                value === undefined
              ) {
                continue;
              }

              let displayVal: string | null = null;
              if (
                typeof value === "object" &&
                value !== null &&
                (value as any).description
              ) {
                displayVal = (value as any).description;
              } else if (
                typeof value === "string" &&
                value.trim() &&
                value !== "true" &&
                value !== "false" &&
                value !== "yes" &&
                value !== "no"
              ) {
                displayVal = value;
              } else if (typeof value === "number") {
                displayVal = String(value);
              }

              featureEntries.push({
                label: key.replace(/_/g, " "),
                displayValue: displayVal,
              });
            }
          }

          return (
            <motion.div
              key={plan.id ? `${plan.id}-${index}` : index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              style={{
                width: "360px",
                maxWidth: "100%",
                flex: "0 1 360px",
                display: "flex",
              }}
            >
              <div
                className="group relative flex flex-col w-full h-full p-8 rounded-4xl border hover:bg-[#339FD0] hover:border-border transition-all duration-500 overflow-hidden hover:shadow-2xl"
                style={{
                  backgroundColor: "#212B45",
                  borderColor: "#339FD0",
                  borderRadius: "32px",
                  minHeight: "520px",
                }}
              >
                {/* Header Icon (White Rounded Square with Star) */}
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:text-[#339FD0] shadow-sm shrink-0"
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#212B45",
                    borderRadius: "16px",
                  }}
                >
                  <Star className="w-6 h-6 stroke-[1.5]" />
                </div>

                {/* Plan Name & Description */}
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-white mb-2 tracking-tight">
                    {planName}
                  </h3>
                  <p className="text-white text-sm line-clamp-2 min-h-10 opacity-90">
                    {plan.description ||
                      "Essential property inspection and verification tools."}
                  </p>
                </div>

                {/* Price Display */}
                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span
                      className={cn(
                        "text-white tracking-tighter",
                        isFree && isContractor
                          ? "text-2xl sm:text-3xl font-bold"
                          : "text-4xl font-bold",
                      )}
                    >
                      {priceDisplay}
                    </span>
                    {!isFree && (
                      <span className="text-white text-sm font-medium">
                        /{isAnnual ? "year" : "month"}
                      </span>
                    )}
                  </div>
                  {isAnnual && !isFree && (
                    <p className="text-[10px] text-white/70 font-bold uppercase mt-1 tracking-widest">
                      Billed annually
                    </p>
                  )}
                </div>

                {/* Features Section */}
                <div className="grow space-y-3 mb-8">
                  <p className="text-xs font-bold uppercase tracking-widest text-white/50 border-b border-white/10 pb-2">
                    Features included
                  </p>

                  {/* Role Pill Banner */}
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 border border-white/10">
                    <Crown className="w-3.5 h-3.5 text-white/70 shrink-0" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      {roleName}
                      {levelSubtitle && (
                        <span className="ml-1 text-white/60 normal-case font-medium">
                          — {levelSubtitle}
                        </span>
                      )}
                    </span>
                  </div>

                  {/* Feature Rows */}
                  {featureEntries.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2.5">
                      <div className="mt-0.5 size-4 rounded-full flex items-center justify-center shrink-0 bg-white/20">
                        <Check className="w-2.5 h-2.5 stroke-[3px] text-white" />
                      </div>
                      <span className="text-sm text-white font-medium">
                        <span className="capitalize">{feat.label}</span>
                        {feat.displayValue && (
                          <span className="ml-1 text-white/60 text-xs font-normal">
                            ({feat.displayValue})
                          </span>
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Action Button */}
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full h-12 rounded-xl text-md font-bold transition-all duration-300 hover:bg-white text-white hover:text-[#339FD0] border-white/30 bg-transparent mt-auto"
                  asChild
                >
                  <Link href={registerHref}>
                    {plan.buttonText || "Get Started"}
                  </Link>
                </Button>

                <p className="text-[10px] text-center text-white/40 mt-4 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  Secure stripe checkout
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
