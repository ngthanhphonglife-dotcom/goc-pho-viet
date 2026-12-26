/**
 * 0.102.1: nhận biết lần chạy trước bị hệ máy tắt giữa chừng (thiếu bộ nhớ, máy yếu như iPhone XS).
 * Lúc mở game ghi dấu "đang chạy"; người chơi thoát / chuyển ứng dụng bình thường thì xoá dấu.
 * Lần sau mở mà dấu còn nguyên nghĩa là game đã bị tắt đột ngột → Boot bật chế độ tiết kiệm trước khi dựng phố.
 * Chỉ lưu trong máy, không gửi đi đâu.
 */
const KEY = "gpv.running";
const read = () => { try { return Number(localStorage.getItem(KEY)) || 0; } catch { return 0; } };
const write = (n: number) => { try { if (n) localStorage.setItem(KEY, String(n)); else localStorage.removeItem(KEY); } catch { /* bỏ qua */ } };

export class SafeBoot {
  /** Số lần liên tiếp game bị tắt giữa chừng trước lần này. */
  readonly crashes = read();
  private settled = false;

  constructor() {
    write(this.crashes + 1);
    const leave = () => write(0);
    const back = () => { if (document.visibilityState === "hidden") leave(); else if (!this.settled) write(1); };
    document.addEventListener("visibilitychange", back);
    window.addEventListener("pagehide", leave);
  }

  /** Đã vào phố và chạy yên một lúc: coi như máy chịu được, xoá dấu. */
  settle(): void { this.settled = true; write(0); }
}
