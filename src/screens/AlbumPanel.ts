import { NOTE_MAX, SHOTS_MAX, type Album, type Photo } from "../core/Album";
import { shopSvg } from "./DreamPanel";
import { kioskSvg } from "./RivalPanel";
import { button, el } from "./dom";
import { Modal } from "./screens";
import { portraitFile } from "../data/portraitIds";

const ART = import.meta.env.BASE_URL + "art/";
const O = "#4b2e2e";

export interface AlbumHooks {
  brand(): string;
  gender(): "m" | "f";
  /** ảnh tự chụp (data URL) theo id */
  url(id: string): string | undefined;
  shoot(): void;
  note(id: string, text: string): void;
  remove(id: string): void;
}

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
/** "Ngày 12 · 09:05" */
export const stamp = (p: Photo) => `Ngày ${p.day} · ${hhmm(p.minute)}`;

/** Xe cà phê nhỏ (vẽ giản lược) đặt tại (x, y) = chân bánh xe. */
function cart(x: number, y: number): string {
  const p: string[] = [];
  for (let i = 0; i < 6; i++) p.push(`<rect x="${x - 54 + i * 18}" y="${y - 96}" width="18" height="16" fill="${i % 2 ? "#fffaf1" : "#b5473f"}"/>`);
  p.push(`<rect x="${x - 54}" y="${y - 96}" width="108" height="16" fill="none" stroke="${O}" stroke-width="2.5"/>`);
  p.push(`<line x1="${x - 48}" y1="${y - 80}" x2="${x - 48}" y2="${y - 46}" stroke="${O}" stroke-width="3"/><line x1="${x + 48}" y1="${y - 80}" x2="${x + 48}" y2="${y - 46}" stroke="${O}" stroke-width="3"/>`);
  p.push(`<rect x="${x - 56}" y="${y - 48}" width="112" height="34" rx="4" fill="#c98a4b" stroke="${O}" stroke-width="2.5"/>`);
  p.push(`<rect x="${x - 20}" y="${y - 66}" width="16" height="18" rx="2" fill="#b8bdc2" stroke="${O}" stroke-width="2"/>`);
  for (const dx of [-36, 36]) p.push(`<circle cx="${x + dx}" cy="${y - 8}" r="9" fill="#3a2c28" stroke="${O}" stroke-width="2"/>`);
  return p.join("");
}
function cup(x: number, y: number, s = 1): string {
  return `<path d="M${x - 16 * s},${y - 40 * s} L${x + 16 * s},${y - 40 * s} L${x + 12 * s},${y} L${x - 12 * s},${y} Z" fill="#fffaf1" stroke="${O}" stroke-width="2.5"/>`
    + `<rect x="${x - 15 * s}" y="${y - 30 * s}" width="${30 * s}" height="${14 * s}" fill="#7a4b2e"/>`
    + `<path d="M${x - 6 * s},${y - 48 * s} q${-6 * s},${-8 * s} 0,${-16 * s} M${x + 6 * s},${y - 48 * s} q${-6 * s},${-8 * s} 0,${-16 * s}" fill="none" stroke="#9a938a" stroke-width="2.5" stroke-linecap="round"/>`;
}
const star = (x: number, y: number, r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; pts.push(`${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`); }
  return `<polygon points="${pts.join(" ")}" fill="#f2c14e" stroke="${O}" stroke-width="2"/>`;
};
const heart = (x: number, y: number) => `<path d="M${x},${y + 10} C${x - 22},${y - 6} ${x - 10},${y - 22} ${x},${y - 10} C${x + 10},${y - 22} ${x + 22},${y - 6} ${x},${y + 10} Z" fill="#e2483d" stroke="${O}" stroke-width="2"/>`;
const face = (src: string, x: number, y: number, r: number) =>
  `<clipPath id="fc${x}${y}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r}" fill="#fff3df"/><image href="${src}" x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" clip-path="url(#fc${x}${y})"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${O}" stroke-width="3"/>`;
const svg = (body: string, label: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" role="img" aria-label="${label.replace(/"/g, "")}">${body}</svg>`;
const day = (sky = "#cfe6f2", ground = "#d8c6a5") => `<rect width="320" height="220" fill="${sky}"/><rect y="160" width="320" height="60" fill="${ground}"/>`;

/** Tranh của một khoảnh khắc (vẽ bằng mã), hoặc ảnh tự chụp. */
export function momentArt(p: Photo, h: Pick<AlbumHooks, "brand" | "gender" | "url">): string {
  switch (p.kind) {
    case "chup": { const u = h.url(p.id); return u ? `<img src="${u}" alt="">` : svg(day("#d9d2c6", "#c9bfae"), "ảnh"); }
    case "ly-dau": case "ly-100": case "ly-1000": {
      const n = p.kind === "ly-dau" ? "1" : p.kind === "ly-100" ? "100" : "1.000";
      return svg(day() + `<circle cx="270" cy="44" r="22" fill="#ffd98a"/>` + cart(110, 170) + cup(230, 178, 1.4)
        + `<rect x="196" y="40" width="80" height="40" rx="8" fill="#fffaf1" stroke="${O}" stroke-width="3"/><text x="236" y="68" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="22" fill="#b5473f">#${n}</text>`, "ly");
    }
    case "khach-quen":
      return svg(day() + cart(100, 172) + (p.look ? face(`${ART}chars/${portraitFile(p.look)}`, 236, 92, 50) : "") + heart(290, 40), "khách quen");
    case "lv3": case "lv5": {
      const n = p.kind === "lv3" ? 3 : 5;
      let s = day("#bfe0f0") + cart(160, 176);
      for (let i = 0; i < n; i++) s += star(160 + (i - (n - 1) / 2) * 40, 40, 16);
      return svg(s, "uy tín");
    }
    case "hoi-cho": {
      let s = `<rect width="320" height="220" fill="#2b3a5e"/><rect y="160" width="320" height="60" fill="#5b5a6a"/>`;
      s += `<path d="M0,30 Q160,70 320,30" fill="none" stroke="${O}" stroke-width="2"/>`;
      for (let i = 0; i < 12; i++) { const x = 14 + i * 26, y = 30 + Math.sin((i / 11) * Math.PI) * 20; s += `<polygon points="${x},${y} ${x + 14},${y} ${x + 7},${y + 16}" fill="${["#d9463b", "#f2c14e", "#3d9a5b", "#3d7fb3"][i % 4]}"/>`; }
      for (const [x, c] of [[60, "#d9463b"], [160, "#e0a21b"], [260, "#3d9a5b"]] as [number, string][]) s += `<polygon points="${x - 44},110 ${x},76 ${x + 44},110" fill="${c}" stroke="${O}" stroke-width="2.5"/><rect x="${x - 38}" y="110" width="76" height="52" fill="#fffaf1" stroke="${O}" stroke-width="2.5"/>`;
      for (let i = 0; i < 9; i++) s += `<circle cx="${20 + i * 36}" cy="${96 + (i % 2) * 6}" r="3.5" fill="#ffe08a"/>`;
      return svg(s, "hội chợ");
    }
    case "bao": {
      let s = day("#8a96a3", "#a69c8c") + `<ellipse cx="90" cy="36" rx="80" ry="26" fill="#6b7480"/><ellipse cx="230" cy="30" rx="96" ry="28" fill="#5d6672"/>` + cart(160, 176);
      for (let i = 0; i < 16; i++) s += `<line x1="${10 + i * 20}" y1="${70 + (i % 3) * 14}" x2="${2 + i * 20}" y2="${96 + (i % 3) * 14}" stroke="#d6e4ee" stroke-width="2.5" stroke-linecap="round"/>`;
      return svg(s + `<ellipse cx="250" cy="190" rx="40" ry="6" fill="#9fb3c4"/>`, "bão");
    }
    case "ngap": {
      let s = day("#aebcc8", "#b9ad9a") + cart(160, 168) + `<rect y="166" width="320" height="54" fill="#7fa8c9" opacity="0.85"/>`;
      for (let i = 0; i < 8; i++) s += `<path d="M${10 + i * 40},${184 + (i % 2) * 10} q10,-6 20,0" fill="none" stroke="#e6f1f8" stroke-width="2.5"/>`;
      return svg(s, "ngập");
    }
    case "nong": {
      let s = day("#f6c27a", "#e2c49a") + `<circle cx="252" cy="52" r="34" fill="#ffd23f" stroke="#f08a2e" stroke-width="4"/>` + cart(110, 174);
      for (let i = 0; i < 3; i++) s += `<path d="M${30 + i * 26},140 q6,-8 0,-16 q-6,-8 0,-16" fill="none" stroke="#f08a2e" stroke-width="2.5" opacity="0.7"/>`;
      s += `<path d="M216,118 L252,118 L248,174 L220,174 Z" fill="#e9f5ef" stroke="${O}" stroke-width="2.5"/><rect x="219" y="134" width="30" height="36" fill="#c77b2e" opacity="0.8"/><rect x="226" y="126" width="9" height="9" fill="#fff" stroke="#9fc" stroke-width="1"/>`;
      return svg(s, "nắng");
    }
    case "khai-truong": return shopSvg("open", p.x || h.brand());
    case "ban-hang-xom": return kioskSvg("friends", "friends");
    case "me-tham": return svg(day() + cart(96, 176) + face(`${ART}story/p_me.svg`, 232, 96, 54) + heart(292, 40), "mẹ");
    case "nga-re": return `<img src="${ART}story/room_${h.gender()}.svg" alt="">`;
    case "cay-lon": {
      let s = day("#cfe6f2", "#d8c6a5");
      for (const x of [70, 250]) s += `<rect x="${x - 7}" y="96" width="14" height="70" fill="#7a4b2e" stroke="${O}" stroke-width="2"/><ellipse cx="${x}" cy="80" rx="62" ry="46" fill="#4f9d5b" stroke="${O}" stroke-width="2.5"/><ellipse cx="${x - 16}" cy="68" rx="26" ry="16" fill="#7fbf6a"/>`;
      return svg(s + cart(160, 178), "cây");
    }
    case "pho-xua": {
      // ảnh cũ ngả màu: khung trắng, phố đất đỏ, hàng cây non
      const trees = [70, 130, 190].map((x) => `<line x1="${x}" y1="150" x2="${x}" y2="112" stroke="#6b5338" stroke-width="4"/><circle cx="${x}" cy="104" r="16" fill="#8a7a55"/>`).join("");
      return svg(day("#e9dcc0", "#cdb68e") + `<g transform="rotate(-4 120 110)"><rect x="24" y="40" width="200" height="140" fill="#fffaf1" stroke="${O}" stroke-width="3"/><rect x="36" y="52" width="176" height="104" fill="#d9c7a0"/><rect x="36" y="132" width="176" height="24" fill="#b88a5a"/>${trees}<rect x="150" y="96" width="44" height="36" fill="#a88f68" stroke="#6b5338" stroke-width="2"/></g>`
        + face(`${ART}chars/portrait_ongbay.png`, 262, 92, 46) + cup(266, 186, 0.8), "ảnh xưa");
    }
    case "ganh-rau": {
      const basket = (x: number) => `<line x1="${x}" y1="118" x2="${x - 14}" y2="150" stroke="${O}" stroke-width="2"/><line x1="${x}" y1="118" x2="${x + 14}" y2="150" stroke="${O}" stroke-width="2"/><path d="M${x - 24},150 h48 l-6,22 h-36 z" fill="#c98a4b" stroke="${O}" stroke-width="2.5"/>`
        + [-14, 0, 14].map((d) => `<ellipse cx="${x + d}" cy="146" rx="11" ry="8" fill="#6aa84f" stroke="${O}" stroke-width="1.5"/>`).join("");
      return svg(day("#d6ecd0") + `<line x1="30" y1="118" x2="190" y2="114" stroke="#8a5a32" stroke-width="6" stroke-linecap="round"/>` + basket(50) + basket(170)
        + face(`${ART}chars/portrait_cosau.png`, 236, 84, 44) + face(`${ART}chars/portrait_kh_hs2.png`, 288, 140, 30) + heart(276, 40), "gánh rau");
    }
    case "hoang-hon": {
      const lamps = [40, 90, 140, 190, 240].map((x, i) => `<circle cx="${x}" cy="${44 + (i % 2) * 8}" r="9" fill="#d94b3b" stroke="${O}" stroke-width="2"/>`).join("");
      return svg(`<defs><linearGradient id="hh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6a65a"/><stop offset="1" stop-color="#7a4a8a"/></linearGradient></defs><rect width="320" height="220" fill="url(#hh)"/><rect y="160" width="320" height="60" fill="#5a3a3a"/>`
        + `<path d="M10,40 Q130,64 260,40" fill="none" stroke="${O}" stroke-width="2"/>` + lamps
        + `<rect x="40" y="80" width="150" height="80" fill="#ffd98a" stroke="${O}" stroke-width="3"/><line x1="115" y1="80" x2="115" y2="160" stroke="${O}" stroke-width="3"/>`
        + `<rect x="200" y="150" width="52" height="34" rx="6" fill="#3a2c28" stroke="${O}" stroke-width="2"/><circle cx="226" cy="167" r="11" fill="#9ab" stroke="#fff" stroke-width="3"/>`
        + face(`${ART}chars/portrait_anhphong.png`, 272, 96, 40), "phố lên đèn");
    }
    case "chia-tay": return svg(day("#f6d9b8") + cart(96, 176) + face(`${ART}chars/portrait_kh_hs2.png`, 232, 96, 52) + cup(292, 176, 0.9), "chia tay");
  }
}

/** Trang "Sổ ảnh" trong Túi đồ: lưới ảnh dán kiểu polaroid, nút chụp góc phố. */
export function renderAlbum(page: HTMLElement, album: Album, h: AlbumHooks & { open(id: string): void }): void {
  const top = el("div", "album-top", page);
  el("p", "note", top, `Khoảnh khắc đáng nhớ tự dán vào sổ. Tự chụp thêm góc phố: ${album.shots}/${SHOTS_MAX} ảnh (lưu trên máy này).`).dataset.album = "count";
  const shoot = button("primary", top, "📷 Chụp góc phố lúc này", () => h.shoot());
  shoot.dataset.album = "shoot";
  shoot.disabled = album.shots >= SHOTS_MAX;
  if (!album.list.length) { el("p", "note", page, "Sổ còn trống. Bán ly đầu tiên là có tấm ảnh đầu tiên."); return; }
  const grid = el("div", "album-grid", page);
  [...album.list].reverse().forEach((p, i) => {
    const c = el("button", "ph", grid);
    c.type = "button";
    c.dataset.photo = p.id;
    c.dataset.kind = p.kind;
    c.style.setProperty("--tilt", `${((i * 37) % 7) - 3}deg`);
    const pic = el("div", "ph-pic", c);
    pic.innerHTML = momentArt(p, h);
    el("strong", "ph-title", c, album.title(p));
    el("span", "ph-date", c, stamp(p));
    if (p.note) el("em", "ph-note", c, p.note).dataset.notr = "1";
    c.addEventListener("click", () => h.open(p.id));
  });
}

/** Xem một tấm ảnh lớn: lời kể, ghi chú (sửa được), bỏ ảnh tự chụp. */
export class AlbumPanel extends Modal {
  onBack: () => void = () => {};
  constructor(host: HTMLElement, private album: Album, private h: AlbumHooks) { super(host, "Sổ ảnh", "Album"); }

  show(id: string): void {
    const p = this.album.get(id);
    if (!p) return;
    this.body.replaceChildren();
    this.el.dataset.photo = id;
    const card = el("div", "ph big", this.body);
    const pic = el("div", "ph-pic", card);
    pic.innerHTML = momentArt(p, this.h);
    el("strong", "ph-title", card, this.album.title(p)).dataset.album = "title";
    el("span", "ph-date", card, stamp(p));
    el("p", "", this.body, this.album.caption(p)).dataset.album = "caption";
    const lab = el("label", "ph-edit", this.body);
    el("span", "", lab, "Ghi chú dưới ảnh");
    const inp = el("input", "", lab) as HTMLInputElement;
    inp.type = "text";
    inp.maxLength = NOTE_MAX;
    inp.value = p.note ?? "";
    inp.placeholder = "Viết vài chữ cho tấm ảnh này…";
    inp.dataset.album = "note";
    inp.dataset.notr = "1";
    const row = el("div", "modal-actions", this.body);
    button("primary", row, "Lưu ghi chú", () => { this.h.note(id, inp.value); this.show(id); }).dataset.album = "save";
    if (p.kind === "chup") button("", row, "Bỏ ảnh này", () => { this.h.remove(id); this.close(); }).dataset.album = "remove";
    button("", row, "Về sổ ảnh", () => this.close()).dataset.panel = "close";
    this.open();
  }
  override close(): void { const was = this.isOpen; super.close(); if (was) this.onBack(); }
}
