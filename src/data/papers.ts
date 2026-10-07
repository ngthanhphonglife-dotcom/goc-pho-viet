/**
 * Giấy tờ, cơ quan và quy định bán hàng (Phase 17).
 * PHỎNG THEO đời thật và ĐƠN GIẢN HOÁ cho trò chơi — không phải hướng dẫn pháp lý; phí và thời hạn là số trong game.
 */
export type OfficeId = "ubnd" | "yte" | "thue" | "congan";
export interface OfficeDef { id: OfficeId; name: string; desk: string; hours: string; /** [mở, đóng] theo phút, có thể nhiều ca */ shifts: [number, number][]; weekend: boolean }
const H = (h: number, m = 0) => h * 60 + m;
export const OFFICES: OfficeDef[] = [
  { id: "ubnd", name: "Uỷ ban phường Hiên Nhà", desk: "Bộ phận Một cửa", hours: "Thứ Hai – Thứ Sáu · 07:30–11:30, 13:30–17:00", shifts: [[H(7, 30), H(11, 30)], [H(13, 30), H(17)]], weekend: false },
  { id: "yte", name: "Trạm y tế phường", desk: "Phòng khám & tập huấn", hours: "Thứ Hai – Thứ Sáu · 07:30–11:30, 13:30–17:00", shifts: [[H(7, 30), H(11, 30)], [H(13, 30), H(17)]], weekend: false },
  { id: "thue", name: "Đội thuế phường", desk: "Quầy nộp thuế", hours: "Thứ Hai – Thứ Sáu · 07:30–11:30, 13:30–17:00", shifts: [[H(7, 30), H(11, 30)], [H(13, 30), H(17)]], weekend: false },
  { id: "congan", name: "Công an phường", desk: "Trực ban", hours: "Mỗi ngày · 07:00–21:00", shifts: [[H(7), H(21)]], weekend: true },
];

export type PaperId = "biz" | "sidewalk" | "health" | "food" | "fire";
export interface PaperDef {
  id: PaperId; name: string; office: OfficeId; fee: number;
  /** Số ngày chờ trả kết quả (0 = nhận ngay). */
  wait: number;
  /** Thời hạn tính bằng ngày (0 = không hết hạn). */
  valid: number;
  /** Dùng để làm gì. */
  why: string;
}
export const PAPERS: PaperDef[] = [
  { id: "biz", name: "Đăng ký hộ kinh doanh", office: "ubnd", fee: 100_000, wait: 1, valid: 0,
    why: "Xe đẩy nhỏ bán rong chưa cần đăng ký. Muốn nâng bất kỳ hạng mục nào của quầy lên mức 2 trở lên thì phải có; có rồi thì nộp thuế hằng tuần." },
  { id: "sidewalk", name: "Giấy phép sử dụng tạm thời vỉa hè", office: "ubnd", fee: 50_000, wait: 0, valid: 7,
    why: "Cần để bày thêm bàn ghế và đặt đồ trang trí trên vỉa hè. Mỗi lần cấp dùng được 7 ngày, hết hạn phải gia hạn." },
  { id: "health", name: "Giấy khám sức khoẻ", office: "yte", fee: 80_000, wait: 0, valid: 30,
    why: "Người pha chế phải đủ sức khoẻ. Có hạn 30 ngày." },
  { id: "food", name: "Xác nhận kiến thức & cam kết an toàn thực phẩm", office: "yte", fee: 0, wait: 0, valid: 0,
    why: "Làm bài hỏi nhanh 3 câu (đúng từ 2 câu) rồi ký cam kết. Cần có giấy khám sức khoẻ còn hạn. Đủ cả hai thì khách yên tâm, ghé đông hơn 5%." },
  { id: "fire", name: "Bình chữa cháy & biên bản kiểm tra phòng cháy", office: "congan", fee: 150_000, wait: 0, valid: 0,
    why: "Cần trước khi dùng máy pha chạy điện (Máy pha từ mức 2)." },
];
export const paper = (id: PaperId): PaperDef => PAPERS.find((p) => p.id === id)!;
export const office = (id: OfficeId): OfficeDef => OFFICES.find((o) => o.id === id)!;

/** Đi xe buýt ra khu hành chính rồi về: tốn bấy nhiêu phút trong game. */
export const TRIP_MINUTES = 40;
/** Thuế: 3% doanh thu tuần trước, làm tròn nghìn; tuần dưới 1.000.000đ được miễn; trễ hạn cộng 10%. */
export const TAX_RATE = 0.03;
export const TAX_FREE_UNDER = 1_000_000;
export const TAX_LATE = 0.1;
export const TRUST_BONUS = 0.05;

/** Nội quy bán hàng ở phố Hiên Nhà (hiện trong thẻ Giấy tờ). */
export const RULES: string[] = [
  "Xe đẩy nhỏ được bán trong ô vỉa hè đã kẻ vạch; không lấn xuống lòng đường, chừa lối cho người đi bộ.",
  "Bày thêm bàn ghế, đồ trang trí trên vỉa hè phải có Giấy phép sử dụng tạm thời vỉa hè còn hạn.",
  "Nâng quầy lên mức 2 trở lên phải Đăng ký hộ kinh doanh; có đăng ký thì nộp thuế mỗi tuần.",
  "Người pha chế có Giấy khám sức khoẻ còn hạn và đã ký Cam kết an toàn thực phẩm.",
  "Dùng máy pha chạy điện phải có bình chữa cháy và biên bản kiểm tra phòng cháy.",
  "Niêm yết giá rõ ràng trên bảng menu, bán đúng giá niêm yết.",
  "Giữ vệ sinh chung: rác bỏ vào thùng, không đổ nước thải ra đường. Nghỉ bán sau 22:00 để giữ yên tĩnh.",
];

export interface QuizQ { q: string; options: [string, string, string]; answer: number }
export const QUIZ: QuizQ[] = [
  { q: "Đá dùng để pha nước uống phải như thế nào?", options: ["Làm từ nước sạch, đựng trong thùng có nắp", "Đá cây nào cũng được, miễn lạnh", "Để hở cho mau tan"], answer: 0 },
  { q: "Khi lấy đá, lấy topping cho khách nên làm gì?", options: ["Bốc tay cho nhanh", "Dùng kẹp, muỗng sạch hoặc đeo găng tay", "Lau tay vào tạp dề rồi bốc"], answer: 1 },
  { q: "Ly nhựa, ống hút dùng một lần thì…", options: ["Rửa sơ rồi dùng lại", "Dùng lại nếu còn đẹp", "Không dùng lại"], answer: 2 },
  { q: "Sữa tươi đã mở nắp cần bảo quản thế nào?", options: ["Giữ lạnh và dùng trong ngày", "Để trên quầy cho tiện", "Để tới khi có mùi mới bỏ"], answer: 0 },
  { q: "Người bán đang bị sốt, tiêu chảy thì nên…", options: ["Vẫn bán, đeo khẩu trang là được", "Nghỉ bán tới khi khỏi hẳn", "Chỉ pha, không thu tiền"], answer: 1 },
  { q: "Rác và nước thải của quầy xử lý ra sao?", options: ["Đổ xuống cống trước quầy", "Gom lại cuối ngày để ở gốc cây", "Bỏ vào thùng có nắp, đổ đúng nơi quy định"], answer: 2 },
];
export const QUIZ_PASS = 2;
