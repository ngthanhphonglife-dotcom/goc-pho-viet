import type { Ctx, EventDef } from "../core/Events";

/**
 * Phase 59: phố đổi thay theo năm tháng — chuyện của những người quen. Không có `when`: Boot kể theo lịch (Growth).
 */
const need = (n: number) => (c: Ctx) => (c.money < n ? "Chưa đủ tiền" : null);

export const GROWTH_EVENTS: EventDef[] = [
  {
    id: "g-trees", title: "Trồng cây cho phố", who: "story/p_totruong", name: "Bác Sáu tổ trưởng",
    text: () => "Sáng sớm, bác Sáu tổ trưởng chở một xe cây non tới: “Tổ dân phố trồng hàng cây dọc vỉa hè bên kia, vài năm nữa là có bóng mát. Ai rảnh thì phụ một tay nghen!”",
    choices: [
      { text: "Xắn tay trồng cùng mọi người.", effects: [{ t: "flag", id: "g-trees-help" }, { t: "rep", n: 2 }], result: "Đào hố, đặt cây, nện đất, tưới nước. Bác Sáu cắm thêm tấm bảng nhỏ “Cây của phố Hiên Nhà”. Mai mốt cây lớn, nhớ lại sáng nay chắc vui." },
      { text: "Góp 50.000đ mua thêm cây.", need: need(50_000), effects: [{ t: "money", n: -50_000 }, { t: "rep", n: 1 }], result: "Bác Sáu ghi tên quán vào sổ đóng góp: “Có thêm hai cây sao đen nữa rồi.”" },
      { text: "Đang đông khách, gửi lời cảm ơn bác.", effects: [], result: "Bạn bán tiếp. Trưa ra đã thấy một hàng cây non thẳng tắp bên kia đường." },
    ],
  },
  {
    id: "g-baby", title: "Cô Ba lên chức bà nội", who: "chars/portrait_coba", name: "Cô Ba",
    text: () => "Cô Ba đẩy chiếc xe nôi ra trước tạp hoá, khoe với cả phố: “Thằng cháu nội của cô nè, mới đầy tháng! Từ nay cô phụ con dâu trông cháu buổi sáng.”",
    choices: [
      { text: "Mừng cháu bộ đồ sơ sinh.", need: need(120_000), effects: [{ t: "money", n: -120_000 }, { t: "heart", who: "coba", n: 6 }, { t: "rep", n: 1 }], result: "Cô Ba cầm bộ đồ, cười tít mắt: “Con chu đáo quá. Lớn lên cô dạy nó nhớ người mừng nó bộ đồ đầu tiên nghen.”" },
      { text: "Ghé nựng cháu, chúc mừng cô.", effects: [{ t: "heart", who: "coba", n: 3 }], result: "Thằng bé nắm chặt ngón tay bạn không chịu buông. Cả phố đứng coi cười rộ." },
    ],
  },
  {
    id: "g-tai", title: "Anh Tài đổi việc", who: "chars/portrait_kh_ship1", name: "Anh Tài", slot: "day",
    text: () => "Anh Tài ghé quầy, không còn mặc áo giao hàng mà mặc đồng phục xanh: “Anh thôi chạy giao hàng rồi, giờ lái xe buýt tuyến 08, tuyến chạy ngang phố mình đó. Ca sáng sớm lắm, cuối tuần anh mới ghé được.”",
    choices: [
      { text: "Chúc mừng anh, pha ly đen đá mang theo ca đầu.", effects: [{ t: "rep", n: 1 }], result: "Anh Tài cầm ly cà phê, bấm còi xe buýt chào cả phố lúc chạy ngang. Từ đó, mỗi lần xe tuyến 08 dừng trạm, bác tài vẫy tay vào quầy." },
      { text: "Hỏi anh có mệt không, việc mới có ổn không.", effects: [{ t: "rep", n: 1 }], result: "“Ổn em. Có lương cứng, có bảo hiểm, tối về còn kịp ăn cơm với vợ con.” Anh cười hiền khô." },
    ],
  },
  {
    id: "g-vy", title: "Bé Vy chuyển nhà", who: "chars/portrait_kh_hs2", name: "Bé Vy", slot: "day",
    text: () => "Bé Vy đứng trước quầy, mắt đỏ hoe: “Ba con chuyển công tác vào Đà Lạt, tuần sau cả nhà đi rồi. Con không được uống trà tắc ở đây nữa…”",
    choices: [
      { text: "Pha ly trà tắc cuối thật ngon, viết lời chúc lên ly.", effects: [{ t: "rep", n: 1 }], result: "Trên ly ghi: “Học giỏi nha Vy! Hè về ghé quán.” Bé Vy cầm ly mà cười, rồi khóc, rồi lại cười." },
      { text: "Hẹn hè về chơi, quán vẫn để dành món ruột cho con.", effects: [{ t: "rep", n: 1 }], result: "Bé Vy ngoéo tay: “Hè con về, cô chú nhớ pha liền nha!” Rồi chạy theo ba mẹ, quay lại vẫy tay mấy lần." },
    ],
  },
];
