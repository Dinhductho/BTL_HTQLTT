import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// 30 unique high-quality house/mansion/apartment images from Unsplash
const unsplashImages = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
  "https://images.unsplash.com/photo-1613490451432-5c412d2a4521?w=800&q=80",
  "https://images.unsplash.com/photo-1600607688969-a5bfcd221008?w=800&q=80",
  "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
  "https://images.unsplash.com/photo-1416331108676-a22ccb276e35?w=800&q=80",
  "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80",
  "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80",
  "https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=800&q=80",
  "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=800&q=80",
  "https://images.unsplash.com/photo-1505843513577-22bb7abd2115?w=800&q=80",
  "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&q=80",
  "https://images.unsplash.com/photo-1516455590571-18256e5bb9dd?w=800&q=80",
  "https://images.unsplash.com/photo-1460317442991-0ec209397118?w=800&q=80",
  "https://images.unsplash.com/photo-1501183638710-841dd1904471?w=800&q=80",
  "https://images.unsplash.com/photo-1448630360428-65456885c650?w=800&q=80",
  "https://images.unsplash.com/photo-1472224371017-08207f84aaae?w=800&q=80",
  "https://images.unsplash.com/photo-1503174971373-b1f69850bded?w=800&q=80",
  "https://images.unsplash.com/photo-1464146072230-91cabc968266?w=800&q=80",
  "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80",
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&q=80",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80",
  "https://images.unsplash.com/photo-1515263487990-61b07816b324?w=800&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&q=80",
  "https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?w=800&q=80",
  "https://images.unsplash.com/photo-1430285561322-7808604715df?w=800&q=80",
  "https://images.unsplash.com/photo-1499916078039-922301b0eb9b?w=800&q=80",
  "https://images.unsplash.com/photo-1486304873000-235643847519?w=800&q=80",
  "https://images.unsplash.com/photo-1501876725168-00c445821c9e?w=800&q=80",
  "https://images.unsplash.com/photo-1510627498534-cf7e9002facc?w=800&q=80",
  "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&q=80"
];

async function main() {
  console.log("Updating existing properties with unique internet images...");

  const properties = await prisma.property.findMany();

  for (let i = 0; i < properties.length; i++) {
    const property = properties[i];
    
    // Clear old images for this property
    await prisma.image.deleteMany({
      where: { propertyId: property.id }
    });

    // Create 3 new images from the Unsplash list
    // Use modular arithmetic to loop through the images array so we don't run out
    const mainImgIndex = i % unsplashImages.length;
    const secondImgIndex = (i + 1) % unsplashImages.length;
    const thirdImgIndex = (i + 2) % unsplashImages.length;

    await prisma.image.createMany({
      data: [
        { url: unsplashImages[mainImgIndex], propertyId: property.id },
        { url: unsplashImages[secondImgIndex], propertyId: property.id },
        { url: unsplashImages[thirdImgIndex], propertyId: property.id },
      ]
    });
  }

  console.log(`Successfully updated images for ${properties.length} properties.`);
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
