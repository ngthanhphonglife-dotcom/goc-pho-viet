// Hàm dựng DOM nhỏ dùng chung cho các màn hình Phase 1.

export const ICONS = import.meta.env.BASE_URL + "art/icons/";
export const UI_ART = import.meta.env.BASE_URL + "art/ui/";

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, parent?: HTMLElement, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}

export function img(src: string, cls: string, parent: HTMLElement, alt = ""): HTMLImageElement {
  const i = el("img", cls, parent);
  i.src = src;
  i.alt = alt;
  i.draggable = false;
  return i;
}

/** Chân dung trong khung gỗ tròn có nơ (Phase 97): span khung bọc ảnh tròn; ảnh vẫn mang lớp `cls` (ví dụ "fr-portrait"). */
export function framedPortrait(src: string, cls: string, parent: HTMLElement, alt = ""): HTMLImageElement {
  const f = el("span", "pframe", parent);
  return img(src, cls, f, alt);
}

export function button(cls: string, parent: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  const b = el("button", "btn " + cls, parent);
  b.type = "button";
  el("span", "t", b, label);
  b.addEventListener("click", () => { if (!b.disabled) onClick(); });
  b.addEventListener("pointerdown", () => b.classList.add("pressed"));
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(ev, () => b.classList.remove("pressed"));
  return b;
}

/** Những mục "Chi tiết" đang mở (nhớ trong phiên chơi, để bảng vẽ lại không tự đóng). */
const opened = new Set<string>();
/**
 * 0.101.109: gom phần giải thích phụ vào một dòng chạm để mở. Bảng chỉ hiện điều cần để quyết định (tên, được gì, giá, điều kiện).
 * `key` để nhớ đang mở hay đóng; `fill` là đoạn chữ hoặc hàm tự dựng nội dung.
 */
export function more(key: string, parent: HTMLElement, label: string, fill: string | ((box: HTMLElement) => void)): HTMLDetailsElement {
  const d = el("details", "more", parent);
  d.dataset.more = key;
  d.open = opened.has(key);
  el("summary", "", d, label);
  const box = el("div", "more-box", d);
  if (typeof fill === "string") el("p", "note", box, fill); else fill(box);
  d.addEventListener("toggle", () => { if (d.open) opened.add(key); else opened.delete(key); });
  return d;
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
