import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import PropertyClient from "./PropertyClient";

export default async function PropertyDetailsServer({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  
  const property = await prisma.property.findUnique({
    where: {
      id: resolvedParams.id,
    },
    include: {
      images: true,
      agent: true,
    },
  });

  const agents = await prisma.user.findMany({
    where: { role: "AGENT" },
    select: { id: true, name: true, avatar: true, email: true }
  });

  if (!property) {
    notFound();
  }

  // Increment view count
  await prisma.property.update({
    where: { id: property.id },
    data: { views: { increment: 1 } }
  });

  // Pass it as plain JSON
  return <PropertyClient property={JSON.parse(JSON.stringify(property))} agents={JSON.parse(JSON.stringify(agents))} />;
}
