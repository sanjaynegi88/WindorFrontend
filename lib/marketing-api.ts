export interface ApiMembershipPlan {
  id: string;
  name: string;
  level?: string;
  targetRole?: string;
  target_role?: string;
  monthlyAmount?: string | number | null;
  yearlyAmount?: string | number | null;
  monthly_amount?: string | number | null;
  yearly_amount?: string | number | null;
  monthlyPriceId?: string | null;
  annualyPriceId?: string | null;
  monthly_price_id?: string | null;
  annualy_price_id?: string | null;
  description?: string | null;
  isActive?: boolean;
  is_active?: boolean;
  maxCities?: number | null;
  maxReports?: number | null;
  maxProperties?: number | null;
  maxProjects?: number | null;
  maxUsers?: number | null;
  isUnlimitedProperties?: boolean;
  isUnlimitedProjects?: boolean;
  isUnlimitedAccess?: boolean;
  features?: Record<string, any>;
  level_id?: string;
  level_info?: {
    id?: string;
    name?: string;
    role?: string;
    priority?: number;
    is_free?: boolean;
    features?: Record<string, any>;
    createdAt?: string;
    updatedAt?: string;
    [key: string]: any;
  };
  specifications?: {
    max_properties?: number;
    max_projects?: number;
    max_reports?: number;
    max_cities?: number;
    max_users?: number;
    is_unlimited_properties?: boolean;
    is_unlimited_projects?: boolean;
    is_unlimited_access?: boolean;
    features?: Record<string, any>;
    [key: string]: any;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface MembershipPlansResponse {
  success: boolean;
  message: string;
  data: {
    property_owner?: ApiMembershipPlan[];
    contractor?: ApiMembershipPlan[];
    insurance_company?: ApiMembershipPlan[];
    realtor?: ApiMembershipPlan[];
    manufacturer?: ApiMembershipPlan[];
    PROPERTY_OWNER?: ApiMembershipPlan[];
    CONTRACTOR?: ApiMembershipPlan[];
    INSURANCE_COMPANY?: ApiMembershipPlan[];
    REALTOR?: ApiMembershipPlan[];
    MANUFACTURER?: ApiMembershipPlan[];
    [key: string]: ApiMembershipPlan[] | undefined;
  };
}

export interface CmsPageResponse {
  success?: boolean;
  page?: string;
  parent?: string;
  data?: Record<string, any>;
  [key: string]: any;
}

export function normalizeMembershipData(data: Record<string, any>) {
  if (!data) return {};
  data.contractor = data.contractor || data.CONTRACTOR || [];
  data.property_owner = data.property_owner || data.PROPERTY_OWNER || [];
  data.insurance_company =
    data.insurance_company || data.INSURANCE_COMPANY || [];
  data.realtor = data.realtor || data.REALTOR || [];
  data.manufacturer = data.manufacturer || data.MANUFACTURER || [];

  data.CONTRACTOR = data.CONTRACTOR || data.contractor;
  data.PROPERTY_OWNER = data.PROPERTY_OWNER || data.property_owner;
  data.INSURANCE_COMPANY = data.INSURANCE_COMPANY || data.insurance_company;
  data.REALTOR = data.REALTOR || data.realtor;
  data.MANUFACTURER = data.MANUFACTURER || data.manufacturer;

  return data;
}

export function getApiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_BASE_URL || "";
  return url.replace(/\/$/, "");
}

export interface MarketingPageMapping {
  cmsSlug: string;
  parentSlug?: string;
}

/**
 * Exact canonical mapping matching MARKETING_PAGES in admin/marketing-content/page.tsx.
 * Maps both route paths and internal CMS IDs to the exact cmsSlug and parentSlug expected by /api/cms/content.
 */
export const MARKETING_SLUG_MAP: Record<string, MarketingPageMapping> = {
  // Main Pages
  home: { cmsSlug: "home" },
  "about-us": { cmsSlug: "about-us" },
  about_us: { cmsSlug: "about-us" },
  contact: { cmsSlug: "contact" },
  services: { cmsSlug: "services" },
  resources: { cmsSlug: "resources" },

  // Services Sub-menu
  documentation: { cmsSlug: "documentation", parentSlug: "services" },
  verification: { cmsSlug: "verification", parentSlug: "services" },
  "verification-services": { cmsSlug: "verification", parentSlug: "services" },
  reporting: { cmsSlug: "reporting", parentSlug: "services" },

  // We Serve
  "home-owner": { cmsSlug: "we_serve_home_owner" },
  home_owner: { cmsSlug: "we_serve_home_owner" },
  we_serve_home_owner: { cmsSlug: "we_serve_home_owner" },

  "insurance-companies": { cmsSlug: "we_serve_insurance_companies" },
  insurance_companies: { cmsSlug: "we_serve_insurance_companies" },
  we_serve_insurance_companies: { cmsSlug: "we_serve_insurance_companies" },

  "city-inspectors": { cmsSlug: "we_serve_city_inspectors" },
  city_inspectors: { cmsSlug: "we_serve_city_inspectors" },
  we_serve_city_inspectors: { cmsSlug: "we_serve_city_inspectors" },

  contractor: { cmsSlug: "we_serve_contractors" },
  contractors: { cmsSlug: "we_serve_contractors" },
  we_serve_contractors: { cmsSlug: "we_serve_contractors" },

  // We Help
  realtors: { cmsSlug: "we_help_realtor" },
  realtor: { cmsSlug: "we_help_realtor" },
  we_help_realtor: { cmsSlug: "we_help_realtor" },

  distributors: { cmsSlug: "we_help_distributer" },
  distributor: { cmsSlug: "we_help_distributer" },
  we_help_distributer: { cmsSlug: "we_help_distributer" },
  we_help_distributor: { cmsSlug: "we_help_distributer" },

  manufacturers: { cmsSlug: "we_help_manufacturer" },
  manufacturer: { cmsSlug: "we_help_manufacturer" },
  we_help_manufacturer: { cmsSlug: "we_help_manufacturer" },

  // Resources
  faq: { cmsSlug: "resources_faqs" },
  faqs: { cmsSlug: "resources_faqs" },
  resources_faqs: { cmsSlug: "resources_faqs" },
};

/**
 * Fetch marketing CMS content by page slug.
 */
export async function fetchMarketingCms(
  slug: string,
  parent?: string,
): Promise<CmsPageResponse | null> {
  try {
    const baseUrl = getApiBaseUrl();
    const mapping = MARKETING_SLUG_MAP[slug];
    const targetSlug = mapping ? mapping.cmsSlug : slug;
    const targetParent = parent || mapping?.parentSlug;

    const query = targetParent
      ? `/api/cms/content?page=${encodeURIComponent(targetSlug)}&parent=${encodeURIComponent(targetParent)}`
      : `/api/cms/content?page=${encodeURIComponent(targetSlug)}`;

    const url = baseUrl ? `${baseUrl}${query}` : query;

    const res = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      console.warn(
        `[CMS API] Failed fetching content for ${slug}: ${res.status}`,
      );
      return null;
    }

    const json = await res.json();
    return json?.data ? json : { success: true, data: json };
  } catch (err) {
    console.error(`[CMS API] Error fetching content for ${slug}:`, err);
    return null;
  }
}

/**
 * Fetch public membership plans for all roles.
 */
export async function fetchPublicMembershipPlans(): Promise<MembershipPlansResponse> {
  try {
    const baseUrl = getApiBaseUrl();
    const res = await fetch(`${baseUrl}/api/membership-plans/public`, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
    });

    if (res.ok) {
      const json = await res.json();
      if (json && json.data) {
        normalizeMembershipData(json.data);
        return json;
      }
    } else {
      console.warn(
        `[Membership API] Failed fetching public plans (${res.status})`,
      );
    }
  } catch (err) {
    console.error(
      "[Membership API] Error fetching public membership plans:",
      err,
    );
  }

  return {
    success: false,
    message: "Failed to fetch public membership plans",
    data: {},
  };
}

export function formatPrice(
  amount: number | string | null | undefined,
): string {
  if (amount === null || amount === undefined) return "Free";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num) || num === 0) return "Free";
  return num % 1 === 0 ? `$${num}.00` : `$${num.toFixed(2)}`;
}

export interface PlanFeatureItem {
  name: string;
  detail?: string;
  enabled?: boolean;
}

/**
 * Normalize all plan specifications, features, and limits into clean feature items.
 */
export function normalizePlanFeatures(plan: any): PlanFeatureItem[] {
  const items: PlanFeatureItem[] = [];
  if (!plan) return items;

  // 1. Unlimited properties vs max properties
  const isUnlimitedProps =
    plan.isUnlimitedProperties ?? plan.specifications?.is_unlimited_properties;
  const maxProps = plan.maxProperties ?? plan.specifications?.max_properties;
  if (isUnlimitedProps) {
    items.push({ name: "Property Address Inputs", detail: "Unlimited" });
  } else if (maxProps && Number(maxProps) > 0) {
    items.push({ name: "Properties", detail: `Up to ${maxProps}` });
  }

  // 2. Unlimited projects vs max projects
  const isUnlimitedProj =
    plan.isUnlimitedProjects ?? plan.specifications?.is_unlimited_projects;
  const maxProj = plan.maxProjects ?? plan.specifications?.max_projects;
  if (isUnlimitedProj) {
    items.push({ name: "Projects", detail: "Unlimited" });
  } else if (maxProj && Number(maxProj) > 0) {
    items.push({ name: "Projects", detail: `Up to ${maxProj}` });
  }

  // 3. Reports / PDF reports
  const maxReps = plan.maxReports ?? plan.specifications?.max_reports;
  const customFeats = plan.features ?? plan.specifications?.features ?? {};
  if (customFeats.pdf_reports && Number(customFeats.pdf_reports) > 0) {
    items.push({ name: "Pdf Reports", detail: `${customFeats.pdf_reports}` });
  } else if (maxReps && Number(maxReps) > 0) {
    items.push({ name: "Reports", detail: `Up to ${maxReps}` });
  }

  // 4. Cities
  const maxCities = plan.maxCities ?? plan.specifications?.max_cities;
  if (maxCities && Number(maxCities) > 0) {
    items.push({ name: "Cities", detail: `Up to ${maxCities}` });
  }

  // 5. Additional users
  const maxUsers = plan.maxUsers ?? plan.specifications?.max_users;
  if (maxUsers && Number(maxUsers) > 0) {
    items.push({ name: "Additional Users", detail: `Up to ${maxUsers}` });
  }

  // 6. Unlimited platform access
  const isUnlimitedAcc =
    plan.isUnlimitedAccess ?? plan.specifications?.is_unlimited_access;
  if (isUnlimitedAcc) {
    items.push({ name: "Platform Access", detail: "Unlimited" });
  }

  // 7. Custom feature flags
  for (const [key, value] of Object.entries(customFeats)) {
    if (key === "pdf_reports") continue;
    if (value === false || value === "false" || value === "no") continue;

    let detail: string | undefined = undefined;
    if (
      typeof value === "string" &&
      value.trim() &&
      value !== "true" &&
      value !== "yes"
    ) {
      detail = value;
    } else if (typeof value === "number") {
      detail = String(value);
    } else if (
      typeof value === "object" &&
      value !== null &&
      (value as any).description
    ) {
      detail = (value as any).description;
    }

    const cleanName = key.replace(/_/g, " ");
    // Avoid duplicates
    if (!items.some((i) => i.name.toLowerCase() === cleanName.toLowerCase())) {
      items.push({ name: cleanName, detail });
    }
  }

  return items;
}

export function formatRolePill(plan: ApiMembershipPlan): string {
  const roleName = (plan.targetRole || plan.target_role || "User")
    .replace(/_/g, " ")
    .toUpperCase();
  const levelName = (
    plan.level_info?.name ||
    plan.level ||
    "Standard"
  ).toUpperCase();
  return `${roleName}S - ${levelName} level`;
}

export function getPlanRegisterLink(
  plan: ApiMembershipPlan,
  isAnnual = false,
): string {
  const role = (
    plan.targetRole ||
    plan.target_role ||
    "contractor"
  ).toLowerCase();
  const priceId = isAnnual
    ? plan.annualyPriceId || plan.annualy_price_id
    : plan.monthlyPriceId || plan.monthly_price_id;

  const params = new URLSearchParams();
  params.set("role", role);
  if (plan.id) params.set("plan_id", plan.id);
  if (priceId) params.set("price_id", priceId);

  return `/register?${params.toString()}`;
}

export function transformPlanCards(plans: ApiMembershipPlan[] = []) {
  return plans;
}

export interface ContactMessagePayload {
  name: string;
  phone_number: string;
  email: string;
  company: string;
  subject: string;
  message: string;
}

export interface ContactMessageResponse {
  success?: boolean;
  message?: string;
  data?: any;
}

/**
 * Submit a public contact form inquiry to POST /api/contact-messages.
 */
export async function submitContactMessage(
  payload: ContactMessagePayload,
): Promise<ContactMessageResponse> {
  const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
  const url = `${basePath}/api/contact-messages`;

  console.log("[Contact API] Submitting contact message:", { url, payload });

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = await res.json().catch(() => null);
  console.log("[Contact API] Response:", {
    status: res.status,
    ok: res.ok,
    body: json,
  });

  if (!res.ok || json?.success === false) {
    const errorMsg =
      (typeof json?.message === "string" && json.message) ||
      (typeof json?.error === "string" && json.error) ||
      `Request failed with status ${res.status}`;
    console.log("[Contact API] Submission failed:", errorMsg);
    throw new Error(errorMsg);
  }

  console.log("[Contact API] Submission succeeded:", json);
  return json || { success: true };
}
