"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function submitKYC(email: string, kycImagesString: string) {
  try {
    await prisma.user.update({
      where: { email },
      data: {
        kycImages: kycImagesString,
        kycStatus: "PENDING"
      }
    });

    revalidatePath("/profile/kyc");
    return { success: true };
  } catch (error) {
    console.error("KYC Submit error:", error);
    return { error: "Không thể nộp yêu cầu KYC" };
  }
}
