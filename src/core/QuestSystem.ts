import type { GameState, Quest } from "./GameState";

/** Nhiệm vụ (Phase 6). Định nghĩa cố định ở đây; tiến độ nằm trong GameState (được lưu). */
export interface QuestStep { kind: "talk" | "visit"; id: string; label: string }
export interface QuestDef {
  id: string;
  title: string;
  giver: string;          // id nhân vật giao
  giverName: string;
  desc: string;
  /** Các việc cần làm (không tính thứ tự). Rỗng = nhiệm vụ đếm số (count). */
  steps: QuestStep[];
  /** Nhiệm vụ đếm: khoá sự kiện + số cần đạt. */
  count?: { key: string; target: number };
  reward: { money: number; reputation: number };
  /** Loại: chính (chuỗi phát triển quán) hay phụ (hàng xóm nhờ). Không ghi = phụ. */
  kind?: "main" | "side";
  /** Nhiệm vụ chính kế tiếp: tự nhận khi nhiệm vụ này xong. */
  next?: string;
}

export const QUESTS: Record<string, QuestDef> = {
  "sell-20-coffee": {
    id: "sell-20-coffee", title: "Bán 20 ly cà phê", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Bán đủ 20 ly cà phê cho bà con khu phố để quán có đà.", steps: [], count: { key: "sell-coffee", target: 20 },
    reward: { money: 100_000, reputation: 10 }, kind: "main", next: "rep-30",
  },
  "rep-30": {
    id: "rep-30", title: "Đạt 30 uy tín", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Phục vụ khách chu đáo để quán được bà con biết đến (uy tín Lv.2).", steps: [], count: { key: "rep", target: 30 },
    reward: { money: 50_000, reputation: 2 }, kind: "main", next: "sell-bacxiu-10",
  },
  "sell-bacxiu-10": {
    id: "sell-bacxiu-10", title: "Bán 10 ly Bạc xỉu", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Món mới Bạc xỉu cần sữa tươi — mua ở tạp hoá Cô Ba rồi bán thử 10 ly.", steps: [], count: { key: "sell:bacxiu", target: 10 },
    reward: { money: 120_000, reputation: 8 }, kind: "main", next: "skill-1",
  },
  // 0.113.0: mốc nhỏ xen giữa, để đoạn đầu không dài lê thê
  "skill-1": {
    id: "skill-1", title: "Quen tay một món", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Tự pha 8 ly Ngon trở lên của cùng một món. Quen tay rồi thì có nút Pha nhanh.", steps: [], count: { key: "skills", target: 1 },
    reward: { money: 80_000, reputation: 3 }, kind: "main", next: "rep-80",
  },
  "rep-80": {
    id: "rep-80", title: "Đạt 80 uy tín", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Giữ chất lượng đều tay để quán thành chỗ quen của khu phố (uy tín Lv.3).", steps: [], count: { key: "rep", target: 80 },
    reward: { money: 80_000, reputation: 2 }, kind: "main", next: "sell-tradao-10",
  },
  "sell-tradao-10": {
    id: "sell-tradao-10", title: "Bán 10 ly Trà đào", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Trà đào mát lạnh hợp ngày nắng. Cần Đào ngâm (mua ở tạp hoá Cô Ba). Bán thử 10 ly.", steps: [], count: { key: "sell:tradao", target: 10 },
    reward: { money: 150_000, reputation: 10 }, kind: "main", next: "happy-50",
  },
  "happy-50": {
    id: "happy-50", title: "Làm hài lòng 50 khách", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Pha ngon và giao nhanh để 50 khách ra về vui vẻ.", steps: [], count: { key: "happy", target: 50 },
    reward: { money: 200_000, reputation: 15 }, kind: "main", next: "regulars-2",
  },
  "regulars-2": {
    id: "regulars-2", title: "Có 2 khách quen", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Khách ghé nhiều lần, được phục vụ chu đáo thì thành khách quen.", steps: [], count: { key: "regulars", target: 2 },
    reward: { money: 100_000, reputation: 4 }, kind: "main", next: "rep-160",
  },
  "rep-160": {
    id: "rep-160", title: "Đạt 160 uy tín", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Quán đông khách hẳn lên (uy tín Lv.4).", steps: [], count: { key: "rep", target: 160 },
    reward: { money: 150_000, reputation: 3 }, kind: "main", next: "skill-3",
  },
  "skill-3": {
    id: "skill-3", title: "Quen tay 3 món", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Tự pha mỗi món 8 ly Ngon trở lên, giờ cao điểm đỡ cập rập.", steps: [], count: { key: "skills", target: 3 },
    reward: { money: 150_000, reputation: 4 }, kind: "main", next: "stall-3",
  },
  "stall-3": {
    id: "stall-3", title: "Nâng quầy lên Lv.3", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Vào Nâng cấp, đưa mọi hạng mục của quầy lên mức 2.", steps: [], count: { key: "stall", target: 3 },
    reward: { money: 200_000, reputation: 5 }, kind: "main", next: "rep-280",
  },
  "rep-280": {
    id: "rep-280", title: "Đạt 280 uy tín", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Trở thành quán cà phê nổi tiếng nhất phố Hiên Nhà (uy tín Lv.5).", steps: [], count: { key: "rep", target: 280 },
    reward: { money: 300_000, reputation: 5 }, kind: "main", next: "rep-480",
  },
  // 0.110.0 (Phase 108): từ Lv.6, dựng chuỗi quán
  "rep-480": {
    id: "rep-480", title: "Đạt 480 uy tín", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Cả phường nhắc tên quán bạn (uy tín Lv.6).", steps: [], count: { key: "rep", target: 480 },
    reward: { money: 300_000, reputation: 5 }, kind: "main", next: "chain-1",
  },
  "chain-1": {
    id: "chain-1", title: "Mở quán thứ hai của bạn", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Vào Quầy hàng, Kế hoạch lớn, Chuỗi quán để mở Quán cổng trường.", steps: [], count: { key: "chain-sites", target: 1 },
    reward: { money: 500_000, reputation: 8 }, kind: "main", next: "chain-cups-200",
  },
  "chain-cups-200": {
    id: "chain-cups-200", title: "Chuỗi quán bán 200 ly", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Chọn món khách đang thích và ghé thăm để quán giữ nề nếp.", steps: [], count: { key: "chain-cups", target: 200 },
    reward: { money: 500_000, reputation: 8 }, kind: "main", next: "rep-720",
  },
  "rep-720": {
    id: "rep-720", title: "Đạt 720 uy tín", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Đi đâu cũng gặp người biết quán (uy tín Lv.7).", steps: [], count: { key: "rep", target: 720 },
    reward: { money: 400_000, reputation: 5 }, kind: "main", next: "chain-up-2",
  },
  "chain-up-2": {
    id: "chain-up-2", title: "Nâng một quán lên mức 2", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Quán rộng hơn, đón thêm khách.", steps: [], count: { key: "chain-level", target: 2 },
    reward: { money: 600_000, reputation: 8 }, kind: "main", next: "chain-2",
  },
  "chain-2": {
    id: "chain-2", title: "Có 2 quán trong chuỗi", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Quán bến xe đông khách từ sáng sớm.", steps: [], count: { key: "chain-sites", target: 2 },
    reward: { money: 800_000, reputation: 10 }, kind: "main", next: "rep-1040",
  },
  "rep-1040": {
    id: "rep-1040", title: "Đạt 1.040 uy tín", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Có tiếng khắp quận (uy tín Lv.8).", steps: [], count: { key: "rep", target: 1040 },
    reward: { money: 600_000, reputation: 5 }, kind: "main", next: "chain-3",
  },
  "chain-3": {
    id: "chain-3", title: "Có 3 quán trong chuỗi", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Quán chợ đêm cuối tuần rất đông.", steps: [], count: { key: "chain-sites", target: 3 },
    reward: { money: 1_000_000, reputation: 10 }, kind: "main", next: "chain-cups-3000",
  },
  "chain-cups-3000": {
    id: "chain-cups-3000", title: "Chuỗi quán bán 3.000 ly", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Giữ các quán đều tay, ngày nào cũng có lời.", steps: [], count: { key: "chain-cups", target: 3000 },
    reward: { money: 1_200_000, reputation: 10 }, kind: "main", next: "rep-1450",
  },
  "rep-1450": {
    id: "rep-1450", title: "Đạt 1.450 uy tín", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Niềm tự hào của phố Hiên Nhà (uy tín Lv.9).", steps: [], count: { key: "rep", target: 1450 },
    reward: { money: 800_000, reputation: 5 }, kind: "main", next: "chain-4",
  },
  "chain-4": {
    id: "chain-4", title: "Có đủ 4 quán trong chuỗi", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Quán trung tâm là quán lớn nhất của bạn.", steps: [], count: { key: "chain-sites", target: 4 },
    reward: { money: 2_000_000, reputation: 15 }, kind: "main", next: "chain-up-3",
  },
  "chain-up-3": {
    id: "chain-up-3", title: "Nâng một quán lên mức 3", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Một quán lớn nhất, đẹp nhất.", steps: [], count: { key: "chain-level", target: 3 },
    reward: { money: 2_000_000, reputation: 15 }, kind: "main", next: "rep-2000",
  },
  "rep-2000": {
    id: "rep-2000", title: "Đạt 2.000 uy tín", giver: "player", giverName: "Mục tiêu của quán",
    desc: "Từ một chiếc xe thành huyền thoại cà phê vỉa hè (uy tín Lv.10).", steps: [], count: { key: "rep", target: 2000 },
    reward: { money: 3_000_000, reputation: 0 }, kind: "main",
  },
  "talk-chu-tu": {
    id: "talk-chu-tu", title: "Nói chuyện với chú Tư sửa xe", giver: "chutu", giverName: "Chú Tư",
    desc: "Chú Tư sửa xe ngay cạnh quầy của bạn. Qua chào chú một tiếng.",
    steps: [{ kind: "talk", id: "chutu", label: "Nói chuyện với Chú Tư" }],
    reward: { money: 50_000, reputation: 5 },
  },
  "meet-neighbors": {
    id: "meet-neighbors", title: "Làm quen khu phố", giver: "chutu", giverName: "Chú Tư",
    desc: "Mới về phố thì đi chào bà con một vòng: cô Ba tạp hoá, bé Mai hay ngồi quán, rồi coi bảng tin đầu hẻm.",
    steps: [{ kind: "talk", id: "coba", label: "Chào Cô Ba" }, { kind: "talk", id: "mai", label: "Chào Mai" }, { kind: "visit", id: "board", label: "Xem Bảng tin khu phố" }],
    reward: { money: 30_000, reputation: 3 },
  },
  "walk-street": {
    id: "walk-street", title: "Dạo một vòng phố Hiên Nhà", giver: "coba", giverName: "Cô Ba",
    desc: "Cô Ba dặn đi cho biết phố: ghé nhà mình, ra trạm xe buýt, rồi coi lối ra bờ sông.",
    steps: [{ kind: "visit", id: "home", label: "Ghé Nhà trọ Bà Tám" }, { kind: "visit", id: "bus", label: "Ra Trạm xe buýt" }, { kind: "visit", id: "river", label: "Xem biển Bờ sông" }],
    reward: { money: 40_000, reputation: 4 },
  },
};

export class QuestSystem {
  constructor(private state: GameState) {}

  def(id: string): QuestDef { return QUESTS[id]; }
  isActive(id: string): boolean { return this.state.value.quests.some((q) => q.id === id); }
  isDone(id: string): boolean { return (this.state.value.completed ?? []).includes(id); }
  /** Chưa nhận và chưa xong. */
  isNew(id: string): boolean { return !this.isActive(id) && !this.isDone(id); }
  flags(id: string): string[] { return this.state.value.questFlags?.[id] ?? []; }
  get active(): QuestDef[] { return this.state.value.quests.map((q) => QUESTS[q.id]).filter(Boolean); }
  get completed(): QuestDef[] { return (this.state.value.completed ?? []).map((id) => QUESTS[id]).filter(Boolean); }

  private row(d: QuestDef, current: number): Quest {
    const target = d.count ? d.count.target : d.steps.length > 1 ? d.steps.length : 0;
    return { id: d.id, title: d.title, current, target, done: false, tracked: !!d.count };
  }

  /** Nhận nhiệm vụ: đưa lên đầu danh sách để hiện trên HUD. */
  accept(id: string): void {
    if (!this.isNew(id)) return;
    this.state.update((s) => { s.quests = [this.row(QUESTS[id], 0), ...s.quests]; });
  }

  /** Save cũ đã xong chuỗi nhiệm vụ chính của bản trước: nhận tiếp nhiệm vụ mới thêm. */
  resume(): void { for (const d of this.completed) if (d.next && this.isNew(d.next)) this.accept(d.next); }

  /**
   * Báo một sự kiện (nói chuyện / ghé thăm). Trả về các nhiệm vụ vừa đủ điều kiện hoàn thành
   * (chưa trao thưởng — gọi claim() sau khi người chơi bấm nhận).
   */
  event(kind: "talk" | "visit", id: string): QuestDef[] {
    const ready: QuestDef[] = [];
    this.state.update((s) => {
      for (const q of s.quests) {
        const d = QUESTS[q.id];
        if (!d) continue;
        const step = d.steps.find((st) => st.kind === kind && st.id === id);
        if (!step) continue;
        const key = kind + ":" + id;
        const flags = (s.questFlags ??= {});
        const list = (flags[q.id] ??= []);
        if (list.includes(key)) continue;
        list.push(key);
        q.current = d.steps.length > 1 ? list.length : 0;
        if (list.length >= d.steps.length) ready.push(d);
      }
    });
    return ready;
  }

  /** Cộng tiến độ cho nhiệm vụ đếm số (vd. bán cà phê). Trả về các nhiệm vụ vừa đủ. */
  count(key: string, n = 1): QuestDef[] {
    const ready: QuestDef[] = [];
    this.state.update((s) => {
      for (const q of s.quests) {
        const d = QUESTS[q.id];
        if (!d?.count || d.count.key !== key || q.current >= d.count.target) continue;
        q.current = Math.min(d.count.target, q.current + n);
        if (q.current >= d.count.target) ready.push(d);
      }
    });
    return ready;
  }

  /** Đặt tiến độ theo một con số có sẵn (vd. điểm uy tín) — không báo lại nhiệm vụ đã đủ từ trước. Im lặng nếu không đổi. */
  setCount(key: string, value: number): void {
    const hit = this.state.value.quests.some((q) => { const d = QUESTS[q.id]; return d?.count?.key === key && q.current < Math.max(0, Math.min(d.count.target, Math.floor(value))); });
    if (!hit) return;
    this.state.update((s) => {
      for (const q of s.quests) {
        const d = QUESTS[q.id];
        if (d?.count?.key === key) q.current = Math.max(q.current, Math.max(0, Math.min(d.count.target, Math.floor(value))));
      }
    });
  }

  /** Các nhiệm vụ đếm số đã đủ nhưng chưa nhận thưởng. */
  get ready(): QuestDef[] {
    return this.state.value.quests.filter((q) => { const d = QUESTS[q.id]; return !!d?.count && q.current >= d.count.target; }).map((q) => QUESTS[q.id]);
  }

  /** Trao thưởng và chuyển nhiệm vụ sang "đã xong". Nhiệm vụ chính kế tiếp (nếu có) được nhận luôn. */
  claim(id: string): void {
    const d = QUESTS[id];
    if (!d || !this.isActive(id)) return;
    this.state.update((s) => {
      s.quests = s.quests.filter((q) => q.id !== id);
      (s.completed ??= []).push(id);
      s.money += d.reward.money;
      s.reputation += d.reward.reputation;
    });
    if (d.next) this.accept(d.next);
  }
}
