/**
 * Phase 38 — Tuyến truyện dài: mỗi tuyến 3 chương có lựa chọn + 1 chương kết. Kết khác nhau theo lựa chọn của người chơi.
 * Chương sau mở từ ngày hôm sau của chương trước; phải gặp đúng người để nghe.
 */
export interface ArcLine { who: "npc" | "me"; t: string }
export interface ArcChoice {
  key: string; text: string; reply: string;
  /** Tiền quán bỏ ra (không đủ tiền thì chưa chọn được, hẹn lần sau). */
  cost?: number;
  /** Được trả lại tiền này khi tuyến kết thúc. */
  refund?: boolean;
  /** Thân thiết thêm với ai. */
  hearts?: [string, number];
}
export interface ArcChapter { who: string; title: string; summary: string; lines: ArcLine[]; choices: ArcChoice[] }
export interface ArcReward { money?: number; rep?: number; aw?: number; rate?: number; hearts?: [string, number][] }
export interface ArcEnding {
  id: string; title: string; text: string; lines: ArcLine[];
  /** Cần đủ các lựa chọn này (bỏ trống = kết mặc định). */
  need?: string[];
  reward: ArcReward;
}
export interface Arc {
  id: string; title: string; blurb: string;
  startDay: number; needRep: number;
  chapters: ArcChapter[];
  /** Chương kết: ai kể, tên chương. */
  final: { who: string; title: string };
  /** Thứ tự ưu tiên: kết đầu tiên đủ điều kiện; kết cuối là kết mặc định. */
  endings: ArcEnding[];
}

const N = (t: string): ArcLine => ({ who: "npc", t });
const M = (t: string): ArcLine => ({ who: "me", t });

/** Mỗi chương có lựa chọn xong: cộng uy tín. */
export const ARC_CHAPTER_REP = 1;

export const ARCS: Arc[] = [
  {
    id: "sach", title: "Tiệm sách cuối phố", blurb: "Anh Hoàng ấp ủ mở một tiệm sách cũ. Bạn là người đã dám nghỉ việc — anh muốn nghe bạn khuyên.",
    startDay: 4, needRep: 1,
    chapters: [
      { who: "hoang", title: "Lá đơn chưa nộp", summary: "Anh Hoàng viết đơn nghỉ việc để mở tiệm sách nhưng chưa dám nộp.",
        lines: [
          N("Cho tôi hỏi thật nhé. Hồi đó bạn nghỉ việc ra bán cà phê, có sợ không?"),
          M("Sợ chứ anh. Mà sợ nhất là cứ ngồi đó tiếc hoài."),
          N("Tôi viết đơn nghỉ việc rồi, để trong cặp cả tuần mà chưa dám nộp. Tôi muốn mở một tiệm sách cũ."),
        ],
        choices: [
          { key: "bold", text: "Nộp đi anh. Cứ làm, sai đâu sửa đó, như tôi nè.", reply: "Nghe bạn nói vậy tôi nóng ruột muốn làm liền! Để tôi tính thêm vài bữa." },
          { key: "careful", text: "Khoan nộp. Anh bán thử cuối tuần trước, có khách rồi hẵng nghỉ.", reply: "Ừ, hợp lý. Bán thử trước, không mất gì. Đúng là người đã trải qua có khác." },
        ] },
      { who: "hoang", title: "Một kệ sách cạnh quầy", summary: "Anh Hoàng gom được ba thùng sách cũ, chỉ còn thiếu chỗ bày.",
        lines: [
          N("Tôi gom được ba thùng sách cũ rồi. Giờ chỉ thiếu chỗ bày."),
          N("Bạn có phiền không nếu tôi đặt một kệ sách nhỏ cạnh xe cà phê? Khách ngồi uống có cái mà đọc."),
        ],
        choices: [
          { key: "together", text: "Đặt đi anh! Khách vừa uống vừa đọc, quán mình cũng vui.", reply: "Thiệt hả? Tôi sẽ dán vào mỗi cuốn một cái nhãn nhỏ: “Đọc tại quán”. Vui quá!" },
          { key: "own", text: "Anh nên có chỗ riêng cho đàng hoàng. Tôi hỏi giúp cô Ba cái hiên trống.", reply: "Chỗ riêng thì tốn hơn mà đúng là của mình. Cảm ơn bạn, tôi đi gặp cô Ba liền.", hearts: ["coba", 5] },
        ] },
      { who: "hoang", title: "Cơn mưa đầu mùa", summary: "Mưa lớn làm ướt cả thùng sách; kệ sách cần một mái che.",
        lines: [
          N("Hôm qua mưa lớn quá, nước tạt vô làm ướt cả thùng sách. Mấy cuốn thơ cũ, tôi tiếc đứt ruột."),
          M("Còn cứu được không anh?"),
          N("Phơi thì được một nửa. Mà phải làm cái mái che cho kệ, chắc tốn khoảng hai trăm ngàn."),
        ],
        choices: [
          { key: "help", text: "Quán góp 200.000đ làm mái che, coi như góp vốn tiệm sách.", cost: 200_000, reply: "Bạn… thôi tôi không nói nhiều. Tiệm sách này có một phần của bạn đó." },
          { key: "advice", text: "Tôi chỉ anh chỗ bán bạt che rẻ ở chợ, mình tự căng.", reply: "Tự làm cũng vui. Mai tôi ra chợ liền, nhờ chú Tư phụ một tay.", hearts: ["chutu", 5] },
        ] },
    ],
    final: { who: "hoang", title: "Tiệm sách cuối phố" },
    endings: [
      { id: "goc", title: "Góc sách cà phê", need: ["together", "help"], text: "Kệ sách của anh Hoàng nằm ngay cạnh quầy. Người ta ghé mượn sách rồi ngồi lại gọi thêm ly cà phê.",
        lines: [
          N("Bạn ơi, hôm nay tôi nộp đơn rồi! Từ giờ tôi lo góc sách, bạn lo cà phê."),
          M("Vậy là phố mình có quán cà phê sách rồi ha."),
          N("Ừ! Sáng nay có người tới mượn sách mà ngồi lại uống luôn hai ly đó."),
        ],
        reward: { rep: 6, rate: 1.04, hearts: [["hoang", 20]] } },
      { id: "tiem", title: "Tiệm sách Hiên Nhà", need: ["own"], text: "Anh Hoàng thuê hiên nhà cô Ba mở tiệm sách riêng. Khách đọc sách xong lại băng qua quán mua cà phê.",
        lines: [
          N("Tiệm sách Hiên Nhà khai trương rồi! Bảng hiệu nhỏ xíu mà tôi đứng ngắm hoài."),
          M("Chúc mừng anh! Giờ anh là chủ tiệm thiệt rồi."),
          N("Khách tới coi sách, tôi chỉ qua quán bạn. Hai tiệm nương nhau mà sống."),
        ],
        reward: { rep: 8, rate: 1.02, hearts: [["hoang", 20], ["coba", 5]] } },
      { id: "cuoituan", title: "Kệ sách cuối tuần", text: "Anh Hoàng vẫn đi làm, cuối tuần bày sách bán ở phố. Buổi đọc sách nào anh cũng đặt cà phê của quán.",
        lines: [
          N("Tôi chưa nghỉ việc, nhưng cuối tuần nào cũng bày sách ra phố. Vậy mà vui."),
          M("Từ từ mà chắc, anh ha."),
          N("Ừ. Thứ Bảy này có buổi đọc sách, tôi đặt quán hai chục ly nghen. Tiền đây."),
        ],
        reward: { rep: 5, money: 150_000, hearts: [["hoang", 15]] } },
    ],
  },
  {
    id: "vannghe", title: "Đêm văn nghệ cuối phố", blurb: "Lan sắp hát đơn ca ở hội diễn của trường, Nam lo chiếc xe đạp hư. Hai đứa nhỏ cần người lớn trong phố phụ một tay.",
    startDay: 6, needRep: 2,
    chapters: [
      { who: "lan", title: "Giọng hát còn run", summary: "Lan được hát đơn ca ở hội diễn của trường nhưng rất run.",
        lines: [
          N("Anh chị ơi, trường em sắp hội diễn. Cô giáo cho em hát đơn ca mà em run quá."),
          M("Run là vì chưa quen người nghe thôi em."),
          N("Em muốn tập trước người lạ cho quen. Mà ở nhà chỉ có con mèo nghe…"),
        ],
        choices: [
          { key: "stage", text: "Tối nay quán dành một góc cho em hát thử, khách nghe luôn.", reply: "Thiệt hả? Em sợ mà… thôi em thử! Anh chị nhớ vỗ tay to nha." },
          { key: "quiet", text: "Em hát cho anh chị nghe riêng lúc quán vắng, đỡ ngại.", reply: "Dạ, vậy em đỡ run hơn. Nghe xong anh chị góp ý thật lòng nha." },
        ] },
      { who: "nam", title: "Chiếc xe đạp của anh Hai", summary: "Nam muốn chở Lan tới hội diễn cho kịp giờ, mà xe đạp hư chưa có tiền sửa.",
        lines: [
          N("Anh chị ơi… ngày hội diễn em muốn chở Lan tới trường cho kịp, mà xe đạp em hư hoài."),
          N("Chú Tư nói thay sên với vỏ hết một trăm rưỡi. Em mới để dành được có năm chục."),
        ],
        choices: [
          { key: "lend", text: "Anh chị ứng trước 150.000đ, cuối tuần em phụ quán rửa ly trả dần.", cost: 150_000, refund: true, reply: "Dạ em cảm ơn! Em hứa phụ quán đàng hoàng, không trốn đâu." },
          { key: "tu", text: "Để anh chị nói chú Tư sửa giá học trò cho em.", reply: "Dạ… chú Tư nhìn dữ dữ mà thương con nít lắm. Em đi năn nỉ chú liền!", hearts: ["chutu", 5] },
        ] },
      { who: "lan", title: "Nước cho đội văn nghệ", summary: "Đội văn nghệ tập tới tối, căn tin đã đóng cửa.",
        lines: [
          N("Đội văn nghệ tụi em tập tới tối mà khát quá, căn tin đóng cửa rồi."),
          N("Cô giáo hỏi quán mình bán nước cho cả đội được không, mười lăm đứa lận."),
        ],
        choices: [
          { key: "sponsor", text: "Quán mời cả đội 15 ly trà đào, coi như cổ vũ.", cost: 150_000, reply: "Trời ơi! Cả đội sẽ hô tên quán trên sân khấu cho coi!" },
          { key: "discount", text: "Quán bán giá học trò, nửa giá cho cả đội.", reply: "Dạ vậy là đỡ cho tụi em lắm rồi. Em cảm ơn anh chị!" },
        ] },
    ],
    final: { who: "lan", title: "Đêm văn nghệ cuối phố" },
    endings: [
      { id: "demnhac", title: "Đêm nhạc góc phố", need: ["stage", "sponsor"], text: "Sau hội diễn, Lan về hát ngay tại quán. Cả phố kéo ra nghe, ai cũng nhớ tên quán có “cô ca sĩ nhỏ”.",
        lines: [
          N("Anh chị ơi, em hát xong rồi! Cả trường vỗ tay, cô giáo khen em không run chút nào."),
          N("Tối nay em hát lại ở quán được không? Cô Ba nói sẽ kêu cả xóm ra nghe."),
          M("Được chứ! Quán dành chỗ đẹp nhất cho em."),
        ],
        reward: { rep: 8, aw: 8, rate: 1.03, hearts: [["lan", 20], ["nam", 10]] } },
      { id: "phuquan", title: "Cậu phụ quán nhỏ", need: ["lend"], text: "Nam chở Lan tới hội diễn kịp giờ. Từ đó, sáng Chủ nhật nào Nam cũng tới phụ quán rửa ly, trả đủ tiền ứng trước.",
        lines: [
          N("Nam chở em tới vừa kịp! Xe chạy êm ru luôn anh chị."),
          N("Nam nói cuối tuần này trả đủ tiền cho quán rồi. Bạn ấy còn xin phụ quán tiếp, nói làm ở đây vui."),
          M("Hai đứa giỏi lắm. Cuối tuần nào quán cũng chờ."),
        ],
        reward: { rep: 5, hearts: [["nam", 20], ["lan", 10]] } },
      { id: "santruong", title: "Tiếng hát trên sân trường", text: "Lan hát rất hay ở hội diễn. Tấm ảnh cả đội văn nghệ được dán ở bảng tin trường, góc ảnh có ly trà đào của quán.",
        lines: [
          N("Em hát xong rồi, không quên lời câu nào hết!"),
          M("Giỏi quá! Anh chị biết em làm được mà."),
          N("Năm sau em hát nữa. Lúc đó em mời anh chị tới coi nha."),
        ],
        reward: { rep: 5, hearts: [["lan", 15]] } },
    ],
  },
  {
    id: "trienlam", title: "Phố Hiên Nhà trong sổ vẽ", blurb: "Sổ vẽ của Mai đã đủ bốn mùa phố Hiên Nhà. Nhà văn hoá phường mời Mai làm một triển lãm nhỏ.",
    startDay: 8, needRep: 3,
    chapters: [
      { who: "mai", title: "Bốn mùa trong sổ vẽ", summary: "Mai được mời làm triển lãm nhưng còn ngại vì tranh toàn vẽ chuyện thường ngày.",
        lines: [
          N("Anh chị ơi, sổ vẽ của em đủ bốn mùa phố Hiên Nhà rồi nè!"),
          N("Bên nhà văn hoá phường coi được, hỏi em có muốn làm một triển lãm nhỏ không."),
          N("Mà em hơi ngại. Tranh toàn mấy cái bình thường: xe cà phê, chú Tư sửa xe, cô Ba ngồi quạt…"),
        ],
        choices: [
          { key: "proud", text: "Bình thường mới quý. Ai coi cũng thấy phố mình trong đó.", reply: "Nghe anh chị nói em thấy tự tin hẳn. Để em chọn tranh!" },
          { key: "ask", text: "Hỏi bà con trong phố thử đi, ai cũng sẽ muốn coi.", reply: "Ý hay! Để em đi hỏi cô Ba với chú Tư trước.", hearts: ["coba", 5] },
        ] },
      { who: "mai", title: "Treo tranh ở đâu", summary: "Mai phân vân treo tranh ở nhà văn hoá hay ngay giữa phố.",
        lines: [
          N("Nhà văn hoá cho mượn phòng cuối tuần, có đèn đàng hoàng."),
          N("Mà em cũng muốn treo ngay ở phố, chỗ mấy bức tranh được vẽ ra…"),
        ],
        choices: [
          { key: "street", text: "Treo dọc hiên phố quanh quán mình, người đi ngang coi luôn.", reply: "Triển lãm giữa phố! Mưa thì mình dọn vô hiên. Em thích lắm." },
          { key: "hall", text: "Treo ở nhà văn hoá cho trang trọng, quán mang cà phê tới mời khách.", reply: "Vậy tranh được giữ kỹ, mà vẫn có mùi cà phê của quán. Hay quá!" },
        ] },
      { who: "mai", title: "Tấm thiệp in tranh", summary: "Mai muốn in tranh thành thiệp tặng người xem nhưng đang kẹt tiền in.",
        lines: [
          N("Em tính in tranh thành thiệp tặng người tới xem."),
          N("In một trăm tấm mất 200.000đ. Em đang hơi kẹt…"),
        ],
        choices: [
          { key: "print", text: "Quán góp tiền in, mặt sau in tên quán.", cost: 200_000, reply: "Vậy ai cầm thiệp cũng nhớ tới quán! Em vẽ thêm cái xe cà phê ở góc nha." },
          { key: "sell", text: "Bán thiệp lấy tiền ủng hộ quỹ khuyến học trường cuối phố.", reply: "Ý này hay quá. Tranh phố mình giúp lại mấy đứa nhỏ trong phố." },
        ] },
    ],
    final: { who: "mai", title: "Phố Hiên Nhà trong sổ vẽ" },
    endings: [
      { id: "giuapho", title: "Triển lãm giữa phố", need: ["street", "print"], text: "Tranh của Mai treo dọc hiên phố. Thiệp in tên quán theo người xem đi khắp thành phố.",
        lines: [
          N("Anh chị coi kìa, người ta đứng coi tranh kín cả vỉa hè!"),
          N("Có chị ở quận khác cầm tấm thiệp hỏi đường tới quán. Thiệp đi xa hơn em tưởng."),
          M("Tranh của Mai đưa người ta về phố mình đó."),
        ],
        reward: { rep: 6, aw: 12, rate: 1.03, hearts: [["mai", 20]] } },
      { id: "khuyenhoc", title: "Tranh vẽ giúp trường", need: ["sell"], text: "Thiệp tranh của Mai bán hết trong một buổi sáng. Toàn bộ tiền gửi vào quỹ khuyến học của trường cuối phố.",
        lines: [
          N("Thiệp bán hết rồi anh chị ơi! Cô hiệu trưởng gửi lời cảm ơn cả quán nữa."),
          M("Tranh đẹp mà làm được việc tốt, vui ghê."),
          N("Em sẽ vẽ tiếp. Năm sau mình làm nữa nha."),
        ],
        reward: { rep: 10, hearts: [["mai", 20], ["lan", 5]] } },
      { id: "nhavanhoa", title: "Triển lãm ở nhà văn hoá", text: "Triển lãm nhỏ ở nhà văn hoá phường đông khách. Bàn cà phê của quán đặt ngay cửa, ai vô cũng ghé.",
        lines: [
          N("Triển lãm xong rồi! Em hồi hộp suốt mà ai cũng khen."),
          M("Sổ vẽ của Mai xứng đáng được treo lên mà."),
          N("Cảm ơn anh chị đã tin em. Bức tranh xe cà phê em để dành tặng quán."),
        ],
        reward: { rep: 6, aw: 5, hearts: [["mai", 15]] } },
    ],
  },
];

export const arcDef = (id: string): Arc | undefined => ARCS.find((a) => a.id === id);
