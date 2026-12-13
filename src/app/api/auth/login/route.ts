import { formFallbackResponse } from "../form-fallback";

const backendUrl = (process.env.SWITCHMANTRA_API_URL ?? "http://localhost:8080").replace(/\/+$/, "");

export async function POST(request: Request) {
  const isFormSubmission = request.headers.get("content-type")?.includes("application/x-www-form-urlencoded") ?? false;
  const requestBody = isFormSubmission
    ? JSON.stringify(Object.fromEntries(await request.formData()))
    : await request.text();

  let response: Response;
  try {
    response = await fetch(`${backendUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: requestBody,
      cache: "no-store",
    });
  } catch {
    console.error("Could not reach the Switch Mantra login backend.");
    if (isFormSubmission) {
      return formFallbackResponse({
        title: "Login service unavailable",
        message: "We couldn’t reach the login service. Please try again shortly.",
        href: "/login",
        linkText: "Back to login",
        status: 502,
      });
    }

    return Response.json(
      { detail: "Login service is unavailable. Please try again shortly." },
      { status: 502 },
    );
  }

  const headers = new Headers({
    "Content-Type": response.headers.get("content-type") ?? "application/json",
  });
  for (const cookie of response.headers.getSetCookie()) {
    headers.append("Set-Cookie", cookie);
  }

  if (isFormSubmission) {
    const result = (await response.clone().json()) as { detail?: string };
    const success = response.ok;
    return formFallbackResponse({
      title: success ? "You’re signed in" : "Could not log in",
      message: success ? "You’re signed in successfully." : result.detail ?? "Please check your credentials and try again.",
      href: success ? "/dashboard" : "/login",
      linkText: success ? "Continue" : "Back to login",
      status: response.status,
      headers,
    });
  }

  return new Response(response.body, {
    status: response.status,
    headers,
  });
}
