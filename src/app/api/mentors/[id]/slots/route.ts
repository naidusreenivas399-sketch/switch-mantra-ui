import { forwardMentorRequest } from "../../../mentor-proxy";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return Response.json({ detail: "Invalid mentor reference." }, { status: 400 });
  }
  return forwardMentorRequest(request, `/mentors/${id}/slots`);
}
