"use client";

import React from "react";
import Link from "next/link";
import { Check, Loader2, Star, Zap, Building2, Crown } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface PlanLevelInfo {
  id?: string;
  name?: string;
  role?: string;
  priority?: number;
  is_free?: boolean;
  features?: Record<string, any>;
  [key: string]: any;
}

export interface MembershipPlanItem {
  id?: string;
  name: string;
  description?: string | null;
  monthlyAmount?: string | number | null;
  yearlyAmount?: string | number | null;
  monthlyPriceId?: string | null;
  annualyPriceId?: string | null;
  monthly_price_id?: string | null;
  annualy_price_id?: string | null;
  targetRole?: string;
  target_role?: string;
  level?: string;
  level_id?: string;
  level_info?: PlanLevelInfo;
  priority?: number;
  maxReports?: number | null;
  maxCities?: number | null;
  maxProperties?: number | null;
  maxProjects?: number | null;
  maxUsers?: number | null;
  isUnlimitedProperties?: boolean;
  isUnlimitedProjects?: boolean;
  isUnlimitedAccess?: boolean;
  features?: Record<string, any> | Array<any>;
  isActive?: boolean;
  [key: string]: any;
}

export interface MembershipPlanCardProps {
  plan: MembershipPlanItem;
  isAnnual: boolean;
  index?: number;
  isCurrentPlan?: boolean;
  isCurrentPlanFree?: boolean;
  isPlanUpgrade?: boolean;
  isPlanDowngrade?: boolean;
  subscribingPlanId?: string | null;
  isCancelling?: boolean;
  onPlanClick?: (plan: MembershipPlanItem) => void;
  buttonHref?: string;
  buttonText?: string;
  className?: string;
}

const planIcons: Record<string, any> = {
  Starter: Zap,
  Professional: Crown,
  Enterprise: Building2,
};

export function MembershipPlanCard({
  plan,
  isAnnual,
  index = 0,
  isCurrentPlan = false,
  isCurrentPlanFree = false,
  isPlanUpgrade = false,
  isPlanDowngrade = false,
  subscribingPlanId = null,
  isCancelling = false,
  onPlanClick,
  buttonHref,
  buttonText,
  className,
}: MembershipPlanCardProps) {
  const Icon = planIcons[plan.name] || Star;

  const targetRoleStr = (
    plan.targetRole ||
    plan.target_role ||
    ""
  ).toUpperCase();
  const isContractor = targetRoleStr === "CONTRACTOR";

  const rawAmount = isAnnual ? plan.yearlyAmount : plan.monthlyAmount;
  const numAmount =
    rawAmount !== null && rawAmount !== undefined ? Number(rawAmount) : 0;
  const isFree = isNaN(numAmount) || numAmount === 0;

  // Format price display
  let priceText = `$${rawAmount}`;
  if (isFree) {
    priceText = isContractor ? "15-day free trial" : "Free";
  }

  // Format role name display (e.g. "contractors", "home owners", "manufacturers")
  const formatRoleTitle = (role?: string) => {
    if (!role) return "MEMBERS";
    const upper = role.toUpperCase();
    if (upper.includes("INSURANCE")) return "insurance companies";
    if (upper === "PROPERTY_OWNER" || upper === "HOME_OWNER")
      return "home owners";
    return `${role.replace(/_/g, " ").toLowerCase()}s`;
  };

  // Format level pill subtitle
  const getLevelSubtitle = () => {
    const planLevel = plan.level_info?.name || plan.level;
    if (isContractor) {
      if (planLevel?.toLowerCase().includes("free") || isFree) {
        return "— 15-day free trial";
      }
      if (planLevel) {
        return `— ${planLevel} level`;
      }
    } else if (planLevel) {
      return `— ${planLevel} level`;
    }
    if (
      (targetRoleStr === "INSURANCE" ||
        targetRoleStr === "INSURANCE_COMPANY") &&
      plan.maxReports
    ) {
      return `— ${plan.maxReports} reports/mo`;
    }
    return null;
  };

  // Prepare feature rows
  const featureEntries: Array<{
    key: string;
    label: string;
    displayValue: string | null;
    isEnabled: boolean;
  }> = [];

  const rawFeatures = plan.features;
  if (
    rawFeatures &&
    typeof rawFeatures === "object" &&
    !Array.isArray(rawFeatures)
  ) {
    for (const [key, value] of Object.entries(rawFeatures)) {
      const isExplicitFalse =
        value === false || value === "false" || value === "no";
      const isEnabled =
        typeof value === "object" && value !== null
          ? Boolean((value as any).enabled)
          : !isExplicitFalse;

      const displayVal =
        typeof value === "object" && value !== null
          ? (value as any).description
          : typeof value === "string" &&
              value.trim() !== "" &&
              value !== "true" &&
              value !== "false" &&
              value !== "yes" &&
              value !== "no"
            ? value
            : typeof value === "number"
              ? String(value)
              : null;

      featureEntries.push({
        key,
        label: key.replace(/_/g, " "),
        displayValue: displayVal,
        isEnabled,
      });
    }
  } else if (Array.isArray(rawFeatures)) {
    rawFeatures.forEach((item, idx) => {
      if (typeof item === "string") {
        featureEntries.push({
          key: `feat-${idx}`,
          label: item,
          displayValue: null,
          isEnabled: true,
        });
      } else if (item && typeof item === "object") {
        featureEntries.push({
          key: item.key || `feat-${idx}`,
          label: item.title || item.name || item.text || item.label || "",
          displayValue: item.detail || item.value || null,
          isEnabled: item.enabled !== false,
        });
      }
    });
  }

  // Fallback to top-level specs if features object is empty
  if (featureEntries.length === 0) {
    if (plan.maxCities && plan.maxCities > 0) {
      featureEntries.push({
        key: "max_cities",
        label: "Max Cities",
        displayValue: String(plan.maxCities),
        isEnabled: true,
      });
    }
    if (plan.isUnlimitedProjects) {
      featureEntries.push({
        key: "project_add",
        label: "Project Add",
        displayValue: "Unlimited",
        isEnabled: true,
      });
    } else if (plan.maxProjects && plan.maxProjects > 0) {
      featureEntries.push({
        key: "projects",
        label: "Projects",
        displayValue: `Up to ${plan.maxProjects}`,
        isEnabled: true,
      });
    }
    if (plan.isUnlimitedProperties) {
      featureEntries.push({
        key: "property_add",
        label: "Property Add",
        displayValue: "Unlimited",
        isEnabled: true,
      });
    } else if (plan.maxProperties && plan.maxProperties > 0) {
      featureEntries.push({
        key: "properties",
        label: "Properties",
        displayValue: `Up to ${plan.maxProperties}`,
        isEnabled: true,
      });
    }
    if (plan.maxReports && plan.maxReports > 0) {
      featureEntries.push({
        key: "reports",
        label: "Reports",
        displayValue: `Up to ${plan.maxReports}`,
        isEnabled: true,
      });
    }
    if (plan.maxUsers && plan.maxUsers > 0) {
      featureEntries.push({
        key: "users",
        label: "Additional Users",
        displayValue: `Up to ${plan.maxUsers}`,
        isEnabled: true,
      });
    }
  }

  const levelSubtitle = getLevelSubtitle();
  const roleTitle = formatRoleTitle(plan.targetRole || plan.target_role);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={cn("relative flex flex-col h-full", className)}
    >
      {/* Current Plan Badge */}
      {isCurrentPlan && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20">
          <Badge className="bg-green-500 hover:bg-green-600 border-none px-4 py-1.5 shadow-xl shadow-green-500/20 flex items-center gap-1.5 text-white">
            <Check className="w-3.5 h-3.5" />
            Current Plan
          </Badge>
        </div>
      )}

      {/* Card Body */}
      <div className="group relative flex flex-col w-full h-full p-8 rounded-4xl border hover:bg-[#339FD0] bg-secondary-new hover:border-border border-[#339FD0] transition-all duration-500 overflow-hidden hover:shadow-xl">
        {/* Top Icon & Title */}
        <div className="mb-6">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:text-[#339FD0] bg-white text-secondary-new">
            <Icon className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2 tracking-tight">
            {plan.name}
          </h3>
          <p className="text-white text-sm line-clamp-2 min-h-10">
            {plan.description ||
              "Essential property inspection and verification tools."}
          </p>
        </div>

        {/* Price Section */}
        <div className="mb-8">
          <div className="flex items-baseline gap-1">
            <span
              className={cn(
                "text-white tracking-tighter",
                isFree && isContractor
                  ? "text-2xl sm:text-3xl font-bold"
                  : "text-4xl",
              )}
            >
              {priceText}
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

        {/* Features List */}
        <div className="grow space-y-3 mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-white/50 border-b border-white/10 pb-2">
            Features included
          </p>

          {(plan.targetRole || plan.target_role) && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 border border-white/10">
              <Crown className="w-3.5 h-3.5 text-white/70 shrink-0" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                {roleTitle}
                {levelSubtitle && (
                  <span className="ml-1 text-white/60 normal-case font-medium">
                    {levelSubtitle}
                  </span>
                )}
              </span>
            </div>
          )}

          {featureEntries.map((feat) => (
            <div key={feat.key} className="flex items-start gap-2.5">
              <div
                className={cn(
                  "mt-0.5 size-4 rounded-full flex items-center justify-center shrink-0",
                  feat.isEnabled ? "bg-white/20" : "bg-white/5",
                )}
              >
                <Check
                  className={cn(
                    "w-2.5 h-2.5 stroke-[3px]",
                    feat.isEnabled ? "text-white" : "text-white/20",
                  )}
                />
              </div>
              <span
                className={cn(
                  "text-sm",
                  feat.isEnabled
                    ? "text-white font-medium"
                    : "text-white/30 line-through decoration-dotted",
                )}
              >
                <span className="capitalize">{feat.label}</span>
                {feat.displayValue && (
                  <span className="ml-1 text-white/60 text-xs">
                    ({feat.displayValue})
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>

        {/* Action Button & Stripe Disclaimer */}
        {!isCurrentPlan && (
          <div className="mt-auto">
            {buttonHref ? (
              <Button
                size="lg"
                variant="outline"
                className="w-full h-12 rounded-xl text-md font-bold transition-all duration-300 hover:bg-white text-white hover:text-[#339FD0] border-white/20 bg-transparent"
                asChild
              >
                <Link href={buttonHref}>{buttonText || "Get Started"}</Link>
              </Button>
            ) : (
              <Button
                size="lg"
                variant="outline"
                disabled={subscribingPlanId !== null || isCancelling}
                className="w-full h-12 rounded-xl text-md font-bold transition-all duration-300 hover:bg-white text-white hover:text-[#339FD0]"
                onClick={() => onPlanClick?.(plan)}
              >
                {subscribingPlanId === plan.id ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : !isCurrentPlanFree ? (
                  isPlanUpgrade ? (
                    "Upgrade Plan"
                  ) : isPlanDowngrade ? (
                    "Downgrade Plan"
                  ) : (
                    "Switch Plan"
                  )
                ) : (
                  buttonText || "Get Started"
                )}
              </Button>
            )}

            <p className="text-[10px] text-center text-white/40 mt-4 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              Secure stripe checkout
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
