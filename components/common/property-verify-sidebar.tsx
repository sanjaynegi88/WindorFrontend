"use client";

import { useEffect, useRef, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetBody,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  MapPin,
  ShieldCheck,
  ShieldOff,
  CheckCircle2,
  ShieldX,
  FilePlus,
  Upload,
  X,
  Eye,
  Download,
  Info,
} from "lucide-react";
import { cn, toPascalCase } from "@/lib/utils";
import {
  getPropertyDetail,
  verifyInstallation,
  uploadPermit,
} from "@/lib/actions";
import { toast } from "sonner";
import { useUser } from "@/components/providers/user-provider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";

import { AwsImage } from "@/components/common/aws-image";

interface PropertyVerifySidebarProps {
  propertyId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate?: () => void;
}

function ImageWithLoader({ src, alt }: { src: string; alt: string }) {
  const [loading, setLoading] = useState(true);
  return (
    <div className="relative w-full h-full overflow-hidden bg-muted/20 rounded-xl">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/10">
          <Loader2 className="size-5 animate-spin text-muted-foreground/40" />
        </div>
      )}
      <AwsImage
        src={src}
        alt={alt}
        className={cn(
          "object-cover w-full h-full transition-all duration-500",
          loading ? "opacity-0 scale-105" : "opacity-100 scale-100",
        )}
        onLoad={() => setLoading(false)}
      />
    </div>
  );
}

interface InstallationFieldConfig {
  name: string;
  label: string;
  placeholder?: string;
  visibleFor: string[];
}

const INSTALLATION_FIELDS_CONFIG: InstallationFieldConfig[] = [
  {
    name: "model_number",
    label: "Model Number",
    placeholder: "Model Number",
    visibleFor: ["windows", "doors", "garage_doors"],
  },
  {
    name: "style",
    label: "Style",
    placeholder: "Installation style",
    visibleFor: ["roofing", "siding"],
  },
  {
    name: "color",
    label: "Color",
    placeholder: "Installation color",
    visibleFor: ["roofing", "siding", "doors", "garage_doors", "windows"],
  },
  {
    name: "material",
    label: "Material",
    placeholder: "Installation material",
    visibleFor: ["roofing", "siding"],
  },
  {
    name: "classRating",
    label: "Class Rating",
    placeholder: "Rating",
    visibleFor: ["roofing"],
  },
  {
    name: "windcode",
    label: "Wind Code",
    placeholder: "Wind Code",
    visibleFor: ["garage_doors"],
  },
  {
    name: "u_factor",
    label: "U-Factor",
    placeholder: "U-Factor",
    visibleFor: ["windows", "doors"],
  },
  {
    name: "glass_type",
    label: "Glass Type",
    placeholder: "Glass Type",
    visibleFor: ["doors"],
  },
  {
    name: "track_radius",
    label: "Track Radius",
    placeholder: "Track Radius",
    visibleFor: ["doors"],
  },
  {
    name: "orderNumber",
    label: "Order Number",
    placeholder: "Order number",
    visibleFor: ["windows", "doors", "garage_doors"],
  },
  {
    name: "window_style",
    label: "Window Style",
    placeholder: "Window style",
    visibleFor: ["garage_doors"],
  },
];

const normalizeComponentType = (type?: string): string => {
  if (!type) return "";
  const t = type.toLowerCase().trim().replace(/[-\s]/g, "_");
  if (t === "garage_door" || t === "garage_doors") return "garage_doors";
  if (t === "window" || t === "windows") return "windows";
  if (t === "door" || t === "doors") return "doors";
  if (t === "roof" || t === "roofing") return "roofing";
  if (t === "side" || t === "siding") return "siding";
  return t;
};

const isFieldVisible = (
  visibleFor: string[],
  componentType?: string,
  hasValue?: boolean,
): boolean => {
  if (!componentType) return !!hasValue;
  const norm = normalizeComponentType(componentType);
  if (visibleFor.includes(norm)) return true;
  if (
    norm === "windows_and_doors" ||
    norm === "window_door" ||
    norm === "windows_doors"
  ) {
    return visibleFor.includes("windows") || visibleFor.includes("doors");
  }
  return false;
};

const getFieldValue = (item: any, fieldName: string): string | undefined => {
  if (!item) return undefined;
  switch (fieldName) {
    case "model_number":
      return item.model_number || item.production_line || item.productionLine;
    case "classRating":
      return item.class_rating || item.classRating;
    case "orderNumber":
      return item.order_number || item.orderNumber;
    case "style":
      return item.style;
    case "color":
      return item.color;
    case "material":
      return item.material;
    case "windcode":
      return item.windcode;
    case "u_factor":
      return item.u_factor;
    case "glass_type":
      return item.glass_type;
    case "track_radius":
      return item.track_radius;
    case "window_style":
      return item.window_style;
    default:
      return item[fieldName];
  }
};

export function PropertyVerifySidebar({
  propertyId,
  isOpen,
  onClose,
  onUpdate,
}: PropertyVerifySidebarProps) {
  const { user, role } = useUser();
  const currentUserEmail = user?.email;
  const isAdmin = role === "admin";
  const isInspector = role === "city_inspector";
  const isOwner = role === "property_owner";
  const isContractor = role === "contractor" || role === "manufacturer";

  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  // Verify confirmation state
  const [confirmVerifyOpen, setConfirmVerifyOpen] = useState(false);
  const [verifyParams, setVerifyParams] = useState<{
    projectId: string;
    componentId: string;
  } | null>(null);

  // Reject confirmation state
  const [confirmRejectOpen, setConfirmRejectOpen] = useState(false);
  const [rejectParams, setRejectParams] = useState<{
    projectId: string;
    componentId: string;
  } | null>(null);

  // Permit upload state
  const [permitDialogOpen, setPermitDialogOpen] = useState(false);
  const [permitComponent, setPermitComponent] = useState<any>(null);
  const [permitFile, setPermitFile] = useState<File | null>(null);
  const [permitDescription, setPermitDescription] = useState("");
  const [permitNotes, setPermitNotes] = useState("");
  const [uploadingPermit, setUploadingPermit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDetail = async (showLoading = true) => {
    if (!propertyId) return;
    if (showLoading) setLoading(true);
    try {
      const res = await getPropertyDetail(propertyId);
      console.log(res);
      if (res && res.success === false) {
        toast.error(res.message || "Failed to load property details");
        return;
      }
      setProperty(res?.data ?? res);
    } catch (err: any) {
      toast.error(err?.message || "Failed to load property details");
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen || !propertyId) return;
    setProperty(null);
    fetchDetail(true);
  }, [isOpen, propertyId]);

  const handleVerifyComponent = async (
    projectId: string,
    componentId: string,
  ) => {
    setVerifyingId(componentId);
    const payload = {
      status: "VERIFIED",
    };
    try {
      const res = await verifyInstallation(componentId, payload, projectId);
      if (res?.success) {
        toast.success("Installation verified successfully");
        setProperty((prev: any) => {
          if (!prev) return prev;
          return {
            ...prev,
            projects: prev.projects?.map((p: any) =>
              p.id === projectId
                ? {
                    ...p,
                    status: "VERIFIED",
                    approval_status: "APPROVE",
                    verified_status: true,
                    installer_verified: true,
                    components: p.components
                      ? {
                          ...p.components,
                          status: "VERIFIED",
                          verified_status: true,
                          installerVerified: true,
                          installer_verified: true,
                          verifiedAt: new Date().toISOString(),
                          verified_at: new Date().toISOString(),
                        }
                      : p.components,
                  }
                : p,
            ),
          };
        });
        // Silent refetch to ensure alignment with server state
        fetchDetail(false);
        onUpdate?.();
      } else {
        toast.error(res?.message || "Failed to verify installation");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to verify installation");
    } finally {
      setVerifyingId(null);
    }
  };

  const handleMarkUnverified = async (
    projectId: string,
    componentId: string,
  ) => {
    setVerifyingId(componentId);
    try {
      const payload = {
        status: "REJECTED",
      };
      const res = await verifyInstallation(componentId, payload, projectId);
      if (res?.success) {
        toast.success("Installation marked as unverified");
        setProperty((prev: any) => {
          if (!prev) return prev;
          return {
            ...prev,
            projects: prev.projects?.map((p: any) =>
              p.id === projectId
                ? {
                    ...p,
                    status: "REJECTED",
                    approval_status: "REJECT",
                    verified_status: false,
                    installer_verified: false,
                    components: p.components
                      ? {
                          ...p.components,
                          status: "REJECTED",
                          verified_status: false,
                          installerVerified: false,
                          installer_verified: false,
                          verifiedAt: null,
                          verified_at: null,
                        }
                      : p.components,
                  }
                : p,
            ),
          };
        });
        // Silent refetch to ensure alignment with server state
        fetchDetail(false);
        onUpdate?.();
      } else {
        toast.error(res?.message || "Failed to update component verification");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update component verification");
    } finally {
      setVerifyingId(null);
    }
  };

  const openPermitDialog = (comp: any, projectId: string) => {
    setPermitComponent({ ...comp, project_id: projectId });
    setPermitFile(null);
    setPermitDescription("");
    setPermitNotes("");
    setPermitDialogOpen(true);
  };

  const handlePermitUpload = async () => {
    if (!permitComponent || !permitFile) return;
    const projectId = permitComponent.project_id;
    if (!projectId) {
      toast.error("No project associated with this component");
      return;
    }
    setUploadingPermit(true);
    try {
      const res = await uploadPermit(
        projectId,
        permitFile,
        permitDescription,
        permitNotes,
      );
      if (res?.success) {
        toast.success("Permit uploaded successfully");
        setProperty((prev: any) => {
          if (!prev) return prev;
          return {
            ...prev,
            projects: prev.projects?.map((p: any) =>
              p.id === projectId
                ? {
                    ...p,
                    permit_upload: {
                      ...p.permit_upload,
                      file_path:
                        res?.data?.file_path ||
                        p.permit_upload?.file_path ||
                        "uploaded",
                      ...(res?.data && typeof res.data === "object"
                        ? res.data
                        : {}),
                      status: p.permit_upload?.status,
                    },
                    permit_url: res?.data?.permit_url || p.permit_url,
                  }
                : p,
            ),
          };
        });
        setPermitDialogOpen(false);
        // Silent refetch to get real permit status and URLs from server
        fetchDetail(false);
        onUpdate?.();
      } else {
        toast.error(res?.message || "Failed to upload permit");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to upload permit");
    } finally {
      setUploadingPermit(false);
    }
  };

  const projects = property?.projects ?? [];
  const userHasAddedProject = projects.some(
    (p: any) => p?.createdBy?.email === currentUserEmail,
  );
  const canUploadAnyPermit = isAdmin || isOwner || userHasAddedProject;

  return (
    <>
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-lg p-0 overflow-hidden flex flex-col border-s-0 shadow-2xl"
        >
          <SheetHeader className="px-6 py-4 border-b flex flex-row items-center justify-between space-y-0">
            <SheetTitle className="text-lg font-bold">
              {isAdmin || isInspector
                ? "Verify Property"
                : canUploadAnyPermit
                  ? "Upload Documents"
                  : "View Verification"}
            </SheetTitle>
          </SheetHeader>

          {!loading &&
            property &&
            !canUploadAnyPermit &&
            !isAdmin &&
            !isInspector && (
              <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 flex items-center gap-2.5 text-amber-900 text-xs shrink-0">
                <Info className="size-4 text-amber-700 shrink-0" />
                <span className="font-medium text-[11px]">
                  You do not have permission to upload permit, you can only
                  view.
                </span>
              </div>
            )}

          <SheetBody className="flex-1 overflow-y-auto p-6 space-y-6">
            {loading && (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground">
                <Loader2 className="size-8 animate-spin" />
                <span className="text-sm font-medium">
                  Loading property details…
                </span>
              </div>
            )}

            {!loading && !property && (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground/50">
                <MapPin className="size-10" strokeWidth={1.5} />
                <span className="text-sm font-medium">
                  No property data found
                </span>
              </div>
            )}

            {!loading && property && (
              <>
                {/* Property Images */}
                {(property.front_image || property.other_image) && (
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                      Property Images
                    </span>
                    <div
                      className={cn(
                        "grid gap-2",
                        property.front_image && property.other_image
                          ? "grid-cols-2"
                          : "grid-cols-1",
                      )}
                    >
                      {property.front_image && (
                        <div className="space-y-1">
                          <div className="aspect-video rounded-2xl overflow-hidden border border-border/50">
                            <ImageWithLoader
                              src={`${property.front_image}`}
                              alt="Front view"
                            />
                          </div>
                          <p className="text-[9px] text-center font-bold uppercase tracking-widest text-muted-foreground">
                            Front
                          </p>
                        </div>
                      )}
                      {property.other_image && (
                        <div className="space-y-1">
                          <div className="aspect-video rounded-2xl overflow-hidden border border-border/50">
                            <ImageWithLoader
                              src={`${property.other_image}`}
                              alt="Other view"
                            />
                          </div>
                          <p className="text-[9px] text-center font-bold uppercase tracking-widest text-muted-foreground">
                            Other
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Property Info */}
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-extrabold text-foreground tracking-tight leading-tight">
                        {property.address || ""}
                      </h2>
                      {property.address2 && (
                        <p className="text-xs text-muted-foreground font-medium mt-0.5">
                          {property.address2}
                        </p>
                      )}
                      {property.property_name && (
                        <p className="text-xs font-bold text-[#1CA7A6] mt-0.5">
                          {property.property_name}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    {[
                      { label: "Parcel ID", value: property.parcel_id },
                      {
                        label: "Property Type",
                        value:
                          typeof property.property_type === "object"
                            ? property.property_type?.type_name
                            : property.property_type,
                      },
                      { label: "City", value: property.city_name },
                      { label: "State", value: property.state_name },
                      { label: "Zip", value: property.zip },
                      { label: "Year Built", value: property.yearbuilt },
                      { label: "Sq. Foot", value: property.square_foot },
                      { label: "Owner Email", value: property.owner_email },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex flex-col gap-0.5">
                        <span className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                          {label}
                        </span>
                        <span className="text-xs font-semibold text-foreground break-all">
                          {value ?? "N/A"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t" />

                {/* Projects / Installations */}
                {(() => {
                  const projects = property.projects ?? [];
                  const projectsWithComponent = projects.filter(
                    (p: any) => p.components,
                  );
                  return (
                    <div className="space-y-4">
                      <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                        Installations ({projectsWithComponent.length})
                      </h3>

                      {projectsWithComponent.length === 0 && (
                        <p className="text-sm text-muted-foreground font-medium">
                          No installations found.
                        </p>
                      )}

                      {projectsWithComponent.map((project: any) => {
                        const comp = project.components;
                        console.log("ASDASD", comp);
                        const hasAddedProject =
                          project?.createdBy?.email === currentUserEmail;

                        const compImages: string[] = (
                          comp.images ?? []
                        ).flatMap((img: any) =>
                          [
                            img.image_url ? `${img.image_url}` : null,
                            img.property_owner_files
                              ? `${img.property_owner_files}`
                              : null,
                          ].filter(Boolean),
                        );

                        const isVerifying = verifyingId === comp.id;
                        const needPermit = !!project.need_permit;
                        const permitUpload = project.permit_upload;
                        const hasPermit = !!(
                          project.permit_upload?.file_path ||
                          project.permit_url ||
                          comp.permit_file_url
                        );
                        const permitVerified =
                          permitUpload?.status === "VERIFIED";
                        const permitMissing = needPermit && !hasPermit;

                        const compStatus = (
                          comp.status ||
                          comp.verified_status ||
                          comp.permit_status ||
                          project.status ||
                          project.approval_status ||
                          permitUpload?.status ||
                          ""
                        )
                          .toString()
                          .toUpperCase();

                        const isRejected =
                          compStatus === "REJECTED" ||
                          compStatus === "REJECT" ||
                          comp.verified_status === false ||
                          (comp.installer_verified === false &&
                            comp.verified_at === null);

                        const isVerified =
                          !isRejected &&
                          (comp.installer_verified === true ||
                            comp.installerVerified === true ||
                            comp.verified_status === true ||
                            compStatus === "VERIFIED" ||
                            compStatus === "APPROVED" ||
                            compStatus === "APPROVE" ||
                            permitVerified);

                        const isPending = !isVerified && !isRejected;

                        return (
                          <div
                            key={comp.id}
                            className="rounded-2xl border border-border/60 bg-muted/5 p-4 space-y-3"
                          >
                            {/* Project label */}
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                                {project.project_name}
                              </span>
                              <Badge
                                variant="outline"
                                className="px-2 py-0 text-[9px] font-black uppercase tracking-tighter border-none bg-muted/50 text-muted-foreground"
                              >
                                {toPascalCase(project.project_type)}
                              </Badge>
                            </div>

                            {/* Component header */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-xs font-black tracking-widest text-foreground">
                                  {toPascalCase(comp.component_type)}
                                </span>

                                {/* Single Unified Status Badge */}
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 leading-none h-6",
                                    isVerified
                                      ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                                      : isRejected
                                        ? "bg-red-50 text-red-800 border-red-300"
                                        : "bg-amber-100 text-amber-900 border-amber-300",
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "size-1.5 rounded-full shrink-0",
                                      isVerified
                                        ? "bg-emerald-600"
                                        : isRejected
                                          ? "bg-red-600"
                                          : "bg-amber-600",
                                    )}
                                  />
                                  {isVerified
                                    ? "Verified"
                                    : isRejected
                                      ? "Rejected"
                                      : "Verification Pending"}
                                </Badge>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {/* View/Download Permit buttons for admin/inspector/owner when permit exists */}
                                {(isAdmin || isInspector || isOwner) &&
                                  hasPermit &&
                                  (project.permit_url ||
                                    comp.permit_file_url) && (
                                    <>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() =>
                                          window.open(
                                            project.permit_url ||
                                              comp.permit_file_url,
                                            "_blank",
                                          )
                                        }
                                        className="h-7 px-3 text-[10px] font-black uppercase tracking-widest bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-200 rounded-lg gap-1.5"
                                      >
                                        <Eye className="size-3" />
                                        View
                                      </Button>
                                      <a
                                        href={
                                          project.permit_url ||
                                          comp.permit_file_url
                                        }
                                        download
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      >
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          className="h-7 px-3 text-[10px] font-black uppercase tracking-widest bg-green-50 hover:bg-green-100 text-green-600 border border-green-200 rounded-lg gap-1.5"
                                        >
                                          <Download className="size-3" />
                                          Download
                                        </Button>
                                      </a>
                                    </>
                                  )}

                                {/* Notice when permit is not required for the project */}
                                {!needPermit && (
                                  <div className="flex items-center gap-1.5 text-muted-foreground/80 text-[11px] font-medium tracking-tight select-none">
                                    <Info className="size-3.5 text-muted-foreground/60 shrink-0" />
                                    <span>No need to upload the permit</span>
                                  </div>
                                )}

                                {/* Upload Permit button: need_permit is true and no permit uploaded yet */}
                                {permitMissing &&
                                  !isRejected &&
                                  !isInspector &&
                                  (isAdmin || isOwner || hasAddedProject) && (
                                    <Button
                                      size="sm"
                                      onClick={() =>
                                        openPermitDialog(comp, project.id)
                                      }
                                      className="h-7 px-3 text-[10px] font-black uppercase tracking-widest bg-blue-600 hover:bg-blue-700 text-white rounded-lg gap-1.5 shadow-2xs transition-colors cursor-pointer"
                                    >
                                      <FilePlus className="size-3" />
                                      Upload Permit
                                    </Button>
                                  )}

                                {/* CASE 1: PENDING -> Show BOTH Verify and Reject buttons  */}
                                {isPending &&
                                  (isAdmin || isInspector) &&
                                  !permitMissing && (
                                    <>
                                      <Button
                                        size="sm"
                                        onClick={() => {
                                          setVerifyParams({
                                            projectId: project.id,
                                            componentId: comp.id,
                                          });
                                          setConfirmVerifyOpen(true);
                                        }}
                                        disabled={isVerifying}
                                        className="h-7 px-3 text-[10px] font-black uppercase tracking-widest rounded-lg gap-1.5 bg-[#1CA7A6] hover:bg-[#1CA7A6]/90 text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                      >
                                        {isVerifying ? (
                                          <Loader2 className="size-3 animate-spin" />
                                        ) : (
                                          <ShieldCheck className="size-3" />
                                        )}
                                        {isVerifying ? "Verifying…" : "Verify"}
                                      </Button>
                                      <Button
                                        size="sm"
                                        onClick={() => {
                                          setRejectParams({
                                            projectId: project.id,
                                            componentId: comp.id,
                                          });
                                          setConfirmRejectOpen(true);
                                        }}
                                        disabled={isVerifying}
                                        className="h-7 px-3 text-[10px] font-black uppercase tracking-widest bg-red-600 hover:bg-red-700 text-white rounded-lg gap-1.5 shadow-2xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                      >
                                        {isVerifying ? (
                                          <Loader2 className="size-3 animate-spin" />
                                        ) : (
                                          <ShieldX className="size-3" />
                                        )}
                                        {isVerifying ? "Updating…" : "Reject"}
                                      </Button>
                                    </>
                                  )}

                                {/* CASE 2: VERIFIED -> Show Reject button (only for admin when permit not missing), show Verified indicator for non-admin */}
                                {isVerified && (
                                  <>
                                    {(isAdmin || isInspector) && (
                                      <Button
                                        size="sm"
                                        onClick={() => {
                                          setRejectParams({
                                            projectId: project.id,
                                            componentId: comp.id,
                                          });
                                          setConfirmRejectOpen(true);
                                        }}
                                        disabled={isVerifying}
                                        className="h-7 px-3 text-[10px] font-black uppercase tracking-widest bg-red-600 hover:bg-red-700 text-white rounded-lg gap-1.5 shadow-2xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                      >
                                        {isVerifying ? (
                                          <Loader2 className="size-3 animate-spin" />
                                        ) : (
                                          <ShieldX className="size-3" />
                                        )}
                                        {isVerifying ? "Updating…" : "Reject"}
                                      </Button>
                                    )}
                                    {(isOwner || isContractor) && (
                                      <div className="flex items-center gap-1.5 text-emerald-600">
                                        <CheckCircle2 className="size-4" />
                                        <span className="text-[10px] font-black uppercase tracking-widest">
                                          Verified
                                        </span>
                                      </div>
                                    )}
                                  </>
                                )}

                                {/* CASE 3: REJECTED -> Show Verify button (only for admin when permit not missing), show Rejected indicator for non-admin */}
                                {isRejected && (
                                  <>
                                    {isAdmin && !permitMissing && (
                                      <Button
                                        size="sm"
                                        onClick={() => {
                                          setVerifyParams({
                                            projectId: project.id,
                                            componentId: comp.id,
                                          });
                                          setConfirmVerifyOpen(true);
                                        }}
                                        disabled={isVerifying}
                                        className="h-7 px-3 text-[10px] font-black uppercase tracking-widest rounded-lg gap-1.5 bg-[#1CA7A6] hover:bg-[#1CA7A6]/90 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                      >
                                        {isVerifying ? (
                                          <Loader2 className="size-3 animate-spin" />
                                        ) : (
                                          <ShieldCheck className="size-3" />
                                        )}
                                        {isVerifying ? "Verifying…" : "Verify"}
                                      </Button>
                                    )}
                                    {!isAdmin && (
                                      <div className="flex items-center gap-1.5 text-red-600">
                                        <ShieldX className="size-4" />
                                        <span className="text-[10px] font-black uppercase tracking-widest">
                                          Rejected
                                        </span>
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Informational notice when permit is missing */}
                            {permitMissing && !isAdmin && !isInspector && (
                              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                                <div className="flex items-center gap-2 min-w-0">
                                  <FilePlus className="size-3.5 text-amber-700 shrink-0" />
                                  <span className="text-[11px] font-medium leading-tight">
                                    {hasAddedProject || isOwner
                                      ? "Please upload required documents"
                                      : "You do not have permission to upload permit, you can only view."}
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* Informational notice when permit is uploaded and pending verification */}
                            {isPending && !permitMissing && hasPermit && (
                              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
                                <div className="flex items-center gap-2 min-w-0">
                                  <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" />
                                  <span className="text-[11px] font-medium leading-tight">
                                    Permit is uploaded
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* Component details */}
                            {(() => {
                              const compType =
                                comp.component_type || project.project_type;
                              const dynamicFields =
                                INSTALLATION_FIELDS_CONFIG.filter((cfg) => {
                                  const val = getFieldValue(comp, cfg.name);
                                  return isFieldVisible(
                                    cfg.visibleFor,
                                    compType,
                                    Boolean(val),
                                  );
                                }).map((cfg) => ({
                                  label: cfg.label,
                                  value: getFieldValue(comp, cfg.name),
                                }));

                              const detailFields = [
                                { label: "Brand", value: comp.brand },
                                ...dynamicFields,
                                { label: "Contractor", value: comp.installer },
                                { label: "Supplier", value: comp.supplier },
                                {
                                  label: "Install Date",
                                  value: comp.install_date
                                    ? new Date(
                                        comp.install_date,
                                      ).toLocaleDateString()
                                    : null,
                                },
                                {
                                  label: "Verified At",
                                  value:
                                    comp.verifiedAt || comp.verified_at
                                      ? new Date(
                                          comp.verifiedAt || comp.verified_at,
                                        ).toLocaleDateString()
                                      : null,
                                },
                              ];

                              return (
                                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                                  {detailFields.map(({ label, value }) =>
                                    value ? (
                                      <div
                                        key={label}
                                        className="flex flex-col gap-0.5"
                                      >
                                        <span className="text-[9px] uppercase tracking-widest font-bold text-muted-foreground">
                                          {label}
                                        </span>
                                        <span className="font-semibold text-foreground">
                                          {value}
                                        </span>
                                      </div>
                                    ) : null,
                                  )}
                                </div>
                              );
                            })()}

                            {comp.description && (
                              <p className="text-xs text-muted-foreground leading-relaxed">
                                {comp.description}
                              </p>
                            )}

                            {/* Images */}
                            {compImages.length > 0 && (
                              <div className="grid grid-cols-3 gap-1.5">
                                {compImages.map((src, idx) => (
                                  <div
                                    key={idx}
                                    className="aspect-square rounded-xl overflow-hidden border border-border/40"
                                  >
                                    <ImageWithLoader
                                      src={src}
                                      alt={`${comp.component_type} image ${idx + 1}`}
                                    />
                                  </div>
                                ))}
                              </div>
                            )}

                            {compImages.length === 0 && (
                              <div className="flex items-center gap-2 text-muted-foreground/40 text-xs">
                                <ShieldOff className="size-3.5" />
                                <span>No images uploaded</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </>
            )}
          </SheetBody>
        </SheetContent>
      </Sheet>

      {/* Permit Upload Dialog */}
      <Dialog open={permitDialogOpen} onOpenChange={setPermitDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Permit</DialogTitle>
            <DialogDescription>
              Upload a permit document for this{" "}
              {permitComponent?.component_type} installation.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="permit-file">
                Permit Document <span className="text-destructive">*</span>
              </Label>
              <div
                className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                {permitFile ? (
                  <div className="flex items-center gap-2 w-full">
                    <Upload className="size-4 text-muted-foreground shrink-0" />
                    <span className="text-sm font-medium truncate flex-1">
                      {permitFile.name}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPermitFile(null);
                      }}
                      className="p-1 rounded-full hover:bg-muted"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload className="size-6 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground font-medium">
                      Click to select a PDF or image file
                    </span>
                  </>
                )}
                <input
                  ref={fileInputRef}
                  id="permit-file"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setPermitFile(f);
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="permit-description">Description</Label>
              <Input
                id="permit-description"
                placeholder="e.g. Initial permit upload for new furnace"
                value={permitDescription}
                onChange={(e) => setPermitDescription(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="permit-notes">Notes</Label>
              <Textarea
                id="permit-notes"
                placeholder="e.g. Received from homeowner"
                value={permitNotes}
                onChange={(e) => setPermitNotes(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPermitDialogOpen(false)}
              disabled={uploadingPermit}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePermitUpload}
              disabled={uploadingPermit || !permitFile}
            >
              {uploadingPermit ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Uploading…
                </>
              ) : (
                <>
                  <Upload className="mr-2 size-4" />
                  Upload Permit
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Verify Confirmation Dialog */}
      <Dialog open={confirmVerifyOpen} onOpenChange={setConfirmVerifyOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Verification</DialogTitle>
            <DialogDescription>
              Are you sure you want to verify this installation? This will mark
              the component as verified.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setConfirmVerifyOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="bg-[#1CA7A6] hover:bg-[#1CA7A6]/90 text-white"
              onClick={() => {
                if (verifyParams) {
                  handleVerifyComponent(
                    verifyParams.projectId,
                    verifyParams.componentId,
                  );
                }
                setConfirmVerifyOpen(false);
              }}
            >
              Verify
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Confirmation Dialog */}
      <Dialog open={confirmRejectOpen} onOpenChange={setConfirmRejectOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Rejection</DialogTitle>
            <DialogDescription>
              Are you sure you want to reject this installation? This will mark
              the component as rejected.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setConfirmRejectOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => {
                if (rejectParams) {
                  handleMarkUnverified(
                    rejectParams.projectId,
                    rejectParams.componentId,
                  );
                }
                setConfirmRejectOpen(false);
              }}
            >
              Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
