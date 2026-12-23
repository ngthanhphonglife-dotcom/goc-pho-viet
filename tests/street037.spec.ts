import { expect, test } from "@playwright/test";
import { boot, type Safe } from "./helpers";

// 0.37.1 — Không ai đi xuyên: người qua đường, cư dân, khách không đi xuyên bàn ghế, quầy, cột, thùng rác, đồ trang trí,
// không đi xuyên qua nhau; và không ai bị kẹt đứng một chỗ quá lâu.

test.setTimeout(600_000);

test("0.37.1: không đi xuyên vật cản, không đi xuyên người, không kẹt", async ({ page }, info) => {
  const errors = await boot(page, info.project.metadata?.safe as Safe, { life: true, customers: true, crowd: true, zones: true, minds: true, classes: true, calm: true, law: true, forces: true, traffic: true } as any);
  await page.locator('[data-menu="new"]').tap();
  await page.locator('[data-panel="start"]').tap();
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(800);
  const r = await page.evaluate(() => {
    const g = (window as any).__gpv, b = g.boot, w = b.world, s = g.state;
    try { g.dialogue.close(); g.tutorial.skip(); } catch { /* bỏ qua */ }
    s.update((d: any) => { d.upgrades = { canopy: 1, machine: 1, menu: 1, seats: 3 }; });
    b.showStall?.();
    // đặt thêm vài món trang trí trên vỉa hè: người đi cũng phải tránh
    for (const [id, x, y] of [["pot_flower", 1250, 1730], ["light_pole", 1905, 1590]] as [string, number, number][]) { b.decor.grant(id); b.decor.place(id, { x, y }); }
    b.showDecor();
    const props: string[] = [], people: string[] = [];
    const boxes = () => {
      const out: { id: string; x0: number; x1: number; y0: number; y1: number }[] = [];
      w.meta.props.forEach((p: any, i: number) => {
        const sp = w.propSprites[i];
        if (!sp || !sp.visible) return;
        const d = p.stall ? w.stallOff : 0;
        if (p.boxes) for (const q of p.boxes) out.push({ id: p.id, x0: q[0] + d, y0: q[1], x1: q[2] + d, y1: q[3] });
        else if (p.solid) out.push({ id: p.id, x0: p.solid[0] + d, x1: p.solid[1] + d, y0: p.foot - 30, y1: p.foot + 4 });
      });
      w.meta.solids.forEach((q: number[], i: number) => out.push({ id: "solid" + i, x0: q[0], y0: q[1], x1: q[2], y1: q[3] }));
      return out;
    };
    const movers = () => {
      const m: { k: string; c: any; p?: any }[] = [];
      for (const p of w.life.crowd) m.push({ k: "passer:" + (p.cls?.id ?? "x"), c: p.c, p });
      for (const a of w.life.agents) if (a.lane !== undefined) m.push({ k: "walker:" + a.c.info.id, c: a.c });
      for (const c of w.customers.list) if (c.state !== "waiting" && c.state !== "served") m.push({ k: "cust:" + c.state, c: c.c });
      return m.filter((x) => x.c && x.c.visible !== false);
    };
    const still = new Map<any, { x: number; y: number; t: number; k: string }>();
    let stuck = 0, maxStill = 0, stuckEx = "";
    for (const h of [7, 9, 12, 16, 18]) {
      g.time.set(s.value.day, h * 60);
      for (let i = 0; i < 700; i++) {
        w.step(0.1);
        if (i % 2) continue;
        const bx = boxes(), ms = movers();
        for (const m of ms) {
          const q = bx.find((q) => m.c.wx > q.x0 && m.c.wx < q.x1 && m.c.wy > q.y0 && m.c.wy < q.y1);
          if (q && props.length < 8) props.push(`${m.k} trong ${q.id} @${Math.round(m.c.wx)},${Math.round(m.c.wy)} ${h}h`);
          // đứng yên quá lâu (không phải đang dừng chụp ảnh / gọi điện / rao, không đang trò chuyện)
          if (m.k.startsWith("passer") && !(m.p.pause > 0) && !(m.p.buddy && m.p.buddy.pause > 0) && !w.minds.list.find((x: any) => x.c === m.c)?.plan) {
            const o = still.get(m.c);
            if (!o || Math.abs(o.x - m.c.wx) > 2 || Math.abs(o.y - m.c.wy) > 2) still.set(m.c, { x: m.c.wx, y: m.c.wy, t: 0, k: m.k });
            else { o.t += 0.2; maxStill = Math.max(maxStill, o.t); if (o.t > 12 && o.t < 12.21) { stuck++; stuckEx = `${o.k} @${Math.round(o.x)},${Math.round(o.y)} ${h}h`; } }
          } else still.delete(m.c);
        }
        for (let a = 0; a < ms.length; a++) for (let c2 = a + 1; c2 < ms.length; c2++) {
          const A = ms[a].c, B = ms[c2].c;
          if (A.wx > 0 && A.wx < w.meta.width && Math.abs(A.wx - B.wx) < 22 && Math.abs(A.wy - B.wy) < 10 && (A.anim === "walk" || B.anim === "walk") && people.length < 8)
            people.push(`${ms[a].k} / ${ms[c2].k} @${Math.round(A.wx)},${Math.round(A.wy)} ${h}h`);
        }
      }
    }
    return { props, people, stuck, stuckEx, maxStill: Math.round(maxStill) };
  });
  console.log(JSON.stringify(r));
  expect(r.props, "không ai đi xuyên bàn ghế, quầy, cột, đồ trang trí").toEqual([]);
  // bị chắn liên tục quá 6 giây thì canStep cho qua để không kẹt mãi: chấp nhận tối đa một lần lướt sát trong cả năm khung giờ
  expect(r.people.length, "không ai đi xuyên qua người khác: " + r.people.join(" | ")).toBeLessThanOrEqual(1);
  expect(r.stuck, `không ai kẹt đứng một chỗ quá 12 giây (${r.stuckEx})`).toBe(0);
  expect(errors).toEqual([]);
});
