import { ARCS, ARC_CHAPTER_REP, arcDef, type Arc, type ArcChoice, type ArcEnding, type ArcLine } from "../data/arcs";
import type { Script, Node } from "../data/dialogues";
import type { GameState } from "./GameState";

/** Phase 38 — tiến độ các tuyến truyện dài. */
export interface ArcProgress {
  /** Số chương có lựa chọn đã xong (0–3). */
  ch: number;
  /** Ngày nghe chương gần nhất (chương sau mở từ hôm sau). */
  last?: number;
  /** Các lựa chọn đã chọn (key). */
  picks: string[];
  /** Kết đã đạt. */
  ending?: string;
  /** Đã báo "có chương mới" cho chương thứ mấy. */
  told?: number;
}
export type ArcsState = Record<string, ArcProgress>;

/** Chương đang chờ người chơi tới nghe. index = số chương đã xong; final = chương kết. */
export interface ArcPending { arc: Arc; index: number; final: boolean; who: string; title: string }

export class Arcs {
  enabled = true;
  constructor(private state: GameState) {}

  get(id: string): ArcProgress { return this.state.value.arcs?.[id] ?? { ch: 0, picks: [] }; }
  private write(id: string, fn: (p: ArcProgress) => void): void {
    this.state.update((s) => { const all = (s.arcs ??= {}); fn((all[id] ??= { ch: 0, picks: [] })); });
  }

  unlocked(a: Arc, level: number): boolean { return this.state.value.day >= a.startDay && level >= a.needRep; }

  /** Chương kế tiếp của một tuyến (null nếu đã kết thúc). */
  next(a: Arc): ArcPending | null {
    const p = this.get(a.id);
    if (p.ending) return null;
    if (p.ch < a.chapters.length) { const c = a.chapters[p.ch]; return { arc: a, index: p.ch, final: false, who: c.who, title: c.title }; }
    return { arc: a, index: p.ch, final: true, who: a.final.who, title: a.final.title };
  }
  /** Chương có thể nghe hôm nay (đã mở, không cùng ngày với chương trước). */
  ready(a: Arc, level: number): ArcPending | null {
    if (!this.enabled || !this.unlocked(a, level)) return null;
    const p = this.get(a.id), n = this.next(a);
    if (!n || (p.last !== undefined && p.last >= this.state.value.day)) return null;
    return n;
  }
  /** Chương đang chờ ở người này (tuyến mở sớm nhất trước). */
  pendingFor(who: string, level: number): ArcPending | null {
    for (const a of ARCS) { const n = this.ready(a, level); if (n && n.who === who) return n; }
    return null;
  }

  /** Kết của tuyến theo các lựa chọn đã có. */
  endingOf(a: Arc, picks: string[]): ArcEnding {
    return a.endings.find((e) => (e.need ?? []).every((k) => picks.includes(k))) ?? a.endings[a.endings.length - 1];
  }

  endingFor(id: string, picks: string[]): string | undefined { const a = arcDef(id); return a && this.endingOf(a, picks).id; }

  /** Kịch bản hội thoại của chương. Mỗi lựa chọn mang hiệu ứng "arc:<key>". */
  script(n: ArcPending): Script {
    const nodes: Record<string, Node> = {};
    const chain = (lines: ArcLine[], prefix: string, last: Partial<Node>) => lines.forEach((l, i) => {
      nodes[prefix + i] = { who: l.who, text: l.t, ...(i < lines.length - 1 ? { goto: prefix + (i + 1) } : last) };
    });
    if (n.final) {
      chain(this.endingOf(n.arc, this.get(n.arc.id).picks).lines, "l", {});
      return { start: "l0", nodes };
    }
    const c = n.arc.chapters[n.index];
    const money = this.state.value.money;
    chain(c.lines, "l", { choices: c.choices.map((ch, i) => ({ text: ch.text, goto: "r" + i, effects: [{ type: "action" as const, id: "arc:" + ch.key }] })) });
    c.choices.forEach((ch, i) => {
      nodes["r" + i] = (ch.cost ?? 0) > money
        ? { who: "me", text: "Mà khoan… quán chưa đủ tiền. Để mai mốt mình tính lại nha." }
        : { who: "npc", text: ch.reply };
    });
    return { start: "l0", nodes };
  }

  /**
   * Nghe xong một chương: ghi lựa chọn (trả tiền nếu có). Chương kết: ghi kết, trả về phần thưởng.
   * Trả về null nếu chưa chọn được (thiếu tiền / không chọn gì) — chương vẫn chờ.
   */
  finish(n: ArcPending, effects: { type: string; id?: string }[]): { choice?: ArcChoice; ending?: ArcEnding; refund: number } | null {
    const day = this.state.value.day, a = n.arc;
    if (n.final) {
      const p = this.get(a.id), e = this.endingOf(a, p.picks);
      const refund = a.chapters.reduce((m, c) => m + c.choices.filter((x) => x.refund && p.picks.includes(x.key)).reduce((k, x) => k + (x.cost ?? 0), 0), 0);
      this.write(a.id, (q) => { q.ending = e.id; q.last = day; });
      this.state.update((s) => { s.money += (e.reward.money ?? 0) + refund; s.reputation += e.reward.rep ?? 0; });
      return { ending: e, refund };
    }
    const key = effects.map((e) => e.id ?? "").find((id) => id.startsWith("arc:"))?.slice(4);
    const choice = a.chapters[n.index].choices.find((c) => c.key === key);
    if (!choice || (choice.cost ?? 0) > this.state.value.money) return null;
    this.write(a.id, (q) => { q.picks.push(choice.key); q.ch = n.index + 1; q.last = day; });
    this.state.update((s) => { s.money -= choice.cost ?? 0; s.reputation += ARC_CHAPTER_REP; });
    return { choice, refund: 0 };
  }

  /** Khách đông hơn nhờ các kết đã đạt (góc sách, đêm nhạc, triển lãm giữa phố…). */
  get rateMul(): number {
    let m = 1;
    for (const a of ARCS) { const e = this.get(a.id).ending; const r = e ? a.endings.find((x) => x.id === e)?.reward.rate : undefined; if (r) m *= r; }
    return Math.round(m * 1000) / 1000;
  }
  get done(): number { return ARCS.filter((a) => this.get(a.id).ending).length; }

  /** Sáng ngày mới: báo chương mới (mỗi chương một lần). */
  onNewDay(level: number, name: (id: string) => string): string[] {
    const out: string[] = [];
    for (const a of ARCS) {
      const n = this.ready(a, level);
      if (!n || this.get(a.id).told === n.index) continue;
      this.write(a.id, (q) => { q.told = n.index; });
      out.push(`Chuyện mới trong tuyến “${a.title}”: ghé gặp ${name(n.who)}`);
    }
    return out;
  }
}

