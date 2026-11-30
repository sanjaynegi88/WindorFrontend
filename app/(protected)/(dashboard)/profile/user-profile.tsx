"use client";

import { useState, useEffect, useRef } from "react";
import { ImageSourcePickerDialog } from "@/components/modals/image-source-picker-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "motion/react";
import { Content } from "@/components/layouts/crm/components/content";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import {
  getUserProfile,
  updateUserProfile,
  getAuditLogs,
  signout,
  purchaseExtraUsers,
  getStates,
  getServiceProvided,
  getCities,
  getReportUsage,
  updateAutoRenewal,
} from "@/lib/actions";
import {
  Camera,
  Sparkles,
  Zap,
  Lock,
  X,
  UserRoundPen,
  LogOut,
  History,
  ArrowRight,
  Building2,
  Loader2,
  RefreshCw,
  FolderKanban,
  FileText,
  Users,
} from "lucide-react";
import { ScreenLoader } from "@/components/common/screen-loader";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ChangePasswordForm } from "@/components/forms/change-password-form";
import { formatDistanceToNow } from "date-fns";
import { useUser } from "@/components/providers/user-provider";

import { Checkbox } from "@/components/ui/checkbox";
import { cn, toPascalCase } from "@/lib/utils";
import { RoleForm } from "@/components/user-form/RoleForm";

const profileSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    role: z.string().optional(),
    full_name: z
      .string()
      .min(3, "Full name must be at least 3 characters")
      .regex(/^[^\s]+(\s[^\s]+)?$/, "Please enter and at most one space")
      .optional()
      .or(z.literal("")),
    profile_image_url: z.string().nullable().optional(),
    image: z.any().optional(),
    companyAddress: z.string().optional().or(z.literal("")),
    websiteUrl: z.string().optional().or(z.literal("")),
    licenseNumber: z.string().optional().or(z.literal("")),
    mobilePhone: z
      .string()
      .regex(/^\d{10}$/, "Must be exactly 10 digits")
      .optional()
      .or(z.literal("")),
    companyPhone: z
      .string()
      .regex(/^\d{10}$/, "Must be exactly 10 digits")
      .optional()
      .or(z.literal("")),
    city_id: z.string().optional().or(z.literal("")),
    serviceTypes: z.array(z.string()).optional(),
    other_service: z.string().optional().or(z.literal("")),
    propertyAddress: z.string().optional().or(z.literal("")),
    ownerDateStart: z.string().optional().or(z.literal("")),
    ownerDateEnd: z.string().optional().or(z.literal("")),
    present: z.boolean().optional(),
    state_id: z.string().optional().or(z.literal("")),
    zip: z.string().optional().or(z.literal("")),
    company_name: z.string().optional().or(z.literal("")),
    companyEmail: z
      .string()
      .optional()
      .or(z.literal(""))
      .refine((val) => !val || z.string().email().safeParse(val).success, {
        message: "Please enter a valid email address",
      }),
    title: z.string().optional().or(z.literal("")),
    cityOfficial: z.string().optional().or(z.literal("")),
    cityAddress: z.string().optional().or(z.literal("")),
    cityPhone: z
      .string()
      .regex(/^\d{10}$/, "Must be exactly 10 digits")
      .optional()
      .or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    const role = (data.role || "").toLowerCase();
    if (role === "insurance_company") {
      if (!data.company_name?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Company Name is required",
          path: ["company_name"],
        });
      }
      if (!data.companyAddress?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Company Address is required",
          path: ["companyAddress"],
        });
      }
      if (!data.mobilePhone) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Mobile Phone is required",
          path: ["mobilePhone"],
        });
      }
      if (!data.companyPhone) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Company Phone is required",
          path: ["companyPhone"],
        });
      }
      if (!data.title?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Title is required",
          path: ["title"],
        });
      }
    } else if (role === "city_inspector") {
      if (!data.cityOfficial?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "City Official is required",
          path: ["cityOfficial"],
        });
      }
      if (!data.cityAddress?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "City Address is required",
          path: ["cityAddress"],
        });
      }
      if (!data.cityPhone) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "City Phone is required",
          path: ["cityPhone"],
        });
      }
      if (!data.title?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Title is required",
          path: ["title"],
        });
      }
    }
  });

type ProfileFormValues = z.infer<typeof profileSchema>;

interface UserProfileData {
  user_id: string;
  email: string;
  role?: string;
  roleEntity?: { role_name: string };
  sub_account?: boolean;
  first_name: string | null;
  last_name: string | null;
  // phone_number: string | null;
  company_name: string | null;
  companyEmail: string | null;
  profile_image_url: string | null;
  created_at: string;
  updated_at: string;
  // Role-specific extra fields
  companyAddress?: string | null;
  websiteUrl?: string | null;
  licenseNumber?: string | null;
  mobilePhone?: string | null;
  companyPhone?: string | null;
  city_id?: string | null;
  serviceTypes?: string[];
  other_service?: string | null;
  propertyAddress?: string | null;
  ownerDateStart?: string | null;
  ownerDateEnd?: string | null;
  present?: boolean | string;
  state_id?: string | null;
  zip?: string | null;
  title?: string | null;
  cityOfficial?: string | null;
  cityAddress?: string | null;
  cityPhone?: string | null;
  autoRenewalEnabled?: boolean;
  auto_renewal_enabled?: boolean;
  current_subscription?: {
    status: string;
    autoRenewalEnabled?: boolean;
    auto_renewal_enabled?: boolean;
    plan: {
      id: string;
      name: string;
      description: string;
      level?: string;
      monthlyAmount?: string;
      yearlyAmount?: string;
    };
  } | null;
}

const LOGS_ROUTE: Record<string, string> = {
  admin: "/admin/admin-logs",
  city_inspector: "/city-logs",
  insurance_company: "/company-logs",
};

const actionLabels: Record<string, string> = {
  LOGIN: "Logged In",
  LOGOUT: "Logged Out",
  PASSWORD_CHANGE: "Password Changed",
  PASSWORD_RESET: "Password Reset",
  PASSWORD_FORGOT: "Forgot Password",
  USER_CREATE: "User Created",
  CREATE: "Self Registered",
  UPDATE: "Updated",
};

function parsePresent(value: any, ownerDateEnd?: any): boolean {
  if (value === true || value === "true" || value === "1" || value === 1) {
    return true;
  }
  if (value === false || value === "false" || value === "0" || value === 0) {
    return false;
  }
  if (ownerDateEnd === "Present" || ownerDateEnd?.toLowerCase() === "present") {
    return true;
  }
  return false;
}

export default function UserProfile() {
  const [user, setUser] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [isAutoRenewal, setIsAutoRenewal] = useState<boolean>(false);
  const [updatingAutoRenewal, setUpdatingAutoRenewal] =
    useState<boolean>(false);
  const [isPresent, setIsPresent] = useState<boolean>(false);
  const [isProfileImagePickerOpen, setIsProfileImagePickerOpen] =
    useState(false);
  const galleryImageInputRef = useRef<HTMLInputElement | null>(null);
  const cameraImageInputRef = useRef<HTMLInputElement | null>(null);

  const triggerProfileImageInput = () => {
    const isMobile =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches;
    if (isMobile) {
      setIsProfileImagePickerOpen(true);
    } else {
      galleryImageInputRef.current?.click();
    }
  };
  const router = useRouter();
  const { user: contextUser, setUser: setContextUser } = useUser();

  const handleToggleAutoRenewal = async (checked: boolean) => {
    try {
      setUpdatingAutoRenewal(true);
      const result = await updateAutoRenewal(checked);
      if (!result.success) {
        toast.error(result.message || "Failed to update Auto-Pay setting");
        return;
      }
      setIsAutoRenewal(checked);
      toast.success(
        checked
          ? "Auto-Pay (Auto-renewal) enabled"
          : "Auto-Pay (Auto-renewal) disabled",
      );
    } catch (error: any) {
      toast.error(error.message || "Failed to update Auto-Pay setting");
    } finally {
      setUpdatingAutoRenewal(false);
    }
  };

  const [contractorProfileId, setContractorProfileId] = useState(null);
  const [purchaseUsersOpen, setPurchaseUsersOpen] = useState(false);
  const [purchaseUserCount, setPurchaseUserCount] = useState(1);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [reportUsage, setReportUsage] = useState<any>(null);
  const [reportUsageLoading, setReportUsageLoading] = useState(false);

  const [services, setServices] = useState<
    { id: string; service_name: string }[]
  >([]);
  const [states, setStates] = useState<{ id: string; name: string }[]>([]);
  const [selectedStateId, setSelectedStateId] = useState("");
  const [selectedCityName, setSelectedCityName] = useState("");
  const [isStateLoading, setIsStateLoading] = useState(false);
  const [isCityLoading, setIsCityLoading] = useState(false);

  const role = (user?.role ?? user?.roleEntity?.role_name ?? "").toLowerCase();
  const isSubAccount =
    contextUser?.user?.sub_account === true ||
    contextUser?.sub_account === true ||
    user?.sub_account === true;

  const hasLogsCard =
    !isSubAccount &&
    (role === "admin" ||
      role === "city_inspector" ||
      role === "insurance_company");
  const showMembership =
    !isSubAccount &&
    (role === "contractor" ||
      role === "insurance_company" ||
      role === "property_owner" ||
      role === "manufacturer" ||
      role === "realtor");
  const logsRoute = LOGS_ROUTE[role] ?? "/admin/admin-logs";

  const level = (user as any)?.level_info?.name || (user as any)?.level;
  const subscriptionLevel =
    (user as any)?.current_subscription?.status === "ACTIVE"
      ? (user as any)?.current_subscription?.plan?.level_info?.name ||
        (user as any)?.current_subscription?.plan?.level
      : undefined;
  const effectivelevel = level || subscriptionLevel;

  const levelFeatures =
    (user as any)?.level_info?.features ||
    (user as any)?.current_subscription?.plan?.level_info?.features ||
    (user as any)?.current_subscription?.plan?.membershipLevel?.features ||
    (user as any)?.current_subscription?.plan?.features ||
    (contextUser as any)?.level_info?.features ||
    (contextUser as any)?.user?.level_info?.features ||
    (contextUser as any)?.current_subscription?.plan?.level_info?.features ||
    (contextUser as any)?.current_subscription?.plan?.membershipLevel
      ?.features ||
    (contextUser as any)?.user?.current_subscription?.plan?.level_info
      ?.features ||
    (contextUser as any)?.user?.current_subscription?.plan?.membershipLevel
      ?.features;

  const rawMaxUsers =
    (user as any)?.current_subscription?.plan?.maxUsers ??
    (contextUser as any)?.current_subscription?.plan?.maxUsers ??
    (contextUser as any)?.user?.current_subscription?.plan?.maxUsers;

  const maxUsers =
    rawMaxUsers !== null &&
    rawMaxUsers !== undefined &&
    rawMaxUsers !== "" &&
    !isNaN(Number(rawMaxUsers))
      ? Number(rawMaxUsers)
      : 0;

  const showUserLimit = Boolean(
    !isSubAccount && levelFeatures?.show_user_limit === true && maxUsers > 0,
  );

  const isContractorDirectoryAllowed = Boolean(
    levelFeatures?.is_contractor_directory,
  );

  const hasActiveMembership = isSubAccount
    ? Boolean(
        ((user as any)?.current_subscription ??
          (user as any)?.user?.current_subscription) &&
        ((
          (user as any)?.current_subscription?.status ??
          (user as any)?.user?.current_subscription?.status
        )?.toUpperCase() === "ACTIVE" ||
          !(
            (user as any)?.current_subscription?.status ??
            (user as any)?.user?.current_subscription?.status
          )),
      )
    : (user as any)?.current_subscription?.status === "ACTIVE" ||
      (user as any)?.has_membership === true ||
      (contextUser as any)?.has_membership === true ||
      (user as any)?.current_subscription?.is_active === true;
  const showAddContractorProfile =
    role === "contractor" &&
    !isSubAccount &&
    (user as any)?.is_directory === false &&
    isContractorDirectoryAllowed;
  const showEditContractorProfile =
    role === "contractor" && (user as any)?.is_directory === true;

  const showPurchasebtn =
    (role === "contractor" ||
      role === "manufacturer" ||
      role === "insurance_company") &&
    hasActiveMembership &&
    !isSubAccount;

  const handleAddContractorProfile = () => {
    if (effectivelevel) {
      localStorage.setItem("pending_level", effectivelevel);
    }
    router.push("/profile-setup");
  };

  const handleSignout = async () => {
    await signout();
    router.replace(process.env.NEXT_PUBLIC_LOGIN_URL || "/login");
  };

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      email: "",
      role: "",
      full_name: "",
      profile_image_url: null,
      company_name: "",
      companyEmail: "",
      companyAddress: "",
      websiteUrl: "",
      licenseNumber: "",
      mobilePhone: "",
      companyPhone: "",
      city_id: "",
      serviceTypes: [],
      other_service: "",
      propertyAddress: "",
      ownerDateStart: "",
      ownerDateEnd: "",
      present: false,
      state_id: "",
      zip: "",
      title: "",
      cityOfficial: "",
      cityAddress: "",
      cityPhone: "",
    },
  });

  const handlePurchaseUsers = async () => {
    if (purchaseUserCount < 1) return;
    setPurchaseLoading(true);
    const result = await purchaseExtraUsers(purchaseUserCount);
    setPurchaseLoading(false);
    if (!result.success) {
      toast.error(result.message || "Failed to initiate purchase");
      return;
    }
    const url = result.data?.data?.checkout_session?.url ?? result.data?.url;
    if (url) {
      localStorage.setItem("pending_report_type", "users");
      window.location.href = url;
    } else {
      toast.success("Users purchased successfully!");
      setPurchaseUsersOpen(false);
      setPurchaseUserCount(1);
    }
  };

  const fetchProfile = async (
    servicesList?: { id: string; service_name: string }[],
  ) => {
    try {
      const data = await getUserProfile();
      const autoRenewFlag =
        data?.autoRenewalEnabled ??
        data?.auto_renewal_enabled ??
        data?.current_subscription?.autoRenewalEnabled ??
        data?.current_subscription?.auto_renewal_enabled ??
        data?.user?.autoRenewalEnabled ??
        false;
      setIsAutoRenewal(Boolean(autoRenewFlag));
      setContractorProfileId(data.directory_id);
      const isPres = parsePresent(
        data.present ?? data.form_details?.present ?? data.user?.present,
        data.form_details?.ownerDateEnd,
      );
      setIsPresent(isPres);

      const availableServices = servicesList || services;
      let serviceTypes: string[] = (
        data.form_details?.serviceTypes ||
        data.serviceTypes ||
        []
      ).map(String);
      let otherService: string | null =
        data.form_details?.other_service ?? data.other_service ?? null;

      // Reconcile if other_service was converted into an official service option
      if (otherService && availableServices.length > 0) {
        const matched = availableServices.find(
          (s) =>
            (s.service_name || "").trim().toLowerCase() ===
            otherService!.trim().toLowerCase(),
        );
        if (matched) {
          const matchedId = String(matched.id);
          if (!serviceTypes.includes(matchedId)) {
            serviceTypes.push(matchedId);
          }
          otherService = null;
        }
      }

      const updatedCompany =
        data.company_name ?? data.form_details?.company_name ?? null;

      setUser({
        ...data,
        company_name: updatedCompany,
        companyEmail:
          data.form_details?.company_email ?? data.company_email ?? null,
        companyAddress: data.form_details?.companyAddress ?? null,
        websiteUrl: data.form_details?.websiteUrl ?? null,
        licenseNumber: data.form_details?.licenseNumber ?? null,
        mobilePhone: data.form_details?.mobilePhone ?? null,
        companyPhone: data.form_details?.companyPhone ?? null,
        city_id: data.user?.city_id ?? data.form_details?.city_id ?? null,
        serviceTypes,
        other_service: otherService,
        propertyAddress: data.form_details?.propertyAddress ?? null,
        ownerDateStart: data.form_details?.ownerDateStart ?? null,
        ownerDateEnd: data.form_details?.ownerDateEnd ?? null,
        present: isPres,
        state_id: data.user?.state_id ?? null,
        zip: data.user?.zip ?? null,
        title: data.form_details?.title ?? null,
        cityOfficial: data.form_details?.cityOfficial ?? null,
        cityAddress: data.form_details?.cityAddress ?? null,
        cityPhone: data.form_details?.cityPhone ?? null,
      });

      if (setContextUser) {
        setContextUser({
          ...contextUser,
          ...data,
          first_name: data.first_name,
          last_name: data.last_name,
          company_name: updatedCompany,
          profile_image_url:
            data.profile_image_url ?? contextUser?.profile_image_url,
        });
      }

      const cityId = data.form_details?.city_id || data.user?.city_id;
      if (cityId) {
        setIsCityLoading(true);
        try {
          const cityRes = await getCities(undefined, undefined, cityId);
          const cityData = cityRes?.data?.[0] ?? cityRes?.data ?? cityRes;
          const resolvedName = Array.isArray(cityData)
            ? cityData[0]?.name
            : cityData?.name;
          if (resolvedName) setSelectedCityName(resolvedName);
        } catch {
        } finally {
          setIsCityLoading(false);
        }
      }

      const stateId = data.user?.state_id ? String(data.user.state_id) : "";
      setSelectedStateId(stateId);
      form.reset({
        full_name: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
        profile_image_url: data.profile_image_url || null,
        role: data.role ?? data.roleEntity?.role_name ?? "",
        email: data.email || "",
        // Contractor fields
        company_name:
          data.company_name || data.form_details?.company_name || "",
        companyEmail:
          data.form_details?.company_email || data.company_email || "",
        companyAddress: data.form_details?.companyAddress || "",
        websiteUrl: data.form_details?.websiteUrl || "",
        licenseNumber: data.form_details?.licenseNumber || "",
        mobilePhone: data.form_details?.mobilePhone || "",
        companyPhone: data.form_details?.companyPhone || "",
        city_id: data.form_details?.city_id
          ? String(data.form_details.city_id)
          : data.user?.city_id
            ? String(data.user.city_id)
            : "",
        serviceTypes,
        other_service: otherService || "",
        // Property fields
        propertyAddress: data.form_details?.propertyAddress || "",
        ownerDateStart: data.form_details?.ownerDateStart
          ? data.form_details.ownerDateStart.split("T")[0]
          : "",
        ownerDateEnd: data.form_details?.ownerDateEnd
          ? data.form_details.ownerDateEnd.split("T")[0]
          : "",
        present: isPres,
        state_id: stateId,
        zip: data.user?.zip || "",
        title: data.form_details?.title || "",
        cityOfficial: data.form_details?.cityOfficial || "",
        cityAddress: data.form_details?.cityAddress || "",
        cityPhone: data.form_details?.cityPhone || "",
      });
      return data;
    } catch (error: any) {
      toast.error(error.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [form]);

  // Load services for contractor role
  useEffect(() => {
    if (!role) return;
    if (role === "contractor" || role === "manufacturer") {
      getServiceProvided()
        .then((res) => {
          const fresh = Array.isArray(res?.data) ? res.data : [];
          setServices(fresh);
          // Reconcile with existing user state if other_service already matches a newly loaded service
          setUser((prev) => {
            if (!prev) return prev;
            const currentOther = prev.other_service;
            if (!currentOther) return prev;
            const matched = fresh.find(
              (s: any) =>
                (s.service_name || "").trim().toLowerCase() ===
                currentOther.trim().toLowerCase(),
            );
            if (matched) {
              const matchedId = String(matched.id);
              const nextServices = Array.from(
                new Set([...(prev.serviceTypes || []).map(String), matchedId]),
              );
              form.setValue("serviceTypes", nextServices);
              form.setValue("other_service", "");
              return {
                ...prev,
                serviceTypes: nextServices,
                other_service: null,
              };
            }
            return prev;
          });
        })
        .catch(() => {});
    }
    setIsStateLoading(true);
    getStates(1, 1000)
      .then((res) => {
        const raw: any[] = Array.isArray(res) ? res : res?.data || [];
        setStates(
          raw.map((s: any) => ({
            id: String(s.id),
            name: s.state_name || s.name,
          })),
        );
      })
      .catch(() => {})
      .finally(() => setIsStateLoading(false));
  }, [role]);

  useEffect(() => {
    if (!hasLogsCard) return;
    setLogsLoading(true);
    getAuditLogs(1, 6)
      .then((res) => setRecentLogs(res?.data || []))
      .catch(() => {})
      .finally(() => setLogsLoading(false));
  }, [hasLogsCard]);

  useEffect(() => {
    if (
      (!hasActiveMembership ||
        !(
          role === "insurance_company" ||
          role === "contractor" ||
          role === "realtor" ||
          role === "manufacturer" ||
          role === "property_owner"
        )) &&
      !showUserLimit
    )
      return;
    setReportUsageLoading(true);
    getReportUsage()
      .then((res) => setReportUsage(res?.data || res))
      .catch(() => {})
      .finally(() => setReportUsageLoading(false));
  }, [role, hasActiveMembership, showUserLimit]);

  const calculateIntegrity = () => {
    if (!user) return 0;
    let score = 50;
    if (user.first_name && user.last_name) score += 10;
    if (user.profile_image_url || previewUrl) score += 20;
    // if (user.phone_number && user.phone_number.length >= 10) score += 20;
    return score;
  };

  const integrityScore = calculateIntegrity();

  const getIntegrityStatus = (score: number) => {
    if (score >= 90)
      return {
        label: "Excellent",
        color: "text-emerald-500",
        bg: "bg-emerald-500",
      };
    if (score >= 75)
      return { label: "Good", color: "text-blue-500", bg: "bg-blue-500" };
    if (score >= 60)
      return { label: "Fair", color: "text-amber-500", bg: "bg-amber-500" };
    return { label: "Weak", color: "text-red-500", bg: "bg-red-500" };
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error(`Image "${file.name}" exceeds the 2MB size limit`);
        e.target.value = "";
        return;
      }
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const ROLE_ALLOWED_KEYS: Record<string, string[]> = {
    contractor: [
      "company_name",
      "companyEmail",
      "companyAddress",
      "websiteUrl",
      "licenseNumber",
      "mobilePhone",
      "companyPhone",
      "state_id",
      "city_id",
      "zip",
      "serviceTypes",
      "other_service",
    ],
    manufacturer: [
      "company_name",
      "companyEmail",
      "companyAddress",
      "websiteUrl",
      "licenseNumber",
      "mobilePhone",
      "companyPhone",
      "state_id",
      "city_id",
      "zip",
      "serviceTypes",
      "other_service",
    ],
    insurance_company: [
      "company_name",
      "companyAddress",
      "mobilePhone",
      "companyPhone",
      "title",
      "state_id",
      "city_id",
      "zip",
    ],
    city_inspector: [
      "cityOfficial",
      "cityAddress",
      "cityPhone",
      "title",
      "state_id",
      "city_id",
      "zip",
    ],
    property_owner: [
      "propertyAddress",
      "ownerDateStart",
      "ownerDateEnd",
      "present",
      "state_id",
      "city_id",
      "zip",
      "mobilePhone",
    ],
    realtor: [
      "company_name",
      "companyAddress",
      "websiteUrl",
      "licenseNumber",
      "mobilePhone",
      "companyPhone",
      "propertyAddress",
      "ownerDateStart",
      "ownerDateEnd",
      "present",
      "state_id",
      "city_id",
      "zip",
    ],
    admin: ["mobilePhone", "state_id", "city_id", "zip"],
  };

  async function onSubmit(data: ProfileFormValues) {
    const formData = new FormData();
    const userRole = (user?.role || data.role || "").toLowerCase();
    const allowedRoleKeys = ROLE_ALLOWED_KEYS[userRole];

    Object.entries(data).forEach(([key, value]) => {
      if (key === "full_name" && typeof value === "string") {
        const parts = value.trim().split(" ");
        formData.append("first_name", parts[0] || "");
        formData.append("last_name", parts.slice(1).join(" ") || "");
      } else if (
        key !== "image" &&
        key !== "profile_image_url" &&
        key !== "email" &&
        key !== "role" &&
        key !== "serviceTypes" &&
        value !== null &&
        value !== undefined
      ) {
        if (allowedRoleKeys && !allowedRoleKeys.includes(key)) {
          return;
        }
        if ((key.endsWith("_id") || key.endsWith("Id")) && value === "") {
          return;
        }
        if (typeof value === "boolean") {
          formData.append(key, value ? "true" : "false");
        } else {
          formData.append(key, value as string);
        }
      }
    });

    if (
      Array.isArray(data.serviceTypes) &&
      (!allowedRoleKeys || allowedRoleKeys.includes("serviceTypes"))
    ) {
      formData.append("serviceTypes", data.serviceTypes.join(","));
    }
    if (selectedImage) {
      if (selectedImage.size > 2 * 1024 * 1024) {
        toast.error("Selected profile image exceeds the 2MB size limit");
        return;
      }
      formData.append("image", selectedImage);
    }

    console.log("formData:", formData);
    console.log("formData entries:", Object.fromEntries(formData.entries()));

    const result = await updateUserProfile(formData);
    if (!result.success) {
      toast.error(result.message || "Failed to update profile.");
      return;
    }
    setIsEditing(false);
    setSelectedImage(null);
    setPreviewUrl(null);
    toast.success("Profile updated successfully!");

    // Refetch services and user profile so newly created options are in sync
    let freshServices = services;
    if (
      userRole === "contractor" ||
      userRole === "manufacturer" ||
      role === "contractor" ||
      role === "manufacturer"
    ) {
      try {
        const sRes = await getServiceProvided();
        if (Array.isArray(sRes?.data)) {
          freshServices = sRes.data;
          setServices(freshServices);
        }
      } catch (err) {
        console.error("Failed to refetch services:", err);
      }
    }

    await fetchProfile(freshServices);
  }

  if (loading) return <ScreenLoader />;

  return (
    <Content className="p-4 md:p-6 lg:p-10 mx-auto">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-start gap-8">
        <div className="flex-1 w-full min-w-0 space-y-8">
          <Card className="w-full border shadow-lg rounded-2xl overflow-hidden bg-background">
            <CardHeader className="bg-muted/30 px-4 md:px-8 py-4 md:py-6 border-b flex-row flex-wrap items-center justify-between gap-3">
              <CardTitle className="text-xl font-bold tracking-tight">
                General Information
              </CardTitle>
              <Button
                size="sm"
                variant={isEditing ? "outline" : "primary"}
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? (
                  <>
                    <X className="size-4 mr-2" />
                    Cancel Edit
                  </>
                ) : (
                  <>
                    <UserRoundPen className="size-4 mr-2" />
                    Edit Profile
                  </>
                )}
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Form {...form}>
                <form
                  id="profile-form"
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="divide-y border-b last:border-b-0"
                  noValidate
                >
                  <div className="px-4 md:px-8 py-6 md:py-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="md:col-span-2 flex items-center gap-8">
                      <div className="relative group">
                        <Avatar className="h-20 w-20 border-4 border-background">
                          <AvatarImage
                            src={
                              previewUrl ||
                              (user?.profile_image_url &&
                              user.profile_image_url !== "undefined" &&
                              user.profile_image_url !== "null"
                                ? user.profile_image_url.startsWith("http")
                                  ? user.profile_image_url
                                  : `${process.env.NEXT_PUBLIC_BASE_URL}${user.profile_image_url.startsWith("/") ? user.profile_image_url : `/${user.profile_image_url}`}`
                                : "")
                            }
                            alt={user?.first_name || "User"}
                            className="object-cover"
                          />
                          <AvatarFallback className="text-xl bg-primary/10 text-primary font-bold">
                            {user?.first_name?.substring(0, 1).toUpperCase()}
                            {user?.last_name?.substring(0, 1).toUpperCase() ||
                              ""}
                          </AvatarFallback>
                        </Avatar>
                        {isEditing && (
                          <>
                            {/* Hidden file input for Gallery */}
                            <input
                              ref={galleryImageInputRef}
                              type="file"
                              id="profile-image-input"
                              className="hidden"
                              accept="image/*"
                              onChange={handleImageChange}
                            />
                            {/* Hidden file input for Camera */}
                            <input
                              ref={cameraImageInputRef}
                              type="file"
                              className="hidden"
                              accept="image/*"
                              capture="environment"
                              onChange={handleImageChange}
                            />
                            <button
                              type="button"
                              onClick={triggerProfileImageInput}
                              className="absolute -bottom-1 -right-1 p-2 bg-background rounded-xl shadow-lg border text-primary hover:scale-110 transition-transform cursor-pointer"
                            >
                              <Camera className="size-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-foreground">
                          Profile Picture
                        </p>
                        {isEditing && (
                          <p className="text-xs text-muted-foreground leading-relaxed flex flex-col gap-0.5">
                            <span>Click camera to upload</span>
                            <span className="text-[11px] text-amber-600 font-semibold">
                              Acceptable size: Max 2MB
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="px-4 md:px-8 py-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <Label className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                      Email Address
                    </Label>
                    <div className="md:col-span-2">
                      <p className="text-sm font-bold">
                        {user?.email || "Not provided"}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 md:px-8 py-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <Label className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                      Role
                    </Label>
                    <div className="md:col-span-2">
                      <Badge
                        variant="outline"
                        className="font-bold uppercase tracking-wider bg-primary/5 text-primary border-primary/10 px-3 py-1"
                      >
                        {toPascalCase(
                          user?.role ?? user?.roleEntity?.role_name ?? "Guest",
                        )}
                      </Badge>
                    </div>
                  </div>
                  <div className="px-4 md:px-8 py-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <Label className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                      Full Name
                      {isEditing && <label className="text-red-500">*</label>}
                    </Label>
                    <div className="md:col-span-2">
                      {!isEditing ? (
                        <p className="text-sm font-bold">
                          {user?.first_name} {user?.last_name}
                        </p>
                      ) : (
                        <FormField
                          control={form.control}
                          name="full_name"
                          render={({ field, fieldState }) => (
                            <FormItem>
                              <FormControl>
                                <Input
                                  placeholder="Enter First and Last Name"
                                  {...field}
                                  value={field.value || ""}
                                  className={cn(
                                    "h-11 rounded-xl bg-muted/30 border-input focus:bg-background transition-all shadow-none",
                                    fieldState.error &&
                                      "!border-[#DF433C] focus-visible:!border-[#DF433C] focus-visible:!ring-[#DF433C]/20",
                                  )}
                                  onKeyDown={(e) => {
                                    if (
                                      e.key === " " &&
                                      field.value?.includes(" ")
                                    )
                                      e.preventDefault();
                                  }}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </div>
                  </div>

                  {/* ── Admin-specific fields ── */}
                  {role === "admin" && (
                    <div className="px-4 md:px-8 py-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                      <Label className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                        Mobile Phone
                        {isEditing && <label className="text-red-500">*</label>}
                      </Label>

                      <div className="md:col-span-2">
                        {!isEditing ? (
                          <p className="text-sm font-bold">
                            {user?.mobilePhone || "Not provided"}
                          </p>
                        ) : (
                          <FormField
                            control={form.control}
                            name="mobilePhone"
                            render={({ field, fieldState }) => (
                              <FormItem>
                                <FormControl>
                                  <Input
                                    disabled={isSubAccount}
                                    placeholder="Mobile Phone (10 digits)"
                                    {...field}
                                    value={field.value || ""}
                                    maxLength={10}
                                    inputMode="numeric"
                                    onChange={(e) => {
                                      const digits = e.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 10);
                                      field.onChange(digits);
                                    }}
                                    className={cn(
                                      "h-11 rounded-xl bg-muted/30 border-input focus:bg-background transition-all shadow-none",
                                      fieldState.error &&
                                        "!border-[#DF433C] focus-visible:!border-[#DF433C] focus-visible:!ring-[#DF433C]/20",
                                    )}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}
                      </div>
                    </div>
                  )}

                  {/* ── Role-specific fields ── */}
                  <RoleForm
                    role={user?.role ?? user?.roleEntity?.role_name}
                    context="profile"
                    form={form}
                    isEditing={isEditing}
                    disabled={isSubAccount}
                    isStateDisabled={role === "city_inspector"}
                    isCityDisabled={role === "city_inspector"}
                    selectedStateId={selectedStateId}
                    onStateSelect={setSelectedStateId}
                    selectedCityName={selectedCityName}
                    onCitySelect={(_, name) => setSelectedCityName(name || "")}
                    isPresent={isPresent}
                    onPresentChange={setIsPresent}
                    statesList={states}
                    isStateLoading={isStateLoading}
                    isCityLoading={isCityLoading}
                  />
                </form>
              </Form>
            </CardContent>
            <AnimatePresence>
              {isEditing && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 md:px-8 py-4 border-t bg-muted/20 flex justify-end gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(false)}
                      type="button"
                    >
                      Discard
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      type="submit"
                      form="profile-form"
                      disabled={form.formState.isSubmitting}
                    >
                      {form.formState.isSubmitting
                        ? "Saving..."
                        : "Save Changes"}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>

          <Card className="border shadow-lg rounded-2xl overflow-hidden bg-background">
            <CardHeader className="bg-muted/30 px-4 md:px-8 py-4 md:py-6 border-b">
              <CardTitle className="text-xl font-bold tracking-tight">
                Account Security
              </CardTitle>
              <CardDescription className="text-sm font-medium text-muted-foreground">
                Manage your authentication and security settings
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 divide-y">
              <div className="px-4 md:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/10 shadow-sm">
                    <Lock className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Password Settings</p>
                    <p className="text-xs text-muted-foreground font-medium">
                      Keep your account secure with a strong password
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setChangePasswordOpen(true)}
                  size="sm"
                  className="rounded-xl font-bold text-[10px] uppercase tracking-wider h-9 px-4"
                >
                  Change Password
                </Button>
              </div>
              <div className="px-4 md:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="size-10 rounded-xl bg-red-50 flex items-center justify-center text-red-500 border border-red-100 shadow-sm">
                    <LogOut className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Sign Out</p>
                    <p className="text-xs text-muted-foreground font-medium">
                      Sign out of your account on this device
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={handleSignout}
                  size="sm"
                  className="rounded-xl font-bold text-[10px] uppercase tracking-wider h-9 px-4 text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  Sign Out
                </Button>
              </div>
              {showAddContractorProfile && (
                <div className="px-4 md:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/10 shadow-sm">
                      <Building2 className="size-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Contractor Profile</p>
                      <p className="text-xs text-muted-foreground font-medium">
                        Add your business to the contractor directory
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={handleAddContractorProfile}
                    size="sm"
                    className="rounded-xl font-bold text-[10px] uppercase tracking-wider h-9 px-4"
                  >
                    Add Profile
                  </Button>
                </div>
              )}
              {showEditContractorProfile && (
                <div className="px-4 md:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/10 shadow-sm">
                      <Building2 className="size-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Contractor Profile</p>
                      <p className="text-xs text-muted-foreground font-medium">
                        Update your business to the contractor directory
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => {
                      router.push(`/profile-setup?edit=${contractorProfileId}`);
                    }}
                    size="sm"
                    className="rounded-xl font-bold text-[10px] uppercase tracking-wider h-9 px-4"
                  >
                    Edit Profile
                  </Button>
                </div>
              )}
              {showPurchasebtn && (
                <div className="px-4 md:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/10 shadow-sm">
                      <Building2 className="size-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Purchase Extra Users</p>
                      <p className="text-xs text-muted-foreground font-medium">
                        Add more Users to your{" "}
                        {role === "insurance_company"
                          ? "insurance company"
                          : role === "manufacturer"
                            ? "manufacturing company"
                            : "contractor company"}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setPurchaseUsersOpen(true)}
                    size="sm"
                    className="rounded-xl font-bold text-[10px] uppercase tracking-wider h-9 px-4"
                  >
                    Purchase User
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Dialog
            open={changePasswordOpen}
            onOpenChange={setChangePasswordOpen}
          >
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle className="sr-only">Change Password</DialogTitle>
              </DialogHeader>
              <ChangePasswordForm />
            </DialogContent>
          </Dialog>
          <Dialog open={purchaseUsersOpen} onOpenChange={setPurchaseUsersOpen}>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle className="text-base font-bold">
                  Purchase Extra Users
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium">Number of Users</Label>
                  <Input
                    type="number"
                    min={1}
                    value={purchaseUserCount}
                    onChange={(e) =>
                      setPurchaseUserCount(
                        Math.max(1, parseInt(e.target.value) || 1),
                      )
                    }
                    className="h-11 rounded-xl"
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={handlePurchaseUsers}
                  disabled={purchaseLoading || purchaseUserCount < 1}
                >
                  {purchaseLoading
                    ? "Redirecting to checkout..."
                    : "Proceed to Payment"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="lg:w-[380px] shrink-0 space-y-6">
          {(role === "insurance_company" || role === "realtor") &&
            hasActiveMembership && (
              <Card className="border shadow-lg rounded-2xl overflow-hidden bg-background">
                <CardHeader className="bg-muted/30 px-5 py-4 border-b flex-row items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-primary" />
                    <CardTitle className="text-sm font-bold tracking-tight">
                      Membership Plan & Report Quota
                    </CardTitle>
                  </div>
                  <Badge
                    variant="outline"
                    className="bg-background text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Membership Allowance
                  </Badge>
                </CardHeader>
                <CardContent className="p-5">
                  <div className="space-y-4">
                    {reportUsageLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    ) : (
                      <>
                        {/* Membership Tier Banner */}
                        <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 rounded-2xl border border-primary/15 relative overflow-hidden">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-1.5">
                                <Sparkles className="size-3 text-primary" />{" "}
                                Active Membership
                              </p>
                              <p className="text-xl font-black text-primary tracking-tight">
                                {reportUsage?.plan ||
                                  user?.current_subscription?.plan?.name ||
                                  "Standard Plan"}
                              </p>
                            </div>
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-2 leading-snug">
                            Your monthly report inspection access and balance
                            are allocated by this membership tier.
                          </p>
                        </div>

                        {/* Reports Access Quota Grid */}
                        <div className="space-y-3 pt-1">
                          <div className="flex items-center justify-between pb-1.5 border-b border-border/50">
                            <div className="flex items-center gap-1.5">
                              <FileText className="size-3.5 text-primary" />
                              <span className="text-[11px] font-bold text-foreground uppercase tracking-wider">
                                Report Access Allowance
                              </span>
                            </div>
                            <span className="text-[10px] font-medium text-muted-foreground">
                              Monthly Cycle
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div className="bg-muted/30 p-3 rounded-xl border border-border/50">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                Plan Allowance
                              </p>
                              <p className="text-lg font-black text-foreground mt-0.5">
                                {reportUsage?.baseLimit ?? 0}
                              </p>
                              <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                                Included with plan
                              </p>
                            </div>

                            <div className="bg-muted/30 p-3 rounded-xl border border-border/50">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                Purchased
                              </p>
                              <p className="text-lg font-black text-foreground mt-0.5">
                                {reportUsage?.purchasedReports ?? 0}
                              </p>
                              <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                                Extra add-on credits
                              </p>
                            </div>

                            <div className="bg-muted/30 p-3 rounded-xl border border-border/50">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                Reports Used
                              </p>
                              <p className="text-lg font-black text-foreground mt-0.5">
                                {reportUsage?.used ?? 0}
                              </p>
                              <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                                Accessed this period
                              </p>
                            </div>

                            <div className="bg-primary/5 p-3 rounded-xl border border-primary/20">
                              <p className="text-[10px] font-bold text-primary uppercase tracking-wider">
                                Available
                              </p>
                              <p className="text-lg font-black text-primary mt-0.5">
                                {reportUsage?.remaining ?? 0}
                              </p>
                              <p className="text-[10px] text-primary/80 leading-tight mt-0.5 font-medium">
                                Reports balance left
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Upgrade helper link */}
                        <div className="pt-2 border-t border-border/40 flex items-center justify-between text-xs">
                          <span className="text-muted-foreground text-[11px]">
                            Need more report credits?
                          </span>
                          <button
                            type="button"
                            onClick={() => router.push("/plans")}
                            className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
                          >
                            View Plans <ArrowRight className="size-3" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

          {(role === "contractor" ||
            role === "manufacturer" ||
            role === "property_owner") &&
            hasActiveMembership && (
              <Card className="border shadow-lg rounded-2xl overflow-hidden bg-background">
                <CardHeader className="bg-muted/30 px-5 py-4 border-b flex-row items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-primary" />
                    <CardTitle className="text-sm font-bold tracking-tight">
                      Membership Plan & Quotas
                    </CardTitle>
                  </div>
                  <Badge
                    variant="outline"
                    className="bg-background text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                  >
                    Membership Usage
                  </Badge>
                </CardHeader>
                <CardContent className="p-5">
                  <div className="space-y-4">
                    {reportUsageLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                      </div>
                    ) : (
                      <>
                        {/* Active Membership Banner */}
                        <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-4 rounded-2xl border border-primary/15 relative overflow-hidden">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 flex items-center gap-1.5">
                                <Sparkles className="size-3 text-primary" />{" "}
                                Active Membership
                              </p>
                              <p className="text-xl font-black text-primary tracking-tight">
                                {reportUsage?.plan ||
                                  user?.current_subscription?.plan?.name ||
                                  "Standard Plan"}
                              </p>
                            </div>
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-2 leading-snug">
                            Your workspace creation limits and monthly report
                            access are allocated by this membership tier.
                          </p>
                        </div>

                        {/* Part 1: Workspace Limits (Projects & Properties) */}
                        <div className="space-y-3 pt-1">
                          <div className="flex items-center justify-between pb-1.5 border-b border-border/50">
                            <div className="flex items-center gap-1.5">
                              <FolderKanban className="size-3.5 text-primary" />
                              <span className="text-[11px] font-bold text-foreground uppercase tracking-wider">
                                {role === "property_owner"
                                  ? "Project Membership Quotas"
                                  : "Project & Property Membership Quotas"}
                              </span>
                            </div>
                            <span className="text-[10px] font-medium text-muted-foreground">
                              Plan Allowance
                            </span>
                          </div>

                          {/* Properties Usage - Hidden for property_owner */}
                          {role !== "property_owner" && (
                            <div className="space-y-2 p-3.5 rounded-xl bg-muted/30 border border-border/50 transition-all">
                              <div className="flex items-center justify-between text-xs font-bold">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-foreground">
                                    Properties
                                  </span>
                                  <span className="text-[10px] font-normal text-muted-foreground">
                                    (active)
                                  </span>
                                </div>
                                <span className="text-xs font-medium">
                                  <span className="font-bold text-foreground">
                                    {reportUsage?.propertiesUsed ?? 0}
                                  </span>{" "}
                                  <span className="text-muted-foreground">
                                    used
                                  </span>
                                  <span className="text-muted-foreground/60 mx-1">
                                    /
                                  </span>
                                  {reportUsage?.propertiesUnlimited ? (
                                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                      Unlimited
                                    </span>
                                  ) : (
                                    <>
                                      <span className="font-bold text-foreground">
                                        {reportUsage?.propertiesProvided ?? 0}
                                      </span>{" "}
                                      <span className="text-muted-foreground">
                                        project max
                                      </span>
                                    </>
                                  )}
                                </span>
                              </div>
                              {reportUsage?.propertiesUnlimited ? (
                                <div className="flex justify-between items-center text-[11px] text-emerald-600 dark:text-emerald-400 font-medium pt-0.5">
                                  <span className="flex items-center gap-1.5">
                                    <span className="inline-block size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    Unlimited plan tier
                                  </span>
                                  <span>No limit on properties</span>
                                </div>
                              ) : (
                                <>
                                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                    <div
                                      className={`h-full rounded-full transition-all duration-500 ${
                                        (reportUsage?.propertiesUsed ?? 0) /
                                          (reportUsage?.propertiesProvided ||
                                            1) >=
                                        1
                                          ? "bg-destructive"
                                          : (reportUsage?.propertiesUsed ?? 0) /
                                                (reportUsage?.propertiesProvided ||
                                                  1) >=
                                              0.8
                                            ? "bg-amber-500"
                                            : "bg-primary"
                                      }`}
                                      style={{
                                        width: `${Math.min(
                                          100,
                                          ((reportUsage?.propertiesUsed ?? 0) /
                                            (reportUsage?.propertiesProvided ||
                                              1)) *
                                            100,
                                        )}%`,
                                      }}
                                    />
                                  </div>
                                  <div className="flex justify-between items-center text-[10px] text-muted-foreground font-medium pt-0.5">
                                    <span>
                                      {Math.round(
                                        Math.min(
                                          100,
                                          ((reportUsage?.propertiesUsed ?? 0) /
                                            (reportUsage?.propertiesProvided ||
                                              1)) *
                                            100,
                                        ),
                                      )}
                                      % of allowance used
                                    </span>
                                    <span>
                                      {Math.max(
                                        0,
                                        (reportUsage?.propertiesProvided ?? 0) -
                                          (reportUsage?.propertiesUsed ?? 0),
                                      )}{" "}
                                      project remaining
                                    </span>
                                  </div>
                                </>
                              )}
                            </div>
                          )}

                          {/* Projects Usage */}
                          <div className="space-y-2 p-3.5 rounded-xl bg-muted/30 border border-border/50 transition-all">
                            <div className="flex items-center justify-between text-xs font-bold">
                              <div className="flex items-center gap-1.5">
                                <span className="text-foreground">
                                  Projects
                                </span>
                                <span className="text-[10px] font-normal text-muted-foreground">
                                  (active)
                                </span>
                              </div>
                              <span className="text-xs font-medium">
                                <span className="font-bold text-foreground">
                                  {reportUsage?.projectsUsed ?? 0}
                                </span>{" "}
                                <span className="text-muted-foreground">
                                  used
                                </span>
                                <span className="text-muted-foreground/60 mx-1">
                                  /
                                </span>
                                {reportUsage?.projectsUnlimited ? (
                                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                    Unlimited
                                  </span>
                                ) : (
                                  <>
                                    <span className="font-bold text-foreground">
                                      {reportUsage?.projectsProvided ?? 0}
                                    </span>{" "}
                                    <span className="text-muted-foreground">
                                      project max
                                    </span>
                                  </>
                                )}
                              </span>
                            </div>
                            {reportUsage?.projectsUnlimited ? (
                              <div className="flex justify-between items-center text-[11px] text-emerald-600 dark:text-emerald-400 font-medium pt-0.5">
                                <span className="flex items-center gap-1.5">
                                  <span className="inline-block size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Unlimited plan tier
                                </span>
                                <span>No limit on projects</span>
                              </div>
                            ) : (
                              <>
                                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all duration-500 ${
                                      (reportUsage?.projectsUsed ?? 0) /
                                        (reportUsage?.projectsProvided || 1) >=
                                      1
                                        ? "bg-destructive"
                                        : (reportUsage?.projectsUsed ?? 0) /
                                              (reportUsage?.projectsProvided ||
                                                1) >=
                                            0.8
                                          ? "bg-amber-500"
                                          : "bg-primary"
                                    }`}
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        ((reportUsage?.projectsUsed ?? 0) /
                                          (reportUsage?.projectsProvided ||
                                            1)) *
                                          100,
                                      )}%`,
                                    }}
                                  />
                                </div>
                                <div className="flex justify-between items-center text-[10px] text-muted-foreground font-medium pt-0.5">
                                  <span>
                                    {Math.round(
                                      Math.min(
                                        100,
                                        ((reportUsage?.projectsUsed ?? 0) /
                                          (reportUsage?.projectsProvided ||
                                            1)) *
                                          100,
                                      ),
                                    )}
                                    % of allowance used
                                  </span>
                                  <span>
                                    {Math.max(
                                      0,
                                      (reportUsage?.projectsProvided ?? 0) -
                                        (reportUsage?.projectsUsed ?? 0),
                                    )}{" "}
                                    projects remaining
                                  </span>
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Part 2: Reports Access Quota */}
                        <div className="space-y-3 pt-2">
                          <div className="flex items-center justify-between pb-1.5 border-b border-border/50">
                            <div className="flex items-center gap-1.5">
                              <FileText className="size-3.5 text-primary" />
                              <span className="text-[11px] font-bold text-foreground uppercase tracking-wider">
                                Reports Membership Quotas
                              </span>
                            </div>
                            <span className="text-[10px] font-medium text-muted-foreground">
                              Monthly Quota
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div className="bg-muted/30 p-3 rounded-xl border border-border/50">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                Plan Allowance
                              </p>
                              <p className="text-lg font-black text-foreground mt-0.5">
                                {reportUsage?.baseLimit ?? 0}
                              </p>
                              <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                                Included with plan
                              </p>
                            </div>

                            <div className="bg-muted/30 p-3 rounded-xl border border-border/50">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                Purchased
                              </p>
                              <p className="text-lg font-black text-foreground mt-0.5">
                                {reportUsage?.purchasedReports ?? 0}
                              </p>
                              <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                                Extra add-on credits
                              </p>
                            </div>

                            <div className="bg-muted/30 p-3 rounded-xl border border-border/50">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                Reports Used
                              </p>
                              <p className="text-lg font-black text-foreground mt-0.5">
                                {reportUsage?.used ?? 0}
                              </p>
                              <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                                Accessed this period
                              </p>
                            </div>

                            <div className="bg-primary/5 p-3 rounded-xl border border-primary/20">
                              <p className="text-[10px] font-bold text-primary uppercase tracking-wider">
                                Available
                              </p>
                              <p className="text-lg font-black text-primary mt-0.5">
                                {reportUsage?.remaining ?? 0}
                              </p>
                              <p className="text-[10px] text-primary/80 leading-tight mt-0.5 font-medium">
                                Reports balance left
                              </p>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

          {showUserLimit && (
            <Card className="border shadow-lg rounded-2xl overflow-hidden bg-background">
              <CardHeader className="bg-muted/30 px-5 py-4 border-b flex-row items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="size-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <Users className="size-3.5" />
                  </div>
                  <CardTitle className="text-sm font-bold tracking-tight">
                    Team Members & Seats
                  </CardTitle>
                </div>
                <Badge
                  variant="outline"
                  className="bg-background text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
                >
                  Team Quota
                </Badge>
              </CardHeader>
              <CardContent className="p-5">
                <div className="space-y-4">
                  {reportUsageLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : (
                    (() => {
                      const usersUsed = reportUsage?.usersUsed ?? 0;
                      const usersProvided = reportUsage?.usersProvided ?? 0;
                      const usersRemaining = reportUsage?.usersRemaining ?? 0;
                      const purchasedUsersProvided =
                        reportUsage?.purchasedUsersProvided ?? 0;
                      const purchasedUsersUsed =
                        reportUsage?.purchasedUsersUsed ?? 0;
                      const usageRatio =
                        usersProvided > 0 ? usersUsed / usersProvided : 0;
                      const usagePercent = Math.min(100, usageRatio * 100);

                      return (
                        <>
                          <div className="flex items-center gap-2 text-[11px] text-muted-foreground bg-muted/40 px-3 py-2 rounded-xl border border-border/50">
                            <Sparkles className="size-3.5 text-primary shrink-0" />
                            <span>
                              Seat limit based on your current{" "}
                              <span className="font-bold text-foreground">
                                {reportUsage?.plan ||
                                  user?.current_subscription?.plan?.name ||
                                  "active"}
                              </span>{" "}
                              membership
                            </span>
                          </div>

                          <div className="p-4 rounded-2xl bg-muted/30 border border-border/50 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/10 shadow-xs">
                                <Users className="size-5" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-foreground">
                                  Active Team Seats
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  {usersRemaining} of {usersProvided} seats
                                  available
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-black text-primary tracking-tight">
                                {usersUsed}
                                <span className="text-xs font-bold text-muted-foreground ml-1">
                                  / {usersProvided}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  usageRatio >= 1
                                    ? "bg-destructive"
                                    : usageRatio >= 0.8
                                      ? "bg-amber-500"
                                      : "bg-primary"
                                }`}
                                style={{
                                  width: `${usagePercent}%`,
                                }}
                              />
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-muted-foreground font-medium">
                              <span>
                                {Math.round(usagePercent)}% of capacity used
                              </span>
                              <span>{usersRemaining} seats left</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5 pt-1">
                            <div className="bg-muted/30 p-3 rounded-xl border border-border/50">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                Plan Allowance
                              </p>
                              <p className="text-lg font-black text-foreground mt-0.5">
                                {usersProvided}
                              </p>
                              <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                                Included with plan
                              </p>
                            </div>

                            <div className="bg-muted/30 p-3 rounded-xl border border-border/50">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                Purchased
                              </p>
                              <p className="text-lg font-black text-foreground mt-0.5">
                                {purchasedUsersProvided}
                              </p>
                              <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                                {purchasedUsersUsed} used · Extra user seats
                              </p>
                            </div>

                            <div className="bg-muted/30 p-3 rounded-xl border border-border/50">
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                                Users Used
                              </p>
                              <p className="text-lg font-black text-foreground mt-0.5">
                                {usersUsed}
                              </p>
                              <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                                Active sub-accounts
                              </p>
                            </div>

                            <div className="bg-primary/5 p-3 rounded-xl border border-primary/20">
                              <p className="text-[10px] font-bold text-primary uppercase tracking-wider">
                                Available
                              </p>
                              <p className="text-lg font-black text-primary mt-0.5">
                                {usersRemaining}
                              </p>
                              <p className="text-[10px] text-primary/80 leading-tight mt-0.5 font-medium">
                                Seats balance left
                              </p>
                            </div>
                          </div>
                        </>
                      );
                    })()
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {showMembership && (
            <Card className="border shadow-lg bg-background text-foreground overflow-hidden relative group rounded-3xl">
              <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-transparent opacity-30 pointer-events-none" />
              <CardContent className="p-10 text-center relative z-10 flex flex-col items-center">
                {user?.current_subscription?.status === "ACTIVE" ? (
                  <>
                    <div className="size-20 rounded-[2.5rem] bg-primary flex items-center justify-center shadow-2xl shadow-primary/20 mb-10 transform -rotate-12 group-hover:rotate-0 transition-all duration-700 ease-out group-hover:scale-110">
                      <Sparkles className="size-10 text-white " />
                    </div>
                    <div className="mb-4">
                      <Badge className="bg-primary/10 text-primary border border-primary/20 font-bold px-3 py-1 rounded-full uppercase tracking-wider text-[10px]">
                        Active Plan
                      </Badge>
                    </div>
                    <h2 className="text-3xl font-black leading-[1.1] mb-6 uppercase tracking-tighter text-foreground">
                      {user.current_subscription?.plan?.name} <br />
                      <span className="text-primary italic">Plan</span>
                    </h2>
                    <p className="text-sm text-muted-foreground font-medium mb-6 leading-relaxed max-w-[260px]">
                      {user.current_subscription?.plan?.description ||
                        "You have access to all the features and exclusive verification reports."}
                    </p>

                    {!(
                      (user.current_subscription?.plan as any)?.level_info
                        ?.is_free ||
                      (user.current_subscription?.plan as any)?.is_free ||
                      (
                        (user.current_subscription?.plan as any)?.level_info
                          ?.name || user.current_subscription?.plan?.level
                      )?.toUpperCase() === "FREE"
                    ) && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="w-full bg-muted/30 p-4 rounded-2xl border border-border/50 my-4 flex items-center justify-between gap-3 text-left cursor-pointer">
                              <div className="flex items-center gap-3">
                                <RefreshCw
                                  className={cn(
                                    "size-4 text-primary",
                                    updatingAutoRenewal && "animate-spin",
                                  )}
                                />
                                <div>
                                  <p className="text-xs font-bold text-foreground">
                                    Auto-Pay
                                  </p>
                                  <p className="text-[10px] text-muted-foreground">
                                    {isAutoRenewal
                                      ? "Auto-renew active"
                                      : "Auto-renew disabled"}
                                  </p>
                                </div>
                              </div>
                              <Switch
                                checked={isAutoRenewal}
                                disabled={updatingAutoRenewal}
                                onCheckedChange={handleToggleAutoRenewal}
                                className="data-[state=checked]:bg-primary"
                              />
                            </div>
                          </TooltipTrigger>
                          <TooltipContent
                            side="top"
                            className="max-w-xs text-center text-xs font-semibold shadow-lg"
                          >
                            Auto-Pay can be enabled or turned off at any time.
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}

                    <Button
                      onClick={() => router.push("/plans")}
                      className="w-full bg-primary hover:bg-primary/90 text-white rounded-2xl h-14 font-black transition-all hover:shadow-[0_10px_30px_rgba(16,185,129,0.3)] active:scale-95 text-xs uppercase tracking-[0.2em]"
                    >
                      Manage Plan
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="size-20 rounded-[2.5rem] bg-primary flex items-center justify-center shadow-2xl shadow-primary/20 mb-10 transform -rotate-12 group-hover:rotate-0 transition-all duration-700 ease-out group-hover:scale-110">
                      <Sparkles className="size-10 text-white" />
                    </div>
                    <h2 className="text-3xl font-black leading-[1.1] mb-6 uppercase tracking-tighter text-foreground">
                      Select <br />
                      <span className="text-primary italic">Membership</span>
                    </h2>
                    <p className="text-sm text-muted-foreground font-medium mb-10 leading-relaxed max-w-[260px]">
                      Join thousands of professionals and unlock exclusive
                      verification reports and instant data exports.
                    </p>
                    <Button
                      onClick={() => router.push("/plans")}
                      className="w-full bg-primary hover:bg-primary/90 text-white rounded-2xl h-14 font-black transition-all hover:shadow-[0_10px_30px_rgba(59,130,246,0.3)] active:scale-95 text-xs uppercase tracking-[0.2em]"
                    >
                      Select Plan
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {hasLogsCard && (
            <Card className="border shadow-lg rounded-2xl overflow-hidden bg-background">
              <CardHeader className="bg-muted/30 px-5 py-4 border-b flex-row items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <History className="size-4 text-primary" />
                  <CardTitle className="text-sm font-bold tracking-tight">
                    Recent Activity
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0 divide-y">
                {logsLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="px-5 py-3 flex items-center gap-3 animate-pulse"
                    >
                      <div className="size-8 rounded-lg bg-muted shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-2.5 bg-muted rounded w-2/3" />
                        <div className="h-2 bg-muted rounded w-1/2" />
                      </div>
                    </div>
                  ))
                ) : recentLogs.length === 0 ? (
                  <div className="px-5 py-8 text-center">
                    <History className="size-6 text-muted-foreground mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground font-medium">
                      No activity yet
                    </p>
                  </div>
                ) : (
                  recentLogs.map((log) => {
                    const label = actionLabels[log.action] ?? log.action;
                    const displayName =
                      log.new_values?.first_name && log.new_values?.last_name
                        ? `${log.new_values.first_name} ${log.new_values.last_name}`
                        : log.changed_by_user_email || "System";
                    return (
                      <div
                        key={log.id}
                        className="px-5 py-3 flex items-start gap-3"
                      >
                        <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0 mt-0.5">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate">
                            {displayName}{" "}
                            <span className="font-normal text-muted-foreground">
                              {label}
                            </span>
                          </p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            {formatDistanceToNow(new Date(log.created_at), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
              {!logsLoading && recentLogs.length > 0 && (
                <div className="px-5 py-3 border-t bg-muted/20">
                  <button
                    onClick={() => router.push(logsRoute)}
                    className="w-full flex items-center justify-center gap-1.5 text-[11px] font-bold text-primary hover:underline uppercase tracking-wider"
                  >
                    View All Logs <ArrowRight className="size-3" />
                  </button>
                </div>
              )}
            </Card>
          )}

          {/* <Card className="border shadow-lg rounded-2xl bg-background overflow-hidden p-6">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Account Health</p>
                            <Zap className={`size-4 ${integrityStatus.color} fill-current`} />
                        </div>
                        <div className="space-y-4">
                            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${integrityScore}%` }}
                                    transition={{ duration: 1, delay: 0.5 }}
                                    className={`h-full ${integrityStatus.bg}`}
                                />
                            </div>
                            <div className="flex justify-between items-center text-[10px] font-bold">
                                <span className={`${integrityStatus.color} uppercase`}>{integrityScore}% Integrity</span>
                                <span className="text-muted-foreground italic">
                                    {integrityScore < 95 ? (
                                        <span className="flex items-center gap-1">
                                            <span className="size-1 rounded-full bg-muted-foreground/30" />
                                            {integrityStatus.label}
                                        </span>
                                    ) : integrityStatus.label}
                                </span>
                            </div>
                        </div>
                    </Card> */}
        </div>
      </div>

      <ImageSourcePickerDialog
        isOpen={isProfileImagePickerOpen}
        onClose={() => setIsProfileImagePickerOpen(false)}
        onSelectCamera={() => {
          const input = cameraImageInputRef.current;
          if (input) {
            input.value = "";
            input.click();
          }
          setIsProfileImagePickerOpen(false);
        }}
        onSelectGallery={() => {
          const input = galleryImageInputRef.current;
          if (input) {
            input.value = "";
            input.click();
          }
          setIsProfileImagePickerOpen(false);
        }}
        title="Upload Profile Picture"
        description="Choose how you would like to upload your profile picture:"
      />
    </Content>
  );
}
