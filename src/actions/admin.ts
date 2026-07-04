"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";

// Fetch overall stats for the dashboard
export async function getAdminStats() {
  const totalUsers = await prisma.user.count();
  const totalAgents = await prisma.user.count({ where: { role: 'AGENT' } });
  const totalProperties = await prisma.property.count();
  
  const payments = await prisma.payment.findMany({
    where: { status: "SUCCESS" },
    orderBy: { createdAt: 'asc' }
  });

  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
  
  // Chart data calculation: Group by day for the last 7 days
  const chartData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const end = new Date(d);
    end.setDate(end.getDate() + 1);

    const dayPayments = payments.filter(p => p.createdAt >= d && p.createdAt < end);
    const dayRevenue = dayPayments.reduce((sum, p) => sum + p.amount, 0);

    chartData.push({
      name: d.toLocaleDateString('vi-VN', { month: '2-digit', day: '2-digit' }),
      revenue: dayRevenue
    });
  }

  const stats = {
    totalRevenue, 
    dailyRevenue: totalRevenue,   
    weeklyRevenue: totalRevenue, 
    monthlyRevenue: totalRevenue,
    chartData,
    totalUsers,
    totalAgents,
    totalProperties,
  };

  return stats;
}

export async function getUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      properties: {
        select: { id: true }
      }
    }
  });

  return users;
}

export async function addUser(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as "CUSTOMER" | "AGENT" | "ADMIN";

  if (!name || !email || !password || !role) {
    return { error: "Thiếu thông tin bắt buộc" };
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return { error: "Email đã tồn tại trong hệ thống" };
    }

    const passwordHash = await bcrypt.hash(password, 10);
    
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
      }
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Lỗi hệ thống khi thêm người dùng" };
  }
}

export async function deleteUser(id: string) {
  try {
    await prisma.property.deleteMany({
      where: { agentId: id }
    });

    await prisma.user.delete({
      where: { id }
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Không thể xoá người dùng này" };
  }
}

// Get pending properties for approval
export async function getPropertiesForApproval() {
  const properties = await prisma.property.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      agent: { select: { name: true } },
      images: true,
    }
  });
  return properties;
}

// Update property status
export async function updatePropertyStatus(id: string, status: string) {
  try {
    await prisma.property.update({
      where: { id },
      data: { status }
    });
    revalidatePath("/admin/properties");
    revalidatePath("/");
    revalidatePath("/search");
    return { success: true };
  } catch (error) {
    return { error: "Lỗi hệ thống khi cập nhật trạng thái" };
  }
}
