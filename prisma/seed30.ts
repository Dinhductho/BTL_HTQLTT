import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const propertiesData = [
  {
    title: 'Biệt thự Đảo Ecopark Grand',
    location: 'Văn Giang, Hưng Yên',
    price: 85000000000,
    area: 450,
    beds: 5,
    baths: 6,
    description: 'Nằm giữa không gian xanh mướt của đại đô thị Ecopark, biệt thự đảo mang đến đặc quyền sống riêng tư, hòa mình vào thiên nhiên với bến du thuyền cá nhân.',
  },
  {
    title: 'Penthouse Vinhomes Landmark 81',
    location: 'Bình Thạnh, TP. Hồ Chí Minh',
    price: 120000000000,
    area: 520,
    beds: 4,
    baths: 5,
    description: 'Tọa lạc tại đỉnh cao của Việt Nam, Penthouse Landmark 81 sở hữu tầm nhìn 360 độ ngắm trọn thành phố, nội thất xa xỉ nhập khẩu nguyên chiếc từ Châu Âu.',
  },
  {
    title: 'Shophouse Địa Trung Hải Sun Premier',
    location: 'An Thới, Phú Quốc',
    price: 25000000000,
    area: 120,
    beds: 3,
    baths: 4,
    description: 'Căn shophouse mang đậm phong cách kiến trúc Amalfi của Ý, nằm ngay ga cáp treo Hòn Thơm, tiềm năng kinh doanh du lịch cực lớn.',
  },
  {
    title: 'Biệt thự biển Vinpearl Nam Hội An',
    location: 'Thăng Bình, Quảng Nam',
    price: 32000000000,
    area: 300,
    beds: 3,
    baths: 4,
    description: 'Không gian sống nghỉ dưỡng thượng lưu bên bờ biển Bình Minh hoang sơ, tích hợp sân golf 18 hố và khu vui chơi giải trí cao cấp.',
  },
  {
    title: 'Căn hộ Duplex Hồ Tây',
    location: 'Tây Hồ, Hà Nội',
    price: 45000000000,
    area: 280,
    beds: 4,
    baths: 4,
    description: 'Tầm nhìn panorama ôm trọn mặt nước Hồ Tây thơ mộng. Thiết kế kính Low-E tràn viền tối đa hoá ánh sáng tự nhiên.',
  },
  {
    title: 'Biệt thự ven sông Chateau Phú Mỹ Hưng',
    location: 'Quận 7, TP. Hồ Chí Minh',
    price: 150000000000,
    area: 600,
    beds: 6,
    baths: 7,
    description: 'Khu biệt thự danh giá bậc nhất Phú Mỹ Hưng với an ninh nhiều lớp, cộng đồng cư dân tinh hoa và hệ sinh thái cây xanh mặt nước tuyệt đẹp.',
  },
  {
    title: 'Sky Villa Metropole Thủ Thiêm',
    location: 'Quận 2, TP. Thủ Đức',
    price: 88000000000,
    area: 380,
    beds: 4,
    baths: 5,
    description: 'Tọa lạc tại lõi trung tâm tài chính Thủ Thiêm, Sky Villa sở hữu hồ bơi riêng biệt, view trực diện sông Sài Gòn và trung tâm Q1.',
  },
  {
    title: 'Dinh thự Hạ Long Xanh',
    location: 'Bãi Cháy, Quảng Ninh',
    price: 95000000000,
    area: 500,
    beds: 5,
    baths: 6,
    description: 'Dinh thự nghỉ dưỡng tầm nhìn ra Vịnh Di sản Thế giới, bến đỗ du thuyền cá nhân, kiến trúc đương đại kết hợp tinh hoa văn hoá.',
  },
  {
    title: 'Biệt thự đồi Novaworld Phan Thiết',
    location: 'Tiến Thành, Phan Thiết',
    price: 18000000000,
    area: 250,
    beds: 3,
    baths: 3,
    description: 'Tầm nhìn ôm trọn eo biển Phan Thiết, nằm trong siêu thành phố biển với hàng trăm tiện ích giải trí chuẩn quốc tế.',
  },
  {
    title: 'Căn hộ Grand Marina Saigon',
    location: 'Quận 1, TP. Hồ Chí Minh',
    price: 65000000000,
    area: 150,
    beds: 3,
    baths: 3,
    description: 'Dự án bất động sản hàng hiệu Marriott lớn nhất thế giới, cung cấp dịch vụ concierge đẳng cấp 5 sao tại gia.',
  },
  {
    title: 'Biệt thự Starlake Tây Hồ Tây',
    location: 'Tây Hồ, Hà Nội',
    price: 110000000000,
    area: 350,
    beds: 5,
    baths: 6,
    description: 'Khu đô thị hạt nhân của trung tâm hành chính mới, kiến trúc tân cổ điển Hàn Quốc, cơ sở hạ tầng đồng bộ bậc nhất thủ đô.',
  },
  {
    title: 'Penthouse Đà Nẵng',
    location: 'Sơn Trà, Đà Nẵng',
    price: 42000000000,
    area: 320,
    beds: 4,
    baths: 5,
    description: 'Ngắm trọn bán đảo Sơn Trà và bãi biển Mỹ Khê từ trên cao. Trang bị nội thất thông minh, vườn treo Babylon tuyệt đẹp.',
  },
  {
    title: 'Shophouse Grand World Phú Quốc',
    location: 'Gành Dầu, Phú Quốc',
    price: 15000000000,
    area: 100,
    beds: 2,
    baths: 3,
    description: 'Thành phố không ngủ, trung tâm giao thương sầm uất với hàng triệu lượt khách du lịch mỗi năm.',
  },
  {
    title: 'Biệt thự Golf Long Thành',
    location: 'Biên Hoà, Đồng Nai',
    price: 28000000000,
    area: 400,
    beds: 4,
    baths: 5,
    description: 'Tận hưởng cuộc sống thanh bình với tầm nhìn ra thảm cỏ xanh mướt của sân golf chuẩn quốc tế 36 hố.',
  },
  {
    title: 'Dinh thự Vinhomes Riverside',
    location: 'Long Biên, Hà Nội',
    price: 180000000000,
    area: 800,
    beds: 6,
    baths: 7,
    description: 'Thành phố Venice thu nhỏ giữa lòng Hà Nội với hệ thống kênh đào trải dài, kiến trúc Ý tráng lệ và tiện ích 5 sao.',
  },
  {
    title: 'Căn hộ Empire City Tilia Residences',
    location: 'Quận 2, TP. Thủ Đức',
    price: 35000000000,
    area: 160,
    beds: 3,
    baths: 3,
    description: 'Căn hộ cao cấp tại bán đảo Thủ Thiêm, không gian sống xanh mát, chất lượng xây dựng từ các nhà thầu quốc tế.',
  },
  {
    title: 'Biệt thự sinh thái Aqua City',
    location: 'Biên Hòa, Đồng Nai',
    price: 22000000000,
    area: 250,
    beds: 4,
    baths: 4,
    description: 'Bao bọc bởi 32km đường sông, không khí trong lành quanh năm, bến du thuyền Aqua Marina đẳng cấp.',
  },
  {
    title: 'Biệt thự nghỉ dưỡng Hồ Tuyền Lâm',
    location: 'Đà Lạt, Lâm Đồng',
    price: 48000000000,
    area: 1200,
    beds: 5,
    baths: 6,
    description: 'Ẩn mình giữa rừng thông bạt ngàn ven hồ Tuyền Lâm, không gian tĩnh lặng tuyệt đối, lý tưởng để nghỉ dưỡng và phục hồi sức khoẻ.',
  },
  {
    title: 'Shophouse The Center Địa Trung Hải',
    location: 'An Thới, Phú Quốc',
    price: 35000000000,
    area: 150,
    beds: 4,
    baths: 5,
    description: 'Nằm tại trái tim của thị trấn Hoàng Hôn, kiến trúc Taormina độc đáo, thu hút dòng khách khổng lồ trải nghiệm cáp treo.',
  },
  {
    title: 'Sky Villa Masteri Thảo Điền',
    location: 'Quận 2, TP. Thủ Đức',
    price: 55000000000,
    area: 280,
    beds: 4,
    baths: 4,
    description: 'Tầm nhìn ngoạn mục hướng ra sông Sài Gòn, giao thông thuận tiện với tuyến Metro số 1 ngay kề cận.',
  },
  {
    title: 'Dinh thự Holm Villas Thảo Điền',
    location: 'Quận 2, TP. Thủ Đức',
    price: 250000000000,
    area: 1000,
    beds: 6,
    baths: 8,
    description: 'Biệt thự cực siêu sang có bến du thuyền cá nhân, hồ bơi nước mặn, thiết kế hiện đại bởi SCDA Architects.',
  },
  {
    title: 'Biệt thự ven biển InterContinental',
    location: 'Hạ Long, Quảng Ninh',
    price: 60000000000,
    area: 400,
    beds: 4,
    baths: 5,
    description: 'Vận hành bởi thương hiệu khách sạn hàng đầu thế giới, cam kết lợi nhuận lâu dài và các kỳ nghỉ miễn phí hàng năm.',
  },
  {
    title: 'Căn hộ Sun Marina Town',
    location: 'Bãi Cháy, Quảng Ninh',
    price: 12000000000,
    area: 80,
    beds: 2,
    baths: 2,
    description: 'Tòa tháp căn hộ sở hữu bến du thuyền xa hoa bậc nhất miền Bắc, ngắm trọn vẹn vịnh kỳ quan.',
  },
  {
    title: 'Biệt thự phố cổ Hội An',
    location: 'Hội An, Quảng Nam',
    price: 45000000000,
    area: 300,
    beds: 4,
    baths: 4,
    description: 'Mang đậm dấu ấn thời gian với kiến trúc mái ngói âm dương, tường vàng đặc trưng, phù hợp kinh doanh boutique hotel.',
  },
  {
    title: 'Penthouse The Zei',
    location: 'Nam Từ Liêm, Hà Nội',
    price: 38000000000,
    area: 320,
    beds: 4,
    baths: 4,
    description: 'Định chuẩn không gian sống mới tại trung tâm Mỹ Đình, vườn thiền chân mây, tiện ích khép kín đồng bộ.',
  },
  {
    title: 'Biệt thự đảo SwanBay',
    location: 'Nhơn Trạch, Đồng Nai',
    price: 32000000000,
    area: 400,
    beds: 4,
    baths: 5,
    description: 'Đảo ngọc tự nhiên duy nhất tiếp giáp TP.HCM, quy hoạch chuẩn quốc tế với sân golf, bến du thuyền và trường học.',
  },
  {
    title: 'Shophouse VinWonders Phú Quốc',
    location: 'Gành Dầu, Phú Quốc',
    price: 20000000000,
    area: 120,
    beds: 3,
    baths: 3,
    description: 'Tọa lạc ngay cổng vào công viên chủ đề lớn nhất Việt Nam, thiết kế cổ tích châu Âu ấn tượng.',
  },
  {
    title: 'Dinh thự Flamingo Đại Lải',
    location: 'Phúc Yên, Vĩnh Phúc',
    price: 85000000000,
    area: 600,
    beds: 5,
    baths: 6,
    description: 'Tuyệt tác kiến trúc xanh nằm tựa sơn hướng thuỷ, hồ bơi vô cực bốn mùa, hệ thống hầm rượu và phòng chiếu phim cá nhân.',
  },
  {
    title: 'Căn hộ The River Thủ Thiêm',
    location: 'Quận 2, TP. Thủ Đức',
    price: 25000000000,
    area: 120,
    beds: 3,
    baths: 2,
    description: 'Vị trí trực diện sông Sài Gòn, môi trường sống tĩnh lặng, tách biệt sự ồn ào nhưng chỉ cách Q1 một cây cầu.',
  },
  {
    title: 'Biệt thự khoáng nóng Yoko Onsen',
    location: 'Quang Hanh, Quảng Ninh',
    price: 45000000000,
    area: 350,
    beds: 4,
    baths: 5,
    description: 'Đặc quyền dòng suối khoáng nóng tự nhiên dẫn vào từng căn biệt thự, kiến trúc chuẩn Nhật Bản tĩnh tại.',
  }
];

async function main() {
  const agent = await prisma.user.findUnique({ where: { email: 'agent@vanguard.com' } });
  
  if (!agent) {
    console.error("Agent not found. Please run main seed first.");
    return;
  }

  console.log("Seeding 30 properties...");

  for (const p of propertiesData) {
    await prisma.property.create({
      data: {
        title: p.title,
        description: p.description,
        price: p.price,
        area: p.area,
        beds: p.beds,
        baths: p.baths,
        location: p.location,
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
    });
  }

  console.log('Successfully seeded 30 properties.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
