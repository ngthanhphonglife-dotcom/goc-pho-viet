import type { Script } from "./dialogues";

/** Quan hệ hàng xóm & câu chuyện cá nhân (Phase 15). */
export const HEART_MAX = 5;
/** Điểm thân thiết cần cho 0–5 tim. */
export const HEART_AT = [0, 20, 50, 100, 170, 260];
export const TALK_POINTS = 3;
export const STORY_REPUTATION = 2;
/** Quà khi đạt 5 tim. */
export const BEST_FRIEND = { money: 100_000, reputation: 10 };

export interface Chapter { hearts: number; title: string; summary: string; lines: [string, string, string] }
export interface Friend {
  id: string; name: string; role: string;
  /** Món rất thích / thích / không hợp. Còn lại là bình thường. */
  love: string; like: string[]; dislike: string[];
  chapters: Chapter[];
}

const ch = (hearts: number, title: string, summary: string, a: string, me: string, b: string): Chapter => ({ hearts, title, summary, lines: [a, me, b] });

export const FRIENDS: Friend[] = [
  { id: "chutu", name: "Chú Tư", role: "Thợ sửa xe", love: "den", like: ["sua"], dislike: ["tradao"], chapters: [
    ch(1, "Hai chục năm một góc phố", "Chú Tư sửa xe ở đầu hẻm từ hồi phố còn đường đất, khách quen giờ đã dắt con tới sửa xe.",
      "Hồi chú mới ra đây, phố còn đường đất, mưa xuống là lầy tới mắt cá. Vậy mà cũng hai chục năm rồi đó con.", "Hai chục năm lận hả chú? Lâu dữ!",
      "Ừa. Mấy đứa nhỏ hồi đó chú bơm xe giùm, giờ dắt con tụi nó tới sửa. Thấy vậy mà vui."),
    ch(2, "Cái hộp đồ nghề cũ", "Hộp đồ nghề là của ba chú Tư để lại; chú giữ nghề vì lời ba dặn làm cho tử tế.",
      "Con thấy cái hộp đồ nghề sét sét đó hông? Của ba chú để lại đó. Ổng dặn: sửa xe cho người ta thì phải như sửa xe cho mình.", "Hèn chi ai cũng tin chú.",
      "Chú chỉ ráng làm đúng lời ổng thôi. Con bán cà phê cũng vậy nghen, tử tế là khách nhớ."),
    ch(3, "Đứa con trai ở xa", "Con trai chú Tư làm kỹ sư ở Đà Nẵng, mỗi năm về một lần; chú nhớ nhưng ít nói ra.",
      "Thằng Hai nhà chú làm kỹ sư ngoài Đà Nẵng. Năm về được một lần. Nó kêu chú nghỉ đi, nó nuôi.", "Vậy sao chú chưa nghỉ?",
      "Nghỉ rồi ai bơm xe cho bà con? Với lại ngồi đây, thấy phố xá, chú đỡ nhớ nó hơn."),
    ch(4, "Ly cà phê của người quen", "Chú Tư coi quầy cà phê như một phần của góc phố, và coi bạn như con cháu trong nhà.",
      "Nói thiệt, hồi cái xe cà phê đổi chủ chú cũng lo. Sợ người mới không hợp phố.", "Giờ chú thấy sao?",
      "Giờ sáng nào không nghe mùi cà phê con pha là chú thấy thiếu. Con là người của phố này rồi đó."),
  ] },
  { id: "coba", name: "Cô Ba", role: "Chủ tạp hoá", love: "tratac", like: ["bacxiu"], dislike: [], chapters: [
    ch(1, "Tiệm tạp hoá của má", "Tiệm tạp hoá là của má cô Ba mở; cô đứng quầy từ năm mười sáu tuổi.",
      "Cái tiệm này má cô mở từ hồi cô còn cột tóc hai bên. Mười sáu tuổi cô đã đứng quầy tính tiền rồi.", "Vậy là cô rành hết bà con trong phố ha.",
      "Rành chớ! Nhà nào thiếu nước mắm, nhà nào sắp có đám cưới, cô biết trước hết à."),
    ch(2, "Cuốn sổ ghi nợ", "Cô Ba có cuốn sổ ghi nợ nhưng hiếm khi đòi; ai khó thì cô cho thiếu tới khi khá lên.",
      "Con coi cuốn sổ này nè. Ghi nợ đó. Mà có mấy trang cô gạch luôn, khỏi đòi.", "Sao cô lại gạch vậy?",
      "Người ta khó mới thiếu mình. Bữa nào khá lên, tự người ta quay lại. Buôn bán ở phố là vậy đó con."),
    ch(3, "Mùa bằng lăng năm ấy", "Cô Ba quen chồng vào một mùa bằng lăng nở tím; ông mất sớm, cô ở vậy giữ tiệm và nuôi con.",
      "Hồi đó ổng chạy xe ngang đây, ghé mua gói thuốc, rồi ngày nào cũng ghé. Đúng mùa bằng lăng nở.", "Rồi sao nữa cô?",
      "Rồi thành chồng cô chớ sao. Ổng đi sớm quá… Nên mỗi mùa bằng lăng, cô hay ngồi trước tiệm lâu hơn một chút."),
    ch(4, "Người giữ lửa cho phố", "Cô Ba mong phố Hiên Nhà luôn có người trẻ ở lại, và tin quầy cà phê sẽ là chỗ bà con tụ họp.",
      "Phố mình người trẻ đi hết, cô cứ sợ rồi buồn hiu. May có quán con, sáng nào cũng rộn ràng.", "Con sẽ ráng giữ quán thật lâu, cô.",
      "Ừa, vậy cô yên tâm. Thiếu gì cứ qua cô, đừng có ngại. Người nhà hết mà."),
  ] },
  { id: "mai", name: "Mai", role: "Khách quen", love: "bacxiu", like: ["tradao"], dislike: ["den"], chapters: [
    ch(1, "Góc ghế quen", "Mai làm thiết kế tự do, ngày nào cũng ngồi ở góc ghế cạnh quầy để vẽ.",
      "Em làm thiết kế tự do á. Ở nhà hoài bí ý tưởng, ra đây ngồi nghe tiếng phố là vẽ được liền.", "Vậy quán mình là văn phòng của Mai rồi.",
      "Dạ đúng luôn! Văn phòng có mùi cà phê, nhìn ra hàng bằng lăng, sang nhất thành phố."),
    ch(2, "Cuốn sổ vẽ", "Mai vẽ lại phố Hiên Nhà trong cuốn sổ nhỏ: chú Tư, cô Ba, cả xe cà phê của bạn.",
      "Cho anh chị coi nè, em vẽ phố mình đó. Đây là chú Tư, đây là cô Ba, còn đây là… xe cà phê của quán!", "Đẹp quá! Có cả con chó nhỏ nữa kìa.",
      "Hì, em tính vẽ đủ một năm bốn mùa. Biết đâu mai mốt in thành sách."),
    ch(3, "Lời mời ở thành phố lớn", "Một công ty lớn mời Mai về làm; cô phân vân vì không muốn xa góc phố này.",
      "Có công ty lớn mời em vô làm, lương cao lắm. Mà phải dọn đi xa.", "Mai tính sao?",
      "Em chưa biết nữa. Đi thì tiếc phố, ở thì sợ mình bỏ lỡ. Thôi, để em uống hết ly này rồi nghĩ tiếp."),
    ch(4, "Bức tranh tặng quán", "Mai quyết định ở lại, nhận việc từ xa, và vẽ tặng quán một bức tranh phố Hiên Nhà.",
      "Em quyết rồi! Em nhận làm từ xa, vẫn ở đây. Tranh này em vẽ tặng quán nè.", "Cảm ơn Mai, mình sẽ treo ngay chỗ đẹp nhất.",
      "Chỗ nào có người nhớ mặt mình, biết mình uống gì, chỗ đó là nhà. Em không đi đâu hết."),
  ] },
  { id: "hoang", name: "Anh Hoàng", role: "Nhân viên văn phòng", love: "den", like: ["sua"], dislike: [], chapters: [
    ch(1, "Người lúc nào cũng vội", "Anh Hoàng làm kế toán, sáng nào cũng đi ngang phố thật nhanh cho kịp giờ.",
      "Tôi làm kế toán bên kia cầu. Trễ năm phút là sếp nhìn, nên sáng nào cũng phải đi như chạy.", "Vậy để quán pha sẵn cho anh mang đi.",
      "Được vậy thì quý quá. Một ly đen đá là tôi tỉnh tới trưa."),
    ch(2, "Mười phút buổi sáng", "Anh Hoàng bắt đầu đi sớm hơn mười phút chỉ để đứng uống cà phê ở quầy.",
      "Dạo này tôi đi sớm mười phút. Đứng đây uống ly cà phê, nhìn phố một chút rồi mới đi làm.", "Mười phút đó có đáng không anh?",
      "Đáng chứ. Cả ngày chỉ có mười phút này là của riêng tôi."),
    ch(3, "Ước mơ mở tiệm sách", "Anh Hoàng mơ mở một tiệm sách nhỏ; thấy bạn dám mở quán, anh bắt đầu để dành.",
      "Nói nhỏ nghe, tôi mê mở một tiệm sách cũ. Mà hồi giờ cứ sợ, không dám.", "Biết đâu mai mốt tiệm sách nằm ngay cạnh quán mình.",
      "Thấy quán bạn đứng được, tôi cũng bắt đầu để dành rồi đó. Biết đâu thật."),
  ] },
  { id: "lan", name: "Lan", role: "Học sinh", love: "tradao", like: ["tratac"], dislike: ["den"], chapters: [
    ch(1, "Đường đi học", "Lan học lớp 11, ngày nào cũng đi bộ ngang phố Hiên Nhà cùng Nam.",
      "Dạ em học lớp mười một, trường ở cuối đường á. Ngày nào tụi em cũng đi ngang đây.", "Tan học ghé quán uống nước nha.",
      "Dạ! Mà em không uống được cà phê đâu, đắng lắm. Em mê trà thôi."),
    ch(2, "Đội văn nghệ", "Lan tập hát cho hội diễn của trường và hay run khi đứng trước đông người.",
      "Tuần sau trường em hội diễn. Em hát đơn ca mà run quá chừng luôn.", "Em hát thử một câu cho quán nghe coi.",
      "Thôi mắc cỡ lắm! … Mà đứng ở đây hát chắc đỡ run hơn trên sân khấu ha."),
    ch(3, "Lá thư gửi tương lai", "Lan muốn thi vào trường sư phạm để về dạy lại ở chính ngôi trường cuối phố.",
      "Cô giáo kêu tụi em viết thư cho mình mười năm sau. Em viết là em sẽ về dạy ở trường mình.", "Vậy mười năm nữa quán vẫn bán trà cho cô giáo Lan.",
      "Dạ, nhớ đó nha! Lúc đó em vẫn uống trà đào, không đổi đâu."),
  ] },
  { id: "nam", name: "Nam", role: "Học sinh", love: "tratac", like: ["sua"], dislike: ["den"], chapters: [
    ch(1, "Cậu học trò mê sách", "Nam học cùng lớp với Lan, lúc nào cũng ôm theo một cuốn sách.",
      "Dạ em là Nam, học chung lớp với Lan. Em hay vừa đi vừa đọc nên bị la hoài.", "Coi chừng đụng cột điện nha em.",
      "Dạ… bữa trước em đụng thiệt rồi. Giờ em chừa, tới quán mới dám mở sách."),
    ch(2, "Bài kiểm tra toán", "Nam lo bài kiểm tra toán; ngồi học ở quán cậu thấy dễ vô đầu hơn ở nhà.",
      "Mai em kiểm tra toán. Ở nhà ồn quá, em ra đây ngồi học được không ạ?", "Cứ ngồi thoải mái, quán có trà tắc mát lạnh.",
      "Dạ em cảm ơn! Lạ ghê, ngồi đây em giải ra hết mấy bài hồi tối bí."),
    ch(3, "Chiếc xe đạp cũ", "Nam để dành tiền sửa chiếc xe đạp cũ của anh trai để chở Lan đi học cho đỡ mỏi chân.",
      "Em đang để dành tiền nhờ chú Tư sửa cái xe đạp cũ của anh Hai.", "Có xe rồi đi học cho nhanh hả?",
      "Dạ… với lại chở được Lan nữa. Mà anh chị đừng nói bạn ấy nghe nha!"),
  ] },
  { id: "minh", name: "Shipper Minh", role: "Giao hàng", love: "sua", like: ["den"], dislike: [], chapters: [
    ch(1, "Chạy đơn cả ngày", "Minh giao hàng từ sáng tới tối, thuộc từng con hẻm của khu phố.",
      "Em chạy đơn từ sáu giờ sáng tới chín giờ tối. Hẻm nào trong khu này em cũng thuộc.", "Nắng mưa vậy cực không Minh?",
      "Cực mà vui chị ơi. Mỗi đơn là một người đang chờ, nghĩ vậy là chạy khoẻ re."),
    ch(2, "Gửi tiền về quê", "Minh từ miền Tây lên, mỗi tháng gửi tiền về cho má và em gái đang đi học.",
      "Quê em ở dưới miền Tây. Tháng nào em cũng gửi về cho má với nhỏ em đang học cấp ba.", "Em gái Minh học giỏi không?",
      "Giỏi lắm! Nó nói mai mốt làm bác sĩ. Em chạy thêm mấy cuốc nữa cũng đáng."),
    ch(3, "Quán ruột", "Minh giới thiệu quán cho anh em giao hàng; quầy cà phê thành chỗ nghỉ chân của cả nhóm.",
      "Em nói với mấy anh em chạy đơn rồi: muốn cà phê sữa ngon thì ghé góc phố Hiên Nhà.", "Hèn chi dạo này shipper ghé đông.",
      "Tụi em không có văn phòng, quán chị là chỗ nghỉ chân đó. Chị nhớ để dành đá cho tụi em nghen!"),
  ] },
];

export const friend = (id: string): Friend | undefined => FRIENDS.find((f) => f.id === id);

/** Kịch bản hội thoại của một chương chuyện. */
export function storyScript(c: Chapter): Script {
  return { start: "a", nodes: {
    a: { who: "npc", text: c.lines[0], choices: [{ text: c.lines[1], goto: "b" }] },
    b: { who: "npc", text: c.lines[2] },
  } };
}
