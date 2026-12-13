import { formFallbackResponse } from "../form-fallback";

const backendUrl = (process.env.SWITCHMANTRA_API_URL ?? "http://localhost:8080").replace(/\/+$/, "");

export async function POST(request: Request) {
  const isFormSubmission = request.headers.get("content-type")?.includes("application/x-www-form-urlencoded") ?? false;
  let requestBody = await request.text();
  if (isFormSubmission) {
    const formData = new URLSearchParams(requestBody);
    const phone = (formData.get("phoneNumber") ?? "").replace(/\D/g, "");
    requestBody = JSON.stringify({
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      password: formData.get("password"),
      phoneNumber: phone ? `+91${phone}` : null,
      workStatus: formData.get("workStatus"),
      marketingUpdates: formData.get("marketingUpdates") === "on",
    });
  }

  let response: Response;
  try {
    response = await fetch(`${backendUrl}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: requestBody,
      cache: "no-store",
    });
  } catch {
    console.error("Could not reach the Switch Mantra signup backend.");
    if (isFormSubmission) {
      return formFallbackResponse({
        title: "Signup service unavailable",
        message: "We couldn’t reach the signup service. Please try again shortly.",
        href: "/",
        linkText: "Back to signup",
        status: 502,
      });
    }

    return Response.json(
      { detail: "Signup service is unavailable. Please try again shortly." },
      { status: 502 },
    );
  }

  if (isFormSubmission) {
    const result = (await response.clone().json()) as { detail?: string };
    const success = response.ok;
    return formFallbackResponse({
      title: success ? "Profile created" : "Could not create profile",
      message: success
        ? "Your account is ready. You can now sign in with your email and password."
        : result.detail ?? "Please check your information and try again.",
      href: success ? "/login" : "/",
      linkText: success ? "Log in" : "Back to signup",
      status: response.status,
    });
  }

  return new Response(response.body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/json",
    },
  });
}
