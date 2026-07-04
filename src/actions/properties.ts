"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createProperty(data: any, email: string) {
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return { error: "User not found" };

    const property = await prisma.property.create({
      data: {
        title: data.title,
        description: data.description,
        price: parseFloat(data.price),
        area: parseFloat(data.area),
        beds: parseInt(data.beds),
        baths: parseInt(data.baths),
        location: data.location,
        walkScore: parseInt(data.walkScore) || null,
        adminDist: data.adminDist || null,
        priceGrowth: data.priceGrowth || null,
        status: "PENDING",
        agentId: user.id,
        images: {
          create: data.images.map((url: string) => ({ url }))
        }
      }
    });

    revalidatePath("/profile/properties");
    return { success: true, propertyId: property.id };
  } catch (error) {
    console.error("Error creating property:", error);
    return { error: "Failed to create property" };
  }
}

export async function getAgentProperties(email: string) {
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return [];

    const properties = await prisma.property.findMany({
      where: { agentId: user.id },
      include: {
        images: true,
        favoritedBy: true,
      },
      orderBy: { createdAt: "desc" }
    });
    return properties;
  } catch (error) {
    console.error("Error fetching agent properties:", error);
    return [];
  }
}

export async function deleteProperty(propertyId: string) {
  try {
    await prisma.property.delete({ where: { id: propertyId } });
    revalidatePath("/profile/properties");
    return { success: true };
  } catch (error) {
    return { error: "Failed to delete" };
  }
}

export async function upProperty(propertyId: string, email: string) {
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return { error: "User not found" };

    const cost = 50000;
    if ((user.walletBalance || 0) < cost) {
      return { error: "Số dư ví không đủ. Vui lòng nạp thêm tiền." };
    }

    // Deduct money and update property timestamp
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { walletBalance: { decrement: cost } }
      }),
      prisma.property.update({
        where: { id: propertyId },
        data: { updatedAt: new Date() }
      }),
      // Log the transaction
      prisma.payment.create({
        data: {
          userId: user.id,
          amount: cost,
          type: "FEE", // or UP_TIN, but we only have DEPOSIT and TOPUP mapped right now. Let's stick to string.
          status: "SUCCESS"
        }
      })
    ]);

    revalidatePath("/profile/properties");
    revalidatePath("/profile/wallet");
    revalidatePath("/profile/transactions");
    return { success: true };
  } catch (error) {
    console.error("Up property error:", error);
    return { error: "Failed to up property" };
  }
}
