"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function processCheckout(propertyId: string, userEmail: string, depositAmount: number) {
  try {
    const user = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!user) throw new Error("User not found");

    const property = await prisma.property.findUnique({
      where: { id: propertyId }
    });
    if (!property) throw new Error("Property not found");

    // Create Payment
    const payment = await prisma.payment.create({
      data: {
        amount: depositAmount,
        type: "DEPOSIT",
        status: "PENDING",
        userId: user.id
      }
    });

    // Transfer commission to agent immediately
    const commission = property.price * 0.012;
    await prisma.user.update({
      where: { id: property.agentId },
      data: { walletBalance: { increment: commission } }
    });
    // Create a payment record for the agent to see the commission in their transaction history
    await prisma.payment.create({
      data: {
        amount: commission,
        type: "HOA_HONG", // Commission
        status: "SUCCESS",
        userId: property.agentId
      }
    });

    // Create Contract
    await prisma.contract.create({
      data: {
        propertyId,
        userId: user.id,
        depositAmt: depositAmount,
        status: "DRAFT"
      }
    });

    // Revalidate financials
    revalidatePath("/admin/financials");

    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Failed to process checkout" };
  }
}

export async function processWalletCheckout(propertyId: string, userEmail: string, depositAmount: number) {
  try {
    const user = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!user) throw new Error("User not found");

    if (user.walletBalance < depositAmount) {
      return { success: false, error: "Số dư không đủ" };
    }

    const property = await prisma.property.findUnique({
      where: { id: propertyId }
    });
    if (!property) throw new Error("Property not found");

    // Deduct wallet balance
    await prisma.user.update({
      where: { id: user.id },
      data: { walletBalance: { decrement: depositAmount } }
    });

    // Create Payment as PENDING
    await prisma.payment.create({
      data: {
        amount: depositAmount,
        type: "DEPOSIT",
        status: "PENDING",
        userId: user.id
      }
    });

    // Transfer commission to agent immediately
    const commission = property.price * 0.012;
    await prisma.user.update({
      where: { id: property.agentId },
      data: { walletBalance: { increment: commission } }
    });
    // Create a payment record for the agent to see the commission
    await prisma.payment.create({
      data: {
        amount: commission,
        type: "HOA_HONG", // Commission
        status: "SUCCESS",
        userId: property.agentId
      }
    });

    // Create Contract
    await prisma.contract.create({
      data: {
        propertyId,
        userId: user.id,
        depositAmt: depositAmount,
        status: "DRAFT"
      }
    });

    revalidatePath("/admin/financials");
    revalidatePath("/profile/transactions");
    revalidatePath("/profile/wallet");

    return { success: true };
  } catch (err) {
    console.error(err);
    return { success: false, error: "Failed to process wallet checkout" };
  }
}

export async function approvePayment(paymentId: string) {
  try {
    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) return { error: "Payment not found" };

    if (payment.type === "TOPUP") {
      await prisma.user.update({
        where: { id: payment.userId },
        data: { walletBalance: { increment: payment.amount } }
      });
    }

    await prisma.payment.update({
      where: { id: paymentId },
      data: { status: "SUCCESS" }
    });
    revalidatePath("/admin/financials");
    revalidatePath("/profile/transactions");
    revalidatePath("/profile/wallet");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Failed to approve payment" };
  }
}

export async function rejectPayment(paymentId: string) {
  try {
    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) return { error: "Payment not found" };

    if (payment.status !== "PENDING") {
      return { error: "Can only reject PENDING payments" };
    }

    if (payment.type === "WITHDRAW") {
      // Refund the wallet balance that was deducted during withdraw request
      await prisma.user.update({
        where: { id: payment.userId },
        data: { walletBalance: { increment: payment.amount } }
      });
    }

    if (payment.type === "DEPOSIT") {
      const contracts = await prisma.contract.findMany({
        where: { userId: payment.userId }
      });
      // Cancel the draft contract
      const relatedContract = contracts.find(c => Math.abs(c.createdAt.getTime() - payment.createdAt.getTime()) < 5000);
      if (relatedContract) {
        await prisma.contract.update({
          where: { id: relatedContract.id },
          data: { status: "CANCELED" }
        });
      }
    }

    await prisma.payment.update({
      where: { id: paymentId },
      data: { status: "FAILED" }
    });
    
    revalidatePath("/admin/financials");
    revalidatePath("/profile/transactions");
    revalidatePath("/profile/wallet");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Failed to reject payment" };
  }
}

export async function deletePayment(paymentId: string) {
  try {
    await prisma.payment.delete({
      where: { id: paymentId }
    });
    
    revalidatePath("/admin/financials");
    revalidatePath("/profile/transactions");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Failed to delete payment" };
  }
}

export async function refundPayment(paymentId: string) {
  try {
    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment || (payment.status !== "SUCCESS" && payment.status !== "REFUND_REQUESTED")) {
      return { error: "Invalid payment" };
    }

    await prisma.payment.update({
      where: { id: paymentId },
      data: { status: "REFUNDED" }
    });

    await prisma.user.update({
      where: { id: payment.userId },
      data: { walletBalance: { increment: payment.amount } }
    });

    await prisma.payment.create({
      data: {
        amount: payment.amount,
        type: "REFUND",
        status: "SUCCESS",
        userId: payment.userId
      }
    });

    if (payment.type === "DEPOSIT") {
      const contracts = await prisma.contract.findMany({
        where: { userId: payment.userId }
      });
      const relatedContract = contracts.find(c => Math.abs(c.createdAt.getTime() - payment.createdAt.getTime()) < 5000);
      if (relatedContract) {
        await prisma.contract.update({
          where: { id: relatedContract.id },
          data: { status: "CANCELED" }
        });
      }
    }

    revalidatePath("/admin/financials");
    revalidatePath("/profile/transactions");
    revalidatePath("/profile/wallet");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Failed to refund payment" };
  }
}

export async function signContract(contractId: string, signatureBase64: string) {
  try {
    await prisma.contract.update({
      where: { id: contractId },
      data: { 
        status: "SIGNED",
        signature: signatureBase64
      }
    });
    revalidatePath("/profile/transactions");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Failed to sign contract" };
  }
}

export async function requestRefundAndCancel(contractId: string) {
  try {
    const contract = await prisma.contract.findUnique({ where: { id: contractId } });
    if (!contract || (contract.status !== "DRAFT" && contract.status !== "SIGNED")) {
      return { error: "Invalid contract status for refund" };
    }

    // Update contract status
    await prisma.contract.update({
      where: { id: contractId },
      data: { status: "REFUND_REQUESTED" }
    });

    // Find associated payment
    const payment = await prisma.payment.findFirst({
      where: {
        userId: contract.userId,
        type: "DEPOSIT",
        amount: contract.depositAmt,
        createdAt: {
          gte: new Date(contract.createdAt.getTime() - 5000),
          lte: new Date(contract.createdAt.getTime() + 5000)
        }
      }
    });

    if (payment) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "REFUND_REQUESTED" }
      });
    }

    revalidatePath("/profile/transactions");
    revalidatePath("/admin/financials");
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Failed to request refund" };
  }
}

export async function getUserTransactions(email: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        transactions: { orderBy: { createdAt: "desc" } },
        contracts: {
          include: { property: true },
          orderBy: { createdAt: "desc" }
        }
      }
    });

    return {
      payments: user?.transactions || [],
      contracts: user?.contracts || []
    };
  } catch (err) {
    console.error("getUserTransactions error:", err);
    return { payments: [], contracts: [] };
  }
}

export async function topupWallet(email: string, amount: number) {
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return { success: false };

    await prisma.payment.create({
      data: {
        amount,
        type: "TOPUP",
        status: "PENDING",
        userId: user.id
      }
    });

    revalidatePath("/profile/wallet");
    revalidatePath("/profile/transactions");

    return { success: true };
  } catch (error) {
    console.error("Topup error:", error);
    return { success: false };
  }
}

export async function withdrawWallet(email: string, amount: number, bankInfo: string) {
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return { success: false, error: "User not found" };

    if (user.walletBalance < amount) {
      return { success: false, error: "Số dư không đủ" };
    }

    // Deduct immediately
    await prisma.user.update({
      where: { id: user.id },
      data: { walletBalance: { decrement: amount } }
    });

    // Create WITHDRAW record
    await prisma.payment.create({
      data: {
        amount,
        type: "WITHDRAW",
        status: "PENDING",
        userId: user.id
      }
    });

    revalidatePath("/profile/wallet");
    revalidatePath("/profile/transactions");
    revalidatePath("/admin/financials");

    return { success: true };
  } catch (error) {
    console.error("Withdraw error:", error);
    return { success: false, error: "Server error" };
  }
}

export async function getFinancialStats(limit: number = 10) {
  const payments = await prisma.payment.findMany({
    where: { status: "SUCCESS" },
    orderBy: { createdAt: 'asc' }
  });

  const totalDeposits = payments.filter(p => p.type === "DEPOSIT").reduce((sum, p) => sum + p.amount, 0);
  const totalWithdrawals = payments.filter(p => p.type === "WITHDRAW").reduce((sum, p) => sum + p.amount, 0);
  const totalRevenue = totalDeposits - totalWithdrawals;

  const downPayments = totalDeposits;
  // Assume a 2% cut on all property deposits as net profit for the platform
  const netProfit = downPayments * 0.02;

  // Chart data calculation: Group by day for the last 7 days
  const chartData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const end = new Date(d);
    end.setDate(end.getDate() + 1);

    const dayPayments = payments.filter(p => p.createdAt >= d && p.createdAt < end);
    const dayRevenue = dayPayments.filter(p => p.type === "DEPOSIT").reduce((sum, p) => sum + p.amount, 0);

    chartData.push({
      name: d.toLocaleDateString('vi-VN', { month: '2-digit', day: '2-digit' }),
      revenue: dayRevenue
    });
  }

  // Fetch actionable items (refund requests, pending)
  const actionableTransactions = await prisma.payment.findMany({
    where: { status: { in: ["REFUND_REQUESTED", "PENDING"] } },
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { name: true } } }
  });

  // Fetch recent completed items
  const recentCompleted = await prisma.payment.findMany({
    where: { status: { notIn: ["REFUND_REQUESTED", "PENDING"] } },
    orderBy: { createdAt: 'desc' },
    take: limit === -1 ? undefined : limit,
    include: { user: { select: { name: true } } }
  });

  // Combine
  let recentTransactions = [...actionableTransactions, ...recentCompleted];
  if (limit !== -1) {
    recentTransactions = recentTransactions.slice(0, limit);
  }

  return {
    totalRevenue,
    downPayments,
    netProfit,
    chartData,
    recentTransactions: recentTransactions.map(t => ({
      id: t.id,
      user: t.user.name || "Khách hàng ẩn danh",
      type: t.type === "DEPOSIT" ? "Đặt cọc nhà" : t.type === "TOPUP" ? "Nạp tiền ví" : t.type === "WITHDRAW" ? "Rút tiền về NH" : t.type === "REFUND" ? "Hoàn tiền cọc" : "Khác",
      amount: t.amount,
      status: t.status,
      time: t.createdAt.toLocaleTimeString('vi-VN') + " " + t.createdAt.toLocaleDateString('vi-VN')
    }))
  };
}
