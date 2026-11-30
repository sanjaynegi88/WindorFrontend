"use client";

import { useState, useMemo, useEffect } from "react";
import { useUser } from "@/components/providers/user-provider";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Check,
  X,
  Search,
  ShieldCheck,
  Clock,
  Ban,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Eye,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  getAddedPropertiesListing,
  updatePropertyApproval,
  deleteProperty,
} from "@/lib/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MockProperty {
  id: string;
  propertyName: string;
  address: string;
  cityStateZip: string;
  contractorName: string;
  contractorEmail: string;
  dateAdded: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  raw: any;
}

export default function AddedPropertiesPage() {
  const { user, role } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status")?.toUpperCase();
  const [properties, setProperties] = useState<MockProperty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const validStatuses = ["ALL", "PENDING", "APPROVED", "REJECTED"] as const;

  const initialFilter = validStatuses.includes(statusParam as any)
    ? (statusParam as (typeof validStatuses)[number])
    : "PENDING";

  const [activeFilter, setActiveFilter] =
    useState<(typeof validStatuses)[number]>(initialFilter);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // States for Modals
  const [selectedProperty, setSelectedProperty] = useState<MockProperty | null>(
    null,
  );
  const [confirmAction, setConfirmAction] = useState<{
    type: "APPROVED" | "REJECTED";
    propertyId: string;
    propertyName: string;
  } | null>(null);
  const [propertyToDelete, setPropertyToDelete] = useState<MockProperty | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const isAdmin = role === "admin";

  const fetchProperties = async (page = currentPage, limit = itemsPerPage) => {
    setIsLoading(true);
    try {
      const res = await getAddedPropertiesListing({
        search: searchQuery,
        status: activeFilter === "ALL" ? undefined : activeFilter,
        page,
        limit,
      });

      if (res.success) {
        const rawRes = res as any;
        const items = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
            ? res.data.data
            : [];

        // Handle pagination metadata from API if returned, or calculate fallback
        const paginationMeta =
          rawRes.pagination ||
          res.data?.pagination ||
          rawRes.data?.meta ||
          null;

        const total =
          paginationMeta?.total ??
          paginationMeta?.totalCount ??
          rawRes.total ??
          res.data?.total ??
          (Array.isArray(res.data) ? res.data.length : items.length);

        const computedTotalPages =
          paginationMeta?.totalPages ??
          rawRes.totalPages ??
          res.data?.totalPages ??
          Math.max(1, Math.ceil(total / limit));

        setTotalRecords(total);
        setTotalPages(computedTotalPages);

        const mapped = items.map((item: any) => {
          const firstName =
            item.creator?.first_name || item.contractor?.first_name || "";
          const lastName =
            item.creator?.last_name || item.contractor?.last_name || "";
          const fullName = `${firstName} ${lastName}`.trim() || "N/A";
          const email = item.creator?.email || item.contractor?.email || "N/A";

          const cityName = item.city_name || item.city?.name || "";
          const stateName = item.state_name || item.state?.state_name || "";
          const zipCode = item.zip || "";
          const location =
            [cityName, stateName, zipCode].filter(Boolean).join(", ") || "N/A";

          // API status values: 'PENDING', 'APPROVED', 'REJECTED'
          let apiStatus: "PENDING" | "APPROVED" | "REJECTED" = "PENDING";
          if (item.approval_status === "APPROVED") {
            apiStatus = "APPROVED";
          } else if (item.approval_status === "REJECTED") {
            apiStatus = "REJECTED";
          }

          return {
            id: item.id,
            propertyName: item.address,
            address: item.address || "N/A",
            cityStateZip: location,
            contractorName: fullName,
            contractorEmail: email,
            dateAdded: item.created_at || "",
            status: apiStatus,
            raw: item,
          };
        });
        setProperties(mapped);
      } else {
        toast.error(res.message || "Failed to load properties");
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Error fetching properties");
    } finally {
      setIsLoading(false);
    }
  };

  // Debounce search input and reset to page 1
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (currentPage === 1) {
        fetchProperties(1, itemsPerPage);
      } else {
        setCurrentPage(1);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Refetch when activeFilter or pagination changes
  useEffect(() => {
    fetchProperties(currentPage, itemsPerPage);
  }, [currentPage, itemsPerPage, activeFilter]);

  const handleApproveClick = (property: MockProperty) => {
    setConfirmAction({
      type: "APPROVED",
      propertyId: property.id,
      propertyName: property.address,
    });
  };

  const handleRejectClick = (property: MockProperty) => {
    setConfirmAction({
      type: "REJECTED",
      propertyId: property.id,
      propertyName: property.address,
    });
  };

  const handleAddProject = (property: MockProperty) => {
    const prop = property as any;
    const propertyId = prop.id;
    const stateId =
      prop.stateId ||
      prop.raw?.state_id ||
      prop.raw?.state?.id ||
      prop.raw?.state?.state_id ||
      prop.state_id ||
      prop.state?.id ||
      "";
    const cityId =
      prop.cityId ||
      prop.raw?.city_id ||
      prop.raw?.city?.id ||
      prop.raw?.city?.city_id ||
      prop.city_id ||
      prop.city?.id ||
      "";
    const cityName =
      prop.city || prop.raw?.city_name || prop.raw?.city?.name || "";
    const address = prop.address || prop.raw?.address || prop.raw?.name || "";

    const params = new URLSearchParams();
    if (propertyId) params.set("propertyId", String(propertyId));
    if (stateId) {
      params.set("state_id", String(stateId));
    }
    if (cityId) {
      params.set("city_id", String(cityId));
    }
    if (cityName) params.set("cityName", String(cityName));
    if (address) params.set("propertyName", address);

    router.push(`/properties/new?${params.toString()}`);
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    const { type, propertyId } = confirmAction;

    try {
      const apiStatus = type === "APPROVED" ? "APPROVE" : "REJECT";
      const res = await updatePropertyApproval(propertyId, apiStatus);

      if (res.success) {
        const uiStatus = type === "APPROVED" ? "APPROVED" : "REJECTED";
        setProperties((prev) =>
          prev.map((p) =>
            p.id === propertyId
              ? {
                  ...p,
                  status: uiStatus,
                  raw: { ...p.raw, approval_status: uiStatus },
                }
              : p,
          ),
        );
        toast.success(
          `Property request has been ${type.toLowerCase()}d successfully!`,
        );
      } else {
        toast.error(res.message || `Failed to update property status`);
      }
    } catch (err: any) {
      console.error(err);
      toast.error(`Error updating property status`);
    } finally {
      setConfirmAction(null);
    }
  };

  const handleDeletePropertyConfirm = async () => {
    if (!propertyToDelete) return;
    setIsDeleting(true);
    try {
      const res = await deleteProperty(propertyToDelete.id);
      if (res?.success) {
        setProperties((prev) =>
          prev.filter((p) => p.id !== propertyToDelete.id),
        );
        toast.success("Property deleted successfully!");
      } else {
        toast.error(res?.message || "Failed to delete property");
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Error deleting property");
    } finally {
      setIsDeleting(false);
      setPropertyToDelete(null);
    }
  };

  const filteredProperties = properties;

  return (
    <div className="min-h-screen bg-linear-to-b from-[#F5FFFF] to-[#FFFFFF] pb-20 font-asap">
      <div className="max-w-[1170px] mx-auto pt-7 md:pt-14 px-5 md:px-0 space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            {isAdmin && (
              <h1 className="text-[26px] md:text-[36px] font-bold text-[#1F2A44] uppercase tracking-normal leading-tight font-asap">
                Manage Properties
              </h1>
            )}
            {!isAdmin && (
              <h1 className="text-[26px] md:text-[36px] font-bold text-[#1F2A44] uppercase tracking-normal leading-tight font-asap">
                Added Properties
              </h1>
            )}
            {isAdmin && (
              <p className="text-[14px] md:text-[16px] font-normal text-[#708090] font-inter">
                Manage and review property additions submitted by Users.
              </p>
            )}
            {!isAdmin && (
              <p className="text-[14px] md:text-[16px] font-normal text-[#708090] font-inter">
                Review your added properties.
              </p>
            )}
          </div>

          {/* Back Button */}
          <button
            onClick={() => router.push("/dashboard")}
            className="flex items-center gap-2 text-xs md:text-sm font-bold uppercase tracking-wider text-[#1CA7A6] hover:opacity-80 transition-opacity"
          >
            <ChevronLeft className="size-4" />
            Back to Dashboard
          </button>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-[20px] shadow-[0px_4px_34px_rgba(31,42,68,0.06)] p-4 sm:p-5 md:p-6 space-y-4 md:space-y-0 md:flex md:items-center md:justify-between gap-4 md:gap-6 border border-slate-100">
          {/* Filter Tabs */}
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2 w-full md:w-auto">
            {(
              [
                { label: "ALL", value: "ALL" },
                { label: "New", value: "PENDING" },
                { label: "Approved", value: "APPROVED" },
                { label: "Rejected", value: "REJECTED" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                onClick={() => {
                  setActiveFilter(tab.value);
                  setCurrentPage(1);

                  const params = new URLSearchParams(searchParams.toString());

                  if (tab.value === "ALL") {
                    params.delete("status");
                  } else {
                    params.set("status", tab.value);
                  }

                  const query = params.toString();

                  router.replace(
                    query ? `/added-properties?${query}` : "/added-properties",
                    { scroll: false },
                  );
                }}
                className={cn(
                  "px-1.5 sm:px-4 py-2 rounded-lg text-[10px] sm:text-xs md:text-sm font-bold uppercase tracking-wider transition-all cursor-pointer text-center truncate",
                  activeFilter === tab.value
                    ? "bg-[#1CA7A6] text-white shadow-[0px_4px_12px_rgba(28,167,166,0.2)]"
                    : "bg-slate-50 hover:bg-slate-100 text-[#708090] border border-slate-200/60",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative max-w-full md:max-w-sm w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4.5 text-slate-400" />
            <Input
              placeholder="Search by name or address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-[42px] rounded-lg border-slate-200/80 focus:border-[#1CA7A6] focus:ring-[#1CA7A6]/10 font-medium"
            />
          </div>
        </div>

        {/* Listing Container */}
        <div className="bg-white rounded-[20px] shadow-[0px_4px_34px_rgba(31,42,68,0.08)] overflow-hidden border border-slate-100/60">
          {/* Mobile View - Vertical Cards */}
          <div className="block md:hidden divide-y divide-slate-100">
            {isLoading ? (
              <div className="py-12 text-center text-[#708090] p-4">
                <div className="flex flex-col items-center justify-center gap-3">
                  <Loader2 className="size-8 animate-spin text-[#1CA7A6]" />
                  <p className="text-sm font-semibold uppercase tracking-wider">
                    Loading properties...
                  </p>
                </div>
              </div>
            ) : filteredProperties.length > 0 ? (
              filteredProperties.map((property) => (
                <div
                  key={property.id}
                  className="p-4 sm:p-5 space-y-3 hover:bg-slate-50/50 transition-colors"
                >
                  {/* Header: Title & Status */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="space-y-1 min-w-0 flex-1">
                      <h3 className="font-bold hidden text-[#1F2A44] text-[16px] leading-snug">
                        {property.propertyName}
                      </h3>
                      <div className="flex items-start gap-1 text-[13px] font-medium text-[#708090]">
                        <MapPin className="size-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span>
                          {property.address}, {property.cityStateZip}
                        </span>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border",
                        property.status === "APPROVED" &&
                          "bg-emerald-50 text-emerald-600 border-emerald-200/50",
                        property.status === "PENDING" &&
                          "bg-amber-50 text-amber-600 border-amber-200/50 animate-pulse",
                        property.status === "REJECTED" &&
                          "bg-rose-50 text-rose-600 border-rose-200/50",
                      )}
                    >
                      {property.status === "APPROVED" && (
                        <ShieldCheck className="size-3" />
                      )}
                      {property.status === "PENDING" && (
                        <Clock className="size-3" />
                      )}
                      {property.status === "REJECTED" && (
                        <Ban className="size-3" />
                      )}
                      {property.status}
                    </span>
                  </div>

                  {/* Submitter & Date Info */}
                  <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#708090] block">
                        Submitted By
                      </span>
                      <p className="font-semibold text-[#1F2A44] truncate">
                        {property.contractorName}
                      </p>
                      <p className="text-[11px] text-[#708090] truncate">
                        {property.contractorEmail}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#708090] block">
                        Date Added
                      </span>
                      <p className="font-semibold text-[#1F2A44]">
                        {property.dateAdded
                          ? new Date(property.dateAdded).toLocaleDateString(
                              undefined,
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )
                          : "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                    <button
                      onClick={() => setSelectedProperty(property)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                    >
                      <Eye className="size-3.5" />
                      <span>View Details</span>
                    </button>
                    {!isAdmin && property.status !== "REJECTED" && (
                      <button
                        onClick={() => handleAddProject(property)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#1CA7A6] hover:bg-[#1CA7A6]/90 text-white text-xs font-bold transition-all cursor-pointer"
                      >
                        <Plus className="size-3.5" />
                        <span>Add Project</span>
                      </button>
                    )}
                    {isAdmin && property.status === "PENDING" && (
                      <>
                        <button
                          onClick={() => handleApproveClick(property)}
                          className="inline-flex items-center justify-center gap-1 py-2 px-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200/50 text-xs font-bold transition-all cursor-pointer"
                        >
                          <Check className="size-3.5 font-extrabold" />
                          <span>Approve</span>
                        </button>
                      </>
                    )}
                    {isAdmin &&
                      (property.status === "PENDING" ||
                        property.status === "APPROVED") && (
                        <>
                          <button
                            onClick={() => handleRejectClick(property)}
                            className="inline-flex items-center justify-center gap-1 py-2 px-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/50 text-xs font-bold transition-all cursor-pointer"
                          >
                            <X className="size-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}

                    {isAdmin && (
                      <button
                        onClick={() => setPropertyToDelete(property)}
                        className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-bold transition-all cursor-pointer"
                        title="Delete Property"
                      >
                        <Trash2 className="size-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-[#708090] p-4">
                <div className="flex flex-col items-center justify-center gap-2">
                  <MapPin className="size-8 opacity-40" />
                  <p className="text-sm font-bold uppercase tracking-wider">
                    No properties found
                  </p>
                  <p className="text-xs font-medium">
                    Try adjusting your filters or search query.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Desktop View - Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-[#708090] text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Property Details</th>
                  <th className="py-4 px-6">Submitted By</th>
                  <th className="py-4 px-6">Date Added</th>
                  <th className="py-4 px-6">Approval</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-20 text-center text-[#708090]"
                    >
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Loader2 className="size-8 animate-spin text-[#1CA7A6]" />
                        <p className="text-sm font-semibold uppercase tracking-wider">
                          Loading properties...
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : filteredProperties.length > 0 ? (
                  filteredProperties.map((property) => (
                    <tr
                      key={property.id}
                      className="hover:bg-slate-50/40 transition-colors group"
                    >
                      {/* Property Info */}
                      <td className="py-5 px-6">
                        <div className="space-y-1">
                          <h3 className="font-bold text-[#1F2A44] hidden text-[15px] md:text-[17px] group-hover:text-[#1CA7A6] transition-colors leading-tight">
                            {property.propertyName}
                          </h3>
                          <div className="flex items-center gap-1 text-[13px] font-medium text-[#708090]">
                            <MapPin className="size-3.5 text-slate-400 shrink-0" />
                            <span>
                              {property.address}, {property.cityStateZip}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Submitter */}
                      <td className="py-5 px-6">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-sm text-[#1F2A44]">
                            {property.contractorName}
                          </p>
                          <p className="text-[12px] text-[#708090] font-normal">
                            {property.contractorEmail}
                          </p>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-5 px-6 text-sm font-semibold text-[#708090]">
                        {property.dateAdded
                          ? new Date(property.dateAdded).toLocaleDateString(
                              undefined,
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )
                          : "N/A"}
                      </td>

                      {/* Status Badge */}
                      <td className="py-5 px-6">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border",
                            property.status === "APPROVED" &&
                              "bg-emerald-50 text-emerald-600 border-emerald-200/50",
                            property.status === "PENDING" &&
                              "bg-amber-50 text-amber-600 border-amber-200/50 animate-pulse",
                            property.status === "REJECTED" &&
                              "bg-rose-50 text-rose-600 border-rose-200/50",
                          )}
                        >
                          {property.status === "APPROVED" && (
                            <ShieldCheck className="size-3.5" />
                          )}
                          {property.status === "PENDING" && (
                            <Clock className="size-3.5" />
                          )}
                          {property.status === "REJECTED" && (
                            <Ban className="size-3.5" />
                          )}
                          {property.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-5 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedProperty(property)}
                            className="inline-flex items-center justify-center p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/40 transition-all cursor-pointer hover:scale-105"
                            title="View Details"
                          >
                            <Eye className="size-4" />
                          </button>
                          {!isAdmin && property.status !== "REJECTED" && (
                            <button
                              onClick={() => handleAddProject(property)}
                              className="inline-flex items-center justify-center py-2 px-3 rounded-lg bg-[#1CA7A6] hover:bg-[#1CA7A6]/90 text-white text-xs font-bold transition-all cursor-pointer hover:scale-105 gap-1.5"
                              title="Add Project"
                            >
                              <Plus className="size-3.5" />
                              <span>Add Project</span>
                            </button>
                          )}

                          {isAdmin && property.status === "PENDING" && (
                            <button
                              onClick={() => handleApproveClick(property)}
                              className="inline-flex items-center justify-center p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200/40 transition-all cursor-pointer hover:scale-105"
                              title="Approve Property"
                            >
                              <Check className="size-4" />
                            </button>
                          )}

                          {isAdmin &&
                            (property.status === "PENDING" ||
                              property.status === "APPROVED") && (
                              <button
                                onClick={() => handleRejectClick(property)}
                                className="inline-flex items-center justify-center p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/40 transition-all cursor-pointer hover:scale-105"
                                title="Reject Property"
                              >
                                <X className="size-4" />
                              </button>
                            )}

                          {isAdmin && (
                            <button
                              onClick={() => setPropertyToDelete(property)}
                              title="Delete Property"
                              className="flex items-center gap-1 px-2.5 py-2 sm:px-3 sm:py-1.5 rounded-full bg-red-600 hover:bg-white text-white hover:text-red-600 font-bold text-[11px] sm:text-xs uppercase tracking-wider transition-colors cursor-pointer border border-red-200/60 font-asap shrink-0"
                            >
                              <Trash2 className="size-3 sm:size-3.5" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-16 text-center text-[#708090]"
                    >
                      <div className="flex flex-col items-center justify-center gap-2">
                        <MapPin className="size-8 opacity-40" />
                        <p className="text-[16px] font-bold uppercase tracking-wider">
                          No properties found
                        </p>
                        <p className="text-xs font-medium">
                          Try adjusting your filters or search query.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {!isLoading && filteredProperties.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-100 bg-white">
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#708090] font-medium whitespace-nowrap">
                  Rows per page
                </span>
                <Select
                  value={`${itemsPerPage}`}
                  indicatorPosition="right"
                  onValueChange={(val) => {
                    const newLimit = Number(val);
                    setItemsPerPage(newLimit);
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger size="sm" className="w-[72px] h-8 px-2.5 text-xs font-semibold rounded-lg border-slate-200">
                    <SelectValue placeholder={`${itemsPerPage}`} />
                  </SelectTrigger>
                  <SelectContent side="top" className="min-w-[72px]">
                    {[10, 20, 50, 100].map((size) => (
                      <SelectItem key={size} value={`${size}`} className="text-xs">
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-xs text-[#708090] font-medium hidden sm:inline">
                  Showing {(currentPage - 1) * itemsPerPage + 1} -{" "}
                  {Math.min(currentPage * itemsPerPage, totalRecords || properties.length)}{" "}
                  of {totalRecords || properties.length}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-[#708090] font-medium sm:hidden mr-2">
                  {(currentPage - 1) * itemsPerPage + 1}-
                  {Math.min(currentPage * itemsPerPage, totalRecords || properties.length)} of{" "}
                  {totalRecords || properties.length}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage <= 1 || isLoading}
                  className="h-8 px-2.5 rounded-lg border-slate-200 text-xs font-medium text-[#1F2A44] hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="size-4" />
                  <span className="hidden sm:inline ml-1">Previous</span>
                </Button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => {
                      return (
                        p === 1 ||
                        p === totalPages ||
                        Math.abs(p - currentPage) <= 1
                      );
                    })
                    .reduce<(number | string)[]>((acc, p, idx, arr) => {
                      if (idx > 0 && (p as number) - (arr[idx - 1] as number) > 1) {
                        acc.push("...");
                      }
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((pageItem, index) => {
                      if (pageItem === "...") {
                        return (
                          <span
                            key={`ellipsis-${index}`}
                            className="size-8 flex items-center justify-center text-xs text-[#708090]"
                          >
                            ...
                          </span>
                        );
                      }
                      const isCurrent = currentPage === pageItem;
                      return (
                        <Button
                          key={`page-${pageItem}`}
                          variant={isCurrent ? "primary" : "ghost"}
                          size="sm"
                          onClick={() => setCurrentPage(Number(pageItem))}
                          disabled={isLoading}
                          className={cn(
                            "size-8 p-0 text-xs font-semibold rounded-lg transition-all",
                            isCurrent
                              ? "bg-[#1CA7A6] hover:bg-[#1CA7A6]/90 text-white shadow-xs"
                              : "text-[#708090] hover:text-[#1F2A44] hover:bg-slate-100",
                          )}
                        >
                          {pageItem}
                        </Button>
                      );
                    })}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage >= totalPages || isLoading}
                  className="h-8 px-2.5 rounded-lg border-slate-200 text-xs font-medium text-[#1F2A44] hover:bg-slate-50 disabled:opacity-40"
                >
                  <span className="hidden sm:inline mr-1">Next</span>
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Confirm Action Dialog */}
      <AlertDialog
        open={!!confirmAction}
        onOpenChange={(open) => !open && setConfirmAction(null)}
      >
        <AlertDialogContent className="sm:max-w-[425px] rounded-[20px] border-none shadow-[0px_4px_34px_rgba(31,42,68,0.1)] font-asap">
          <AlertDialogHeader className="space-y-3">
            <AlertDialogTitle className="text-xl md:text-2xl font-black text-[#1F2A44] uppercase tracking-tight">
              {confirmAction?.type === "APPROVED"
                ? "Approve Property"
                : "Reject Property"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-gray-600 font-medium leading-relaxed font-inter">
              Are you sure you want to{" "}
              {confirmAction?.type === "APPROVED" ? "approve" : "reject"} the
              property addition request for{" "}
              <strong className="text-[#1F2A44]">
                {confirmAction?.propertyName}
              </strong>
              ?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-2 mt-4">
            <AlertDialogCancel className="h-11 rounded-xl font-bold uppercase tracking-widest border-2 hover:bg-slate-50 cursor-pointer">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmAction}
              className={cn(
                "h-11 text-white rounded-xl font-black uppercase tracking-widest cursor-pointer",
                confirmAction?.type === "APPROVED"
                  ? "bg-[#1CA7A6] hover:bg-[#1CA7A6]/90 shadow-none border-none"
                  : "bg-rose-600 hover:bg-rose-700 shadow-none border-none",
              )}
            >
              {confirmAction?.type === "APPROVED" ? "Approve" : "Reject"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!propertyToDelete}
        onOpenChange={(open) =>
          !open && !isDeleting && setPropertyToDelete(null)
        }
      >
        <AlertDialogContent className="sm:max-w-[425px] rounded-[20px] border-none shadow-[0px_4px_34px_rgba(31,42,68,0.1)] font-asap">
          <AlertDialogHeader className="space-y-3">
            <AlertDialogTitle className="text-xl md:text-2xl font-black text-[#1F2A44] uppercase tracking-tight">
              Delete Property
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-gray-600 font-medium leading-relaxed font-inter">
              Are you sure you want to delete{" "}
              <strong className="text-[#1F2A44]">
                {propertyToDelete?.propertyName}
              </strong>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-2 mt-4">
            <AlertDialogCancel
              disabled={isDeleting}
              className="h-11 rounded-xl font-bold uppercase tracking-widest border-2 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeletePropertyConfirm}
              disabled={isDeleting}
              className="h-11 text-white bg-red-600 hover:bg-red-700 rounded-xl font-black uppercase tracking-widest cursor-pointer shadow-none border-none inline-flex items-center justify-center gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Property Detail Modal */}
      <AlertDialog
        open={!!selectedProperty}
        onOpenChange={(open) => !open && setSelectedProperty(null)}
      >
        <AlertDialogContent className="sm:max-w-[500px] rounded-[20px] border-none shadow-[0px_4px_34px_rgba(31,42,68,0.1)] font-asap overflow-y-auto max-h-[90vh]">
          <AlertDialogHeader className="space-y-3 pb-3 border-b border-slate-100">
            <AlertDialogTitle className="text-xl md:text-2xl font-black text-[#1F2A44] uppercase tracking-tight">
              Property Details
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-[#708090] font-medium font-inter">
              Overview of the submitted property information.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Front Image Preview */}
          {selectedProperty?.raw?.front_image && (
            <div className="w-full h-48 relative rounded-xl overflow-hidden mt-3 bg-slate-100 border border-slate-200">
              <img
                src={selectedProperty.raw.front_image}
                alt="Property Front"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          )}

          <div className="space-y-4 py-4 text-[#1F2A44]">
            {/* <div className="grid grid-cols-3 gap-2 items-start">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#708090]">
                Name
              </span>
              <span className="col-span-2 text-sm font-semibold">
                {selectedProperty?.propertyName}
              </span>
            </div> */}
            <div className="grid grid-cols-3 gap-2 items-start">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#708090]">
                Address
              </span>
              <span className="col-span-2 text-sm font-semibold">
                {selectedProperty?.address}
                {selectedProperty?.raw?.address2 && (
                  <span className="block text-xs font-normal text-[#708090]">
                    Unit/Suite: {selectedProperty.raw.address2}
                  </span>
                )}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 items-start">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#708090]">
                City/State/Zip
              </span>
              <span className="col-span-2 text-sm font-semibold">
                {selectedProperty?.cityStateZip}
              </span>
            </div>
            {selectedProperty?.raw?.parcel_id && (
              <div className="grid grid-cols-3 gap-2 items-start">
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#708090]">
                  Parcel ID
                </span>
                <span className="col-span-2 text-sm font-mono font-semibold text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200/50 w-fit">
                  {selectedProperty.raw.parcel_id}
                </span>
              </div>
            )}
            {selectedProperty?.raw?.property_type?.type_name && (
              <div className="grid grid-cols-3 gap-2 items-start">
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#708090]">
                  Prop Type
                </span>
                <span className="col-span-2 text-sm font-semibold">
                  {selectedProperty.raw.property_type.type_name}
                </span>
              </div>
            )}
            {selectedProperty?.raw?.yearbuilt && (
              <div className="grid grid-cols-3 gap-2 items-start">
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#708090]">
                  Year Built
                </span>
                <span className="col-span-2 text-sm font-semibold">
                  {selectedProperty.raw.yearbuilt}
                </span>
              </div>
            )}
            {selectedProperty?.raw?.square_foot && (
              <div className="grid grid-cols-3 gap-2 items-start">
                <span className="text-[12px] font-bold uppercase tracking-wider text-[#708090]">
                  Sq Footage
                </span>
                <span className="col-span-2 text-sm font-semibold">
                  {selectedProperty.raw.square_foot} sq ft
                </span>
              </div>
            )}
            <div className="grid grid-cols-3 gap-2 items-start">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#708090]">
                Contractor
              </span>
              <div className="col-span-2 text-sm">
                <p className="font-semibold">
                  {selectedProperty?.contractorName}
                </p>
                <p className="text-[12px] text-[#708090]">
                  {selectedProperty?.contractorEmail}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 items-start">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#708090]">
                Date Added
              </span>
              <span className="col-span-2 text-sm font-semibold">
                {selectedProperty?.dateAdded
                  ? new Date(selectedProperty.dateAdded).toLocaleDateString(
                      undefined,
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      },
                    )
                  : "N/A"}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 items-start">
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#708090]">
                Status
              </span>
              <span className="col-span-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border",
                    selectedProperty?.status === "APPROVED" &&
                      "bg-emerald-50 text-emerald-600 border-emerald-200/50",
                    selectedProperty?.status === "PENDING" &&
                      "bg-amber-50 text-amber-600 border-amber-200/50",
                    selectedProperty?.status === "REJECTED" &&
                      "bg-rose-50 text-rose-600 border-rose-200/50",
                  )}
                >
                  {selectedProperty?.status}
                </span>
              </span>
            </div>
          </div>

          <AlertDialogFooter className="pt-2 border-t border-slate-100">
            <AlertDialogCancel className="w-full h-11 bg-[#1CA7A6] hover:bg-[#1CA7A6]/90 text-white rounded-xl font-black uppercase tracking-widest border-none cursor-pointer flex items-center justify-center">
              Close
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
