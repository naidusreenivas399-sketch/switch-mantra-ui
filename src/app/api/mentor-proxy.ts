const backendUrl = (process.env.SWITCHMANTRA_API_URL ?? "http://localhost:8080").replace(/\/+$/, "");

export async function forwardMentorRequest(
  request: Request,
  path: string,
  method: "GET" | "POST" = "GET",
) {
  const headers = new Headers();
  const cookie = request.headers.get("cookie");
  if (cookie) {
    headers.set("Cookie", cookie);
  }
  const csrfToken = request.headers.get("x-xsrf-token");
  if (csrfToken) {
    headers.set("X-XSRF-TOKEN", csrfToken);
  }
  if (method === "POST") {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${backendUrl}${path}`, {
      method,
      headers,
      body: method === "POST" ? await request.text() : undefined,
      cache: "no-store",
    });
  } catch {
    console.error("Could not reach the Switch Mantra mentoring backend.");
    return Response.json(
      { detail: "Mentor service is unavailable. Please try again shortly." },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers({
    "Content-Type": response.headers.get("content-type") ?? "application/json",
  });
  for (const cookieValue of response.headers.getSetCookie()) {
    responseHeaders.append("Set-Cookie", cookieValue);
  }
  return new Response(response.body, {
    status: response.status,
    headers: responseHeaders,
  });
}
