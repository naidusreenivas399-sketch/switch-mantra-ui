const backendUrl = (process.env.SWITCHMANTRA_API_URL ?? "http://localhost:8080").replace(/\/+$/, "");

export async function POST(request: Request) {
  const headers = new Headers();
  const cookie = request.headers.get("cookie");
  if (cookie) {
    headers.set("Cookie", cookie);
  }

  let response: Response;
  try {
    response = await fetch(`${backendUrl}/auth/me/avatar`, {
      method: "POST",
      headers,
      body: await request.formData(),
      cache: "no-store",
    });
  } catch {
    console.error("Could not reach the Switch Mantra image upload backend.");
    return Response.json(
      { detail: "Image upload service is unavailable. Please try again shortly." },
      { status: 502 },
    );
  }

  return new Response(response.body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/json",
    },
  });
}
