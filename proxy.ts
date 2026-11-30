import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  RBAC_CONFIG,
  publicRoutes,
  guestOnlyRoutes,
  Role,
} from "./config/rbac";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Bypass middleware for static assets and public media files
  if (
    pathname.startsWith("/images/") ||
    pathname.startsWith("/assets/") ||
    /\.(?:svg|png|jpg|jpeg|gif|webp|ico|json|woff|woff2|ttf|mp4|webm)$/i.test(
      pathname,
    )
  ) {
    return NextResponse.next();
  }

  const rawRole = request.cookies.get("user-role")?.value;
  let userRole = rawRole ? (rawRole.toLowerCase() as Role) : undefined;
  let authToken = request.cookies.get("auth-token")?.value;
  const refreshToken = request.cookies.get("refresh-token")?.value;
  const rawSubAccount = request.cookies
    .get("sub-account")
    ?.value?.toLowerCase();
  let isSubUser = rawSubAccount === "true" || rawSubAccount === "1";
  const rawMembershipCookie = request.cookies
    .get("has-membership")
    ?.value?.toLowerCase();
  let hasMembership =
    rawMembershipCookie === "true" || rawMembershipCookie === "1";

  let cookiesUpdated = false;
  let newCookies: Record<string, string> = {};

  const loginUrl = process.env.NEXT_PUBLIC_LOGIN_URL || "/login";

  const hasMetadataCookie =
    request.cookies.has("user-role") && request.cookies.has("has-membership");
  const needsRefresh =
    refreshToken && (!authToken || !userRole || !hasMetadataCookie);

  if (needsRefresh) {
    try {
      const API_URL = process.env.NEXT_PUBLIC_BASE_URL;
      const refreshRes = await fetch(`${API_URL}/api/auth/refresh-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!refreshRes.ok) {
        const response = NextResponse.redirect(new URL(loginUrl, request.url));
        response.cookies.delete("auth-token");
        response.cookies.delete("refresh-token");
        response.cookies.delete("user-role");
        response.cookies.delete("sub-account");
        response.cookies.delete("has-membership");
        return response;
      }

      const refreshData = await refreshRes.json();
      const idToken = refreshData.tokens.idToken;
      const rotatedRefreshToken =
        refreshData.tokens.refreshToken || refreshToken;

      let userProfile = refreshData.user || refreshData.profile;
      if (!userProfile && refreshData.role) {
        userProfile = {
          role: refreshData.role,
          sub_account: refreshData.sub_account,
          has_membership: refreshData.has_membership,
        };
      }

      if (!userProfile) {
        const profileRes = await fetch(`${API_URL}/api/users/profile`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
        });

        if (profileRes.ok) {
          const profileData = await profileRes.json();
          userProfile = profileData.data || profileData;
        }
      }

      if (userProfile) {
        const rawRole = userProfile.role ?? userProfile.roleEntity?.role_name;
        const role =
          (rawRole ? rawRole.toLowerCase() : null) || userRole || "guest";
        const isSub = Boolean(
          userProfile.sub_account === true ||
          userProfile.sub_account === "true" ||
          userProfile.user?.sub_account === true ||
          userProfile.user?.sub_account === "true" ||
          isSubUser,
        );
        const subAccount = String(isSub);

        let membershipValue: string;
        if (isSub) {
          const sub =
            userProfile.current_subscription ??
            userProfile.user?.current_subscription;
          const subActive = Boolean(
            sub && (sub.status ? sub.status.toUpperCase() === "ACTIVE" : true),
          );
          membershipValue = String(subActive);
        } else {
          const rawMembership =
            userProfile.has_membership ??
            userProfile.current_subscription?.is_active ??
            userProfile.current_subscription?.status === "ACTIVE";
          membershipValue = String(
            rawMembership !== undefined
              ? Boolean(rawMembership)
              : hasMembership,
          );
        }

        authToken = idToken;
        userRole = role as Role;
        isSubUser = isSub;
        hasMembership = membershipValue === "true";

        newCookies = {
          "auth-token": idToken,
          "refresh-token": rotatedRefreshToken,
          "user-role": role,
          "sub-account": subAccount,
          "has-membership": membershipValue,
        };
        cookiesUpdated = true;
      } else {
        // Profile fetch failed, clear cookies and redirect
        const response = NextResponse.redirect(new URL(loginUrl, request.url));
        response.cookies.delete("auth-token");
        response.cookies.delete("refresh-token");
        response.cookies.delete("user-role");
        response.cookies.delete("sub-account");
        response.cookies.delete("has-membership");
        return response;
      }
    } catch (err) {
      console.error("Error refreshing token in middleware:", err);
    }
  }

  const landingEnv = "/home";
  const landingPath =
    landingEnv && landingEnv.startsWith("/") && !landingEnv.startsWith("/#")
      ? landingEnv.split("#")[0]
      : null;

  const isProtectedByRbac = RBAC_CONFIG.some(
    (config) =>
      config.path === pathname || pathname.startsWith(config.path + "/"),
  );

  const isPublicRoute =
    !isProtectedByRbac &&
    ((landingPath
      ? landingPath === "/"
        ? pathname === "/"
        : pathname === landingPath || pathname.startsWith(landingPath + "/")
      : false) ||
      publicRoutes.some((route) =>
        route === "/"
          ? pathname === "/"
          : pathname === route || pathname.startsWith(route + "/"),
      ));
  const hasSession = authToken || refreshToken;

  const authOnlyRoutes = [
    loginUrl,
    "/register",
    "/login",
    "/forgot-password",
    "/verify-otp",
    "/reset-password",
  ];
  const isAuthOnlyRoute = authOnlyRoutes.some((route) =>
    pathname.startsWith(route),
  );

  const getResponse = (targetUrl?: string) => {
    const res = targetUrl
      ? NextResponse.redirect(new URL(targetUrl, request.url))
      : NextResponse.next();

    if (cookiesUpdated) {
      const isProd = process.env.NODE_ENV === "production";
      res.cookies.set("auth-token", newCookies["auth-token"], {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax",
        maxAge: 24 * 60 * 60,
      });
      res.cookies.set("refresh-token", newCookies["refresh-token"], {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60,
      });
      res.cookies.set("user-role", newCookies["user-role"], {
        httpOnly: false,
        secure: isProd,
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60,
      });
      res.cookies.set("sub-account", newCookies["sub-account"], {
        httpOnly: false,
        secure: isProd,
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60,
      });
      res.cookies.set("has-membership", newCookies["has-membership"], {
        httpOnly: false,
        secure: isProd,
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60,
      });
    }
    return res;
  };

  const requiresMembershipRedirect =
    !hasMembership &&
    userRole !== "admin" &&
    userRole !== "city_inspector" &&
    !isSubUser;
  const defaultTarget = requiresMembershipRedirect ? "/plans" : "/dashboard";

  if (hasSession && isAuthOnlyRoute) {
    if (userRole === "guest") {
      return getResponse("/select-role");
    }
    return getResponse(defaultTarget);
  }

  if (!hasSession && !isPublicRoute) {
    return getResponse(loginUrl);
  }

  if (hasSession && userRole === "guest") {
    const isSelectRoleRoute = guestOnlyRoutes.some((route) =>
      pathname.startsWith(route),
    );
    if (!isSelectRoleRoute) {
      return getResponse("/select-role");
    }
    return getResponse();
  }

  if (
    hasSession &&
    userRole !== "guest" &&
    pathname.startsWith("/select-role")
  ) {
    return getResponse(defaultTarget);
  }

  if (
    hasSession &&
    !hasMembership &&
    !isPublicRoute &&
    userRole !== "admin" &&
    userRole !== "city_inspector"
  ) {
    const isBasicAllowed =
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/profile") ||
      pathname.startsWith("/profile-setup") ||
      pathname.startsWith("/change-password") ||
      pathname.startsWith("/reports");

    if (isSubUser) {
      if (!isBasicAllowed) {
        return getResponse("/dashboard");
      }
    } else {
      const isPlanAllowed =
        pathname.startsWith("/plans") ||
        pathname.startsWith("/subscription/") ||
        pathname.startsWith("/purchase/");

      if (!isBasicAllowed && !isPlanAllowed) {
        return getResponse("/plans");
      }
    }
  }

  // RBAC check
  if (hasSession && userRole) {
    const pathWithoutQuery = pathname.split("?")[0];

    const routeConfig = RBAC_CONFIG.find((config) => {
      if (config.path === pathWithoutQuery) return true;
      if (pathWithoutQuery.startsWith(config.path + "/")) return true;
      return false;
    });

    if (routeConfig) {
      const isAllowedRole =
        routeConfig.allowedRoles === "all" ||
        routeConfig.allowedRoles.includes(userRole);
      const satisfiesMainAccountRequirement =
        !routeConfig.mainAccountOnly || !isSubUser;

      if (!isAllowedRole || !satisfiesMainAccountRequirement) {
        return getResponse("/dashboard");
      }
    }
  }

  return getResponse();
}

export const config = {
  matcher: [
    "/((?!api|download|_next/static|_next/image|assets|images|favicon.ico|manifest.json|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|json)$).*)",
  ],
};
