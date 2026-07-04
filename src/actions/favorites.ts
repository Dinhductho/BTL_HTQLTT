"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function toggleFavorite(propertyId: string, userEmail: string) {
  try {
    const user = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!user) return { error: "User not found" };

    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_propertyId: {
          userId: user.id,
          propertyId: propertyId
        }
      }
    });

    if (existingFavorite) {
      await prisma.favorite.delete({
        where: { id: existingFavorite.id }
      });
    } else {
      await prisma.favorite.create({
        data: {
          userId: user.id,
          propertyId: propertyId
        }
      });
    }

    revalidatePath("/profile/favorites");
    revalidatePath(`/property/${propertyId}`);
    return { success: true };
  } catch (error) {
    console.error("Error toggling favorite:", error);
    return { error: "Could not toggle favorite" };
  }
}

export async function getFavoriteProperties(userEmail: string) {
  try {
    const user = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!user) return [];

    const favorites = await prisma.favorite.findMany({
      where: { userId: user.id },
      include: {
        property: {
          include: {
            images: { take: 1 }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return favorites.map(f => f.property);
  } catch (error) {
    console.error("Error fetching favorites:", error);
    return [];
  }
}

export async function isFavorited(propertyId: string, userEmail: string) {
  try {
    const user = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!user) return false;

    const favorite = await prisma.favorite.findUnique({
      where: {
        userId_propertyId: {
          userId: user.id,
          propertyId: propertyId
        }
      }
    });

    return !!favorite;
  } catch (error) {
    return false;
  }
}
