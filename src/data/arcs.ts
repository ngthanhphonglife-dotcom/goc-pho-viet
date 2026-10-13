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
export interface ArcReward { money?: number; rep?: number; aw?: number; rate?: number; hearts?: [string, number][];
  /** 0.42: món quà hiện ra trên phố (đồ trang trí, tự đặt cạnh quầy). */
  gift?: string }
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
        reward: { rep: 6, rate: 1.04, hearts: [["hoang", 20]], gift: "book_shelf" } },
      { id: "tiem", title: "Tiệm sách Hiên Nhà", need: ["own"], text: "Anh Hoàng thuê hiên nhà cô Ba mở tiệm sách riêng. Khách đọc sách xong lại băng qua quán mua cà phê.",
        lines: [
          N("Tiệm sách Hiên Nhà khai trương rồi! Bảng hiệu nhỏ xíu mà tôi đứng ngắm hoài."),
          M("Chúc mừng anh! Giờ anh là chủ tiệm thiệt rồi."),
          N("Khách tới coi sách, tôi chỉ qua quán bạn. Hai tiệm nương nhau mà sống."),
        ],
        reward: { rep: 8, rate: 1.02, hearts: [["hoang", 20], ["coba", 5]], gift: "book_sign" } },
      { id: "cuoituan", title: "Kệ sách cuối tuần", text: "Anh Hoàng vẫn đi làm, cuối tuần bày sách bán ở phố. Buổi đọc sách nào anh cũng đặt cà phê của quán.",
        lines: [
          N("Tôi chưa nghỉ việc, nhưng cuối tuần nào cũng bày sách ra phố. Vậy mà vui."),
          M("Từ từ mà chắc, anh ha."),
          N("Ừ. Thứ Bảy này có buổi đọc sách, tôi đặt quán hai chục ly nghen. Tiền đây."),
        ],
        reward: { rep: 5, money: 150_000, hearts: [["hoang", 15]], gift: "book_crate" } },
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
        reward: { rep: 8, aw: 8, rate: 1.03, hearts: [["lan", 20], ["nam", 10]], gift: "mini_stage" } },
      { id: "phuquan", title: "Cậu phụ quán nhỏ", need: ["lend"], text: "Nam chở Lan tới hội diễn kịp giờ. Từ đó, sáng Chủ nhật nào Nam cũng tới phụ quán rửa ly, trả đủ tiền ứng trước.",
        lines: [
          N("Nam chở em tới vừa kịp! Xe chạy êm ru luôn anh chị."),
          N("Nam nói cuối tuần này trả đủ tiền cho quán rồi. Bạn ấy còn xin phụ quán tiếp, nói làm ở đây vui."),
          M("Hai đứa giỏi lắm. Cuối tuần nào quán cũng chờ."),
        ],
        reward: { rep: 5, hearts: [["nam", 20], ["lan", 10]], gift: "photo_board" } },
      { id: "santruong", title: "Tiếng hát trên sân trường", text: "Lan hát rất hay ở hội diễn. Tấm ảnh cả đội văn nghệ được dán ở bảng tin trường, góc ảnh có ly trà đào của quán.",
        lines: [
          N("Em hát xong rồi, không quên lời câu nào hết!"),
          M("Giỏi quá! Anh chị biết em làm được mà."),
          N("Năm sau em hát nữa. Lúc đó em mời anh chị tới coi nha."),
        ],
        reward: { rep: 5, hearts: [["lan", 15]], gift: "photo_board" } },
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
        reward: { rep: 6, aw: 12, rate: 1.03, hearts: [["mai", 20]], gift: "easel_art" } },
      { id: "khuyenhoc", title: "Tranh vẽ giúp trường", need: ["sell"], text: "Thiệp tranh của Mai bán hết trong một buổi sáng. Toàn bộ tiền gửi vào quỹ khuyến học của trường cuối phố.",
        lines: [
          N("Thiệp bán hết rồi anh chị ơi! Cô hiệu trưởng gửi lời cảm ơn cả quán nữa."),
          M("Tranh đẹp mà làm được việc tốt, vui ghê."),
          N("Em sẽ vẽ tiếp. Năm sau mình làm nữa nha."),
        ],
        reward: { rep: 10, hearts: [["mai", 20], ["lan", 5]], gift: "frame_art" } },
      { id: "nhavanhoa", title: "Triển lãm ở nhà văn hoá", text: "Triển lãm nhỏ ở nhà văn hoá phường đông khách. Bàn cà phê của quán đặt ngay cửa, ai vô cũng ghé.",
        lines: [
          N("Triển lãm xong rồi! Em hồi hộp suốt mà ai cũng khen."),
          M("Sổ vẽ của Mai xứng đáng được treo lên mà."),
          N("Cảm ơn anh chị đã tin em. Bức tranh xe cà phê em để dành tặng quán."),
        ],
        reward: { rep: 6, aw: 5, hearts: [["mai", 15]], gift: "frame_art" } },
    ],
  },
  // ---- 0.42: ba tuyến mới ----
  {
    id: "chutu", title: "Hộp đồ nghề của ba", blurb: "Con trai Chú Tư ở Đà Nẵng muốn rước chú ra ở cùng. Chú thương con mà cũng thương góc phố hai chục năm.",
    startDay: 10, needRep: 3,
    chapters: [
      { who: "chutu", title: "Lá thư từ Đà Nẵng", summary: "Thằng Hai gửi thư rủ Chú Tư nghỉ sửa xe, ra Đà Nẵng ở với con cháu.",
        lines: [
          N("Con coi nè, thằng Hai gửi thư. Nó kêu chú dẹp tiệm, ra Đà Nẵng ở với tụi nó."),
          M("Chú tính sao chú?"),
          N("Chú thương nó, thương mấy đứa cháu. Mà nghĩ tới bỏ góc phố này, bụng chú cứ nao nao."),
        ],
        choices: [
          { key: "go", text: "Chú thương con thì đi, ở đây có tụi con lo cho bà con.", reply: "Ừa… nghe con nói chú cũng nhẹ lòng. Để chú tính coi." },
          { key: "stay", text: "Chú hỏi lòng mình trước đã. Phố này cũng là nhà của chú mà.", reply: "Con nói phải. Chú cần nghĩ cho kỹ, đừng vội." },
        ] },
      { who: "coba", title: "Cô Ba kể chuyện", summary: "Cô Ba kể Chú Tư lo nhất là không ai sửa xe cho bà con trong phố.",
        lines: [
          N("Ông Tư nói với cô rồi. Ổng không sợ xa phố bằng sợ bà con hư xe không ai sửa."),
          N("Con tính giúp ổng sao? Cô thì chỉ biết nấu nồi chè tiễn ổng thôi."),
        ],
        choices: [
          { key: "nam", text: "Mình kiếm người học nghề của chú. Bé Nam mê sửa xe lắm.", reply: "Ờ ha! Thằng nhỏ hay ngồi coi ông Tư sửa xe hoài. Để cô nói ổng.", hearts: ["nam", 5] },
          { key: "party", text: "Mình làm bữa cơm cho chú, cả phố cùng ngồi lại nói chuyện.", reply: "Vậy để cô nấu nồi canh chua. Quán con lo cà phê nghen." },
        ] },
      { who: "chutu", title: "Cái hộp đồ nghề", summary: "Chú Tư muốn giao hộp đồ nghề của ba để lại cho một người đáng tin.",
        lines: [
          N("Cái hộp đồ nghề này của ba chú. Chú muốn giao cho người biết quý nó."),
          M("Chú định giao cho ai?"),
          N("Chú hỏi con đó. Con nghĩ sao?"),
        ],
        choices: [
          { key: "givenam", text: "Chú giao cho Nam, chú dạy nó cuối tuần.", reply: "Được! Nam mà chịu học thì chú dạy tới nơi tới chốn." },
          { key: "cafe", text: "Chú để ở quầy cà phê, ai cần mượn đồ thì có liền.", reply: "Hay đó. Để nó ở quán con, chú yên tâm hơn." },
        ] },
    ],
    final: { who: "chutu", title: "Hộp đồ nghề của ba" },
    endings: [
      { id: "truyennghe", title: "Truyền nghề cho Nam", need: ["stay", "nam"], text: "Chú Tư ở lại phố, cuối tuần dạy Nam sửa xe. Người ta đem xe tới sửa rồi ghé quán uống ly cà phê chờ.",
        lines: [
          N("Chú quyết rồi: chú ở lại. Thằng Hai nói tết nó dẫn mấy đứa nhỏ về thăm."),
          N("Còn bé Nam, chủ nhật nào cũng qua học nghề. Tay nó khéo lắm con."),
          M("Vậy là góc phố mình có thêm một thợ sửa xe tương lai rồi."),
        ],
        reward: { rep: 8, rate: 1.02, hearts: [["chutu", 20], ["nam", 10]], gift: "tool_box" } },
      { id: "radanang", title: "Chuyến xe ra Đà Nẵng", need: ["go"], text: "Chú Tư ra Đà Nẵng ở với con cháu, hẹn Tết về thăm phố. Hộp đồ nghề của ba chú để lại ở quán.",
        lines: [
          N("Mai chú đi rồi. Mấy chục năm chưa đi xa vậy, chú hồi hộp như con nít."),
          N("Hộp đồ nghề chú gửi lại đây. Tết chú về, con pha cho chú ly đen đá nghen."),
          M("Dạ, con giữ kỹ. Chú đi mạnh giỏi."),
        ],
        reward: { rep: 6, hearts: [["chutu", 20]], gift: "tool_box" } },
      { id: "olai", title: "Góc phố vẫn có Chú Tư", text: "Chú Tư ở lại tiệm sửa xe. Thằng Hai hiểu ba mình, hứa năm nào cũng về thăm.",
        lines: [
          N("Chú gọi điện nói chuyện với thằng Hai rồi. Nó hiểu chú, không ép nữa."),
          M("Vậy là sáng nào con cũng còn được nghe tiếng chú gõ xe."),
          N("Ừa. Ly cà phê của con với cái tiệm này, chú bỏ không được."),
        ],
        reward: { rep: 5, hearts: [["chutu", 15]], gift: "tool_box" } },
    ],
  },
  {
    id: "coba", title: "Tạp hoá đầu ngõ", blurb: "Đầu phố mới mở một cửa hàng tiện lợi sáng đèn cả đêm. Tiệm tạp hoá của Cô Ba vắng hẳn khách.",
    startDay: 12, needRep: 3,
    chapters: [
      { who: "coba", title: "Cửa hàng mới đầu phố", summary: "Cửa hàng tiện lợi mới mở làm tiệm của Cô Ba vắng khách.",
        lines: [
          N("Con thấy cái tiệm mới đầu phố chưa? Sáng đèn cả đêm, máy lạnh mát rượi."),
          N("Mấy đứa nhỏ qua bển hết. Tiệm cô cả buổi chiều bán được có gói kẹo."),
        ],
        choices: [
          { key: "combo", text: "Cô bán thêm xôi, bánh mì buổi sáng. Khách mua cà phê bên con ghé luôn.", reply: "Ờ, sáng nào cũng đông người đi làm. Cô thử coi!" },
          { key: "keep", text: "Cô cứ bán kiểu của cô. Người quen vẫn thích được cô hỏi han.", reply: "Con nói làm cô thấy ấm bụng. Ừ, tiệm cô bán cái tình nữa mà." },
        ] },
      { who: "mai", title: "Bảng hiệu mới cho Cô Ba", summary: "Mai muốn vẽ lại bảng hiệu cho tiệm tạp hoá của Cô Ba.",
        lines: [
          N("Anh chị ơi, em muốn vẽ lại bảng hiệu cho tiệm Cô Ba. Bảng cũ phai hết màu rồi."),
          N("Mà em sợ Cô Ba tiếc cái bảng cũ…"),
        ],
        choices: [
          { key: "sign", text: "Vẽ bảng mới thật vui mắt, có hình gánh xôi buổi sáng.", reply: "Hay quá! Em vẽ thêm cái xe cà phê bên cạnh cho hai tiệm nhìn như anh em." },
          { key: "repaint", text: "Giữ bảng cũ, chỉ sơn lại chữ cho rõ.", reply: "Dạ, giữ cái hồn cũ. Em sơn lại chữ thật đẹp." },
        ] },
      { who: "coba", title: "Cuốn sổ ghi nợ", summary: "Tiệm vắng, Cô Ba phân vân có nên đòi các khoản nợ cũ trong sổ.",
        lines: [
          N("Cuốn sổ nợ của cô dày cộm. Tiệm vắng, cô tính đi đòi bớt."),
          N("Mà nhà nào cũng khó, đòi thì ngại. Con nghĩ sao?"),
        ],
        choices: [
          { key: "forgive", text: "Cô gạch cho mấy nhà khó, như cô vẫn làm. Người ta sẽ nhớ.", reply: "Ừa, gạch thì gạch. Buôn bán ở phố, cái tình mới giữ được khách lâu." },
          { key: "remind", text: "Cô nhắc nhẹ thôi, ai trả được thì trả.", reply: "Phải rồi, nhắc khéo một tiếng. Ai khó thì để từ từ." },
        ] },
    ],
    final: { who: "coba", title: "Tạp hoá đầu ngõ" },
    endings: [
      { id: "gocsang", title: "Góc sáng Hiên Nhà", need: ["combo", "sign"], text: "Tạp hoá Cô Ba bán xôi, bánh mì buổi sáng dưới tấm bảng mới của Mai. Người đi làm mua xôi rồi qua quán mua cà phê.",
        lines: [
          N("Con coi nè, sáng nay bán hết sạch hai nồi xôi! Ai cũng hỏi mua cà phê bên con."),
          N("Bảng hiệu bé Mai vẽ ai đi ngang cũng chụp hình."),
          M("Hai tiệm mình nương nhau, vui ghê cô ha."),
        ],
        reward: { rep: 6, rate: 1.03, hearts: [["coba", 20], ["mai", 5]], gift: "rice_stall" } },
      { id: "tinhlang", title: "Tình làng nghĩa xóm", need: ["forgive"], text: "Nghe tin Cô Ba gạch nợ, bà con rủ nhau quay lại mua hàng ở tiệm cô. Tiệm đông như xưa.",
        lines: [
          N("Lạ ghê con. Từ hôm cô gạch sổ, mấy nhà rủ nhau qua mua đồ ở tiệm cô hết."),
          N("Có bà còn đem qua cho cô rổ trái cây, nói cảm ơn mấy năm cô cho thiếu."),
          M("Cô cho đi cái tình, giờ cái tình quay về với cô đó."),
        ],
        reward: { rep: 10, hearts: [["coba", 20]], gift: "rice_stall" } },
      { id: "nhuxua", title: "Tiệm tạp hoá như xưa", text: "Tiệm Cô Ba vẫn bán như xưa. Khách quen vẫn ghé, vẫn được cô hỏi han từng chuyện nhỏ.",
        lines: [
          N("Tiệm cô không đông bằng bên kia, mà khách quen vẫn ghé đều."),
          M("Người ta ghé để được cô hỏi chuyện mà cô."),
          N("Ừa. Vậy là đủ rồi con."),
        ],
        reward: { rep: 5, hearts: [["coba", 15]] } },
    ],
  },
  {
    id: "minh", title: "Trạm nghỉ của shipper", blurb: "Em gái Minh đậu đại học y. Minh vừa mừng vừa lo tiền học, mà anh em shipper trưa nắng chẳng có chỗ nghỉ chân.",
    startDay: 14, needRep: 4,
    chapters: [
      { who: "minh", title: "Tin vui từ quê", summary: "Em gái Minh đậu trường y; Minh lo không đủ tiền học cho em.",
        lines: [
          N("Anh chị ơi! Nhỏ em em đậu trường y rồi! Má gọi điện khóc quá trời."),
          M("Giỏi quá! Vậy mà sao mặt Minh buồn vậy?"),
          N("Tiền học năm đầu nhiều lắm anh chị. Em chạy hết sức mà chưa đủ."),
        ],
        choices: [
          { key: "work", text: "Minh chạy thêm ca tối, quán để dành cơm với cà phê cho.", reply: "Dạ, em ráng được! Có chỗ ghé ăn uống là em chạy khoẻ liền." },
          { key: "loan", text: "Hỏi thử quỹ khuyến học với vay vốn sinh viên ở ngân hàng phường.", reply: "Em không biết có cái đó luôn. Mai em ghé ngân hàng hỏi liền!" },
        ] },
      { who: "minh", title: "Trưa nắng không chỗ nghỉ", summary: "Anh em shipper chạy đơn giữa trưa nắng mà không có chỗ ngồi nghỉ.",
        lines: [
          N("Trưa nay nắng muốn xỉu anh chị ơi. Tụi em đứng dưới gốc cây đợi đơn, mồ hôi ướt hết áo."),
          N("Phải chi có chỗ ngồi uống ngụm nước mát…"),
        ],
        choices: [
          { key: "rest", text: "Quán đặt ghế với bình nước mát miễn phí cho shipper.", cost: 150_000, reply: "Thiệt hả anh chị? Tụi em sẽ ghé quán hoài luôn!" },
          { key: "discount", text: "Quán bớt giá cà phê cho anh em shipper.", reply: "Dạ vậy là quý lắm rồi. Em nói anh em liền." },
        ] },
      { who: "minh", title: "Đơn hàng ba chục ly", summary: "Văn phòng của anh Hoàng đặt ba chục ly cà phê giao tận nơi.",
        lines: [
          N("Anh chị ơi, văn phòng anh Hoàng đặt ba chục ly cà phê, giao trước chín giờ."),
          N("Để em chở cho nha? Em chở khéo lắm, không đổ giọt nào."),
        ],
        choices: [
          { key: "hire", text: "Nhờ Minh giao, quán trả công đàng hoàng.", reply: "Dạ! Có thêm cuốc này là tiền học nhỏ em thêm được chút." },
          { key: "self", text: "Thôi để mình tự mang qua, Minh lo đơn của Minh đi.", reply: "Dạ, anh chị cẩn thận nha. Có gì cần cứ gọi em." },
        ] },
    ],
    final: { who: "minh", title: "Trạm nghỉ của shipper" },
    endings: [
      { id: "tramnghi", title: "Trạm nghỉ shipper", need: ["rest", "hire"], text: "Góc ghế và bình nước mát cạnh quầy thành trạm nghỉ của anh em shipper. Họ ghé uống cà phê và nhận giao đơn cho quán.",
        lines: [
          N("Anh chị ơi, giờ anh em shipper cả khu đều biết trạm nghỉ của quán mình!"),
          N("Ai chở đơn ngang đây cũng ghé uống ly cà phê sữa. Có đơn giao xa tụi em nhận liền."),
          M("Vậy là quán mình có cả một đội giao hàng rồi."),
        ],
        reward: { rep: 6, rate: 1.03, money: 100_000, hearts: [["minh", 20]], gift: "rest_stop" } },
      { id: "vaovien", title: "Em gái vào trường y", need: ["loan"], text: "Em gái Minh được học bổng và vay vốn sinh viên, nhập học đúng hẹn. Minh gửi ảnh em mặc áo blouse trắng.",
        lines: [
          N("Anh chị coi nè! Nhỏ em em mặc áo blouse trắng đẹp chưa!"),
          N("Nó được học bổng, còn lại vay vốn sinh viên. Em nhẹ cả người."),
          M("Mai mốt có bác sĩ Hiên Nhà rồi đó Minh."),
        ],
        reward: { rep: 8, hearts: [["minh", 20]], gift: "rest_stop" } },
      { id: "moidon", title: "Mỗi đơn một niềm vui", text: "Minh vẫn chạy đơn từ sáng tới tối, đủ tiền học cho em. Sáng nào cũng ghé quán một ly cà phê sữa.",
        lines: [
          N("Em chạy đủ tiền học năm đầu cho nhỏ em rồi anh chị!"),
          M("Giỏi quá. Ly này quán mời Minh."),
          N("Dạ, cà phê anh chị pha là tiếp sức cho em cả ngày đó."),
        ],
        reward: { rep: 5, hearts: [["minh", 15]] } },
    ],
  },
];

export const arcDef = (id: string): Arc | undefined => ARCS.find((a) => a.id === id);
