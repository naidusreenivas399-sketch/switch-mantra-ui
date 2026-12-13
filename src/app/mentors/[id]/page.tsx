import MentorDetailClient from "./MentorDetailClient";

export const instant = false;

export default async function MentorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MentorDetailClient id={id} />;
}
