import { glide, sfx } from "./Sfx";

/**
 * Âm môi trường nhiều lớp (Phase 21) — tổng hợp trực tiếp bằng Web Audio, không dùng file âm thanh nào (không vướng bản quyền).
 * Mức âm đã cân bằng bằng cách đo trong trình duyệt: phố yên tĩnh ≈ 1/4 nhạc nền, phố đông ≈ ngang nhạc nền; xe lướt qua và sấm không vượt quá tiếng "ting" nhận tiền.
 * Lớp nền chạy liên tục (nhiễu lọc): tiếng phố, xe cộ xa, gió, nước, tiếng người ở chợ.
 * Âm rời phát ngẫu nhiên theo hoàn cảnh: chim hót, dế kêu, sấm, còi xe; xe chạy ngang thì có tiếng lướt qua từ trái sang phải.
 */
export type Layer = "street" | "traffic" | "wind" | "water" | "chatter";
export type OneShot = "bird" | "cricket" | "thunder" | "horn" | "pass" | "bus";
export type Place = "hoasua" | "admin" | "cho" | "congvien" | "bosong";

export interface Scene {
  minute: number;
  kind: "sunny" | "cloudy" | "lightRain" | "heavyRain";
  /** Nơi camera đang nhìn. */
  place: Place;
  /** Số người qua đường đang có trên phố. */
  crowd: number;
  /** Số xe mỗi giây trên một làn (0–0,35). */
  traffic: number;
  season: "thu" | "dong" | "xuan" | "ha";
  /** Đang có lễ hội. */
  festive: boolean;
  /** false = ngoài game (menu): chỉ còn tiếng phố rất nhẹ. */
  inGame: boolean;
}

const LAYERS: Record<Layer, { type: BiquadFilterType; freq: number; q: number; gain: number; lfo?: [rate: number, depth: number] }> = {
  street: { type: "lowpass", freq: 420, q: 0.4, gain: 0.15 },
  traffic: { type: "bandpass", freq: 130, q: 0.7, gain: 0.09 },
  wind: { type: "bandpass", freq: 520, q: 0.9, gain: 0.33, lfo: [0.13, 0.6] },
  water: { type: "bandpass", freq: 1250, q: 0.6, gain: 0.15, lfo: [0.35, 0.5] },
  chatter: { type: "bandpass", freq: 760, q: 1.4, gain: 0.27, lfo: [2.7, 0.7] },
};
const H = (h: number, m = 0) => h * 60 + m;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Mức mong muốn (0–1) của từng lớp nền trong một hoàn cảnh — hàm thuần, dùng cho cả game và test. */
export function mix(s: Scene): Record<Layer, number> {
  if (!s.inGame) return { street: 0.15, traffic: 0, wind: 0, water: 0, chatter: 0 };
  const day = s.minute >= H(5, 30) && s.minute < H(22);
  const rain = s.kind === "heavyRain" ? 1 : s.kind === "lightRain" ? 0.5 : 0;
  const people = clamp01(s.crowd / 8);
  const street = clamp01((day ? 0.25 : 0.08) + people * 0.5) * (1 - rain * 0.4);
  const traffic = clamp01(s.traffic / 0.34) * (s.place === "congvien" || s.place === "bosong" ? 0.55 : 1);
  const wind = clamp01((s.season === "dong" ? 0.45 : 0.08) + rain * 0.5 + (s.place === "bosong" ? 0.25 : 0));
  const water = s.place === "bosong" ? 0.9 : s.place === "congvien" ? 0.45 : 0;
  const market = s.place === "cho" && s.minute >= H(6) && s.minute < H(13) ? 0.9 : 0;
  const chatter = clamp01(Math.max(market, s.festive && day ? 0.6 : 0, people * 0.35)) * (1 - rain * 0.5);
  return { street, traffic, wind, water, chatter };
}

/** Xác suất mỗi giây của từng âm rời. */
export function chances(s: Scene): Record<"bird" | "cricket" | "thunder" | "horn", number> {
  if (!s.inGame) return { bird: 0, cricket: 0, thunder: 0, horn: 0 };
  const rainy = s.kind === "lightRain" || s.kind === "heavyRain";
  const morning = s.minute >= H(5, 30) && s.minute < H(10), late = s.minute >= H(15) && s.minute < H(17, 30);
  const green = s.place === "congvien" ? 2.2 : s.place === "bosong" ? 1.4 : 1;
  const bird = rainy || s.season === "dong" ? 0 : (morning ? 0.3 : late ? 0.14 : s.minute >= H(10) && s.minute < H(15) ? 0.04 : 0) * green;
  const night = s.minute >= H(19) || s.minute < H(5);
  const cricket = night && !rainy && s.season !== "dong" ? 0.5 * (s.place === "congvien" || s.place === "bosong" ? 1.5 : 1) : 0;
  const thunder = s.kind === "heavyRain" ? 0.035 : 0;
  const horn = s.traffic > 0.3 && s.place !== "congvien" && s.place !== "bosong" ? 0.05 : s.traffic > 0.15 ? 0.015 : 0;
  return { bird, cricket, thunder, horn };
}

export class Ambience {
  /** Âm lượng 0–1 (Boot gắn với Cài đặt › Âm môi trường). */
  volume: () => number = () => 0.7;
  private scene: Scene = { minute: 9 * 60, kind: "sunny", place: "hoasua", crowd: 0, traffic: 0, season: "thu", festive: false, inGame: false };
  private master: GainNode | null = null;
  private gains = new Map<Layer, GainNode>();
  private noise: AudioBuffer | null = null;
  private acc = 0;
  /** Lớp âm đang nối dây / đã im từ lúc nào. */
  private live = new Set<Layer>();
  private quietAt = new Map<Layer, number>();
  /** Nhật ký âm rời đã phát (cho test) + số lần mỗi loại. */
  readonly log: string[] = [];
  readonly counts: Record<OneShot, number> = { bird: 0, cricket: 0, thunder: 0, horn: 0, pass: 0, bus: 0 };
  /** Test đặt lại để âm rời phát theo ý (mặc định ngẫu nhiên). */
  random: () => number = Math.random;

  get state() {
    return { scene: { ...this.scene }, mix: mix(this.scene), chances: chances(this.scene), volume: this.volume(), running: !!this.master && sfx.context?.state === "running", counts: { ...this.counts } };
  }

  /** AudioContext vừa được tạo lại: dựng lại các lớp âm nền ở lần cập nhật tới. */
  reset(): void { this.master = null; this.gains.clear(); this.live.clear(); this.quietAt.clear(); this.noise = null; }

  private setup(ctx: AudioContext): void {
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);
    const len = ctx.sampleRate * 3;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = (last + (Math.random() * 2 - 1) * 0.06) / 1.02; d[i] = last * 6; }   // nhiễu nâu: êm tai hơn nhiễu trắng
    for (const [name, def] of Object.entries(LAYERS) as [Layer, (typeof LAYERS)[Layer]][]) {
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      src.playbackRate.value = name === "chatter" ? 1.9 : name === "water" ? 2.4 : 1;
      const f = ctx.createBiquadFilter();
      f.type = def.type;
      f.frequency.value = def.freq;
      f.Q.value = def.q;
      const g = ctx.createGain();
      g.gain.value = 0;
      src.connect(f);
      if (def.lfo) {
        // nhấp nhô chậm (gió giật, sóng vỗ, tiếng người lao xao)
        const trem = ctx.createGain();
        trem.gain.value = 1 - def.lfo[1] / 2;
        const osc = ctx.createOscillator();
        osc.frequency.value = def.lfo[0];
        const depth = ctx.createGain();
        depth.gain.value = def.lfo[1] / 2;
        osc.connect(depth).connect(trem.gain);
        osc.start();
        f.connect(trem).connect(g);
      } else f.connect(g);
      g.connect(this.master);
      this.live.add(name);
      src.start(0, Math.random() * 2);
      this.gains.set(name, g);
    }
  }

  /** Gọi mỗi khung hình với hoàn cảnh hiện tại. */
  update(dt: number, scene: Scene): void {
    this.scene = scene;
    const ctx = sfx.context;
    if (!ctx || ctx.state !== "running" || document.hidden) return;
    if (!this.master) this.setup(ctx);
    const v = this.volume();
    glide(this.master!.gain, v, ctx, 0.3);
    const m = mix(scene);
    for (const [name, g] of this.gains) {
      const want = v > 0 ? m[name] * LAYERS[name].gain * 0.2 : 0;
      glide(g.gain, want, ctx, 0.8);
      // 0.102.1: lớp âm đang im hẳn thì rút dây, máy khỏi phải tính nó
      const on = this.live.has(name);
      if (want > 0) { this.quietAt.delete(name); if (!on) { g.connect(this.master!); this.live.add(name); } }
      else if (on) {
        const at = this.quietAt.get(name) ?? ctx.currentTime;
        this.quietAt.set(name, at);
        if (ctx.currentTime - at > 5) { g.disconnect(); this.live.delete(name); }
      }
    }
    // âm rời: xét mỗi 0,25 giây
    this.acc += Math.min(dt, 0.5);
    while (this.acc >= 0.25) {
      this.acc -= 0.25;
      if (v <= 0) continue;
      const c = chances(scene);
      for (const k of ["bird", "cricket", "thunder", "horn"] as const) if (this.random() < c[k] * 0.25) this.play(k);
    }
  }

  /** Phát một âm rời. pan: −1 trái … 1 phải. */
  play(kind: OneShot, pan = (this.random() - 0.5) * 1.4): void {
    this.counts[kind]++;
    this.log.push(kind);
    if (this.log.length > 200) this.log.shift();
    const ctx = sfx.context;
    if (!ctx || !this.master || ctx.state !== "running" || this.volume() <= 0) return;
    const t = ctx.currentTime + 0.01;
    const out = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (out) { out.pan.value = Math.max(-1, Math.min(1, pan)); out.connect(this.master); }
    const dest: AudioNode = out ?? this.master;
    const tone = (at: number, f0: number, f1: number, dur: number, vol: number, type: OscillatorType = "sine") => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, at);
      o.frequency.exponentialRampToValueAtTime(f1, at + dur);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + Math.min(0.02, dur / 3));
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g).connect(dest);
      o.start(at);
      o.stop(at + dur + 0.03);
    };
    const whoosh = (at: number, dur: number, f0: number, f1: number, vol: number, sweepPan: boolean) => {
      const s = ctx.createBufferSource();
      s.buffer = this.noise;
      s.playbackRate.value = 1.6;
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.Q.value = 0.8;
      f.frequency.setValueAtTime(f0, at);
      f.frequency.linearRampToValueAtTime(f1, at + dur * 0.5);
      f.frequency.linearRampToValueAtTime(f0 * 0.8, at + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol, at + dur * 0.45);
      g.gain.linearRampToValueAtTime(0.0001, at + dur);
      s.connect(f).connect(g).connect(dest);
      if (sweepPan && out) { out.pan.setValueAtTime(pan, at); out.pan.linearRampToValueAtTime(-pan, at + dur); }
      s.start(at, Math.random() * 1.5, dur + 0.05);
    };
    if (kind === "bird") {
      const base = 2600 + this.random() * 1600, n = 2 + Math.floor(this.random() * 4);
      for (let i = 0; i < n; i++) tone(t + i * (0.09 + this.random() * 0.05), base * (0.9 + this.random() * 0.3), base * (1.15 + this.random() * 0.4), 0.07, 0.09);
    } else if (kind === "cricket") {
      for (let i = 0; i < 6; i++) tone(t + i * 0.055, 4300, 4250, 0.03, 0.04, "triangle");
    } else if (kind === "thunder") {
      whoosh(t, 2.6, 90, 60, 0.3, false);
      whoosh(t + 0.25, 1.8, 140, 70, 0.17, false);
    } else if (kind === "horn") {
      tone(t, 440, 438, 0.22, 0.035, "square");
      tone(t, 554, 552, 0.22, 0.03, "square");
    } else if (kind === "pass") {
      whoosh(t, 1.5, 260, 520, 0.08, true);
    } else {
      whoosh(t, 2.2, 150, 300, 0.12, true);                         // xe buýt: trầm và dài hơn
      whoosh(t + 2.0, 0.5, 3200, 4200, 0.04, false);               // tiếng xì phanh hơi
    }
  }
}

export const ambience = new Ambience();
