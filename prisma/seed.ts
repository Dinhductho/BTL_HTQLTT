import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash('123456', 10)

  // 1. Create Users
  const admin = await prisma.user.upsert({
    where: { email: 'admin@gmail.com' },
    update: { role: 'ADMIN' },
    create: {
      email: 'admin@gmail.com',
      name: 'System Admin',
      passwordHash,
      role: 'ADMIN',
    },
  })

  const agent = await prisma.user.upsert({
    where: { email: 'agent@vanguard.com' },
    update: {},
    create: {
      email: 'agent@vanguard.com',
      name: 'Trần Văn Cường',
      passwordHash,
      role: 'AGENT',
    },
  })

  const customer = await prisma.user.upsert({
    where: { email: 'khachhang@vanguard.com' },
    update: {},
    create: {
      email: 'khachhang@vanguard.com',
      name: 'Nguyễn Văn Khách',
      passwordHash,
      role: 'CUSTOMER',
    },
  })

  // 2. Create Property
  await prisma.property.create({
    data: {
      title: 'The Vertex Penthouse',
      description: 'Tọa lạc tại vị trí độc tôn giữa trung tâm Quận 1...',
      price: 45000000000,
      area: 350,
      beds: 4,
      baths: 4,
      location: 'Quận 1, TP. Hồ Chí Minh',
      status: 'APPROVED',
      agentId: agent.id,
      images: {
        create: [
          { url: '/images/bento_2.png' },
          { url: '/images/bento_1.png' },
          { url: '/images/bento_3.png' }
        ]
      }
    }
  })

  console.log('Seed completed successfully.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
