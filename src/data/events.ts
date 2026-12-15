import type { Ctx, EventDef } from "../core/Events";
import { ROLE_EVENTS } from "./roleEvents";
import { RIVAL_EVENTS } from "./rivalEvents";
import { CHAPTER2_EVENTS } from "./chapter2Events";
import { GROWTH_EVENTS } from "./growthEvents";

/**
 * Các chuyện đời sống (Phase 31). Viết theo lối đời thường, không bạo lực, không đút lót;
 * người của cơ quan, tổ dân phố, quỹ tín dụng luôn làm đúng việc của mình.
 */
const need = (n: number) => (c: Ctx) => (c.money < n ? "Chưa đủ tiền" : null);
const H = (h: number, m = 0) => h * 60 + m;
const rain = (c: Ctx) => c.kind === "lightRain" || c.kind === "heavyRain";

export const EVENTS: EventDef[] = [
  // ------------------------------------------------------------ phòng trọ, nợ nần (nối với Phase 30)
  {
    id: "rent-late", title: "Bà Tám gõ cửa", who: "story/p_batam", name: "Bà Tám chủ trọ",
    text: (c) => `Mới sáng sớm bà Tám chủ trọ đã đứng trước cửa phòng. “${c.name} nè, tiền trọ tuần rồi còn thiếu đó nghen. Bà biết con mới ra làm ăn, nhưng bà cũng phải đóng tiền điện nước cho cả dãy.”`,
    choices: [
      { text: "Xin bà cho khất, tuần sau con gom đủ.", effects: [{ t: "flag", id: "rent-promise" }], result: "Bà Tám thở dài: “Thôi được, bà ghi sổ. Tuần sau nhớ nghen con.” Lời hứa đã nói ra, phải lo mà giữ." },
      { text: "Gửi bà trước 100.000đ.", need: need(100_000), effects: [{ t: "money", n: -100_000 }, { t: "arrears", n: -100_000 }, { t: "rep", n: 1 }], result: "Bà Tám nhận tiền, nét mặt dịu lại: “Có nhiêu trả nhiêu vậy là biết điều. Bà nói tốt cho con với mấy phòng bên.”" },
      { text: "Xin quét dọn sân trọ sáng nay để trừ bớt.", effects: [{ t: "arrears", n: -100_000 }, { t: "skip", to: H(9) }], result: "Quét xong cái sân thì đã chín giờ. Bà Tám trừ cho 100.000đ, còn dúi thêm trái xoài: “Siêng vậy là được.”" },
    ],
  },
  {
    id: "rent-yard", title: "Không còn chỗ gửi xe", who: "story/p_batam", name: "Bà Tám chủ trọ", art: "story/room",
    text: () => "“Ba tuần rồi đó con.” Bà Tám nói chậm rãi. “Bà không đuổi, nhưng cái sân bà phải cho người khác thuê gửi xe. Từ mai con gửi xe cà phê bên bãi ngoài đường lớn, sáng đẩy qua.” Gửi xa thì tám giờ mới mở quầy được, cho tới khi trả hết tiền trọ còn thiếu.",
    choices: [
      { text: "Dạ con hiểu. Con sẽ ráng trả sớm.", effects: [{ t: "flag", id: "yard-lost" }], result: "Chiếc xe nằm ngoài bãi lạ, đêm đó khó ngủ. Trả hết tiền trọ còn thiếu thì bà Tám cho gửi lại trong sân." },
      { text: "Gọi mẹ hỏi mượn tiền trả trọ.", need: (c) => (c.loan("family") ? "Đang mượn mẹ một khoản rồi" : null), effects: [{ t: "flag", id: "yard-lost" }, { t: "later", event: "mom-call", days: 1 }], result: "Mẹ nghe máy, im một lúc rồi nói: “Mai mẹ gọi lại.” Mở Sổ thu chi để mượn mẹ và trả tiền trọ." },
    ],
  },
  {
    id: "mom-call", title: "Mẹ gọi", who: "story/p_me", name: "Mẹ",
    when: (c) => c.day >= 5 && (c.loan("family") || c.weekday === 7 || c.debt > 0), weight: 2, cooldown: 9,
    text: (c) => (c.loan("family") ? "Điện thoại rung. Mẹ. “Con ăn sáng chưa? Mẹ không hối chuyện tiền đâu, mẹ chỉ hỏi con buôn bán có ổn không thôi.”" : "Điện thoại rung. Mẹ. “Bỏ việc ra bán cà phê, nắng nôi vậy có cực không con? Hàng xóm hỏi hoài, mẹ không biết trả lời sao.”"),
    choices: [
      { text: "Kể thật với mẹ là đang còn chật vật.", effects: [{ t: "extend", kind: "family", days: 7 }, { t: "flag", id: "mom-knows" }], result: "Mẹ nghe hết rồi nói: “Khó thì nói mẹ biết, đừng giấu. Tiền mẹ, con cứ từ từ.” Nói ra xong thấy nhẹ cả người." },
      { text: "Nói mọi thứ đều ổn cho mẹ yên tâm.", effects: [{ t: "flag", id: "mom-lied" }, { t: "later", event: "mom-visit", days: 6 }], result: "“Ờ, ổn là mẹ mừng.” Mẹ cúp máy. Mà giọng mẹ nghe như chưa tin lắm." },
      { text: "Gửi biếu mẹ 200.000đ gọi là có lời.", need: need(200_000), effects: [{ t: "money", n: -200_000 }, { t: "rep", n: 2 }, { t: "later", event: "mom-gift", days: 3 }], result: "Mẹ la: “Tiền đâu mà gửi!” nhưng nghe là biết mẹ vui. Chiều đó cả xóm dưới quê đều biết con mẹ bán cà phê có lời." },
    ],
  },
  {
    id: "mom-visit", title: "Mẹ lên thăm", who: "story/p_me", name: "Mẹ",
    text: (c) => `Sáng ra đã thấy mẹ đứng ngay đầu hẻm, tay xách giỏ. “Mẹ lên coi tận mắt cho chắc.” Mẹ nhìn chiếc xe “${c.shop}”, nhìn cái nón của con, không nói gì.`,
    choices: [
      { text: "Mời mẹ ngồi, pha cho mẹ ly cà phê ngon nhất.", effects: [{ t: "mod", id: "mom", rate: 1.1, days: 2, note: "Mẹ phụ mời khách" }, { t: "rep", n: 2 }], result: "Mẹ uống hết ly, rồi xắn tay áo lau bàn, mời khách như đã bán cả đời. “Cực mà con vui là được.”" },
      { text: "Thú thật với mẹ là hôm trước con nói chưa đúng.", effects: [{ t: "extend", kind: "family", days: 7 }, { t: "rep", n: 1 }, { t: "flag", id: "mom-knows" }], result: "Mẹ cốc nhẹ lên đầu: “Lần sau có sao nói vậy.” Rồi mẹ để lại giỏ đồ ăn, dặn ăn uống cho đàng hoàng." },
    ],
  },
  {
    id: "mom-gift", title: "Quà dưới quê", who: "story/p_me", name: "Mẹ",
    text: () => "Xe đò giao lên một thùng giấy cột dây kỹ càng. Bên trong là đường thốt nốt, mấy trái tắc sau vườn và tờ giấy mẹ viết: “Của nhà trồng, bán cho khách thử.”",
    choices: [
      { text: "Đem ra pha bán liền.", effects: [{ t: "stock", id: "sugar", n: 300 }, { t: "stock", id: "kumquat", n: 20 }, { t: "mod", id: "mom-gift", rate: 1.06, days: 3, note: "Khách khen vị quê" }], result: "Khách hỏi sao trà tắc bữa nay thơm lạ. Kể chuyện mẹ gửi, ai cũng cười." },
      { text: "Cất làm của để dành.", effects: [{ t: "stock", id: "sugar", n: 300 }, { t: "stock", id: "kumquat", n: 20 }], result: "Thùng quà nằm gọn trong góc xe. Mỗi lần mở ra lại nhớ nhà một chút." },
    ],
  },
  {
    id: "bank-visit", title: "Chị Hạnh ghé quầy", who: "story/p_hanh", name: "Chị Hạnh, Quỹ tín dụng phường",
    when: (c) => c.loan("bank") && !c.bankLate, weight: 1, cooldown: 14,
    text: () => "Chị Hạnh bên Quỹ tín dụng phường đi ngang, ghé mua ly cà phê. “Chị đi thăm các hộ vay cho biết tình hình thôi, em cứ bán bình thường. Kỳ góp tối Chủ Nhật em nhớ nha.”",
    choices: [
      { text: "Cảm ơn chị, em nhớ lịch rồi.", effects: [{ t: "rep", n: 1 }], result: "Chị Hạnh ghi vài dòng vào sổ, khen quầy gọn gàng rồi đi tiếp sang hộ khác." },
      { text: "Hỏi chị cách trả sớm cho đỡ nợ.", effects: [{ t: "flag", id: "bank-tip" }], result: "“Trả sớm lúc nào cũng được, em vào Sổ thu chi bấm Trả hết, không mất thêm phí.” Chị nói rõ ràng từng khoản một." },
    ],
  },
  {
    id: "bank-late", title: "Quỹ tín dụng mời làm việc", who: "story/p_hanh", name: "Chị Hạnh, Quỹ tín dụng phường",
    text: () => "Chị Hạnh tới, lần này mang theo hồ sơ. “Kỳ vừa rồi em trả chưa đủ. Theo quy định quỹ tính phí trễ hẹn, và chị phải lập biên bản nhắc. Em tính sao cho kỳ tới?”",
    choices: [
      { text: "Cam kết kỳ tới trả đủ cả phần thiếu.", effects: [{ t: "flag", id: "bank-promise" }], result: "Chị Hạnh đưa biên bản cho ký. “Chị tin em. Nhưng trễ thêm lần nữa là quỹ không cho vay tiếp đâu.”" },
      { text: "Xin giãn lịch: mỗi kỳ trả ít hơn, trả lâu hơn.", effects: [{ t: "stretch" }, { t: "rep", n: -1 }], result: "Quỹ đồng ý giãn lịch theo đúng quy định, có tính thêm chút phí. Mỗi kỳ nhẹ hơn, nhưng mang nợ lâu hơn." },
    ],
  },

  // ------------------------------------------------------------ chuyện cũ ở công ty
  {
    id: "old-boss", title: "Sếp cũ đi ngang", who: "story/p_boss", name: "Anh Quân, sếp cũ",
    when: (c) => c.day >= 4, once: true, weight: 2,
    text: (c) => `Chiếc xe hơi dừng lại sát lề. Anh Quân, sếp cũ, hạ kính: “${c.name} hả? Bỏ phòng máy lạnh ra đứng đây thiệt hả em? Chỗ cũ anh vẫn để trống đó.”`,
    choices: [
      { text: "Cảm ơn anh, em quyết rồi. Anh uống thử ly cà phê em pha.", effects: [{ t: "rep", n: 2 }, { t: "flag", id: "boss-respect" }], result: "Anh Quân uống một ngụm, gật gù: “Được đó. Làm gì cũng làm cho tới nghen em.” Lần đầu tiên thấy sếp cười thật." },
      { text: "Nhờ anh giới thiệu quầy với mọi người trong công ty.", effects: [{ t: "mod", id: "office", rate: 1.1, days: 5, note: "Dân văn phòng cũ ghé ủng hộ" }, { t: "later", event: "colleague-order", days: 3 }], result: "“Để anh nhắn nhóm công ty.” Mấy hôm sau, toàn gương mặt quen ghé mua, vừa uống vừa hỏi han." },
      { text: "Dạ… anh cho em suy nghĩ thêm.", effects: [{ t: "flag", id: "boss-wait" }, { t: "later", event: "old-boss-2", days: 5 }], result: "Xe chạy đi rồi mà câu “chỗ cũ vẫn để trống” cứ lởn vởn trong đầu suốt buổi." },
    ],
  },
  {
    id: "old-boss-2", title: "Tin nhắn của sếp cũ", who: "story/p_boss", name: "Anh Quân, sếp cũ",
    text: () => "Anh Quân nhắn: “Thứ Hai này anh tuyển người mới. Em trả lời dứt khoát giúp anh nha.” Ngoài đường, khách quen vừa giơ tay chào.",
    choices: [
      { text: "Em ở lại với chiếc xe cà phê. Cảm ơn anh.", effects: [{ t: "rep", n: 3 }, { t: "flag", id: "boss-respect" }], result: "Bấm gửi xong thấy lòng nhẹ hẳn. Con đường này mình chọn, mình đi tới cùng." },
      { text: "Xin anh cho làm thêm vài việc tại nhà buổi tối.", effects: [{ t: "money", n: 300_000 }, { t: "mod", id: "tired", rate: 0.92, days: 3, note: "Thức khuya làm thêm, sáng dọn hàng chậm" }], result: "Anh Quân giao một mớ bảng tính, trả trước 300.000đ. Có thêm tiền, nhưng mấy sáng liền mắt cứ díp lại." },
    ],
  },
  {
    id: "colleague-order", title: "Đơn đặt cho cả phòng", who: "story/p_mate", name: "Chị Vy, đồng nghiệp cũ",
    when: (c) => c.day >= 6 && c.level >= 1, cooldown: 12,
    text: () => "Chị Vy, đồng nghiệp cũ, nhắn: “Sáng mai phòng chị họp sớm, em làm giúp 15 ly cà phê sữa giao tận nơi được không? Chị trả 400.000đ.” Muốn nhận thì sáng mai phải có sẵn ít nhất 300g cà phê hạt và 15 ly nhựa.",
    choices: [
      { text: "Nhận đơn. Sáng mai giao.", effects: [{ t: "later", event: "order-due", days: 1 }, { t: "flag", id: "order-taken" }], result: "“Tuyệt! Chị báo cả phòng rồi nha.” Tối nay nhớ kiểm kho: 300g cà phê hạt, 15 ly nhựa." },
      { text: "Từ chối khéo: em chưa đủ sức làm đơn lớn.", effects: [{ t: "rep", n: 1 }], result: "“Không sao, em nói thật vậy chị quý. Khi nào làm được nhắn chị.”" },
    ],
  },
  {
    id: "order-due", title: "Tới giờ giao đơn", who: "story/p_mate", name: "Chị Vy, đồng nghiệp cũ",
    text: (c) => (c.stock("beans") >= 300 && c.stock("cup") >= 15 ? "Sáu giờ sáng. Kho đủ đồ để làm đơn 15 ly cho phòng chị Vy." : "Sáu giờ sáng. Mở kho ra mới thấy không đủ đồ làm 15 ly: cần 300g cà phê hạt và 15 ly nhựa."),
    choices: [
      { text: "Pha đủ 15 ly, chạy đi giao.", need: (c) => (c.stock("beans") >= 300 && c.stock("cup") >= 15 ? null : "Kho không đủ 300g cà phê hạt và 15 ly nhựa"),
        effects: [{ t: "stock", id: "beans", n: -300 }, { t: "stock", id: "cup", n: -15 }, { t: "money", n: 400_000 }, { t: "rep", n: 3 }, { t: "skip", to: H(7, 30) }, { t: "mod", id: "office", rate: 1.08, days: 4, note: "Phòng chị Vy khen, rủ nhau ghé" }],
        result: "Cả phòng họp thơm mùi cà phê. Chị Vy chuyển khoản liền, còn chụp hình cái ly có tên quán gửi vô nhóm." },
      { text: "Gọi xin lỗi chị Vy, không giao được.", effects: [{ t: "rep", n: -3 }, { t: "mod", id: "office-bad", rate: 0.94, days: 3, note: "Lỡ hẹn đơn lớn, tiếng không hay" }], result: "Đầu dây im lặng một lúc. “Chị lỡ báo cả phòng rồi…” Nhận lời mà không làm được, tiếng xấu đi nhanh hơn mình tưởng." },
    ],
  },

  // ------------------------------------------------------------ chuyện ngoài phố
  {
    id: "rain-leak", title: "Mái bạt dột", who: "chars/portrait_chutu", name: "Chú Tư",
    when: (c) => rain(c) && c.canopy === 0, cooldown: 8, weight: 2,
    text: () => "Mưa từ khuya. Sáng ra tấm bạt cũ trên xe thủng một lỗ, nước nhỏ tong tong ngay chỗ khách đứng. Chú Tư đi ngang ngó lên: “Cái này không lo là ướt hết khách đó con.”",
    choices: [
      { text: "Mua miếng bạt vá tạm (50.000đ).", need: need(50_000), effects: [{ t: "money", n: -50_000 }], result: "Vá xong, nước hết nhỏ. Tạm ổn, nhưng muốn chắc thì phải nâng cấp mái che." },
      { text: "Nhờ Chú Tư dán giúp bằng keo vá xe.", need: (c) => (c.hearts("chutu") >= 1 ? null : "Chưa đủ thân với Chú Tư (cần 1 tim)"), effects: [{ t: "heart", who: "chutu", n: 6 }], result: "Chú Tư lấy miếng ruột xe cũ, dán hai phút là xong. “Hàng xóm với nhau, tiền bạc gì.”" },
      { text: "Kệ, lấy cái thau hứng tạm.", effects: [{ t: "mod", id: "leak", rate: 0.85, days: 2, note: "Mái dột, khách ngại đứng chờ" }], result: "Khách tới nhìn cái thau nước rồi nhìn nhau. Có người quay xe." },
    ],
  },
  {
    id: "flat-tire", title: "Bánh xe xẹp lép", who: "chars/portrait_chutu", name: "Chú Tư",
    when: (c) => c.cart === "old" && c.day >= 4, cooldown: 14,
    text: () => "Đẩy xe ra tới đầu hẻm thì nghe “xì” một tiếng. Bánh xe bên trái của chiếc xe cũ xẹp lép. Chú Tư đang mở tiệm, ngó qua.",
    choices: [
      { text: "Nhờ Chú Tư vá liền (30.000đ).", need: need(30_000), effects: [{ t: "money", n: -30_000 }, { t: "heart", who: "chutu", n: 4 }], result: "Mười phút sau bánh xe căng lại. Chú Tư còn nhỏ thêm mấy giọt nhớt vô trục: “Xe cũ phải chăm nó mới thương mình.”" },
      { text: "Tự bơm tạm rồi tính sau.", effects: [{ t: "skip", to: H(7, 30) }, { t: "later", event: "flat-tire", days: 3 }], result: "Loay hoay với cái bơm tay tới bảy rưỡi mới xong. Mà bánh xe vẫn xì nhè nhẹ…" },
    ],
  },
  {
    id: "power-cut", title: "Thông báo cúp điện", who: "story/p_totruong", name: "Bác Sáu tổ trưởng",
    when: (c) => c.day >= 5, cooldown: 12,
    text: () => "Bác Sáu tổ trưởng dân phố đi từng nhà phát giấy: Điện lực sửa đường dây, cả dãy phố cúp điện từ sáng tới trưa. Tiệm tạp hoá không làm đá được, đá viên trong xe chỉ còn chừng đó.",
    choices: [
      { text: "Chạy ra đầu chợ mua thêm đá (40.000đ).", need: need(40_000), effects: [{ t: "service", force: "dienluc", label: "Sửa đường dây điện", stay: 9 }, { t: "money", n: -40_000 }, { t: "stock", id: "ice", n: 60 }, { t: "mod", id: "power", rate: 1.1, days: 1, note: "Cả phố cúp điện, chỉ quầy mình có đồ mát" }], result: "Trời nóng, cả dãy phố không quạt không máy lạnh. Quầy mình có đá, khách kéo tới đông hẳn." },
      { text: "Bán tới đâu hay tới đó.", effects: [{ t: "service", force: "dienluc", label: "Sửa đường dây điện", stay: 9 }, { t: "mod", id: "power", rate: 0.9, days: 1, note: "Cúp điện, thiếu đá" }], result: "Tới giữa buổi là hết đá. Mấy vị khách quen đành hẹn bữa khác." },
    ],
  },
  {
    id: "rumor-good", title: "Được khen trên mạng", who: "chars/portrait_mai", name: "Mai",
    when: (c) => c.cups >= 15 && c.level >= 1, cooldown: 10, weight: 2,
    text: (c) => `Mai chìa điện thoại: “Coi nè, có bạn đăng hình ly cà phê của “${c.shop}” lên nhóm ăn uống của quận, cả trăm lượt thích!” Dưới bài có người hỏi địa chỉ.`,
    choices: [
      { text: "Vào cảm ơn và mời bạn đó quay lại, tặng một ly.", need: (c) => (c.stock("beans") >= 20 ? null : "Hết cà phê hạt để pha tặng"), effects: [{ t: "stock", id: "beans", n: -20 }, { t: "mod", id: "buzz", rate: 1.15, days: 3, note: "Được khen trên mạng" }, { t: "rep", n: 2 }], result: "Bạn ấy quay lại thật, còn dẫn theo cả nhóm. Ba hôm liền quầy đông chưa từng thấy." },
      { text: "Thả tim rồi lo bán tiếp.", effects: [{ t: "mod", id: "buzz", rate: 1.07, days: 2, note: "Được khen trên mạng" }], result: "Vài người tìm tới theo bài đăng. Cũng vui." },
    ],
  },
  {
    id: "rumor-bad", title: "Bị chê trên nhóm khu phố", who: "story/p_khachla", name: "Một vị khách",
    when: (c) => c.flag("_lost3"), cooldown: 7, weight: 3,
    text: (c) => `Có người viết trên nhóm khu phố: “Quầy “${c.shop}” bữa qua để khách đứng chờ cả buổi, bỏ về luôn.” Bên dưới vài người vô hỏi có thật không.`,
    choices: [
      { text: "Nhận lỗi công khai, hứa pha nhanh hơn.", effects: [{ t: "rep", n: 1 }, { t: "mod", id: "rumor", rate: 0.96, days: 1, note: "Bị chê chờ lâu" }], result: "Vài người vô khen: “Chủ quán biết nhận lỗi là hiếm đó.” Chuyện lắng xuống nhanh." },
      { text: "Mời vị khách đó quay lại, tặng một ly (25.000đ).", need: need(25_000), effects: [{ t: "money", n: -25_000 }, { t: "rep", n: 2 }], result: "Vị khách quay lại, uống xong sửa luôn bài viết: “Quán có tâm, bữa đó đông quá thôi.”" },
      { text: "Im lặng, coi như không thấy.", effects: [{ t: "mod", id: "rumor", rate: 0.88, days: 3, note: "Bị chê chờ lâu, không ai lên tiếng" }, { t: "rep", n: -1 }], result: "Không ai trả lời, người ta tự hiểu là thật. Mấy hôm sau khách thưa hẳn." },
    ],
  },
  {
    id: "found-wallet", title: "Chiếc ví bỏ quên", who: "story/p_khachla", name: "Vị khách vội",
    when: (c) => c.day >= 4, once: true,
    text: () => "Dọn bàn thì thấy một chiếc ví nâu nằm dưới ghế. Bên trong có giấy tờ và kha khá tiền. Chắc của vị khách vội vàng lúc chiều qua.",
    choices: [
      { text: "Mang ra Công an phường nhờ trả lại cho người mất.", effects: [{ t: "rep", n: 3 }, { t: "skip", to: H(7) }, { t: "later", event: "wallet-thanks", days: 2 }], result: "Anh công an trực ban lập biên bản nhận ví, ghi tên người nộp. “Cảm ơn em, có giấy tờ bên trong nên sẽ liên hệ được chủ.”" },
      { text: "Cất kỹ ở quầy, chờ khách quay lại.", effects: [{ t: "later", event: "wallet-thanks", days: 1 }, { t: "flag", id: "wallet-kept" }], result: "Chiếc ví nằm trong hộc xe, bọc trong túi ni lông. Cả ngày cứ ngóng xem ai quay lại tìm." },
      { text: "Để đó đã, bán hàng xong rồi tính.", effects: [{ t: "flag", id: "wallet-late" }, { t: "later", event: "wallet-thanks", days: 3 }], result: "Khách đông, rồi quên bẵng. Chiếc ví nằm lăn lóc dưới ghế thêm mấy ngày." },
    ],
  },
  {
    id: "wallet-thanks", title: "Chủ chiếc ví", who: "story/p_khachla", name: "Anh Tín",
    text: (c) => (c.flag("wallet-late") ? "Một anh hớt hải chạy tới: “Em ơi, anh rớt cái ví ở đây ba bữa trước, tìm khắp nơi rồi!” Chiếc ví vẫn nằm dưới ghế, lấm bụi. Anh cầm lên, nhìn mình hơi lạ." : "Một anh ghé quầy, tay cầm chiếc ví nâu: “Anh là Tín, chủ cái ví. Nhờ em mà anh khỏi phải làm lại cả mớ giấy tờ.”"),
    choices: [
      { text: "Dạ, của anh thì trả anh thôi ạ.", effects: [{ t: "rep", n: 2 }, { t: "mod", id: "honest", rate: 1.08, days: 4, note: "Tiếng thật thà lan ra" }], result: "Anh Tín kể chuyện cho cả công ty. Mấy hôm sau, nhiều người lạ ghé mua, nói: “Nghe kể quán này thật thà.”" },
      { text: "Xin lỗi vì đã không lo liệu sớm hơn.", need: (c) => (c.flag("wallet-late") ? null : "Mình đã lo liệu đàng hoàng rồi"), effects: [{ t: "rep", n: -1 }], result: "Anh Tín gật đầu, đếm lại tiền, không thiếu đồng nào. “Lần sau thấy thì báo liền giúp nha em.” Ngượng thật." },
    ],
  },
  {
    id: "noise", title: "Bà con góp ý", who: "story/p_totruong", name: "Bác Sáu tổ trưởng",
    when: (c) => c.day >= 7 && c.cups >= 12, cooldown: 14,
    text: () => "Bác Sáu tổ trưởng ghé quầy, nói nhỏ nhẹ: “Tối qua khách của con ngồi nói cười hơi lớn, mấy nhà có con nhỏ có ý kiến. Bác nhắc trước để con liệu, chớ để bà con làm đơn thì phiền.”",
    choices: [
      { text: "Làm tấm bảng “Sau 21 giờ xin nói nhỏ” (30.000đ).", need: need(30_000), effects: [{ t: "money", n: -30_000 }, { t: "rep", n: 2 }, { t: "flag", id: "quiet-sign" }], result: "Tấm bảng nhỏ treo lên, khách đọc xong tự hạ giọng. Bác Sáu đi ngang gật đầu hài lòng." },
      { text: "Dạ, con sẽ nhắc khách.", effects: [{ t: "later", event: "noise-2", days: 4 }], result: "Bác Sáu cười: “Ờ, bác tin con.” Lời nói miệng thì dễ quên, nhất là lúc đông khách." },
    ],
  },
  {
    id: "noise-2", title: "Tổ dân phố họp", who: "story/p_totruong", name: "Bác Sáu tổ trưởng",
    text: (c) => (c.flag("quiet-sign") ? "Bác Sáu ghé báo: “Họp tổ tối qua, bà con khen quầy con biết giữ ý.”" : "Bác Sáu ghé, mặt nghiêm hơn lần trước: “Tối qua lại ồn. Họp tổ có người nêu tên quầy con. Bác phải ghi vào biên bản họp.”"),
    choices: [
      { text: "Dạ con cảm ơn bác.", need: (c) => (c.flag("quiet-sign") ? null : "Chưa làm gì để giữ yên tĩnh"), effects: [{ t: "rep", n: 2 }], result: "Sống giữa bà con, được lòng bà con là có tất cả." },
      { text: "Xin lỗi bà con, từ nay dọn ghế sớm lúc 21 giờ.", effects: [{ t: "rep", n: -2 }, { t: "mod", id: "noise", rate: 0.95, days: 3, note: "Dọn ghế sớm để giữ yên tĩnh" }, { t: "flag", id: "quiet-sign" }], result: "Mất chút khách buổi tối, mất chút uy tín. Nhưng giữ được tình làng nghĩa xóm." },
    ],
  },
  {
    id: "sick", title: "Sáng nay ê ẩm", art: "story/room",
    when: (c) => c.day >= 6 && (rain(c) || c.cups >= 25), cooldown: 12,
    text: () => "Chuông báo thức reo mà người nặng như đeo đá. Hôm qua dầm mưa dọn hàng, sáng nay cổ họng rát, đầu ong ong.",
    choices: [
      { text: "Mua thuốc cảm, ăn tô cháo rồi mới ra quầy (40.000đ).", need: need(40_000), effects: [{ t: "money", n: -40_000 }, { t: "skip", to: H(8) }], result: "Tám giờ mới mở quầy, trễ một chút nhưng người tỉnh táo hẳn. Sức khoẻ là vốn." },
      { text: "Nghỉ hẳn buổi sáng.", effects: [{ t: "skip", to: H(11) }], result: "Ngủ thêm một giấc tới gần trưa. Mất buổi sáng, bù lại người khoẻ lại." },
      { text: "Cố ra bán cho đủ ngày.", effects: [{ t: "mod", id: "sick", rate: 0.9, days: 2, note: "Cố bán lúc đang mệt, pha chậm" }], result: "Vừa pha vừa sụt sịt, khách nhìn cũng ái ngại. Bệnh kéo dài thêm hai ngày." },
    ],
  },
  {
    id: "price-up", title: "Mối hàng báo tin", who: "chars/portrait_coba", name: "Cô Ba",
    when: (c) => c.day >= 8, cooldown: 14,
    text: () => "Cô Ba vẫy lại: “Con ơi, mối báo tuần sau sữa đặc lên giá. Cô còn mấy lon giá cũ, lấy thì cô để dành cho.”",
    choices: [
      { text: "Lấy liền 3 lon giá cũ (80.000đ).", need: need(80_000), effects: [{ t: "money", n: -80_000 }, { t: "stock", id: "condensed", n: 1140 }, { t: "heart", who: "coba", n: 3 }], result: "Ba lon sữa đặc nằm gọn trong xe. Cô Ba cười: “Buôn bán là phải nhanh tay vậy đó.”" },
      { text: "Cảm ơn cô, con còn đủ dùng.", effects: [], result: "“Ờ, khi nào cần thì nói cô.” Cô Ba quay vô xếp hàng tiếp." },
    ],
  },
  {
    id: "students", title: "Xin ngồi học nhờ", who: "chars/portrait_lan", name: "Lan",
    when: (c) => c.day >= 5 && c.weekday <= 5, cooldown: 12,
    text: () => "Lan và Nam ôm cặp đứng xớ rớ: “Anh chị ơi, nhà tụi em đang sửa, ồn quá. Tụi em ngồi học ở ghế quầy mình giờ vắng khách được không ạ? Tụi em không có tiền mua nước đâu…”",
    choices: [
      { text: "Ngồi đi, có gì đâu.", effects: [{ t: "heart", who: "lan", n: 6 }, { t: "heart", who: "nam", n: 6 }, { t: "mod", id: "students", rate: 1.05, days: 3, note: "Quầy có tụi nhỏ ngồi học, vui hẳn" }], result: "Hai đứa ngồi học ngoan, người qua đường thấy quầy có khách lại ghé vô. Cô giáo tụi nó cũng tới mua ủng hộ." },
      { text: "Ngồi được, nhưng giờ đông thì nhường ghế nha.", effects: [{ t: "heart", who: "lan", n: 3 }, { t: "heart", who: "nam", n: 3 }], result: "“Dạ tụi em biết rồi ạ!” Tới giờ tan tầm, hai đứa tự dọn cặp đứng dậy." },
      { text: "Ghế để dành cho khách, không được đâu.", effects: [{ t: "rep", n: -1 }], result: "Hai đứa lí nhí cảm ơn rồi đi. Cô Ba bên kia đường nhìn theo, lắc đầu nhẹ." },
    ],
  },
  {
    id: "scrap", title: "Cô đồng nát", who: "chars/portrait_dongnat", name: "Cô Út đồng nát",
    when: (c) => c.day >= 4 && c.cups >= 8, cooldown: 12,
    text: () => "Cô Út đẩy chiếc xe ba gác ngang quầy: “Con ơi, vỏ lon, bìa các tông con có bỏ thì cho cô xin. Cô gom về bán ve chai.”",
    choices: [
      { text: "Gom hết vỏ lon sữa cho cô, mời cô ly trà đá.", effects: [{ t: "rep", n: 2 }, { t: "flag", id: "scrap-friend" }], result: "Cô Út uống cạn ly trà: “Cả ngày nay mới có người mời nước.” Từ đó ngày nào cô cũng ghé gom rác giúp, quầy sạch hẳn." },
      { text: "Cho cô mớ bìa các tông.", effects: [{ t: "rep", n: 1 }], result: "Cô Út cảm ơn, xếp bìa gọn lên xe rồi đi tiếp." },
    ],
  },

  // ------------------------------------------------------------ theo lý do nghỉ việc
  {
    id: "m-freedom", title: "Bạn cũ rủ đi chơi", who: "story/p_mate", name: "Nhóm bạn cũ",
    when: (c) => c.motive === "freedom" && c.day >= 6 && c.weekday >= 2 && c.weekday <= 4, once: true, weight: 2,
    text: () => "Nhóm bạn cũ nhắn: “Giờ tự làm chủ rồi, sáng mai đi cà phê sáng với tụi này một bữa đi! Hay làm chủ rồi còn bận hơn hồi đi làm?”",
    choices: [
      { text: "Đi chứ! Bỏ việc là để có những buổi như vầy.", effects: [{ t: "skip", to: H(10) }, { t: "mod", id: "friends", rate: 1.08, days: 3, note: "Bạn bè kéo tới ủng hộ" }], result: "Một buổi sáng cười đã đời. Mười giờ mới mở quầy, nhưng tụi bạn kéo cả nhóm qua mua ủng hộ mấy hôm liền." },
      { text: "Rủ tụi nó ra quầy mình ngồi luôn.", effects: [{ t: "mod", id: "friends", rate: 1.05, days: 2, note: "Bạn bè ghé quầy" }, { t: "rep", n: 1 }], result: "Vừa pha vừa tám. Tự do không phải là nghỉ bán, mà là được chọn cách mình làm." },
      { text: "Từ chối, phải bán cho kịp tiền trọ.", effects: [], result: "“Ờ, làm chủ mà cũng bị deadline dí ha.” Câu đùa của tụi nó cứ lẩn quẩn trong đầu." },
    ],
  },
  {
    id: "m-dream", title: "Vị khách sành cà phê", who: "chars/portrait_ongbay", name: "Ông Bảy",
    when: (c) => c.motive === "dream" && c.day >= 6, once: true, weight: 2,
    text: () => "Ông Bảy nhấp một ngụm, chép miệng: “Pha có tay đó. Nhưng hạt rang hơi non. Hồi trẻ ông rang cà phê bằng chảo gang, thêm chút bơ… Cháu muốn nghe không?”",
    choices: [
      { text: "Dạ ông chỉ con với, con ghi lại liền.", effects: [{ t: "rep", n: 3 }, { t: "mod", id: "roast", rate: 1.08, days: 4, note: "Cà phê thơm hơn nhờ mẹo của ông Bảy" }, { t: "flag", id: "roast-tip" }], result: "Ngồi nghe ông kể cả buổi. Hôm sau thử rang theo, cả con phố thơm lừng." },
      { text: "Dạ, con cảm ơn ông, để bữa khác ạ.", effects: [], result: "Ông Bảy gật gù uống hết ly rồi chống gậy đi. Tiếc là hôm đó đông khách quá." },
    ],
  },
  {
    id: "m-family", title: "Việc nhà", art: "story/room",
    when: (c) => c.motive === "family" && c.day >= 6, once: true, weight: 2,
    text: () => "Mẹ gọi lúc năm giờ sáng: ba trở trời đau lưng, cần người chở đi khám ở trạm y tế. Ra bán gần nhà là để lo được những lúc như vầy.",
    choices: [
      { text: "Chở ba đi khám rồi mới ra quầy.", effects: [{ t: "skip", to: H(10) }, { t: "rep", n: 2 }, { t: "flag", id: "family-first" }], result: "Bác sĩ ở trạm khám kỹ, dặn nghỉ ngơi vài hôm là ổn. Mười giờ mới mở quầy, mà lòng nhẹ tênh." },
      { text: "Nhờ Chú Tư chở ba giúp, mình ra bán.", need: (c) => (c.hearts("chutu") >= 1 ? null : "Chưa đủ thân với Chú Tư (cần 1 tim)"), effects: [{ t: "heart", who: "chutu", n: 4 }, { t: "money", n: -50_000 }], result: "Chú Tư gật đầu cái rụp. Mình gửi chú 50.000đ tiền xăng, chú không lấy, phải nhét vô túi áo." },
    ],
  },
  // ------------------------------------------------------------ giữa buổi bán (Phase 32)
  {
    id: "tourists", title: "Đoàn khách hỏi đường", who: "chars/portrait_kh_dl1", name: "Khách du lịch", slot: "day",
    when: (c) => c.day >= 3 && !["lightRain", "heavyRain"].includes(c.kind), cooldown: 9,
    text: () => "Một nhóm khách du lịch đứng xớ rớ trước quầy, tay cầm bản đồ: họ lạc đường tới bờ sông. Hàng khách đang chờ thì cũng đang dài.",
    choices: [
      { text: "Chỉ đường tận tình, vẽ luôn lên bản đồ cho họ.", effects: [{ t: "mod", id: "tour", rate: 1, tip: 1.5, days: 2, note: "Khách du lịch truyền tai nhau quầy dễ mến" }, { t: "rep", n: 1 }], result: "Cả nhóm cảm ơn rối rít, mua mỗi người một ly mang đi. Hôm sau nhiều khách lạ ghé, ai cũng để lại tiền thừa." },
      { text: "Chỉ nhanh một câu rồi quay lại pha.", effects: [], result: "Họ gật đầu đi tiếp. Hàng khách không phải chờ thêm phút nào." },
    ],
  },
  {
    id: "bean-price", title: "Cà phê hạt lên giá", who: "chars/portrait_coba", name: "Cô Ba",
    when: (c) => c.day >= 9, cooldown: 16,
    text: () => "Cô Ba báo tin không vui: “Trên rẫy mất mùa, mối hàng nào cũng tăng giá. Từ hôm nay nguyên liệu cô phải bán nhích lên chừng một phần mười, được năm bữa nữa mới về giá cũ.”",
    choices: [
      { text: "Dạ, con mua như thường thôi.", effects: [{ t: "mod", id: "cost", rate: 1, cost: 1.12, days: 5, note: "Mối hàng tăng giá" }], result: "Buôn bán có lúc lên lúc xuống. Mấy ngày này tính toán mua vừa đủ dùng." },
      { text: "Sáng sớm chạy ra chợ đầu mối lấy hàng giá gốc.", effects: [{ t: "mod", id: "cost", rate: 1, cost: 0.94, days: 5, note: "Lấy hàng tận chợ đầu mối" }, { t: "skip", to: H(7, 30) }], result: "Dậy từ bốn giờ, chở hàng về tới nơi đã bảy rưỡi. Cực, nhưng năm ngày tới giá nhập còn rẻ hơn thường lệ." },
    ],
  },
  {
    id: "law-coba", title: "Thùng hàng của Cô Ba", who: "chars/portrait_coba", name: "Cô Ba", slot: "day",
    when: (c) => c.day >= 3, cooldown: 10, weight: 2,
    text: () => "Xe hàng vừa giao tới, Cô Ba bày thùng mì, thùng nước ngọt tràn hết ra vỉa hè, người đi bộ phải bước xuống lòng đường. Đầu phố, anh trật tự đô thị đang đi tới.",
    choices: [
      { text: "Chạy qua phụ cô khuân hết vô trong.", effects: [{ t: "heart", who: "coba", n: 8 }, { t: "rep", n: 1 }], result: "Hai cô cháu khuân vừa kịp. Anh trật tự đi ngang gật đầu chào. Cô Ba dúi cho bịch kẹo: “May có con.”" },
      { text: "Đang đông khách, đành đứng nhìn.", effects: [{ t: "law", who: "coba", kind: "sidewalk" }], result: "Anh trật tự dừng lại trước tiệm tạp hoá, rút sổ ra. Quen biết cả phố, nhưng lỗi nào thì xử lý theo lỗi đó." },
      { text: "Ra nói đỡ giùm cô với anh trật tự.", effects: [{ t: "law", who: "coba", kind: "sidewalk" }, { t: "heart", who: "coba", n: 3 }], result: "Anh trật tự nghe hết rồi ôn tồn: “Tôi hiểu, nhưng ai tôi cũng làm như nhau, hôm qua tôi vừa lập biên bản một anh đi xe hơi đó.” Cô Ba thì vẫn cảm ơn vì mình đã lên tiếng." },
    ],
  },
  {
    id: "law-quan", title: "Xe hơi trước quầy", who: "story/p_boss", name: "Anh Quân, sếp cũ", slot: "day",
    when: (c) => c.day >= 5 && c.flag("boss-respect"), cooldown: 12,
    text: () => "Chiếc xe hơi của anh Quân tấp ngay vạch cấm đậu trước quầy. Anh hạ kính: “Cho anh hai ly mang đi, nhanh nha, anh đậu tạm một chút thôi.” Cuối phố, chú cảnh sát giao thông đang nhìn về phía này.",
    choices: [
      { text: "Nhờ anh dời xe qua chỗ được đậu, em mang ra tận nơi.", effects: [{ t: "rep", n: 1 }, { t: "money", n: 50_000 }], result: "Anh Quân cười: “Ờ, em nói đúng.” Xe dời đi mười mét, mình mang hai ly ra tận cửa xe. Anh trả tiền, khỏi thối." },
      { text: "Pha thật nhanh cho anh đi.", effects: [{ t: "law", who: "quan", kind: "park" }, { t: "money", n: 50_000 }], result: "Chưa kịp đậy nắp ly thì chú cảnh sát giao thông đã tới bên cửa xe. Giám đốc hay ai thì cũng mời xuất trình giấy tờ như nhau." },
    ],
  },
  {
    id: "law-me", title: "Xe khách tràn xuống đường", who: "chars/portrait_csgt", name: "Cảnh sát giao thông", slot: "day",
    when: (c) => c.day >= 4 && c.cups >= 10, cooldown: 8, weight: 2,
    text: () => "Giờ đông, khách dựng xe máy tràn từ vỉa hè xuống cả lòng đường trước quầy. Chú cảnh sát giao thông đi bộ lại: “Xe của khách quầy mình phải không em? Em sắp xếp lại giúp, kẻo cản đường xe buýt.”",
    choices: [
      { text: "Dạ, em ra xếp xe lại liền.", effects: [{ t: "rep", n: 1 }], result: "Mất năm phút xếp xe thành hàng trong vạch. Chú cảnh sát gật đầu: “Vậy là được, cảm ơn em.”" },
      { text: "Xin chú thông cảm, em đang dở tay pha.", effects: [{ t: "law", who: "player", kind: "park" }], result: "“Tôi nhắc rồi, giờ tôi phải làm đúng quy định.” Chú mở sổ. Chủ quầy hay ai cũng vậy thôi." },
    ],
  },
  {
    id: "law-ask", title: "Chú Tư nhờ nói giúp", who: "chars/portrait_chutu", name: "Chú Tư",
    when: (c) => c.flag("chutu-fined"), once: true, weight: 4,
    text: () => "Chú Tư gãi đầu: “Hôm qua chú để mấy chiếc xe sửa dở tràn ra vỉa hè, bị lập biên bản. Con hay bán cà phê cho mấy anh trật tự, con nói giúp chú một tiếng cho họ bỏ qua được không?”",
    choices: [
      { text: "Con không xin vậy được đâu chú. Để con phụ chú kê lại chỗ sửa xe.", effects: [{ t: "heart", who: "chutu", n: 6 }, { t: "rep", n: 2 }, { t: "skip", to: H(7) }], result: "Hai chú cháu kê lại giá đồ, kẻ vạch phấn chừa lối đi. Chú Tư cười: “Ờ, làm đúng thì khỏi phải xin ai.”" },
      { text: "Xin lỗi chú, chuyện này con không giúp được.", effects: [{ t: "rep", n: 1 }], result: "Chú Tư thở dài rồi cũng gật: “Thôi, chú sai thì chú chịu.” Lát sau chú vẫn qua mua ly cà phê như mọi ngày." },
    ],
  },
  // ------------------------------------------------------------ các lực lượng làm việc trên phố (Phase 33)
  {
    id: "faint", title: "Có người xây xẩm", who: "chars/portrait_ongbay", name: "Ông Bảy", slot: "day",
    when: (c) => c.day >= 4 && c.kind === "sunny", cooldown: 14, weight: 2,
    text: () => "Giữa trưa nắng gắt, ông Bảy đang đi ngang quầy thì lảo đảo, vịn vào thành xe rồi ngồi thụp xuống, mặt tái nhợt. Khách xung quanh nhốn nháo.",
    choices: [
      { text: "Gọi 115, dìu ông vào bóng mát, quạt cho ông.", effects: [{ t: "service", force: "yte", label: "Cấp cứu người say nắng", stay: 7, patient: "ongbay" }, { t: "rep", n: 3 }, { t: "mod", id: "kind", rate: 1.06, days: 3, note: "Bà con nhớ ơn quầy cứu người" }], result: "Xe cứu thương tới sau vài phút. Chị y tá đo huyết áp, cho ông uống nước rồi đưa về trạm theo dõi. “May có cháu gọi sớm.”" },
      { text: "Pha ly nước đường cho ông rồi gọi người nhà.", effects: [{ t: "stock", id: "sugar", n: -20 }, { t: "rep", n: 2 }], result: "Uống hết ly nước, ông Bảy đỡ dần. Con gái ông chạy ra đón, cảm ơn mãi. Lần sau thấy nặng hơn thì phải gọi 115 ngay." },
      { text: "Nhờ khách đỡ ông, mình đang dở tay.", effects: [{ t: "service", force: "yte", label: "Cấp cứu người say nắng", stay: 7, patient: "ongbay" }, { t: "rep", n: -1 }], result: "Một vị khách gọi 115 giúp. Xe cứu thương tới đưa ông đi. Mấy người đứng quanh nhìn mình, không ai nói gì." },
    ],
  },
  {
    id: "smoke", title: "Khói ở cột điện", who: "chars/portrait_chutu", name: "Chú Tư",
    when: (c) => c.day >= 6, cooldown: 20,
    text: () => "Chú Tư la lớn: “Cháy! Hộp điện trên cột trước tiệm chú bốc khói kìa!” Khói xám cuộn lên từ mớ dây điện, có mùi nhựa khét.",
    choices: [
      { text: "Gọi 114 ngay, bảo mọi người tránh xa cột điện.", effects: [{ t: "service", force: "pccc", label: "Dập đám cháy ở hộp điện", stay: 8, fx: "smoke" }, { t: "rep", n: 3 }, { t: "later", event: "smoke-after", days: 1 }], result: "Xe chữa cháy hú còi tới nơi. Các anh lính cứu hoả cắt điện, dập khói gọn trong vài phút. “Gọi sớm vậy là đúng. Cháy điện tuyệt đối không tạt nước.”" },
      { text: "Chạy đi tìm bình chữa cháy của tiệm tạp hoá.", effects: [{ t: "service", force: "pccc", label: "Dập đám cháy ở hộp điện", stay: 8, fx: "smoke" }, { t: "heart", who: "coba", n: 4 }, { t: "later", event: "smoke-after", days: 1 }, { t: "skip", to: H(7) }], result: "Cô Ba đưa bình, mình xịt được vài hơi thì khói bớt. Cô Ba đã kịp gọi 114; xe chữa cháy tới xử lý nốt và kiểm tra lại cả cột." },
    ],
  },
  {
    id: "smoke-after", title: "Điện lực tới sửa", who: "chars/portrait_dienluc", name: "Thợ điện lực",
    text: () => "Sáng nay xe thang của Điện lực đậu ngay dưới cột điện hôm qua. Anh thợ gọi vọng xuống: “Tụi anh thay hộp điện mới, chừng một tiếng là có điện lại. Quầy em chịu khó nha!”",
    choices: [
      { text: "Mang lên mời các anh mấy ly trà đá.", need: (c) => (c.stock("tea") >= 20 ? null : "Hết trà để pha"), effects: [{ t: "stock", id: "tea", n: -20 }, { t: "service", force: "dienluc", label: "Thay hộp điện", stay: 9 }, { t: "rep", n: 2 }], result: "Mấy anh thợ uống trà, làm nhanh hơn cả hẹn. Trước khi đi còn buộc gọn lại mớ dây lòng thòng trước quầy mình." },
      { text: "Dạ, em chờ được.", effects: [{ t: "service", force: "dienluc", label: "Thay hộp điện", stay: 9 }, { t: "mod", id: "power", rate: 0.92, days: 1, note: "Mất điện buổi sáng để sửa cột" }], result: "Một tiếng không điện, mấy món đá xay đành báo hết. Bù lại từ nay cột điện trước quầy an toàn hẳn." },
    ],
  },
  {
    id: "law-qltt", title: "Quản lý thị trường kiểm tra", who: "chars/portrait_qltt", name: "Quản lý thị trường",
    text: (c) => `Chiếc xe công vụ dừng trước quầy. Anh cán bộ quản lý thị trường chào rồi nói: “Hôm nay đội kiểm tra các điểm bán trên phố Hiên Nhà. Em cho anh xem bảng giá của “${c.shop}” và sổ ghi nhập hàng.”`,
    choices: [
      { text: "Dạ, bảng giá em treo đây, sổ nhập hàng em ghi mỗi ngày.", effects: [{ t: "rep", n: 2 }], result: "Anh đối chiếu giá trên bảng với giá mình đang bán, lật vài trang sổ rồi gật đầu: “Rõ ràng, đầy đủ. Cảm ơn em.” Hôm qua anh cũng kiểm tra tiệm Cô Ba y như vậy." },
      { text: "Bảng giá em có, còn sổ nhập hàng thì em chưa ghi…", effects: [{ t: "law", who: "player", kind: "price" }, { t: "flag", id: "ledger-todo" }], result: "“Bán hàng thì phải cho khách biết giá và mình biết hàng từ đâu ra.” Anh ghi vào biên bản kiểm tra, đúng như với mọi tiệm khác trên phố." },
    ],
  },
  // Phase 47: thời tiết lớn — hàng xóm giúp nhau (chỉ tới theo hẹn, do bản tin thời tiết gọi)
  {
    id: "bao-coba", title: "Gió giật bung mái tôn", who: "chars/portrait_coba", name: "Cô Ba", slot: "day",
    text: () => "Gió giật từng cơn. Một góc mái tôn trước tạp hoá Cô Ba bung ra, đập rầm rầm, thùng mì bên dưới bắt đầu ướt. Cô Ba một mình kéo không nổi.",
    choices: [
      { text: "Chạy qua phụ Cô Ba chằng lại mái, khiêng hàng vào.", effects: [{ t: "heart", who: "coba", n: 8 }, { t: "rep", n: 2 }], result: "Hai cô cháu ướt như chuột lột, nhưng mái đã chằng chắc, hàng khô ráo. Cô Ba dúi vào tay gói mứt gừng: “Có hàng xóm vậy là quý lắm con.”" },
      { text: "Gọi Chú Tư với mấy anh xe ôm cùng qua phụ.", effects: [{ t: "heart", who: "coba", n: 5 }, { t: "heart", who: "chutu", n: 3 }, { t: "rep", n: 1 }], result: "Mỗi người một tay, mười phút là xong. Cả đám đứng trú dưới mái che của quán, cười nói rôm rả." },
      { text: "Giữ quầy mình trước đã, gió lớn quá.", effects: [], result: "Bạn lo giữ quầy. Lát sau Cô Ba cũng tự xoay xở được, nhưng mấy thùng mì ướt hết." },
    ],
  },
  {
    id: "ngap-chutu", title: "Xe chết máy giữa đường ngập", who: "chars/portrait_chutu", name: "Chú Tư", slot: "day",
    text: () => "Nước ngập tới mắt cá. Xe máy chết máy nằm la liệt, ai cũng dắt bộ. Chú Tư xắn quần đứng trước tiệm sửa xe: “Con ơi, phụ chú đẩy mấy chiếc xe vô lề, rồi pha giùm chú bình trà nóng cho bà con nha!”",
    choices: [
      { text: "Phụ đẩy xe, pha bình trà nóng mời mọi người.", need: (c) => (c.stock("tea") >= 10 ? null : "Không đủ trà (cần 10 g)"), effects: [{ t: "stock", id: "tea", n: -10 }, { t: "heart", who: "chutu", n: 6 }, { t: "rep", n: 3 }, { t: "mod", id: "ngap-tra", rate: 1.06, days: 2, note: "Người ta còn nhắc bình trà nóng hôm ngập" }], result: "Người dắt xe ngang qua được ly trà nóng, ai cũng cảm ơn. Chú Tư sửa xe miễn phí cho mấy đứa học sinh." },
      { text: "Phụ đẩy xe thôi, quán còn phải lo hàng.", effects: [{ t: "heart", who: "chutu", n: 4 }, { t: "rep", n: 1 }], result: "Bạn lội nước đẩy xe một lúc rồi về lo quầy. Chú Tư gật gù: “Được rồi, cảm ơn con.”" },
      { text: "Xin lỗi chú, con bận quá.", effects: [], result: "Chú Tư cười xoà rồi quay đi đẩy xe một mình." },
    ],
  },
  {
    id: "nong-tra-da", title: "Trưa nắng như đổ lửa", who: "chars/portrait_kh_ship1", name: "Anh shipper", slot: "day",
    text: () => "Giữa trưa nắng gắt. Mấy anh shipper, cô bán vé số, chú xe ôm đứng nép dưới bóng cây, mồ hôi ướt lưng áo. Có người hỏi quán có ly nước lọc không.",
    choices: [
      { text: "Đặt bình trà đá miễn phí trước quầy.", need: (c) => (c.stock("ice") >= 20 && c.stock("tea") >= 8 ? null : "Không đủ đá, trà (cần 20 viên đá, 8 g trà)"), effects: [{ t: "stock", id: "ice", n: -20 }, { t: "stock", id: "tea", n: -8 }, { t: "rep", n: 3 }, { t: "mod", id: "tra-da", rate: 1.08, days: 3, note: "Ai đi ngang cũng nhớ bình trà đá của quán" }], result: "Bình trà đá vơi rồi lại đầy. Người uống xong ghé mua thêm ly cà phê, có anh còn để lại lời khen trên ứng dụng." },
      { text: "Mời mấy người đang đứng đó mỗi người một ly nước.", need: (c) => (c.stock("ice") >= 8 ? null : "Không đủ đá (cần 8 viên)"), effects: [{ t: "stock", id: "ice", n: -8 }, { t: "rep", n: 1 }], result: "Mấy người cảm ơn rối rít rồi lại lên đường." },
      { text: "Thôi, đá còn để bán.", effects: [], result: "Bạn giữ đá để bán. Trưa nay nóng quá, ai cũng mệt." },
    ],
  },
  // Phase 34: chuyện với những người có vai trò
  ...ROLE_EVENTS,
  // Phase 56: quán đối diện
  ...RIVAL_EVENTS,
  // Phase 57: chương 2 của câu chuyện
  ...CHAPTER2_EVENTS,
  // Phase 59: phố đổi thay theo năm tháng
  ...GROWTH_EVENTS,
];
