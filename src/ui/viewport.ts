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
