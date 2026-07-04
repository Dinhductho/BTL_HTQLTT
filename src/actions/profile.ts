"use server";

import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function getUserProfile(email: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        avatar: true,
        role: true,
        walletBalance: true,
      }
    });

    if (!user) {
      return { success: false, error: "Không tìm thấy tài khoản" };
    }

    return { success: true, user };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateProfile(email: string, data: { name?: string; phone?: string; address?: string; avatar?: string }) {
  try {
    const updatedUser = await prisma.user.update({
      where: { email },
      data: {
        name: data.name,
        phone: data.phone,
        address: data.address,
        avatar: data.avatar,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        avatar: true,
        role: true,
      }
    });

    return { success: true, user: updatedUser };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function changePassword(email: string, oldPassword: string, newPassword: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return { success: false, error: "Không tìm thấy tài khoản" };
    }

    if (!user.passwordHash) {
      return { success: false, error: "Tài khoản không được bảo vệ bằng mật khẩu (có thể đăng nhập qua Google/Facebook)" };
    }

    const isValid = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!isValid) {
      return { success: false, error: "Mật khẩu cũ không chính xác" };
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { email },
      data: { passwordHash: newPasswordHash }
    });

    return { success: true, message: "Đổi mật khẩu thành công" };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
