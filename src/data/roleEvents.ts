import type { Ctx, EventDef } from "../core/Events";

/**
 * Chuyện với những người có vai trò (Phase 34): chủ trọ, đối thủ, mối hàng, Quỹ tín dụng, sếp cũ và đồng nghiệp cũ.
 * Cách cư xử làm đổi mức tin cậy; mức tin cậy tác động lâu dài tới tiền trọ, lượng khách, giá nhập, phí vay, tiền tip.
 * Đời thường, sòng phẳng: không đút lót, không doạ nạt, không nói xấu mà được lợi.
 */
const need = (n: number) => (c: Ctx) => (c.money < n ? "Chưa đủ tiền" : null);
const has = (id: string, n: number, name: string) => (c: Ctx) => (c.stock(id) < n ? `Cần ${n} ${name} trong kho` : null);
const H = (h: number, m = 0) => h * 60 + m;
const BATAM = { who: "story/p_batam", name: "Bà Tám chủ trọ" }, KHOA = { who: "story/p_khoa", name: "Anh Khoa, xe cà phê đầu phố" }, HAI = { who: "story/p_hai", name: "Cô Hai mối hàng" };
const HANH = { who: "story/p_hanh", name: "Chị Hạnh, Quỹ tín dụng phường" }, QUAN = { who: "story/p_boss", name: "Anh Quân, sếp cũ" }, VY = { who: "story/p_mate", name: "Chị Vy, đồng nghiệp cũ" };

export const ROLE_EVENTS: EventDef[] = [
  // ------------------------------------------------------------------ Bà Tám chủ trọ
  {
    id: "role-landlord-gate", title: "Cái cổng sân trọ", ...BATAM, cooldown: 21, weight: 1.2,
    when: (c) => c.day >= 6 && c.arrears === 0,
    text: (c) => `Bà Tám đứng loay hoay bên cái cổng sắt xệ bản lề. “${c.name} ơi, cái cổng này sáng nào con đẩy xe ra cũng kẹt đó. Bà tính kêu thợ, mà cả dãy hùn mỗi phòng một ít.”`,
    choices: [
      { text: "Để con sửa giúp bà sáng nay.", effects: [{ t: "role", who: "landlord", n: 1 }, { t: "skip", to: H(7, 30) }], result: "Siết lại mấy con ốc, tra chút dầu là cổng êm ru. Bà Tám cười: “Có đứa siêng trong dãy, bà đỡ lo.” Bảy rưỡi mới đẩy xe ra tới quầy." },
      { text: "Con hùn 50.000đ kêu thợ.", need: need(50_000), effects: [{ t: "money", n: -50_000 }, { t: "role", who: "landlord", n: 1 }], result: "Bà Tám ghi tên bạn đầu tiên trong tờ giấy hùn tiền: “Vậy là biết điều.”" },
      { text: "Con kẹt quá, bà cho con khỏi hùn nghen.", effects: [{ t: "role", who: "landlord", n: -1 }], result: "Bà Tám không nói gì, chỉ gật. Cái cổng vẫn kẹt, và bà nhớ ai là người sáng nào cũng đẩy xe qua nó." },
    ],
  },
  {
    id: "role-landlord-talk", title: "Bà Tám tính lại tiền trọ", ...BATAM, cooldown: 28,
    when: (c) => c.trust("landlord") <= 1,
    text: () => "“Bà nói thiệt.” Bà Tám đặt cuốn sổ lên bàn. “Mấy lần hẹn rồi lỡ, bà phải tính thêm cho con chút đỉnh, coi như tiền bà lo trước điện nước. Chừng nào con đều đặn lại thì bà tính lại.”",
    choices: [
      { text: "Xin lỗi bà, biếu bà ít trái cây và hứa đóng đúng hẹn.", need: need(40_000), effects: [{ t: "money", n: -40_000 }, { t: "role", who: "landlord", n: 1 }, { t: "flag", id: "rent-promise" }], result: "Bà Tám nhận túi cam, giọng dịu xuống: “Thôi, bà cho con thêm một lần. Lời hứa phải giữ nghen.”" },
      { text: "Dạ, con hiểu.", effects: [], result: "Bà Tám gật đầu. Tiền trọ vẫn tính thêm cho tới khi bà thấy bạn đóng đều lại." },
      { text: "Cãi lại: ai cũng có lúc kẹt chứ bà.", effects: [{ t: "role", who: "landlord", n: -1 }, { t: "rep", n: -1 }], result: "Tiếng to tiếng nhỏ vang cả dãy trọ. Mấy phòng bên hé cửa nhìn. Chuyện không đáng mà thành mất lòng." },
    ],
  },
  // ------------------------------------------------------------------ Anh Khoa, đối thủ
  {
    id: "role-rival-open", title: "Xe cà phê mới đầu phố", ...KHOA, once: true, weight: 3,
    when: (c) => c.day >= 5,
    text: (c) => `Đầu phố mới có thêm một chiếc xe cà phê sơn xanh, treo bảng “Khai trương — mua 2 tặng 1”. Chủ xe là một anh trạc tuổi ${c.name}, tên Khoa, đang cười chào khách không ngớt.`,
    choices: [
      { text: "Qua chào hỏi, mời anh ấy một ly của quán mình.", effects: [{ t: "role", who: "rival", n: 1 }, { t: "mod", id: "rival-open", rate: 0.96, days: 3, note: "Xe đầu phố khai trương" }], result: "Khoa bất ngờ rồi cười lớn: “Tưởng bạn hàng thì ghét nhau chớ. Cà phê ngon thiệt!” Khai trương thì khách vẫn ghé bên đó vài hôm, nhưng hai xe đã biết mặt nhau." },
      { text: "Cũng treo bảng khuyến mãi cho bằng người ta.", effects: [{ t: "role", who: "rival", n: -1 }, { t: "mod", id: "rival-open", rate: 1.05, days: 3, note: "Đua khuyến mãi với xe đầu phố", tip: 0.7 }], result: "Khách kéo về đông hơn chút, nhưng ai cũng tính từng đồng nên tiền boa ít hẳn. Bên kia phố, Khoa nhìn sang không cười nữa." },
      { text: "Kệ, cứ bán như mọi ngày.", effects: [{ t: "mod", id: "rival-open", rate: 0.92, days: 3, note: "Xe đầu phố khai trương" }], result: "Mấy hôm đầu khách tò mò ghé xe mới. Khách quen thì vẫn về quán mình." },
    ],
  },
  {
    id: "role-rival-ice", title: "Anh Khoa hết đá", ...KHOA, slot: "day", cooldown: 14,
    when: (c) => c.flag("met-khoa") || c.trust("rival") !== 2 || c.day >= 9,
    text: () => "Giữa trưa nắng, Khoa chạy bộ sang, lau mồ hôi: “Cứu tui với! Bên tui hết sạch đá mà khách đang ngồi chờ. Cho tui mượn đỡ hai chục viên, mai tui trả.”",
    choices: [
      { text: "Cho mượn 20 đá.", need: has("ice", 20, "đá"), effects: [{ t: "stock", id: "ice", n: -20 }, { t: "role", who: "rival", n: 1 }, { t: "flag", id: "met-khoa" }, { t: "later", event: "role-rival-return", days: 3 }], result: "Khoa ôm bịch đá chạy về: “Ơn này tui nhớ!” Buôn bán cùng một con phố, có qua có lại." },
      { text: "Bán lại đúng giá mua.", need: has("ice", 20, "đá"), effects: [{ t: "stock", id: "ice", n: -20 }, { t: "money", n: 20_000 }, { t: "flag", id: "met-khoa" }], result: "Khoa gật đầu trả tiền sòng phẳng. Không ai nợ ai." },
      { text: "Xin lỗi, bên này cũng sắp hết.", effects: [{ t: "role", who: "rival", n: -1 }, { t: "flag", id: "met-khoa" }], result: "Khoa cười gượng rồi chạy đi tìm chỗ khác. Thùng đá bên quán còn đầy, và anh ấy cũng thấy." },
    ],
  },
  {
    id: "role-rival-return", title: "Có qua có lại", ...KHOA,
    text: () => "Khoa xách sang một bịch đá to gấp rưỡi hôm mượn. “Trả đá nè. Mà nè, hôm qua có nhóm khách hỏi bạc xỉu, bên tui không bán, tui chỉ qua bên này rồi đó.”",
    choices: [
      { text: "Cảm ơn anh, lần sau cần gì cứ nói.", effects: [{ t: "stock", id: "ice", n: 30 }, { t: "role", who: "rival", n: 1 }, { t: "mod", id: "rival-refer", rate: 1.08, days: 3, note: "Anh Khoa giới thiệu khách" }], result: "Hai chiếc xe cà phê trên cùng một con phố, hoá ra không nhất thiết phải giành nhau." },
      { text: "Nhận đá, cảm ơn.", effects: [{ t: "stock", id: "ice", n: 30 }, { t: "mod", id: "rival-refer", rate: 1.05, days: 2, note: "Anh Khoa giới thiệu khách" }], result: "Khoa vẫy tay rồi về. Mấy hôm sau có vài gương mặt lạ ghé hỏi bạc xỉu." },
    ],
  },
  {
    id: "role-rival-rumor", title: "Lời ra tiếng vào", ...KHOA, cooldown: 21,
    when: (c) => c.trust("rival") <= 1,
    text: () => `Cô Ba ghé tai: “Bữa giờ có người đồn quán con pha cà phê loãng đó con. Cô không biết ai nói, mà hai xe cà phê căng nhau thì khách họ cũng ngại.”`,
    choices: [
      { text: "Qua nói chuyện thẳng thắn với anh Khoa.", effects: [{ t: "role", who: "rival", n: 1 }, { t: "rep", n: 1 }], result: "Khoa gãi đầu: “Tui không nói, mà chắc tại hai đứa mình hằm hè nên người ta đồn.” Bắt tay xong, lời đồn cũng tự lắng." },
      { text: "Mời khách uống thử miễn phí một buổi.", need: need(60_000), effects: [{ t: "money", n: -60_000 }, { t: "rep", n: 2 }], result: "Ly nào ra ly nấy, đậm đà như cũ. Khách uống rồi tự nói lại với nhau." },
      { text: "Mặc kệ, ai tin thì tin.", effects: [{ t: "mod", id: "rival-rumor", rate: 0.93, days: 3, note: "Lời đồn cà phê loãng" }], result: "Lời đồn không ai cải chính thì cứ lan thêm vài hôm rồi mới nguội." },
    ],
  },
  // ------------------------------------------------------------------ Cô Hai mối hàng
  {
    id: "role-supplier-meet", title: "Mối hàng chợ đầu mối", ...HAI, once: true, weight: 3,
    when: (c) => c.day >= 4,
    text: (c) => `Một người phụ nữ gánh hai giỏ hàng dừng trước quầy. “Cô là Hai, bỏ mối cà phê, đường sữa cho mấy quán quanh đây. ${c.shop} mới mở hả? Lấy hàng của cô đều thì cô để giá mối.”`,
    choices: [
      { text: "Đặt cọc 200.000đ, lấy hàng đều mỗi tuần.", need: need(200_000), effects: [{ t: "money", n: -200_000 }, { t: "stock", id: "beans", n: 300 }, { t: "stock", id: "sugar", n: 100 }, { t: "role", who: "supplier", n: 1 }], result: "Cô Hai đong cà phê đầy tay, còn thêm bịch đường: “Mối ruột thì cô không để thiệt.” Từ nay giá nhập mềm hơn." },
      { text: "Con lấy thử một ít trước.", need: need(60_000), effects: [{ t: "money", n: -60_000 }, { t: "stock", id: "beans", n: 100 }], result: "Cô Hai gật đầu: “Ừ, dùng thử rồi tính.” Cà phê thơm, đúng hàng mới rang." },
      { text: "Trả giá thật sát, không được thì thôi.", effects: [{ t: "role", who: "supplier", n: -1 }, { t: "mod", id: "supplier-haggle", rate: 1, days: 3, note: "Ép được giá mối hàng", cost: 0.95 }], result: "Cô Hai chép miệng bán cho lần này. “Mua vậy thì lần sau cô tính giá khách lẻ nghen.”" },
    ],
  },
  {
    id: "role-supplier-late", title: "Hàng về trễ", ...HAI, cooldown: 18,
    when: (c) => c.flag("met-hai") || c.trust("supplier") !== 2 || c.day >= 10,
    text: () => "Cô Hai tới trễ hơn mọi bữa, áo còn ướt. “Xe hàng dưới chợ đầu mối kẹt từ khuya, cô xin lỗi nghen. Hàng bữa nay cô giao trễ nửa buổi.”",
    choices: [
      { text: "Không sao cô, đường xa mà.", effects: [{ t: "role", who: "supplier", n: 1 }, { t: "flag", id: "met-hai" }, { t: "mod", id: "supplier-late", rate: 0.95, days: 1, note: "Thiếu hàng buổi sáng" }], result: "Cô Hai thở phào: “Gặp người thông cảm, cô mừng.” Buổi sáng bán hơi chậm vì thiếu vài món." },
      { text: "Cô bớt cho con chuyến này nghen.", effects: [{ t: "money", n: 50_000 }, { t: "flag", id: "met-hai" }], result: "Cô Hai móc túi bớt lại 50.000đ. Sòng phẳng, không ai phiền ai." },
      { text: "Trễ vậy thì con lấy chỗ khác.", effects: [{ t: "role", who: "supplier", n: -1 }, { t: "flag", id: "met-hai" }, { t: "mod", id: "supplier-late", rate: 1, days: 3, note: "Mua tạm ngoài tạp hoá", cost: 1.08 }], result: "Cô Hai lặng lẽ gánh hàng đi. Mấy hôm mua tạm ngoài tạp hoá, giá nào cũng nhỉnh hơn." },
    ],
  },
  {
    id: "role-supplier-advance", title: "Cô Hai xin ứng trước", ...HAI, cooldown: 30,
    when: (c) => c.trust("supplier") >= 3 && c.money >= 300_000,
    text: () => "“Cô ngại quá mà phải nói.” Cô Hai vò vạt áo. “Chuyến hàng tới chủ vựa bắt trả tiền mặt, cô còn thiếu chút. Con ứng trước cho cô 150.000đ tiền hàng tuần sau được hông?”",
    choices: [
      { text: "Ứng cho cô 150.000đ.", need: need(150_000), effects: [{ t: "money", n: -150_000 }, { t: "role", who: "supplier", n: 1 }, { t: "later", event: "role-supplier-thanks", days: 4 }], result: "Cô Hai cầm tiền, mắt đỏ hoe: “Cô ghi sổ đàng hoàng. Tuần sau cô giao đủ.”" },
      { text: "Con ứng một nửa thôi nghen cô.", need: need(75_000), effects: [{ t: "money", n: -75_000 }, { t: "stock", id: "beans", n: 120 }], result: "Cô Hai gật đầu, giao luôn phần cà phê tương ứng. Giúp được chừng nào hay chừng đó." },
      { text: "Dạ con cũng đang kẹt, cô thông cảm.", effects: [], result: "Cô Hai cười hiền: “Ừ, cô hiểu mà.” Rồi gánh hàng đi tiếp." },
    ],
  },
  {
    id: "role-supplier-thanks", title: "Hàng về đủ", ...HAI,
    text: () => "Cô Hai tới sớm, hai giỏ đầy ắp. “Nhờ con ứng trước mà cô giữ được mối với chủ vựa. Hàng của con đây, cô thêm ít sữa đặc coi như cảm ơn.”",
    choices: [
      { text: "Cảm ơn cô, làm ăn lâu dài nghen.", effects: [{ t: "stock", id: "beans", n: 300 }, { t: "stock", id: "condensed", n: 80 }, { t: "mod", id: "supplier-thanks", rate: 1, days: 5, note: "Cô Hai để giá đặc biệt", cost: 0.92 }], result: "Giúp nhau lúc kẹt, tới lúc thuận thì cả hai cùng nhẹ gánh." },
      { text: "Cô để sữa lại bán đi, con lấy đủ hàng là được.", effects: [{ t: "stock", id: "beans", n: 300 }, { t: "role", who: "supplier", n: 1 }], result: "Cô Hai cười móm mém: “Đứa này biết nghĩ cho người khác.” Phần sữa cô mang về, phần tình thì ở lại." },
    ],
  },
  // ------------------------------------------------------------------ Chị Hạnh, Quỹ tín dụng
  {
    id: "role-lender-visit", title: "Quỹ tín dụng ghé thăm", ...HANH, cooldown: 28,
    when: (c) => c.loan("bank") && !c.bankLate,
    text: (c) => `Chị Hạnh bên Quỹ tín dụng phường ghé quầy, tay cầm bìa hồ sơ. “Chị đi thăm các hộ đang vay, coi làm ăn ra sao. ${c.name} cho chị xem qua sổ thu chi được không?”`,
    choices: [
      { text: "Mời chị xem sổ, có sao nói vậy.", effects: [{ t: "role", who: "lender", n: 1 }], result: "Chị Hạnh lật từng trang, gật gù: “Ghi chép rõ ràng thế này thì lần sau hồ sơ duyệt nhanh, phí cũng nhẹ hơn.”" },
      { text: "Hẹn chị bữa khác, em đang đông khách.", effects: [], result: "Chị Hạnh cười: “Ừ, buôn bán là chính. Chị ghé sau.”" },
      { text: "Nói cho qua, không đưa sổ.", effects: [{ t: "role", who: "lender", n: -1 }], result: "Chị Hạnh ghi mấy dòng vào hồ sơ rồi chào về. Người cho vay nào cũng ngại chỗ không rõ ràng." },
    ],
  },
  {
    id: "role-lender-class", title: "Lớp quản lý tiền cho hộ kinh doanh", ...HANH, cooldown: 35,
    when: (c) => c.day >= 8 && c.weekday === 7,
    text: () => "Tờ thông báo dán ở bảng tin phường: sáng Chủ Nhật, Quỹ tín dụng mở lớp miễn phí “Ghi sổ và tính vốn cho hộ kinh doanh nhỏ”. Chị Hạnh đứng lớp.",
    choices: [
      { text: "Đi học buổi sáng.", effects: [{ t: "role", who: "lender", n: 1 }, { t: "rep", n: 1 }, { t: "skip", to: H(9) }], result: "Hai tiếng ngồi nghe cách tách tiền vốn với tiền lời. Chị Hạnh nhớ mặt từng người tới lớp. Chín giờ mới mở quầy." },
      { text: "Không đi, sáng Chủ Nhật đông khách.", effects: [], result: "Quầy mở đúng giờ như mọi ngày." },
    ],
  },
  // ------------------------------------------------------------------ Anh Quân sếp cũ, chị Vy đồng nghiệp cũ
  {
    id: "role-office-order", title: "Đơn cho phòng họp", ...QUAN, cooldown: 14, weight: 1.5,
    when: (c) => c.day >= 6 && c.weekday <= 5,
    text: (c) => `Điện thoại rung. Anh Quân, sếp cũ: “${c.name} hả? Sáng nay công ty họp khách, anh đặt 15 ly cà phê sữa, chín giờ giao lên tầng ba được không?”`,
    choices: [
      { text: "Nhận đơn, pha kỹ và giao đúng giờ.", need: has("beans", 150, "cà phê hạt"), effects: [{ t: "stock", id: "beans", n: -150 }, { t: "stock", id: "cup", n: -15 }, { t: "money", n: 330_000 }, { t: "role", who: "office", n: 1 }, { t: "mod", id: "office-order", rate: 1, days: 2, note: "Văn phòng cũ khen cà phê", tip: 1.25 }], result: "Mười lăm ly đặt ngay ngắn trên bàn họp. Anh Quân nhắn: “Khách khen lắm. Tuần sau anh đặt nữa.”" },
      { text: "Nhận, nhưng xin giao trễ nửa tiếng.", need: has("beans", 150, "cà phê hạt"), effects: [{ t: "stock", id: "beans", n: -150 }, { t: "stock", id: "cup", n: -15 }, { t: "money", n: 300_000 }], result: "Cà phê tới lúc cuộc họp đã bắt đầu. Anh Quân vẫn trả đủ, chỉ dặn: “Lần sau đúng giờ giúp anh.”" },
      { text: "Xin lỗi anh, hôm nay em không kịp.", effects: [{ t: "role", who: "office", n: -1 }], result: "“Ừ, tiếc nhỉ.” Anh Quân cúp máy. Văn phòng đặt bên khác." },
    ],
  },
  {
    id: "role-office-job", title: "Lời mời quay lại", ...QUAN, cooldown: 40,
    when: (c) => c.day >= 10 && (c.lateWeeks >= 1 || c.money < 150_000),
    text: (c) => `Anh Quân ghé quầy, gọi ly đen đá rồi nói nhỏ: “Anh nghe em đang chật vật. Chỗ cũ của em vẫn trống. ${c.name} về lại, lương như cũ, khỏi lo tiền trọ.”`,
    choices: [
      { text: "Cảm ơn anh, em vẫn muốn theo xe cà phê. Anh giới thiệu khách giúp em nhé.", effects: [{ t: "role", who: "office", n: 1 }, { t: "mod", id: "office-refer", rate: 1.06, days: 4, note: "Anh Quân giới thiệu khách văn phòng" }], result: "Anh Quân nhìn chiếc xe một lúc rồi gật đầu: “Được. Dám làm thì anh ủng hộ.” Mấy hôm sau có thêm vài gương mặt văn phòng." },
      { text: "Xin làm thêm sổ sách buổi tối cho công ty một tuần.", effects: [{ t: "money", n: 400_000 }, { t: "mod", id: "office-parttime", rate: 0.9, days: 5, note: "Thức khuya làm thêm, sáng mở quầy uể oải" }], result: "Tiền công ứng trước giúp qua cơn kẹt. Nhưng thức khuya thì sáng ra pha chậm, khách cũng thấy." },
      { text: "Em không cần ai thương hại.", effects: [{ t: "role", who: "office", n: -1 }], result: "Anh Quân đặt tiền ly cà phê xuống rồi đi. Lời nói ra rồi mới thấy mình nặng lời với người có ý tốt." },
    ],
  },
  {
    id: "role-office-party", title: "Sinh nhật phòng cũ", ...VY, cooldown: 25,
    when: (c) => c.day >= 7 && c.trust("office") >= 2,
    text: (c) => `Chị Vy nhắn: “Chiều nay sinh nhật bé Thảo phòng mình. Tụi chị muốn đặt 10 ly trà tắc của ${c.shop} cho vui. Lấy giá bạn bè hay giá thường tuỳ em nha!”`,
    choices: [
      { text: "Giá bạn bè, tặng thêm tấm thiệp.", need: has("tea", 50, "trà"), effects: [{ t: "stock", id: "tea", n: -50 }, { t: "stock", id: "cup", n: -10 }, { t: "money", n: 150_000 }, { t: "role", who: "office", n: 1 }], result: "Cả phòng chụp hình với mấy ly trà tắc rồi gắn tên quán. Chị Vy nhắn lại một tràng hình trái tim." },
      { text: "Giá thường như mọi khách.", need: has("tea", 50, "trà"), effects: [{ t: "stock", id: "tea", n: -50 }, { t: "stock", id: "cup", n: -10 }, { t: "money", n: 200_000 }], result: "Tiền trao cháo múc. Chị Vy cảm ơn, phòng cũ khen trà thơm." },
      { text: "Hôm nay em không nhận đơn được.", effects: [], result: "“Không sao, bữa khác nha!” Chị Vy gửi kèm một hình mặt cười." },
    ],
  },
];
