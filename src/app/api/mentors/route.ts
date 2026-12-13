import { forwardMentorRequest } from "../mentor-proxy";

export async function GET(request: Request) {
  return forwardMentorRequest(request, "/mentors");
}
