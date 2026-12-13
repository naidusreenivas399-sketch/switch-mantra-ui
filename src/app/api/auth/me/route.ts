const backendUrl = (process.env.SWITCHMANTRA_API_URL ?? "http://localhost:8080").replace(/\/+$/, "");

async function forwardProfileRequest(request: Request, method: "GET" | "PUT") {
  const headers = new Headers();
  const cookie = request.headers.get("cookie");
  if (cookie) {
    headers.set("Cookie", cookie);
  }
  if (method === "PUT") {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${backendUrl}/auth/me`, {
      method,
      headers,
      body: method === "PUT" ? await request.text() : undefined,
      cache: "no-store",
    });
  } catch {
    console.error("Could not reach the Switch Mantra profile backend.");
    return Response.json(
      { detail: "Profile service is unavailable. Please try again shortly." },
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

export async function GET(request: Request) {
  return forwardProfileRequest(request, "GET");
}

export async function PUT(request: Request) {
  return forwardProfileRequest(request, "PUT");
}
