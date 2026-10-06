import { BEST_FRIEND, FRIENDS, HEART_AT, HEART_MAX, STORY_REPUTATION, TALK_POINTS, friend, type Chapter } from "../data/stories";
import type { GameState } from "./GameState";

/** Thân thiết với hàng xóm (Phase 15): điểm, tim, quà mỗi ngày, chuyện đã nghe, sở thích đã biết. */
export interface Relation { pts: number; talked?: number; gifted?: number; seen: number[]; known: string[]; best?: boolean }
export type Taste = "love" | "like" | "ok" | "dislike";
export const TASTE_POINTS: Record<Taste, number> = { love: 12, like: 7, ok: 4, dislike: 1 };
export const TASTE_TEXT: Record<Taste, string> = { love: "rất thích", like: "thích", ok: "nhận với nụ cười", dislike: "không hợp khẩu vị lắm" };
/** Hệ số theo chất lượng ly 1–3. */
const QUALITY_MUL = [0, 0.6, 1, 1.5];

export function heartsOf(pts: number): number {
  let h = 0;
  for (let i = 1; i <= HEART_MAX; i++) if (pts >= HEART_AT[i]) h = i;
  return h;
}

export class Relations {
  constructor(private state: GameState) {}

  get(id: string): Relation { return this.state.value.relations?.[id] ?? { pts: 0, seen: [], known: [] }; }
  private write(id: string, fn: (r: Relation) => void): void {
    this.state.update((s) => { const all = (s.relations ??= {}); fn((all[id] ??= { pts: 0, seen: [], known: [] })); });
  }
  isFriend(id: string): boolean { return !!friend(id); }
  hearts(id: string): number { return heartsOf(this.get(id).pts); }
  /** Tiến độ tới tim kế tiếp (0–1) và số điểm còn thiếu (null nếu đã 5 tim). */
  progress(id: string): { ratio: number; missing: number | null } {
    const p = this.get(id).pts, h = heartsOf(p);
    if (h >= HEART_MAX) return { ratio: 1, missing: null };
    return { ratio: (p - HEART_AT[h]) / (HEART_AT[h + 1] - HEART_AT[h]), missing: HEART_AT[h + 1] - p };
  }

  taste(id: string, recipe: string): Taste {
    const f = friend(id)!;
    return f.love === recipe ? "love" : f.like.includes(recipe) ? "like" : f.dislike.includes(recipe) ? "dislike" : "ok";
  }
  talkedToday(id: string): boolean { return this.get(id).talked === this.state.value.day; }
  giftedToday(id: string): boolean { return this.get(id).gifted === this.state.value.day; }

  /** Cộng điểm; trả về số tim trước / sau. */
  private add(id: string, n: number): { before: number; after: number } {
    const before = this.hearts(id);
    this.write(id, (r) => { r.pts += n; });
    return { before, after: this.hearts(id) };
  }

  /** Cộng thẳng điểm thân thiết (quà khởi đầu của cốt truyện). */
  boost(id: string, n: number): void { if (this.isFriend(id) && n > 0) this.add(id, n); }

  /** Trò chuyện: mỗi ngày lần đầu được cộng điểm. Trả về điểm vừa cộng (0 nếu hôm nay đã nói rồi). */
  talk(id: string): { gained: number; before: number; after: number } {
    if (!this.isFriend(id) || this.talkedToday(id)) return { gained: 0, before: this.hearts(id), after: this.hearts(id) };
    const day = this.state.value.day;
    this.write(id, (r) => { r.talked = day; });
    return { gained: TALK_POINTS, ...this.add(id, TALK_POINTS) };
  }

  /** Điểm của một món quà (chưa tặng). */
  giftPoints(id: string, recipe: string, quality: number): number {
    return Math.max(1, Math.round(TASTE_POINTS[this.taste(id, recipe)] * (QUALITY_MUL[quality] ?? 1)));
  }

  /** Tặng một ly: mỗi người mỗi ngày một lần. Ghi nhớ sở thích vừa biết. Trả về null nếu hôm nay đã tặng. */
  gift(id: string, recipe: string, quality: number): { gained: number; taste: Taste; before: number; after: number } | null {
    if (!this.isFriend(id) || this.giftedToday(id)) return null;
    const day = this.state.value.day, taste = this.taste(id, recipe), gained = this.giftPoints(id, recipe, quality);
    this.write(id, (r) => { r.gifted = day; if (!r.known.includes(recipe)) r.known.push(recipe); });
    return { gained, taste, ...this.add(id, gained) };
  }

  /** Chương chuyện đã đủ tim mà chưa nghe (chương sớm nhất). */
  pendingStory(id: string): { index: number; chapter: Chapter } | null {
    const f = friend(id);
    if (!f) return null;
    const r = this.get(id), h = heartsOf(r.pts);
    const i = f.chapters.findIndex((c, k) => c.hearts <= h && !r.seen.includes(k));
    return i < 0 ? null : { index: i, chapter: f.chapters[i] };
  }

  /** Đã nghe xong một chương: ghi vào nhật ký, cộng uy tín. */
  markSeen(id: string, index: number): void {
    if (this.get(id).seen.includes(index)) return;
    this.write(id, (r) => { r.seen.push(index); });
    this.state.update((s) => { s.reputation += STORY_REPUTATION; });
  }

  /** Đạt 5 tim lần đầu → nhận quà bạn thân (một lần). Trả về true nếu vừa nhận. */
  claimBestFriend(id: string): boolean {
    if (this.hearts(id) < HEART_MAX || this.get(id).best) return false;
    this.write(id, (r) => { r.best = true; });
    this.state.update((s) => { s.money += BEST_FRIEND.money; s.reputation += BEST_FRIEND.reputation; });
    return true;
  }

  /** Tổng số chương đã nghe / tổng số chương. */
  get storyCount(): [number, number] {
    return [FRIENDS.reduce((n, f) => n + this.get(f.id).seen.length, 0), FRIENDS.reduce((n, f) => n + f.chapters.length, 0)];
  }
}
