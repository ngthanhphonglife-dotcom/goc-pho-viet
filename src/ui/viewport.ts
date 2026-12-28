/** iOS < 15.4 chưa có đơn vị dvh: tự đo chiều cao thấy được (innerHeight) rồi gán --dvh (1% chiều cao). Máy có dvh thì CSS lo, không làm gì. */
export function installViewportFallback(): void {
  try {
    if (typeof CSS !== "undefined" && CSS.supports?.("height", "1dvh")) return;
    const set = () => document.documentElement.style.setProperty("--dvh", `${window.innerHeight / 100}px`);
    set();
    window.addEventListener("resize", set);
    window.addEventListener("orientationchange", () => setTimeout(set, 200));
  } catch { /* bỏ qua */ }
}

/**
 * 0.107.3: iPhone, iPad báo "resize" ngay lúc bắt đầu xoay, khi số đo màn hình còn là của hướng cũ, rồi không báo lại.
 * Theo dõi thêm 1,2 giây: số đo đổi lần nào thì phát lại "resize" lần đó, để mọi bảng đang mở và con phố dàn lại theo số đo thật.
 */
export function installViewportSettle(): void {
  const sig = () => { const d = document.documentElement; return [window.innerWidth, window.innerHeight, d.clientWidth, d.clientHeight].join(); };
  let last = sig(), until = 0, timer = 0;
  const again = () => { last = sig(); window.dispatchEvent(new Event("resize")); };
  const step = () => {
    timer = 0;
    if (performance.now() >= until) { again(); return; }   // lần chốt cuối cùng
    if (sig() !== last) again();
    timer = window.setTimeout(step, 80);
  };
  const watch = (e: Event) => {
    if (!e.isTrusted) return;   // chính là lần phát lại ở trên
    last = sig(); until = performance.now() + 1200;
    if (!timer) timer = window.setTimeout(step, 80);
  };
  window.addEventListener("resize", watch);
  window.addEventListener("orientationchange", watch);
}
