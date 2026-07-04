"use server";

import { prisma } from "@/lib/db";

export async function searchProperties(params: {
  keyword?: string;
  typeFilter?: string;
  priceSort?: string;
  lat?: number;
  lng?: number;
}) {
  const { keyword, typeFilter, priceSort, lat, lng } = params;

  let whereClause: any = {
    status: "APPROVED"
  };

  if (keyword) {
    whereClause.OR = [
      { title: { contains: keyword } },
      { location: { contains: keyword } }
    ];
  }

  // Basic type filtering
  if (typeFilter && typeFilter !== "Tất cả") {
    if (typeFilter === "Căn hộ") {
      whereClause.title = { contains: "Căn hộ" };
    } else if (typeFilter === "Biệt thự") {
      whereClause.title = { contains: "Biệt thự" };
    } else if (typeFilter === "Nhà phố") {
      whereClause.title = { contains: "Nhà phố" };
    } else if (typeFilter === "Dưới 10 tỷ") {
      whereClause.price = { lt: 10000000000 };
    } else if (typeFilter === "Hồ bơi") {
      whereClause.OR = [
        ...(whereClause.OR || []),
        { description: { contains: "hồ bơi" } },
        { description: { contains: "bể bơi" } },
        { title: { contains: "hồ bơi" } }
      ];
    }
  }

  let orderBy: any = { createdAt: "desc" };
  if (priceSort === "Giá: Thấp đến cao") {
    orderBy = { price: "asc" };
  } else if (priceSort === "Giá: Cao xuống thấp") {
    orderBy = { price: "desc" };
  }

  try {
    let properties = await prisma.property.findMany({
      where: whereClause,
      orderBy: orderBy,
      include: {
        images: {
          take: 1
        }
      }
    });

    // If lat and lng are provided, calculate distance and sort
    if (lat !== undefined && lng !== undefined) {
      const haversine = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const R = 6371; // Radius of the earth in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = 
          Math.sin(dLat/2) * Math.sin(dLat/2) +
          Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
          Math.sin(dLon/2) * Math.sin(dLon/2); 
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
        return R * c; // Distance in km
      };

      properties.sort((a, b) => {
        const distA = haversine(lat, lng, a.latitude || 0, a.longitude || 0);
        const distB = haversine(lat, lng, b.latitude || 0, b.longitude || 0);
        return distA - distB;
      });

      // Always return at least 3 closest if we are in "find nearest" mode
      // Even if they don't perfectly match the keyword, but here we just slice the filtered ones
      properties = properties.slice(0, Math.max(3, properties.length));
    }

    // Map to the format expected by the frontend
    return properties.map(p => ({
      id: p.id,
      title: p.title,
      location: p.location,
      price: new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p.price),
      priceNum: p.price,
      beds: p.beds || 0,
      baths: p.baths || 0,
      area: p.area ? `${p.area}m²` : "N/A",
      image: p.images[0]?.url || "/images/bento_2.png",
      latitude: p.latitude,
      longitude: p.longitude
    }));
  } catch (error) {
    console.error("Error searching properties:", error);
    return [];
  }
}

export async function bookAppointment(propertyId: string, userEmail: string) {
  try {
    const user = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!user) return { success: false, error: "Không tìm thấy user" };

    const property = await prisma.property.findUnique({
      where: { id: propertyId }
    });
    if (!property) return { success: false, error: "Không tìm thấy BĐS" };

    // Create Appointment
    await prisma.appointment.create({
      data: {
        userId: user.id,
        propertyId,
        date: new Date(Date.now() + 86400000), // Default to tomorrow
        status: "PENDING"
      }
    });

    // 0.01% commission for 'check' (booking appointment)
    const checkCommission = property.price * 0.0001;
    await prisma.user.update({
      where: { id: property.agentId },
      data: { walletBalance: { increment: checkCommission } }
    });

    await prisma.payment.create({
      data: {
        amount: checkCommission,
        type: "HOA_HONG", // Commission
        status: "SUCCESS",
        userId: property.agentId
      }
    });

    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Lỗi hệ thống" };
  }
}
