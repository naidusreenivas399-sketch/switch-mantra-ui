const backendUrl = (process.env.SWITCHMANTRA_API_URL ?? "http://localhost:8080").replace(/\/+$/, "");

export async function POST(request: Request) {
  const headers = new Headers();
  const cookie = request.headers.get("cookie");
  if (cookie) {
    headers.set("Cookie", cookie);
  }

  let response: Response;
  try {
    response = await fetch(`${backendUrl}/auth/logout`, {
      method: "POST",
      headers,
      cache: "no-store",
    });
  } catch {
    console.error("Could not reach the Switch Mantra logout backend.");
    return Response.json(
      { detail: "Logout service is unavailable. Please try again shortly." },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  for (const cookieValue of response.headers.getSetCookie()) {
    responseHeaders.append("Set-Cookie", cookieValue);
  }
  return new Response(response.body, {
    status: response.status,
    headers: responseHeaders,
  });
}
