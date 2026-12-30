import { HELPER } from "./Plans";
import { BRANCH, CART2 } from "./Cart2";
import type { GameStateData } from "./GameState";
import { upkeepOf } from "../data/economy";

/** Số liệu bán hàng trong ngày + lịch sử các ngày (Phase 10). */
export interface DayStats {
  cups: number; revenue: number; tips: number; happy: number; okay: number; lost: number;
  cost?: number;
  /** Số ly theo món: { den: 3, … } */
  byRecipe?: Record<string, number>;
  /** Số ly theo giờ: chỉ số 0 = 06:00–07:00 … 17 = 23:00–24:00 */
  byHour?: number[];
  /** Uy tín lúc bắt đầu ghi số liệu của ngày. */
  repStart?: number;
  /** Uy tín đã nhận từ bán hàng trong ngày (có mức tối đa mỗi ngày — Phase 24). */
  repSales?: number;
  /** Hôm nay Mai có giao ly giúp (tính tiền công cuối ngày). */
  helperUsed?: boolean;
  /** Phase 41: tiền công từng người phụ hôm nay (ghi khi họ làm việc lần đầu trong ngày). */
  staffPay?: Record<string, number>;
  /** Phase 42: số liệu xe thứ hai hôm nay. */
  cart2?: import("./Cart2").Cart2Day;
  /** Phase 108: sổ chuỗi quán, chốt lúc xem sổ cuối ngày. */
  chain?: import("./Chain").ChainDay;
  /** Phase 44: đơn giao hàng hôm nay. */
  delivery?: import("./Delivery").DeliveryDay;
  /** Phase 51: khách ngồi lại, ly mang ra bàn, bàn đã dọn hôm nay. */
  tables?: { sat: number; served: number; cleaned: number };
  /** 0.101.100: số phần bánh ngọt bán ở tủ bánh; tiền phục vụ bàn và đêm nhạc đã trả hôm nay. */
  cakes?: number; service?: number;
  /** Phase 56: khách vãng lai sang quán đối diện hôm nay. */
  rival?: number;
}
export interface DayRecord { day: number; revenue: number; tips: number; cost: number; profit: number; cups: number; upkeep?: number; wage?: number; cakes?: number; service?: number; cart2?: { cups: number; revenue: number; tips: number; upkeep: number }; chain?: { shops: number; cups: number; net: number; rep: number }; delivery?: { orders: number; paid: number; fee: number; failed: number }; tables?: { sat: number; served: number; cleaned: number }; rival?: number }
export const HISTORY_MAX = 7;
export const HOURS = 18;

/** Lấy (hoặc tạo) số liệu của ngày hôm nay. */
export function ensureToday(s: GameStateData): DayStats {
  const t = (s.today ??= { cups: 0, revenue: 0, tips: 0, happy: 0, okay: 0, lost: 0 });
  t.repStart ??= s.reputation;
  return t;
}

export interface Summary extends DayRecord {
  served: number; happy: number; okay: number; lost: number;
  /** % khách hài lòng trên tổng khách đã tới (0–100), null nếu chưa có khách. */
  satisfaction: number | null;
  repDelta: number;
  best: string | null;
  byHour: number[];
}

export function summarize(s: Readonly<GameStateData>): Summary {
  const t: DayStats = s.today ?? { cups: 0, revenue: 0, tips: 0, happy: 0, okay: 0, lost: 0 };
  const cost = t.cost ?? 0;
  const up = s.upgrades ?? {};
  const wage = t.staffPay ? Object.values(t.staffPay).reduce((a, b) => a + b, 0) : t.helperUsed ? HELPER.wage : 0;
  const upkeep = upkeepOf(1 + Math.min(up.canopy ?? 0, up.machine ?? 0, up.menu ?? 0), t.cups);
  const total = t.happy + t.okay + t.lost;
  let best: string | null = null;
  for (const [id, n] of Object.entries(t.byRecipe ?? {})) if (n > 0 && (!best || n > (t.byRecipe![best] ?? 0))) best = id;
  const byHour = Array.from({ length: HOURS }, (_, i) => t.byHour?.[i] ?? 0);
  // Phase 42: xe thứ hai — doanh thu, tip đã vào ví lúc bán; chi phí giữ xe trừ cuối ngày nếu hôm nay có bán
  const c2 = t.cart2 && t.cart2.cups ? { cups: t.cart2.cups, revenue: t.cart2.revenue, tips: t.cart2.tips, upkeep: s.cart2?.branch ? BRANCH.upkeep : CART2.upkeep } : undefined;
  const c2net = c2 ? c2.revenue + c2.tips - c2.upkeep : 0;
  const ch = t.chain ? { shops: Object.keys(t.chain.per).length, cups: t.chain.cups, net: t.chain.net, rep: t.chain.rep } : undefined;
  // Phase 44: đơn giao hàng — tiền (đã trừ phí ứng dụng) vào ví lúc shipper lấy đơn
  const dl = t.delivery && (t.delivery.orders || t.delivery.failed) ? { ...t.delivery } : undefined;
  return {
    day: s.day, revenue: t.revenue, tips: t.tips, cost, upkeep, ...(wage ? { wage } : {}), ...(c2 ? { cart2: c2 } : {}), ...(ch ? { chain: ch } : {}), ...(dl ? { delivery: dl } : {}), ...(t.tables && (t.tables.sat || t.tables.served) ? { tables: { ...t.tables } } : {}), ...(t.rival ? { rival: t.rival } : {}), ...(t.cakes ? { cakes: t.cakes } : {}), ...(t.service ? { service: t.service } : {}), profit: t.revenue + t.tips - cost - upkeep - wage - (t.service ?? 0) + c2net + (ch?.net ?? 0) + (dl?.paid ?? 0), cups: t.cups,
    served: t.happy + t.okay, happy: t.happy, okay: t.okay, lost: t.lost,
    satisfaction: total ? Math.round((t.happy / total) * 100) : null,
    repDelta: s.reputation - (t.repStart ?? s.reputation), best, byHour,
  };
}
