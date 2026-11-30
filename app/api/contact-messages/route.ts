import { NextRequest, NextResponse } from "next/server";
import { getApiBaseUrl } from "@/lib/marketing-api";

export async function POST(request: NextRequest) {
  try {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) {
      return NextResponse.json(
        { success: false, message: "API base URL is not configured." },
        { status: 500 },
      );
    }

    const body = await request.json();
    const targetUrl = `${baseUrl}/api/contact-messages`;
    console.log("[Contact Proxy] Forwarding POST to:", targetUrl);

    const res = await fetch(targetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => null);
    console.log("[Contact Proxy] Upstream response:", {
      status: res.status,
      ok: res.ok,
      data,
    });

    if (!data) {
      return NextResponse.json(
        {
          success: res.ok,
          message: res.ok
            ? "Message submitted successfully."
            : `Upstream API returned status ${res.status}`,
        },
        { status: res.status },
      );
    }

    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    console.error("[Contact Proxy] Error forwarding contact message:", err);
    return NextResponse.json(
      {
        success: false,
        message: err?.message || "Unable to submit contact message.",
      },
      { status: 500 },
    );
  }
}
