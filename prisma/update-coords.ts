import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Helper to generate a small random offset to spread properties out
const offset = () => (Math.random() - 0.5) * 0.1;

async function main() {
  console.log("Updating properties with coordinates...");
  const properties = await prisma.property.findMany();

  for (const prop of properties) {
    let lat = 10.762; // Default to HCMC
    let lng = 106.660;

    const loc = prop.location.toLowerCase();
    
    if (loc.includes('hà nội')) {
      lat = 21.028;
      lng = 105.854;
    } else if (loc.includes('đà nẵng')) {
      lat = 16.054;
      lng = 108.202;
    } else if (loc.includes('phú quốc')) {
      lat = 10.228;
      lng = 103.957;
    } else if (loc.includes('quảng ninh') || loc.includes('hạ long')) {
      lat = 20.950;
      lng = 107.016;
    } else if (loc.includes('đà lạt')) {
      lat = 11.940;
      lng = 108.458;
    } else if (loc.includes('đồng nai') || loc.includes('biên hòa')) {
      lat = 10.949;
      lng = 106.824;
    } else if (loc.includes('phan thiết')) {
      lat = 10.927;
      lng = 108.100;
    } else if (loc.includes('hội an')) {
      lat = 15.880;
      lng = 108.338;
    }

    // Add random jitter to scatter them slightly
    const finalLat = lat + offset();
    const finalLng = lng + offset();

    await prisma.property.update({
      where: { id: prop.id },
      data: {
        latitude: finalLat,
        longitude: finalLng
      }
    });
  }

  console.log(`Updated coordinates for ${properties.length} properties.`);
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
