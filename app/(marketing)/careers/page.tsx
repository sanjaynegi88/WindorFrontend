import { CareersPageComponent } from "@/components/marketing/CareersPage";
import { getCmsPageContent } from "@/lib/actions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Careers - Windor Verifications",
  description:
    "Join the Windor team. Grow your career while helping protect home investments.",
};

export default async function CareersPage() {
  let pageData: any = {
    banner: {
      breadcrumb: [
        { label: "HOME", href: "/" },
        { label: "CAREER", current: true },
      ],
      title: "",
      description: [],
      image: {
        src: "/images/career-banner.png",
        alt: "Windor team",
        width: 983,
        height: 302,
      },
    },
    working: {
      title: "",
      subtitle: "",
      cards: [],
    },
    openRoles: {
      aside: {
        title: "",
        contactLabel: "Or Contact with Us",
        email: "",
      },
      roles: [],
    },
  };

  try {
    const res = await getCmsPageContent("career");
    if (res?.success && res.data && typeof res.data === "object") {
      const sections = res.data.data ?? res.data.sections ?? res.data;
      const hero = sections.hero;
      const working = sections.working_with_us;
      const openRoles = sections.open_roles;

      pageData = {
        banner: {
          ...pageData.banner,
          title: hero?.title || "",
          description: hero?.description
            ? Array.isArray(hero.description)
              ? hero.description
              : [hero.description]
            : [],
        },
        working: {
          title: working?.title || "",
          subtitle: working?.description || "",
          cards: Array.isArray(working?.items)
            ? working.items.map((item: any, idx: number) => {
                const defaultIcons = [
                  "/images/Career_Growth.png",
                  "/images/SupportiveTeamCulture.png",
                  "/images/Career Growth.png",
                  "/images/Work-Life Balance.png",
                ];
                return {
                  icon: item.icon || defaultIcons[idx] || "/images/Career_Growth.png",
                  width: 65,
                  height: 65,
                  title: item.title || "",
                  description: item.description || "",
                };
              })
            : [],
        },
        openRoles: {
          aside: {
            title: openRoles?.title || "",
            contactLabel: "Or Contact with Us",
            email: openRoles?.contact_email || "",
          },
          roles: Array.isArray(openRoles?.items)
            ? openRoles.items.map((item: any) => ({
                id: item.id,
                category: item.category || "Open Roles",
                title: item.title || "",
                type: item.job_type || item.type || "Full Time",
                salary: item.salary_range || item.salary || "",
                location: item.location || "",
                meta: [
                  item.job_type || item.type || "Full Time",
                  item.salary_range || item.salary,
                  item.location,
                ].filter(Boolean),
              }))
            : [],
        },
      };
    }
  } catch (error) {
    console.error("Failed to load career CMS content:", error);
  }

  return <CareersPageComponent initialData={pageData} />;
}
