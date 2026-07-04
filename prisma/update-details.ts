import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const LOCATION_STATS: Record<string, any> = {
  "Quận 1": { walkScore: 98, adminDist: "3 phút", priceGrowth: "+15%" },
  "Thủ Thiêm": { walkScore: 85, adminDist: "5 phút", priceGrowth: "+22%" },
  "Thảo Điền": { walkScore: 90, adminDist: "10 phút", priceGrowth: "+18%" },
  "Tây Hồ": { walkScore: 82, adminDist: "15 phút", priceGrowth: "+12%" },
  "Hoàn Kiếm": { walkScore: 95, adminDist: "5 phút", priceGrowth: "+10%" },
  "Phú Quốc": { walkScore: 60, adminDist: "20 phút", priceGrowth: "+25%" },
  "Đà Lạt": { walkScore: 70, adminDist: "15 phút", priceGrowth: "+14%" },
  "Ecopark": { walkScore: 88, adminDist: "25 phút", priceGrowth: "+8%" },
  "Quận 7": { walkScore: 92, adminDist: "12 phút", priceGrowth: "+11%" },
  "Nha Trang": { walkScore: 80, adminDist: "10 phút", priceGrowth: "+16%" },
  "Đà Nẵng": { walkScore: 85, adminDist: "8 phút", priceGrowth: "+14%" },
};

const LONG_DESCRIPTIONS = [
  "Trải nghiệm không gian sống đỉnh cao với lối kiến trúc hiện đại, sang trọng, mang đậm dấu ấn cá nhân. Bất động sản này không chỉ sở hữu tầm nhìn panorama tuyệt mỹ bao trọn cảnh quan trung tâm thành phố mà còn được trang bị hệ thống nhà thông minh smarthome tân tiến nhất. Từng đường nét thiết kế nội thất đều được chăm chút tỉ mỉ bằng các vật liệu cao cấp nhập khẩu từ Ý, kết hợp hài hòa với hệ thống ánh sáng tự nhiên thông qua các khung cửa kính chạm trần. Nơi đây thực sự là chốn an cư lý tưởng cho những gia chủ tinh hoa, mong muốn tận hưởng sự riêng tư tuyệt đối nhưng vẫn dễ dàng kết nối với các tiện ích thượng lưu xung quanh.",
  
  "Tuyệt tác kiến trúc nghỉ dưỡng nằm ẩn mình giữa thiên nhiên xanh mát, mang đến một định nghĩa hoàn toàn mới về phong cách sống xa xỉ. Căn biệt thự tự hào sở hữu đặc quyền dòng suối khoáng nóng tự nhiên dẫn trực tiếp vào từng phòng, kết hợp cùng khu vườn thiền chuẩn Nhật Bản tịnh tại. Mọi chi tiết từ trần gỗ óc chó nguyên khối đến mặt sàn lát đá cẩm thạch đều tỏa ra vẻ đẹp quyền quý, vượt thời gian. Bạn có thể thả mình trong hồ bơi vô cực riêng tư vào mỗi buổi chiều hoàng hôn, hay thưởng thức những buổi tiệc BBQ ấm cúng tại sân vườn rộng lớn cùng gia đình và bạn bè.",
  
  "Được ví như một ốc đảo yên bình hiếm hoi giữa lòng đô thị phồn hoa, không gian sống này mở ra một đặc quyền vương giả hiếm có. Hệ thống an ninh đa lớp hoạt động 24/7 cùng đội ngũ dịch vụ quản gia chuyên nghiệp đảm bảo một cuộc sống hoàn mỹ và an tâm tuyệt đối. Phòng khách rộng rãi với trần cao thông tầng tạo cảm giác bề thế, đón trọn vẹn luồng sinh khí tự nhiên. Khu vực bếp mở liền kề được trang bị đầy đủ các thiết bị gia dụng đỉnh cao chuẩn nhà hàng 5 sao. Đặc biệt, từ ban công rộng lớn, chủ nhân có thể phóng tầm mắt ngắm nhìn dòng sông thơ mộng lững lờ trôi, mang lại sự bình yên vô giá sau một ngày làm việc bận rộn."
];

async function main() {
  const properties = await prisma.property.findMany();
  
  for (let i = 0; i < properties.length; i++) {
    const prop = properties[i];
    
    // Tìm stat theo location, nếu không có thì lấy random
    let stat = { walkScore: 75, adminDist: "15 phút", priceGrowth: "+10%" };
    for (const key of Object.keys(LOCATION_STATS)) {
      if (prop.location.includes(key)) {
        stat = LOCATION_STATS[key];
        break;
      }
    }
    
    // Nếu location không khớp danh sách, tạo stat ngẫu nhiên nhưng logic
    if (stat.walkScore === 75) {
      stat = {
        walkScore: Math.floor(Math.random() * (95 - 60 + 1)) + 60,
        adminDist: `${Math.floor(Math.random() * 20) + 5} phút`,
        priceGrowth: `+${Math.floor(Math.random() * 25) + 5}%`
      };
    }
    
    // Gán 1 bài mô tả ngẫu nhiên dài hơn 100 chữ
    const longDesc = LONG_DESCRIPTIONS[i % LONG_DESCRIPTIONS.length];

    await prisma.property.update({
      where: { id: prop.id },
      data: {
        description: longDesc,
        walkScore: stat.walkScore,
        adminDist: stat.adminDist,
        priceGrowth: stat.priceGrowth
      }
    });
    
    console.log(`Updated: ${prop.title}`);
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
