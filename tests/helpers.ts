import type { Page } from "@playwright/test";

export type Safe = { top: number; bottom: number; left?: number; right?: number } | undefined;

/** Mở trang, gom mọi lỗi console/mạng, chờ boot xong (đang ở Menu chính). */
export async function boot(page: Page, safe?: Safe, opts: { clear?: boolean; life?: boolean; customers?: boolean; crowd?: boolean; achievements?: boolean; traffic?: boolean; patrol?: boolean; hud?: boolean; zones?: boolean; tutorial?: boolean; fx?: boolean; auto?: boolean; prologue?: boolean; seasons?: boolean; debt?: boolean; events?: boolean; arcs?: boolean; law?: boolean; lights?: boolean; forces?: boolean } = {}) {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  // ERR_ABORTED = yêu cầu bị huỷ do trang tải lại/chuyển trang (không phải lỗi tải)
  page.on("requestfailed", (r) => { if (r.failure()?.errorText !== "net::ERR_ABORTED") errors.push("request failed: " + r.url() + " " + r.failure()?.errorText); });
  page.on("response", (r) => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
  if (safe) {
    // Chromium không giả lập được env(safe-area-inset-*): đặt thẳng biến CSS như máy có tai thỏ.
    await page.addInitScript(([t, b, l, r]) => {
      document.addEventListener("DOMContentLoaded", () => {
        document.documentElement.style.setProperty("--safe-t", t + "px");
        document.documentElement.style.setProperty("--safe-b", b + "px");
        if (l) document.documentElement.style.setProperty("--safe-l", l + "px");
        if (r) document.documentElement.style.setProperty("--safe-r", r + "px");
      });
    }, [safe.top, safe.bottom, safe.left ?? 0, safe.right ?? 0]);
  }
  // 0.101.67: trong quán mặc định là phòng nhìn ngang mới; test các phase cũ (65–82) kiểm tra phòng nhìn chéo nên ép về phòng cũ, trừ khi bật side
  await page.addInitScript(() => sessionStorage.setItem("gpv.test.norotate", "1"));
  // thành tựu tự mở + thưởng tiền (Phase 16) làm lệch số tiền các test cũ → mặc định tắt (cả sau khi tải lại trang)
  if (!opts.achievements) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noach", "1"));
  // cỡ nút mặc định giờ là "Vừa"; test các phase cũ kiểm tra bố cục gốc của Master UI nên ép cỡ "Lớn"
  // Phase 19 nối thêm các khu bên phải; test các phase cũ giữ phố ở bề rộng ban đầu (3240)
  if (!opts.zones) await page.addInitScript(() => sessionStorage.setItem("gpv.test.street", "1"));
  // Phase 20: mùa đổi thời tiết, lượng khách, thực đơn theo số ngày → test các phase cũ tắt mùa (luôn là mùa thu, không sự kiện)
  if (!opts.seasons) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noseason", "1"));
  // 0.101.77: sự kiện Giáng sinh theo ngày thật (20/12 → 01/01) → test cũ tắt đi, bật bằng opts.xmas
  if (!(opts as any).xmas) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noxmas", "1"));
  // Phase 63: nhắc điểm danh + chấm đỏ trên nút Nhiệm vụ → test các phase cũ tắt đi
  if (!(opts as any).checkin) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nocheckin", "1"));
  // Phase 25: hướng dẫn ngày đầu tự mở hội thoại và giữ khách lại → test các phase cũ tắt đi
  if (!opts.tutorial) await page.addInitScript(() => sessionStorage.setItem("gpv.test.notut", "1"));
  // Phase 26: hiệu ứng (khói, lá, tiền bay, thẻ ngày mới) chạy liên tục → test các phase cũ tắt đi
  if (!opts.fx) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nofx", "1"));
  // Phase 27: tự hạ chất lượng hình khi giật — máy test vẽ rất chậm nên mặc định tắt
  if (!opts.auto) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noauto", "1"));
  // Phase 29: màn mở đầu cốt truyện chạy trước lời Chú Tư → test các phase cũ tắt đi
  if (!opts.prologue) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noprologue", "1"));
  // Phase 30: tiền trọ hằng tuần, vay nợ → test các phase cũ tắt đi
  if (!opts.basicSettings) await page.addInitScript(() => sessionStorage.setItem("gpv.test.fullset", "1"));
  if (!(opts as any).roles) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noroles", "1"));
  if (!(opts as any).calm) await page.addInitScript(() => sessionStorage.setItem("gpv.test.dense", "1"));
  if ((opts as any).crossing || (opts.lights && !(opts as any).calm)) await page.addInitScript(() => sessionStorage.setItem("gpv.test.crossing", "1"));
  if (!(opts as any).minds) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nominds", "1"));
  if (!(opts as any).classes) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noclasses", "1"));
  if (!opts.debt) await page.addInitScript(() => sessionStorage.setItem("gpv.test.norent", "1"));
  // Phase 31: chuyện đời sống tự tìm tới mỗi sáng → test các phase cũ tắt đi
  // Phase 32: người và xe trên phố tự phạm lỗi, lực lượng tới xử lý → test các phase cũ tắt đi
  if (!opts.law) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nolaw", "1"));
  // Phase 33: đèn giao thông ở ngã ba và xe riêng của các lực lượng → test các phase cũ tắt đi
  if (!opts.lights) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nolights", "1"));
  else await page.addInitScript(() => sessionStorage.setItem("gpv.test.lights", "1"));
  if (!opts.forces) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noforces", "1"));
  // Phase 38: tuyến truyện dài chen vào hội thoại với Hoàng, Lan, Nam, Mai → test các phase cũ tắt đi
  if (!opts.arcs) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noarcs", "1"));
  if (!opts.events) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noevents", "1"));
  // Phase 47: thời tiết lớn (bão, ngập, nắng nóng) đổi thời tiết theo lịch → test các phase cũ tắt đi
  if (!(opts as any).bigwx) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nobigwx", "1"));
  // Phase 48: hội chợ tối Chủ Nhật (phố đi bộ, khách đông) → test các phase cũ tắt đi
  if (!(opts as any).fair) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nofair", "1"));
  // Phase 49: sức khoẻ hao theo giờ, mệt thì pha chậm → test các phase cũ tắt đi
  if (!(opts as any).health) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nohealth", "1"));
  // Phase 84: Ra phố mặc định là phố 2D cũ; các test của phố nhìn chéo bật nó bằng cờ này (trừ khi truyền noiso)
  // Phase 78: phố nhìn chéo cả lúc chưa có quán → test các phase cũ tắt đi (phố 2D)
  // Phase 50: mặt bằng cho thuê thành bảng Giấc mơ, thêm thẻ trong Kế hoạch lớn → test các phase cũ tắt đi
  if (!(opts as any).dream) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nodream", "1"));
  // Phase 51: khách nhận ly xong có khi ngồi lại bàn → test các phase cũ tắt đi
  if (!(opts as any).seats) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noseat", "1"));
  // Phase 56: quán đối diện kéo bớt khách vãng lai → test các phase cũ tắt đi
  if (!(opts as any).rival) await page.addInitScript(() => sessionStorage.setItem("gpv.test.norival", "1"));
  // Phase 57: chương 2 (chuyện sau khai trương) → test các phase cũ tắt đi
  if (!(opts as any).ch2) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noch2", "1"));
  // Phase 58: sổ ảnh tự dán khoảnh khắc (có báo) → test các phase cũ tắt đi
  if (!(opts as any).album) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noalbum", "1"));
  // Phase 70: khách đặc biệt vào quán kể chuyện (mở hội thoại) → test các phase cũ tắt đi
  if (!(opts as any).vips) await page.addInitScript(() => sessionStorage.setItem("gpv.test.novips", "1"));
  // Phase 59: phố đổi thay theo năm tháng (cây, sửa nhà, chuyện người quen) → test các phase cũ tắt đi
  if (!(opts as any).growth) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nogrowth", "1"));
  // Phase 60: thực đơn theo buổi (món mới, nguyên liệu mới, khách chuộng món theo buổi) → test các phase cũ tắt đi
  if (!(opts as any).slots) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noslots", "1"));
  // Phase 53: chợ đầu mối sáng sớm (nút đi chợ, hàng ngon làm ly lên hạng) → test các phase cũ tắt đi
  if (!(opts as any).wholesale) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nowholesale", "1"));
  // Phase 112: mục tiêu ngày mai (thưởng tiền, uy tín khi đạt) → test các phase cũ tắt đi
  if (!(opts as any).goal) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nogoal", "1"));
  if (!(opts as any).mentor) await page.addInitScript(() => sessionStorage.setItem("gpv.test.nomentor", "1"));
  if (!(opts as any).roast) await page.addInitScript(() => sessionStorage.setItem("gpv.test.noroast", "1"));
  // Bản 0.67: 10 ly đầu dễ tính hơn (vạch rót rộng, không trừ sai thứ tự) — test cũ chấm như cũ
  if (!(opts as any).beginner) await page.addInitScript(() => { sessionStorage.setItem("gpv.test.nobeginner", "1"); sessionStorage.setItem("gpv.test.noreview", "1"); });
  if (!opts.hud) await page.addInitScript(() => sessionStorage.setItem("gpv.test.hud", "l"));
  if (opts.clear !== false) await page.addInitScript(() => { if (!sessionStorage.getItem("gpv.test.keep")) localStorage.clear(); });
  await page.goto("./");
  await page.waitForFunction(() => (window as any).__gpv?.ready === true, null, { timeout: 240_000 });
  // Phase 0–2 không cần nhân vật chuyển động (vẽ liên tục rất chậm trên GPU giả lập của máy test)
  // khách tự đến (Phase 8) làm các test cũ khó đoán → mặc định tắt, test nào cần thì tự gọi spawn()
  if (!opts.customers) await page.evaluate(() => { (window as any).__gpv.world.customers.autoSpawn = false; });
  // đám đông theo giờ (Phase 14) sinh ngẫu nhiên → mặc định tắt, test nào cần thì tự bật
  if (!opts.crowd) await page.evaluate(() => { (window as any).__gpv.world.life.crowdEnabled = false; });
  // xe cộ và tuần tra (Phase 18) → mặc định tắt, test nào cần thì tự bật
  if (!opts.traffic) await page.evaluate(() => { (window as any).__gpv.world.traffic.enabled = false; });
  if (!opts.patrol) await page.evaluate(() => { (window as any).__gpv.world.patrol.enabled = false; });
  if (!opts.life) await page.evaluate(() => { (window as any).__gpv.world.lifeEnabled = false; });
  await page.waitForTimeout(400);
  return errors;
}

/** Vào thẳng game với dữ liệu demo của ảnh Master (Phase 0). */
export async function enterDemo(page: Page) {
  await page.evaluate(() => (window as any).__gpv.demo());
  await page.waitForFunction(() => (window as any).__gpv.screen === "game");
  await page.waitForTimeout(300);
}

export const screen = (page: Page) => page.evaluate(() => (window as any).__gpv.screen as string);

/** Phase 103: việc ở UBND, ngân hàng làm bên trong: mở phòng, chọn việc, nộp đơn, chờ đóng dấu. */
export async function inRoom(page: Page, room: "ubnd" | "nganhang" | "yte" | "congan" | "qltt" | "home" | "nhavanhoa" | "nhakhoa", ...tasks: string[]): Promise<void> {
  const box = page.locator('[data-name="Inside"]');
  await page.waitForFunction(() => !(window as any).__gpv.boot.fader.busy);
  await page.evaluate((r) => { const b = (window as any).__gpv.boot; b.officesPanel.close(); return b.enterRoom(r); }, room);
  for (const t of tasks) {
    await box.locator(`.in-job[data-task="${t}"]`).tap();
    if (await box.getAttribute("data-view") === "form") await box.locator('[data-in="ok"]').tap();
    await page.waitForFunction(() => document.querySelector<HTMLElement>('[data-name="Inside"]')?.dataset.view === "list");
  }
  await box.locator('[data-in="out"]').tap();
  await page.waitForFunction(() => { const b = (window as any).__gpv.boot; return !b.insidePanel.isOpen && !b.fader.busy; });
}
