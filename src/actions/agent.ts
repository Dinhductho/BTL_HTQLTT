"use server";

import { prisma } from "@/lib/db";

export async function getAgentDashboardStats(agentEmail: string) {
  try {
    const agent = await prisma.user.findUnique({
      where: { email: agentEmail },
      include: {
        properties: {
          include: {
            favoritedBy: true,
            appointments: {
              include: { user: true },
              orderBy: { createdAt: "desc" }
            },
            contracts: true
          }
        }
      }
    });

    if (!agent) {
      throw new Error("Agent not found");
    }

    const properties = agent.properties;
    
    // Calculate total views
    const totalViews = properties.reduce((sum, p) => sum + p.views, 0);
    
    // Calculate total interactions (impressions + favorites)
    const totalFavorites = properties.reduce((sum, p) => sum + p.favoritedBy.length, 0);
    const totalImpressions = properties.reduce((sum, p) => sum + p.impressions, 0);
    const totalInteractions = totalImpressions + totalFavorites;

    // Calculate leads (appointments)
    const totalLeads = properties.reduce((sum, p) => sum + p.appointments.length, 0);

    // Calculate conversions (signed contracts)
    const totalContracts = properties.reduce((sum, p) => sum + p.contracts.filter(c => c.status === "SIGNED" || c.status === "COMPLETED").length, 0);
    const conversionRate = totalLeads > 0 ? ((totalContracts / totalLeads) * 100).toFixed(1) : "0.0";

    // Flatten and sort recent leads
    const allAppointments = properties.flatMap(p => 
      p.appointments.map(a => ({
        id: a.id,
        name: a.user?.name || "Khách hàng ẩn danh",
        property: p.title,
        status: a.status === "PENDING" ? "Mới" : a.status === "CONFIRMED" ? "Đang tư vấn" : a.status === "COMPLETED" ? "Đã đi xem" : "Đã hủy",
        createdAt: a.createdAt,
        time: formatRelativeTime(a.createdAt)
      }))
    );

    const recentLeads = allAppointments
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5);

    // Generate mock traffic data ending with total views
    // We will distribute the total views over the last 30 days
    const chartData = [];
    const now = new Date();
    let currentCumulative = 0;
    
    // Small random growth logic to make the chart realistic
    const dailyBase = Math.floor(totalViews / 45); // Approximate daily average to ensure it fits well
    
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      
      const dailyViews = i === 0 ? totalViews - currentCumulative : dailyBase + Math.floor(Math.random() * (dailyBase * 0.5));
      currentCumulative += dailyViews;

      chartData.push({
        date: d.toLocaleDateString('vi-VN', { month: '2-digit', day: '2-digit' }),
        views: currentCumulative > totalViews ? totalViews : currentCumulative
      });
    }

    return {
      success: true,
      stats: {
        views: totalViews >= 1000 ? (totalViews / 1000).toFixed(1) + "K" : totalViews.toString(),
        interactions: totalInteractions >= 1000 ? (totalInteractions / 1000).toFixed(1) + "K" : totalInteractions.toString(),
        leads: totalLeads.toString(),
        conversionRate: conversionRate + "%"
      },
      recentLeads,
      chartData
    };
  } catch (err: any) {
    console.error(err);
    return { success: false, error: err.message };
  }
}

function formatRelativeTime(date: Date) {
  const rtf = new Intl.RelativeTimeFormat('vi', { numeric: 'auto' });
  const diffInMs = date.getTime() - new Date().getTime();
  const diffInMinutes = Math.round(diffInMs / (1000 * 60));
  
  if (Math.abs(diffInMinutes) < 60) {
    return rtf.format(diffInMinutes, 'minute');
  }
  
  const diffInHours = Math.round(diffInMinutes / 60);
  if (Math.abs(diffInHours) < 24) {
    return rtf.format(diffInHours, 'hour');
  }
  
  const diffInDays = Math.round(diffInHours / 24);
  return rtf.format(diffInDays, 'day');
}

export async function getAgentProperties(agentEmail: string) {
  try {
    const agent = await prisma.user.findUnique({
      where: { email: agentEmail }
    });

    if (!agent) throw new Error("Agent not found");

    const properties = await prisma.property.findMany({
      where: { agentId: agent.id },
      include: {
        appointments: true,
        contracts: true,
        images: true
      },
      orderBy: { createdAt: "desc" }
    });

    return { success: true, properties };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function getAgentLeads(agentEmail: string) {
  try {
    const agent = await prisma.user.findUnique({
      where: { email: agentEmail },
      include: {
        properties: {
          include: {
            appointments: {
              include: { user: true },
              orderBy: { createdAt: "desc" }
            }
          }
        }
      }
    });

    if (!agent) throw new Error("Agent not found");

    const leads = agent.properties.flatMap(p => 
      p.appointments.map(a => ({
        id: a.id,
        userEmail: a.userEmail,
        userName: a.user?.name || "Khách hàng ẩn danh",
        propertyTitle: p.title,
        status: a.status,
        createdAt: a.createdAt,
        time: formatRelativeTime(a.createdAt)
      }))
    ).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return { success: true, leads };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function updateLeadStatus(appointmentId: string, status: string) {
  try {
    const updated = await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status }
    });
    return { success: true, appointment: updated };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function createProperty(agentEmail: string, data: {
  title: string;
  description: string;
  price: number;
  area: number;
  beds: number;
  baths: number;
  location: string;
  images: string[];
}) {
  try {
    const agent = await prisma.user.findUnique({
      where: { email: agentEmail }
    });

    if (!agent) throw new Error("Agent not found");

    const newProperty = await prisma.property.create({
      data: {
        title: data.title,
        description: data.description,
        price: data.price,
        area: data.area,
        beds: data.beds,
        baths: data.baths,
        location: data.location,
        status: "PENDING",
        agentId: agent.id,
        images: {
          create: data.images.map(url => ({ url }))
        }
      }
    });

    return { success: true, property: newProperty };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

