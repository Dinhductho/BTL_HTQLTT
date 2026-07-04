import React from "react";

export default function ContractTerms({ 
  contractId, 
  date, 
  propertyTitle, 
  depositAmt 
}: { 
  contractId?: string, 
  date?: string, 
  propertyTitle?: string, 
  depositAmt?: number 
}) {
  return (
    <div className="text-sm leading-relaxed space-y-4">
      <h3 className="font-bold text-xl text-center mb-6 uppercase text-primary">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br/><span className="text-sm font-normal">Độc lập - Tự do - Hạnh phúc</span></h3>
      <h4 className="font-bold text-2xl text-center my-8 uppercase">HỢP ĐỒNG ĐẶT CỌC MUA BÁN BẤT ĐỘNG SẢN</h4>
      
      <p className="italic mb-6 text-center">
        Hợp đồng số: {contractId || "......./HĐĐC-VRE"} <br/>
        Lập ngày: {date || "..... tháng ..... năm ......."}
      </p>

      <p>Hôm nay, tại văn phòng Hệ thống Giao dịch Bất động sản Vanguard Real Estate, chúng tôi gồm các bên dưới đây thống nhất ký kết Hợp đồng đặt cọc này với các điều khoản và điều kiện cụ thể như sau:</p>

      <h5 className="font-bold text-primary mt-6 mb-2">BÊN NHẬN ĐẶT CỌC (BÊN A - BÊN BÁN / ĐẠI DIỆN ỦY QUYỀN)</h5>
      <ul className="list-disc pl-6 space-y-1">
        <li><strong>Đại diện pháp lý:</strong> Hệ thống Giao dịch Vanguard Real Estate</li>
        <li><strong>Mã số doanh nghiệp:</strong> 0101234567</li>
        <li><strong>Trụ sở chính:</strong> Tòa nhà Landmark 81, Vinhomes Central Park, Q. Bình Thạnh, TP.HCM</li>
        <li><strong>Vai trò:</strong> Là chủ sở hữu hợp pháp hoặc đơn vị được ủy quyền phân phối độc quyền tài sản bất động sản được nêu tại Điều 1 của hợp đồng này.</li>
      </ul>

      <h5 className="font-bold text-primary mt-6 mb-2">BÊN ĐẶT CỌC (BÊN B - BÊN MUA)</h5>
      <ul className="list-disc pl-6 space-y-1">
        <li><strong>Họ và tên / Đại diện:</strong> Theo thông tin tài khoản Khách hàng đã được KYC (Xác minh danh tính) trên hệ thống Vanguard Real Estate.</li>
        <li><strong>Tài khoản định danh:</strong> Gắn liền với phiên đăng nhập điện tử thực hiện chữ ký số.</li>
      </ul>

      <div className="my-8 border-t border-black/20 dark:border-white/20 border-dashed"></div>

      <h5 className="font-bold text-lg mb-2">ĐIỀU 1: TÀI SẢN GIAO DỊCH VÀ SỐ TIỀN ĐẶT CỌC</h5>
      <p>1.1. Bên B đồng ý đặt cọc cho Bên A để bảo đảm việc giao kết và thực hiện Hợp đồng Mua bán/Chuyển nhượng đối với tài sản bất động sản sau đây:</p>
      <ul className="list-disc pl-6 mt-2 space-y-1 bg-black/5 dark:bg-white/5 p-4 rounded-lg">
        <li><strong>Tên Bất động sản:</strong> {propertyTitle || "..................................................."}</li>
        <li><strong>Số tiền đặt cọc:</strong> {depositAmt ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(depositAmt) : "................................."}</li>
        <li><strong>Mục đích đặt cọc:</strong> Đảm bảo quyền ưu tiên mua và chốt giá giao dịch của tài sản nói trên trong thời gian quy định, tiến tới ký kết Hợp đồng Chuyển nhượng/Mua bán chính thức theo quy định của pháp luật.</li>
      </ul>

      <h5 className="font-bold text-lg mt-6 mb-2">ĐIỀU 2: THỜI HẠN VÀ PHƯƠNG THỨC THANH TOÁN TIẾP THEO</h5>
      <p>2.1. <strong>Thời hạn đặt cọc:</strong> Hợp đồng này có hiệu lực trong vòng 30 (ba mươi) ngày kể từ ngày ký. Trong khoảng thời gian này, hai bên phải tiến hành các thủ tục pháp lý để ký kết Hợp đồng Mua bán/Chuyển nhượng tại cơ quan công chứng có thẩm quyền.</p>
      <p>2.2. <strong>Phương thức thanh toán khoản còn lại:</strong> Số tiền đặt cọc nêu tại Điều 1 sẽ được khấu trừ trực tiếp vào tổng giá trị mua bán bất động sản. Khoản tiền còn lại sẽ được Bên B thanh toán cho Bên A theo tiến độ thỏa thuận trong Hợp đồng Mua bán/Chuyển nhượng chính thức.</p>
      <p>2.3. Tất cả các khoản thanh toán phải được thực hiện thông qua hệ thống Vanguard Pay hoặc chuyển khoản vào tài khoản ngân hàng do Bên A chỉ định.</p>

      <h5 className="font-bold text-lg mt-6 mb-2">ĐIỀU 3: QUYỀN VÀ NGHĨA VỤ CỦA BÊN A</h5>
      <p>3.1. <strong>Nghĩa vụ của Bên A:</strong></p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Đảm bảo tài sản bất động sản nêu tại Điều 1 hoàn toàn hợp pháp, không có tranh chấp, không bị thế chấp, kê biên, hoặc có bất kỳ quyết định hạn chế chuyển dịch nào từ cơ quan nhà nước.</li>
        <li>Cung cấp đầy đủ và trung thực các hồ sơ pháp lý, giấy tờ chứng nhận quyền sở hữu tài sản cho Bên B xem xét và kiểm tra.</li>
        <li>Không được chào bán, nhận đặt cọc hoặc chuyển nhượng tài sản này cho bất kỳ bên thứ ba nào khác trong suốt thời hạn có hiệu lực của Hợp đồng đặt cọc này.</li>
        <li>Hỗ trợ Bên B thực hiện các thủ tục công chứng, sang tên đổi chủ theo quy định của pháp luật.</li>
      </ul>
      <p className="mt-2">3.2. <strong>Quyền của Bên A:</strong> Yêu cầu Bên B thực hiện đúng các cam kết thanh toán và ký kết hợp đồng theo thời hạn đã thỏa thuận.</p>

      <h5 className="font-bold text-lg mt-6 mb-2">ĐIỀU 4: QUYỀN VÀ NGHĨA VỤ CỦA BÊN B</h5>
      <p>4.1. <strong>Nghĩa vụ của Bên B:</strong></p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Chuyển đủ số tiền đặt cọc cho Bên A đúng hạn thông qua nền tảng Vanguard Real Estate.</li>
        <li>Có mặt tại địa điểm công chứng do hai bên thống nhất vào đúng thời gian quy định để ký Hợp đồng Mua bán/Chuyển nhượng.</li>
        <li>Chuẩn bị đầy đủ nguồn tài chính để thanh toán phần giá trị còn lại của bất động sản theo tiến độ.</li>
      </ul>
      <p className="mt-2">4.2. <strong>Quyền của Bên B:</strong></p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Được quyền ưu tiên mua tài sản với mức giá đã chốt tại thời điểm đặt cọc, không chịu bất kỳ sự điều chỉnh giá nào từ Bên A.</li>
        <li>Yêu cầu Bên A cung cấp minh bạch các giấy tờ pháp lý. Trong trường hợp phát hiện tài sản có yếu tố lừa đảo, tranh chấp, Bên B có quyền đơn phương chấm dứt hợp đồng.</li>
      </ul>

      <h5 className="font-bold text-lg mt-6 mb-2">ĐIỀU 5: XỬ LÝ VI PHẠM (PHẠT CỌC)</h5>
      <p>5.1. <strong>Nếu Bên A vi phạm:</strong> Trong trường hợp Bên A đổi ý không bán, hoặc bán tài sản cho bên thứ ba, hoặc tài sản không đủ điều kiện pháp lý để chuyển nhượng như cam kết, Bên A phải hoàn trả toàn bộ số tiền đặt cọc cho Bên B, đồng thời <strong>bồi thường một khoản tiền bằng đúng 100% (Một trăm phần trăm) số tiền đã đặt cọc</strong> (gọi là phạt cọc).</p>
      <p>5.2. <strong>Nếu Bên B vi phạm:</strong> Trong trường hợp Bên B đổi ý không mua tài sản, hoặc không đến ký Hợp đồng Mua bán tại phòng công chứng đúng thời hạn mà không có lý do chính đáng được Bên A chấp thuận bằng văn bản, Bên B sẽ <strong>mất toàn bộ số tiền đã đặt cọc</strong> cho Bên A.</p>
      <p>5.3. Các trường hợp bất khả kháng (thiên tai, dịch bệnh, thay đổi chính sách nhà nước đột ngột) sẽ được hai bên ngồi lại thương lượng và giải quyết trên tinh thần hợp tác, không áp dụng điều khoản phạt cọc nếu không phải lỗi chủ quan của các bên.</p>

      <h5 className="font-bold text-lg mt-6 mb-2">ĐIỀU 6: GIẢI QUYẾT TRANH CHẤP</h5>
      <p>Mọi tranh chấp phát sinh trong quá trình thực hiện Hợp đồng này trước tiên sẽ được giải quyết thông qua thương lượng, hòa giải giữa hai bên. Nếu không thể thương lượng được, một trong hai bên có quyền khởi kiện ra Tòa án nhân dân có thẩm quyền nơi có bất động sản để giải quyết theo quy định của pháp luật Việt Nam. Phán quyết của Tòa án là quyết định cuối cùng buộc các bên phải chấp hành.</p>

      <h5 className="font-bold text-lg mt-6 mb-2">ĐIỀU 7: ĐIỀU KHOẢN CHUNG VÀ CAM KẾT</h5>
      <p>7.1. Hai bên cam kết đã đọc, hiểu rõ và tự nguyện tuân thủ toàn bộ các điều khoản trong Hợp đồng này. Các thông tin cung cấp đều trung thực và chính xác.</p>
      <p>7.2. Hợp đồng điện tử này được lập trên nền tảng Vanguard Real Estate, sử dụng chữ ký điện tử (E-Signature) và có giá trị pháp lý tương đương văn bản giấy. Dữ liệu hợp đồng được mã hóa và lưu trữ an toàn trên máy chủ, đóng vai trò là bằng chứng pháp lý vững chắc trước Tòa án.</p>
      <p>7.3. Mọi sửa đổi, bổ sung đối với Hợp đồng này phải được lập thành văn bản và có sự đồng ý của cả hai bên.</p>
    </div>
  );
}
