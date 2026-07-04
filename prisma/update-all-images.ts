import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log("Replacing all images to guarantee uniqueness (4 per property)...");

  const properties = await prisma.property.findMany();
  
  // Wipe all existing images to start fresh
  await prisma.image.deleteMany();

  let imgCounter = 1;

  for (let i = 0; i < properties.length; i++) {
    const property = properties[i];
    
    // We will generate 4 unique images per property using LoremFlickr with a unique lock (seed)
    // We use categories like realestate, architecture, interior, mansion
    await prisma.image.createMany({
      data: [
        { url: `https://loremflickr.com/800/600/mansion?lock=${imgCounter++}`, propertyId: property.id },
        { url: `https://loremflickr.com/800/600/interior?lock=${imgCounter++}`, propertyId: property.id },
        { url: `https://loremflickr.com/800/600/architecture?lock=${imgCounter++}`, propertyId: property.id },
        { url: `https://loremflickr.com/800/600/house?lock=${imgCounter++}`, propertyId: property.id },
      ]
    });
  }

  console.log(`Successfully created 4 unique images for ${properties.length} properties (Total: ${imgCounter - 1} images).`);
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
