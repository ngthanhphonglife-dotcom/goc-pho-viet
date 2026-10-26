import type { EventDef } from "../core/Events";

/**
 * Phase 57: Chương 2 — sau khai trương. Không có `when`: Boot kể theo thứ tự (Chapter2.next).
 * Mẹ, chị Vy (đồng nghiệp cũ), anh Quân (sếp cũ), rồi ngã rẽ về tương lai của quán.
 */
const ME = { who: "story/p_me", name: "Mẹ" };
const VY = { who: "story/p_mate", name: "Chị Vy, đồng nghiệp cũ" };
const QUAN = { who: "story/p_boss", name: "Anh Quân, sếp cũ" };

export const CHAPTER2_EVENTS: EventDef[] = [
  {
    id: "c2-mom", title: "Mẹ lên thăm quán mới", ...ME,
    text: (c) => (c.flag("mom-lied")
      ? `Mẹ đứng trước cửa “${c.shop}”, ngước nhìn tấm bảng hiệu hồi lâu. “Hồi đó con nói với mẹ mọi thứ đều ổn, mẹ biết là con giấu. Giờ thì mẹ thấy tận mắt rồi.” Mẹ sờ lên mặt bàn gỗ, mắt đỏ hoe.`
      : `Mẹ đứng trước cửa “${c.shop}”, ngước nhìn tấm bảng hiệu hồi lâu. “Từ cái xe đẩy mà ra được cái quán này… Mẹ tự hào về con lắm.” Mẹ sờ lên mặt bàn gỗ, cười mà mắt đỏ hoe.`),
    choices: [
      { text: "Dẫn mẹ đi một vòng phố, giới thiệu với hàng xóm.", effects: [{ t: "flag", id: "c2-mom-tour" }, { t: "heart", who: "coba", n: 4 }, { t: "heart", who: "chutu", n: 4 }, { t: "rep", n: 2 }], result: "Cô Ba nắm tay mẹ: “Con chị giỏi lắm, cả xóm này ai cũng quý.” Chú Tư mời mẹ ly trà. Chiều đó mẹ về, giọng vui hẳn." },
      { text: "Mời mẹ ở lại phụ quán mấy hôm.", effects: [{ t: "flag", id: "c2-mom-stay" }, { t: "mod", id: "c2-mom", rate: 1.08, days: 3, note: "Mẹ phụ quán, mời khách như người nhà" }], result: "Mẹ xắn tay áo lau bàn, rót trà đá cho khách, ai vào cũng được hỏi han như con cháu trong nhà. Khách thích lắm." },
      { text: "Ngồi lại với mẹ, xin lỗi vì thời gian qua ít về quê.", effects: [{ t: "flag", id: "c2-mom-sorry" }, { t: "rep", n: 1 }], result: "Mẹ vỗ vai: “Lo làm ăn là đúng rồi. Rảnh thì về, mẹ nấu cho ăn.” Hai mẹ con ngồi tới lúc lên đèn." },
    ],
  },
  {
    id: "c2-vy", title: "Chị Vy ghé quán", ...VY, slot: "day",
    text: () => "Chị Vy dẫn cả phòng cũ tới ngồi kín hai bàn. Lúc mọi người về, chị nán lại: “Công ty đang tái cơ cấu, chị mệt quá. Nhìn em bây giờ, chị cũng muốn nghỉ mà sợ. Em thấy sao?”",
    choices: [
      { text: "Khuyên chị cứ thử. Sợ thì ai cũng sợ, quan trọng là có kế hoạch.", effects: [{ t: "flag", id: "c2-vy-quit" }, { t: "rep", n: 1 }], result: "Chị Vy cười: “Ừ, chị làm bánh cũng được lắm đó.” Rồi chị lấy sổ ra ghi ghi chép chép." },
      { text: "Mời chị về trông ca chiều cho quán, vừa làm vừa tính tiếp.", effects: [{ t: "flag", id: "c2-vy-join" }, { t: "mod", id: "c2-vy", rate: 1.05, days: 5, note: "Chị Vy kéo khách văn phòng tới" }], result: "“Thật hả em?” Chị Vy mừng ra mặt. Mấy hôm sau, khách văn phòng rủ nhau ghé quán đông hơn." },
      { text: "Chỉ lắng nghe, pha cho chị một ly thật ngon.", effects: [{ t: "rep", n: 1 }], result: "Chị Vy uống chậm rãi, kể hết những chuyện ở công ty. “Nói ra được nhẹ người ghê.” Chị hẹn tuần sau lại ghé." },
    ],
  },
  {
    id: "c2-quan", title: "Lời mời của anh Quân", ...QUAN,
    text: (c) => `Anh Quân đặt tập hồ sơ lên bàn: “Anh đã nghỉ công ty cũ, đang làm cho một quỹ đầu tư nhỏ. Bên anh muốn mở chuỗi quán theo tên “${c.shop}”: bên anh lo vốn và mặt bằng, em lo công thức, dạy người pha. Em nhận một phần trên mỗi quán. Em suy nghĩ đi, không cần trả lời liền.”`,
    choices: [
      { text: "Hỏi kỹ điều kiện, hẹn suy nghĩ thêm.", effects: [{ t: "flag", id: "c2-quan-ask" }], result: "Anh Quân giải thích cặn kẽ: công thức phải giữ đúng, mỗi quán có người của em kiểm tra. “Anh tin cái tên này đi xa được.”" },
      { text: "Cảm ơn anh, nhưng em chưa muốn quán lớn hơn.", effects: [{ t: "flag", id: "c2-quan-no" }], result: "Anh Quân gật đầu: “Anh hiểu. Lời mời vẫn để đó.” Anh uống hết ly, để lại tấm danh thiếp." },
    ],
  },
  {
    id: "c2-crossroad", title: "Ngã rẽ", art: "story/room",
    text: (c) => `Tối đóng cửa quán, ${c.name} ngồi một mình nhìn ra phố. Danh thiếp của anh Quân nằm trên quầy. Mẹ vừa gọi, giọng mẹ dạo này yếu hơn. Còn góc phố này thì ngày nào cũng có người gọi “như mọi khi”. Quán sẽ đi về đâu?`,
    choices: [
      { text: "Gọi anh Quân: mở chuỗi, đưa cái tên của quán đi xa.", effects: [{ t: "flag", id: "c2-chain" }, { t: "rep", n: 5 }], result: "Anh Quân reo lên trong điện thoại. Từ tuần sau, những quán mang tên của bạn bắt đầu mọc lên ở các quận khác." },
      { text: "Giữ quán nhỏ, sống chậm, làm điều mình thích.", effects: [{ t: "flag", id: "c2-slow" }, { t: "rep", n: 5 }], result: "Bạn cất tấm danh thiếp vào ngăn kéo, gọi cảm ơn anh Quân. Sáng mai quán vẫn mở cửa lúc 6 giờ như mọi ngày." },
      { text: "Về quê mở thêm một quán nhỏ, để mẹ trông cho vui.", effects: [{ t: "flag", id: "c2-home" }, { t: "rep", n: 5 }], result: "Mẹ nghe xong cười không ngớt: “Ở quê mà có quán cà phê của con thì cả xóm kéo ra uống.” Cuối tuần đó bạn về quê dọn mặt bằng cho mẹ." },
    ],
  },
];
