import { forwardMentorRequest } from "../mentor-proxy";

export async function GET(request: Request) {
  return forwardMentorRequest(request, "/bookings");
}

export async function POST(request: Request) {
  return forwardMentorRequest(request, "/bookings", "POST");
}
