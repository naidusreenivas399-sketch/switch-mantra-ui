const backendUrl = (process.env.SWITCHMANTRA_API_URL ?? "http://localhost:8080").replace(/\/+$/, "");

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;
  if (!/^[0-9a-f-]{36}\.(?:jpg|png|webp)$/.test(filename)) {
    return new Response(null, { status: 404 });
  }

  let response: Response;
  try {
    response = await fetch(`${backendUrl}/uploads/profile-images/${filename}`, {
      cache: "no-store",
    });
  } catch {
    console.error("Could not load a Switch Mantra profile image.");
    return new Response(null, { status: 502 });
  }

  if (!response.ok) {
    return new Response(null, { status: response.status });
  }

  return new Response(response.body, {
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
