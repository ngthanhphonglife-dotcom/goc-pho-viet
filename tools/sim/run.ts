/**
 * Mô phỏng kinh tế 30 / 90 ngày (Phase 24).
 * Chạy:  npm run sim            (in bảng ra màn hình và ghi docs/balance/SIMULATION.md)
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { priceTable } from "../../src/data/economy";
import { simulate, STYLES_OF_PLAY, type Style, type Tuning } from "../../src/sim/economy";
import { DREAM } from "../../src/core/Dream";

const vnd = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
const d = (n: number | null) => (n === null ? "chưa" : "ngày " + n);
const styles: Style[] = ["casual", "steady", "expert"];
const before: Partial<Tuning> | null = process.argv.includes("--raw") ? { rateMax: 1e9, bonusMax: 1e9, repDaily: 1e9 } : null;

let md = "# Mô phỏng kinh tế — Góc Phố Việt\n\nTạo bằng `npm run sim`. Số liệu là ước lượng trung bình từ đúng các bảng số trong game.\n\n";
md += "## Bảng giá vốn / giá bán\n\n| Món | Giá bán | Giá vốn | Lãi mỗi ly | Tỉ lệ lãi |\n|---|---:|---:|---:|---:|\n";
for (const r of priceTable()) md += `| ${r.name} | ${vnd(r.price)} | ${vnd(r.cost)} | ${vnd(r.profit)} | ${r.margin}% |\n`;

for (const n of [30, 90]) {
  md += `\n## ${n} ngày\n\n| | ${styles.map((s) => STYLES_OF_PLAY[s].name).join(" | ")} |\n|---|${styles.map(() => "---:").join("|")}|\n`;
  const rs = styles.map((s) => simulate(n, s, { ...(before ?? {}), events: true, modern: true }));
  const plain = styles.map((s) => simulate(n, s, before ?? {}));
  const row = (label: string, f: (r: (typeof rs)[number]) => string) => { md += `| ${label} | ${rs.map(f).join(" | ")} |\n`; };
  row("Uy tín Lv.2", (r) => d(r.milestones.rep2)); row("Uy tín Lv.3", (r) => d(r.milestones.rep3)); row("Uy tín Lv.4", (r) => d(r.milestones.rep4)); row("Uy tín Lv.5", (r) => d(r.milestones.rep5));
  row("Quầy Lv.2", (r) => d(r.milestones.stall2)); row("Quầy Lv.3", (r) => d(r.milestones.stall3)); row("Quầy Lv.4 (tối đa)", (r) => d(r.milestones.stall4));
  row("Trang trí đủ sức hút", (r) => d(r.milestones.decorFull)); row("Mua hết mọi thứ", (r) => d(r.milestones.allBought)); row("Xong 6 công trình cho phố", (r) => d(r.milestones.projects));
  row("Số ly đã bán", (r) => String(r.totals.cups)); row("Khách bỏ đi", (r) => String(r.totals.lost));
  row("Doanh thu", (r) => vnd(r.totals.revenue)); row("Tiền tip", (r) => vnd(r.totals.tips)); row("Tiền nguyên liệu", (r) => vnd(r.totals.cost));
  row("Độ nhận biết cuối kỳ · tin đồn tốt · khách đông hơn nhờ thương hiệu", (r) => r.brand ? `${r.brand.aw} · ${r.brand.rumors} · ×${r.brand.mul}` : "");
  row("Tổng số ly: có chuyện đời sống, ngân hàng, thương hiệu, tuyến truyện / không có", (r) => `${r.totals.cups} / ${plain[rs.indexOf(r)].totals.cups}`);
  row("Tiền thưởng", (r) => vnd(r.totals.rewards)); row("Đã chi (nâng cấp, trang trí, giấy tờ, thuế)", (r) => vnd(r.totals.spent)); row("Trong đó thuế", (r) => vnd(r.totals.tax)); row("Chi phí cố định hằng ngày", (r) => vnd(r.totals.upkeep)); row("Tiền trọ (mỗi tuần)", (r) => vnd(r.totals.rent));
  row("Tiền cuối kỳ", (r) => vnd(r.final.money)); row("Lãi mỗi ngày (7 ngày cuối)", (r) => vnd(r.lateIncome));
  row("Ly mỗi ngày: ngày 1 → ngày cuối", (r) => `${r.days[0].cups} → ${r.days[n - 1].cups}`);
}
// Phase 52: cả lộ trình 4 — đơn giao hàng, hội chợ, bữa cơm, thuê mặt bằng (đủ uy tín Lv.4 + giấy phép + tiền)
{
  const n = 120;
  md += `\n## ${n} ngày, có cả lộ trình 4 (giao hàng, hội chợ, ăn uống, mặt bằng)\n\n| | ${styles.map((s) => STYLES_OF_PLAY[s].name).join(" | ")} |\n|---|${styles.map(() => "---:").join("|")}|\n`;
  const rs = styles.map((s) => simulate(n, s, { events: true, modern: true, r4: true }));
  const row = (label: string, f: (r: (typeof rs)[number]) => string) => { md += `| ${label} | ${rs.map(f).join(" | ")} |\n`; };
  row("Uy tín Lv.4", (r) => d(r.milestones.rep4)); row("Khai trương quán có mặt bằng", (r) => d(r.milestones.dream ?? null));
  row("Số ly đã bán", (r) => String(r.totals.cups)); row("Tiền cuối kỳ", (r) => vnd(r.final.money)); row("Lãi mỗi ngày (7 ngày cuối)", (r) => vnd(r.lateIncome));
}
// Phase 62: thêm lộ trình 5 — món theo buổi (luôn tính), quán đối diện kéo bớt khách vãng lai, chương 2 sau khai trương
{
  const n = 120;
  md += `\n## ${n} ngày, có cả lộ trình 4 và 5 (thêm quán đối diện, chương 2)\n\n| | ${styles.map((s) => STYLES_OF_PLAY[s].name).join(" | ")} |\n|---|${styles.map(() => "---:").join("|")}|\n`;
  const rs = styles.map((s) => simulate(n, s, { events: true, modern: true, r4: true, r5: true }));
  const row = (label: string, f: (r: (typeof rs)[number]) => string) => { md += `| ${label} | ${rs.map(f).join(" | ")} |\n`; };
  row("Uy tín Lv.4", (r) => d(r.milestones.rep4)); row("Quán đối diện khai trương", (r) => d(r.milestones.rival ?? null)); row("Hai quán làm hoà", (r) => d(r.milestones.friends ?? null));
  row("Khách vãng lai sang bên kia (cả kỳ)", (r) => String(r.totals.rival ?? 0));
  row("Khai trương quán có mặt bằng", (r) => d(r.milestones.dream ?? null)); row("Chọn con đường chương 2", (r) => d(r.milestones.ch2 ?? null));
  row("Số ly đã bán", (r) => String(r.totals.cups)); row("Tiền cuối kỳ", (r) => vnd(r.final.money)); row("Lãi mỗi ngày (7 ngày cuối)", (r) => vnd(r.lateIncome));
  const saved = styles.map((s) => simulate(n, s, { events: true, modern: true, r4: true, r5: true, save: true }));
  md += `| Khai trương nếu đủ uy tín mở quán (Lv.${DREAM.needRep}) thì để dành tiền | ${saved.map((r) => d(r.milestones.dream ?? null)).join(" | ")} |\n`;
  md += "\n### Ba con đường chương 2 (150 ngày): tiền cuối kỳ · lãi mỗi ngày 7 ngày cuối\n\n| Con đường | " + styles.slice(1).map((s) => STYLES_OF_PLAY[s].name).join(" | ") + " |\n|---|---:|---:|\n";
  for (const [p, name] of [["chain", "Mở chuỗi"], ["slow", "Sống chậm"], ["home", "Về quê"]] as const) md += `| ${name} | ${styles.slice(1).map((s) => { const r = simulate(150, s, { events: true, modern: true, r4: true, r5: true, ch2: p }); return `${vnd(r.final.money)} · ${vnd(r.lateIncome)}`; }).join(" | ")} |\n`;
}
// Phase 67: thêm lộ trình 7 — quán trong nhà (bán trong quán một phần ngày, mua đồ cho quán, phục vụ bàn, đêm nhạc, tiệc)
{
  const n = 120;
  md += `\n## ${n} ngày, có cả lộ trình 4, 5 và 7 (quán trong nhà)\n\n| | ${styles.map((s) => STYLES_OF_PLAY[s].name).join(" | ")} |\n|---|${styles.map(() => "---:").join("|")}|\n`;
  const base = styles.map((s) => simulate(n, s, { events: true, modern: true, r4: true, r5: true }));
  const rs = styles.map((s) => simulate(n, s, { events: true, modern: true, r4: true, r5: true, r7: true }));
  const row = (label: string, f: (r: (typeof rs)[number], i: number) => string) => { md += `| ${label} | ${rs.map(f).join(" | ")} |\n`; };
  row("Khai trương quán có mặt bằng", (r) => d(r.milestones.dream ?? null)); row("Mua đủ 6 món cho quán", (r) => d(r.milestones.cafeFull ?? null));
  row("Số ly đã bán (có / không có quán trong nhà)", (r, i) => `${r.totals.cups} / ${base[i].totals.cups}`);
  row("Tiền cuối kỳ (có / không)", (r, i) => `${vnd(r.final.money)} / ${vnd(base[i].final.money)}`);
  row("Lãi mỗi ngày, 7 ngày cuối (có / không)", (r, i) => `${vnd(r.lateIncome)} / ${vnd(base[i].lateIncome)}`);
}
console.log(md);
if (!before) { mkdirSync("docs/balance", { recursive: true }); writeFileSync("docs/balance/SIMULATION.md", md); }
