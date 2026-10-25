import type { Ctx, EventDef } from "../core/Events";

/**
 * Phase 56: chuyện với quán đối diện (anh Khang, ki-ốt "Phố Mới Coffee" ở vỉa hè bên kia đường).
 * Không có `when`: Boot tự kể theo thứ tự (Rival.nextStory). Cạnh tranh lành mạnh, không ai phá ai.
 */
const need = (n: number) => (c: Ctx) => (c.money < n ? "Chưa đủ tiền" : null);
const KHANG = { who: "chars/portrait_khang", name: "Anh Khang, Phố Mới Coffee" };

export const RIVAL_EVENTS: EventDef[] = [
  {
    id: "rival-coming", title: "Bên kia đường có người dựng ki-ốt", who: "chars/portrait_chutu", name: "Chú Tư",
    text: () => "Sáng ra đã nghe tiếng khoan, tiếng búa bên kia đường. Chú Tư lau tay, hất hàm: “Có cậu thanh niên thuê chỗ dựng ki-ốt cà phê ngay đối diện con đó. Thấy quán con đông nên người ta mở theo. Hai bữa nữa khai trương.”",
    choices: [
      { text: "Qua chào hỏi, chúc người ta buôn may bán đắt.", effects: [{ t: "flag", id: "rival-greeted" }, { t: "rep", n: 1 }], result: "Cậu chủ tên Khang, trạc tuổi mình, bắt tay hơi ngượng: “Em mới ra làm, có gì anh chị chỉ thêm.” Làm ăn mà mở lời trước thì sau này dễ nói chuyện." },
      { text: "Thôi kệ, lo cho quán mình là được.", effects: [], result: "Bạn quay lại quầy. Tiếng khoan bên kia đường vẫn đều đều cả buổi." },
    ],
  },
  {
    id: "rival-open", title: "Phố Mới Coffee khai trương", ...KHANG, slot: "day",
    text: () => "Bên kia đường, ki-ốt “Phố Mới Coffee” sơn xanh ngọc mở cửa, loa phát nhạc rộn ràng, băng-rôn “KHAI TRƯƠNG – MUA 1 TẶNG 1”. Khách vãng lai đứng ngó, có người băng qua đường. Khang đứng sau quầy, vừa pha vừa mời chào.",
    choices: [
      { text: "Mang qua một ly cà phê phin chúc mừng khai trương.", need: (c) => (c.stock("beans") >= 20 ? null : "Không đủ cà phê hạt (cần 20 g)"), effects: [{ t: "stock", id: "beans", n: -20 }, { t: "flag", id: "rival-greeted" }, { t: "rep", n: 2 }], result: "Khang nhấp một ngụm, gật gù: “Phin anh chị pha đậm mà thơm thiệt. Em toàn dùng máy, chưa pha phin được vậy.” Người đi đường thấy hai quán chúc nhau, ai cũng cười." },
      { text: "Treo thêm tấm bảng “Cà phê phin truyền thống” cho rõ gu quán.", need: need(50_000), effects: [{ t: "money", n: -50_000 }, { t: "mod", id: "rival-sign", rate: 1.05, days: 3, note: "Tấm bảng cà phê phin truyền thống" }], result: "Tấm bảng gỗ nhỏ treo cạnh xe. Khách quen đi ngang chỉ vào cười: “Ừ, gu phin là phải ghé đây.”" },
      { text: "Kệ, cứ bán như mọi ngày.", effects: [], result: "Bạn bán như mọi ngày. Ai thích của mới thì cứ thử, khách quen vẫn ghé." },
    ],
  },
  {
    id: "rival-price", title: "Đồng giá 15K cả tuần", ...KHANG,
    text: () => "Sáng nay ki-ốt bên kia treo bảng mới: “ĐỒNG GIÁ 15K CẢ TUẦN”. Rẻ hơn quán mình gần cả chục ngàn mỗi ly. Mấy khách vãng lai đứng giữa đường, ngó qua ngó lại.",
    choices: [
      { text: "Giữ giá, giữ chất lượng. Ly nào ra ly nấy.", effects: [{ t: "flag", id: "rival-hold" }, { t: "rep", n: 2 }], result: "Bạn không chạy theo giá. Ai uống quen thì biết ly ở đây đáng đồng tiền. Mấy hôm này vãng lai thưa hơn, nhưng khách quen vẫn đủ." },
      { text: "Tặng bánh quy kèm ly cho khách cả tuần.", need: need(150_000), effects: [{ t: "money", n: -150_000 }, { t: "mod", id: "rival-cookie-week", rate: 1.08, days: 4, note: "Bánh quy tặng kèm mỗi ly" }], result: "Mỗi ly kèm một miếng bánh quy bơ gói giấy. Học sinh khoái lắm, rủ nhau ghé." },
      { text: "Qua nói chuyện thẳng thắn với Khang.", effects: [{ t: "flag", id: "rival-talk" }], result: "Khang gãi đầu: “Em biết bán vậy lỗ, nhưng vốn mỏng, em sợ không ai biết tới quán.” Bạn kể hồi mới đẩy xe cũng vậy. Hai người đứng nói chuyện tới khi có khách." },
    ],
  },
  {
    id: "rival-trouble", title: "Máy pha bên kia hư", ...KHANG, slot: "day",
    text: () => "Giữa buổi, ki-ốt bên kia tắt đèn. Khang chạy qua đường, mồ hôi nhễ nhại: “Máy pha của em chập điện, thợ chiều mới tới. Khách đặt hai chục ly mang đi cho văn phòng… Anh chị có đá với cà phê bán lại cho em ít không? Em gửi tiền đàng hoàng.”",
    choices: [
      { text: "Bán lại đá, cà phê theo giá vốn và chỉ Khang pha phin.", need: (c) => (c.stock("ice") >= 20 && c.stock("beans") >= 40 ? null : "Không đủ (cần 20 viên đá, 40 g cà phê hạt)"), effects: [{ t: "stock", id: "ice", n: -20 }, { t: "stock", id: "beans", n: -40 }, { t: "money", n: 60_000 }, { t: "flag", id: "rival-helped" }, { t: "rep", n: 3 }], result: "Khang ôm túi đá chạy về, bạn đứng chỉ cách nén phin, rót nước. Hai chục ly kịp giờ. Chiều đó Khang đem qua hộp bánh bò: “Em nợ anh chị một lần.”" },
      { text: "Xin lỗi, hôm nay quán cũng hết hàng dư.", effects: [], result: "Khang gật đầu rồi chạy đi hỏi chỗ khác. Bạn nhìn theo, thấy cũng tội." },
    ],
  },
  {
    id: "rival-peace", title: "Mỗi quán một gu", ...KHANG,
    text: (c) => `Sáng sớm Khang băng qua đường, cầm hai ly trà sữa: “Em nghĩ rồi. Phố này đủ chỗ cho hai quán. Bên em giỏi trà sữa, đồ máy; bên “${c.shop}” giỏi cà phê phin. Mình đừng giành nhau nữa, khách hỏi gì thì chỉ qua bên kia. Hội chợ cuối tuần mình làm chung một góc, anh chị thấy sao?”`,
    choices: [
      { text: "Bắt tay. Mỗi quán một gu, cùng làm phố đông vui.", effects: [{ t: "flag", id: "rival-friends" }, { t: "rep", n: 3 }, { t: "mod", id: "rival-friends", rate: 1.06, days: 7, note: "Hai quán chỉ khách qua lại cho nhau" }], result: "Hai người bắt tay giữa vỉa hè. Từ đó khách hỏi trà sữa thì bạn chỉ qua bên kia, khách tìm cà phê phin thì Khang chỉ qua đây. Phố đông hơn hẳn." },
      { text: "Cảm ơn, nhưng để quán mình tự lo thêm một thời gian.", effects: [{ t: "flag", id: "rival-solo" }], result: "Khang hơi buồn nhưng vẫn cười: “Dạ, khi nào anh chị đổi ý thì cứ gọi em.”" },
    ],
  },
  {
    id: "rival-peace2", title: "Khang hỏi lại", ...KHANG,
    text: () => "Khang ghé mua ly phin mang đi, ngập ngừng: “Lời em nói bữa trước vẫn còn nha anh chị. Làm bạn hàng thì hai bên cùng đỡ.”",
    choices: [
      { text: "Ừ, mình bắt tay đi.", effects: [{ t: "flag", id: "rival-friends" }, { t: "rep", n: 2 }, { t: "mod", id: "rival-friends", rate: 1.06, days: 7, note: "Hai quán chỉ khách qua lại cho nhau" }], result: "Khang cười tươi rói. Bên kia đường, tấm bảng “Đồng giá 15K” được gỡ xuống, thay bằng “Trà sữa nhà làm”." },
      { text: "Chưa đâu, cứ để vậy đã.", effects: [], result: "“Dạ.” Khang cầm ly cà phê về, vẫn vẫy tay chào." },
    ],
  },
];
