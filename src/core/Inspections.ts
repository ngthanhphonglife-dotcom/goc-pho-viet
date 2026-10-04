import type { GameState } from "./GameState";
import type { Papers } from "./Papers";
import { formatMoney } from "./GameState";

/**
 * Kiểm tra & xử phạt (Phase 18) — phỏng theo đời thật, đã đơn giản hoá cho trò chơi.
 * Nguyên tắc: lần đầu vi phạm chỉ nhắc nhở; lần sau vẫn vi phạm mới phạt; chấp hành tốt thì được cộng uy tín.
 */
export type InspectKind = "sidewalk" | "food";
export type InspectResult = "clean" | "ok" | "warn" | "fine";
export interface Outcome { kind: InspectKind; result: InspectResult; fine: number; reputation: number; lines: string[]; missing: string[] }

export const FINE: Record<InspectKind, number> = { sidewalk: 150_000, food: 300_000 };
export const REP_OK: Record<InspectKind, number> = { sidewalk: 1, food: 3 };
export const REP_FINE: Record<InspectKind, number> = { sidewalk: -3, food: -5 };
export const OFFICER: Record<InspectKind, { id: string; name: string }> = {
  sidewalk: { id: "tratu", name: "Trật tự đô thị" },
  food: { id: "yte", name: "Cán bộ y tế phường" },
};

export class Inspections {
  constructor(private state: GameState, private papers: Papers) {}

  /** Quán có đang dùng thêm vỉa hè không (bàn ghế thêm hoặc đồ trang trí). */
  get usingSidewalk(): boolean {
    const s = this.state.value;
    return (s.upgrades?.seats ?? 0) > 0 || (s.decor?.placed.length ?? 0) > 0;
  }
  warnings(kind: InspectKind): number { return this.papers.data.warn?.[kind] ?? 0; }

  /** Kết quả nếu kiểm tra ngay bây giờ (chưa ghi gì). */
  preview(kind: InspectKind): Outcome {
    const day = this.state.value.day;
    let missing: string[] = [];
    if (kind === "sidewalk") {
      if (!this.usingSidewalk) {
        return { kind, result: "clean", fine: 0, reputation: 0, missing, lines: ["Chào chủ quán, tôi bên trật tự đô thị phường. Quầy nằm gọn trong ô kẻ vạch, không bày thêm gì ra vỉa hè. Tốt lắm, chúc chủ quán buôn bán thuận lợi."] };
      }
      if (!this.papers.valid("sidewalk")) missing = ["Giấy phép sử dụng tạm thời vỉa hè còn hạn"];
    } else {
      if (!this.papers.valid("health")) missing.push("Giấy khám sức khoẻ còn hạn");
      if (!this.papers.valid("food")) missing.push("Cam kết an toàn thực phẩm");
    }
    const intro = kind === "sidewalk" ? "Chào chủ quán, tôi bên trật tự đô thị phường, kiểm tra việc sử dụng vỉa hè." : "Chào chủ quán, tôi là cán bộ trạm y tế phường, kiểm tra an toàn thực phẩm định kỳ.";
    if (!missing.length) {
      const bonus = this.papers.data.lastOk?.[kind] === day ? 0 : REP_OK[kind];
      const ok = kind === "sidewalk"
        ? `Giấy phép còn hạn tới hết Ngày ${this.papers.doc("sidewalk")!.until}, bàn ghế xếp gọn, có chừa lối đi. Cảm ơn chủ quán đã chấp hành.`
        : "Giấy khám sức khoẻ còn hạn, đã ký cam kết, đá và ly được che đậy sạch sẽ. Quầy đạt yêu cầu, cảm ơn chủ quán.";
      return { kind, result: "ok", fine: 0, reputation: bonus, missing, lines: [intro, ok] };
    }
    const what = missing.join(", ");
    const where = kind === "sidewalk" ? "Uỷ ban phường" : "trạm y tế phường";
    if (this.warnings(kind) < 1) {
      return { kind, result: "warn", fine: 0, reputation: 0, missing, lines: [intro,
        kind === "sidewalk" ? `Quán đang bày bàn ghế, đồ trang trí trên vỉa hè mà chưa có ${what}. Lần này tôi nhắc nhở.` : `Quầy còn thiếu: ${what}. Lần này tôi nhắc nhở và hướng dẫn.`,
        `Chủ quán ra ${where} làm cho đủ nhé. Lần kiểm tra sau còn thiếu là phải lập biên bản.`] };
    }
    const fine = Math.min(FINE[kind], Math.max(0, this.state.value.money));
    return { kind, result: "fine", fine, reputation: REP_FINE[kind], missing, lines: [intro,
      `Quán vẫn thiếu: ${what}. Lần trước đã nhắc nên lần này tôi lập biên bản xử phạt ${formatMoney(FINE[kind])}.`,
      `Mời chủ quán sớm ra ${where} bổ sung để khỏi bị phạt tiếp.`] };
  }

  /** Thực hiện kiểm tra: ghi nhắc nhở / trừ tiền phạt / cộng trừ uy tín. */
  run(kind: InspectKind): Outcome {
    const out = this.preview(kind);
    const day = this.state.value.day;
    this.state.update((s) => {
      const p = (s.papers ??= { docs: {} });
      const warn = (p.warn ??= {});
      p.checks = (p.checks ?? 0) + 1;
      if (out.result === "warn") warn[kind] = (warn[kind] ?? 0) + 1;
      else if (out.result === "fine") { warn[kind] = (warn[kind] ?? 0) + 1; s.money -= out.fine; p.fines = (p.fines ?? 0) + out.fine; }
      else { warn[kind] = 0; if (out.result === "ok") (p.lastOk ??= {})[kind] = day; } // chấp hành rồi → xoá nhắc nhở cũ
      s.reputation = Math.max(0, s.reputation + out.reputation);
    });
    return out;
  }
}
