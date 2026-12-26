/**
 * Âm thanh hiệu ứng — tổng hợp trực tiếp bằng Web Audio (không dùng file âm thanh nào, không vướng bản quyền).
 * Âm lượng lấy từ Cài đặt › Hiệu ứng. Nhạc nền và âm môi trường đầy đủ thuộc Phase 19.
 */
export type SfxName = "tap" | "open" | "close" | "coin" | "perfect" | "good" | "miss" | "done" | "arrive" | "lost" | "quest" | "blip" | "newday" | "buy" | "error"
  // Phase 21 — tiếng pha chế và bước chân
  | "pour" | "drip" | "ice" | "stir" | "scoop" | "squeeze" | "steam" | "step"
  // 0.101.70 — máy pha: xay hạt, chiết espresso, đánh sữa, xay đá, dập nắp, nén cà phê, cụng ly, khoá tay cầm
  | "grind" | "shot" | "froth" | "crush" | "seal" | "tamp" | "clink" | "latch"
  // 0.33.1 — còi xe ưu tiên (hai tiếng cao – thấp, ngắn và nhỏ để không gây khó chịu)
  | "siren"
  // 0.43 — vỗ tay khi Lan hát xong một bài
  | "clap";

/** Tiếng động dạng nhiễu (rót nước, xúc hạt, hơi nóng…): [bắt đầu, dài, kiểu lọc, tần số đầu, tần số cuối, âm lượng]. */
type Hiss = [start: number, dur: number, type: BiquadFilterType, f0: number, f1: number, vol: number];
const HISS: Partial<Record<SfxName, Hiss[]>> = {
  pour: [[0, 0.75, "bandpass", 900, 2600, 0.5]],
  scoop: [[0, 0.09, "highpass", 2500, 3500, 0.4], [0.13, 0.09, "highpass", 2800, 3800, 0.35], [0.26, 0.12, "highpass", 2400, 3200, 0.4]],
  steam: [[0, 0.9, "highpass", 4500, 6500, 0.3]],
  squeeze: [[0, 0.18, "bandpass", 1400, 900, 0.3], [0.24, 0.16, "bandpass", 1500, 950, 0.28]],
  step: [[0, 0.045, "lowpass", 420, 260, 1.5]],
  grind: [[0, 0.46, "bandpass", 380, 620, 0.7], [0.05, 0.05, "highpass", 3000, 4200, 0.35], [0.17, 0.05, "highpass", 2800, 4000, 0.3], [0.3, 0.06, "highpass", 3200, 4400, 0.32]],
  shot: [[0, 0.5, "lowpass", 700, 380, 0.45], [0.1, 0.3, "bandpass", 1500, 900, 0.18]],
  froth: [[0, 0.46, "highpass", 3200, 6200, 0.35], [0.06, 0.38, "bandpass", 1300, 1900, 0.22]],
  crush: [[0, 0.04, "highpass", 2500, 3500, 0.5], [0.07, 0.04, "highpass", 2200, 3200, 0.45], [0.14, 0.05, "highpass", 2600, 3600, 0.5], [0.22, 0.04, "highpass", 2300, 3300, 0.4], [0.3, 0.06, "highpass", 2700, 3700, 0.45]],
  seal: [[0, 0.09, "lowpass", 520, 240, 1.3]],
  tamp: [[0, 0.06, "lowpass", 380, 220, 1.1]],
  clap: Array.from({ length: 22 }, (_, i): Hiss => [i * 0.075 + ((i * 37) % 11) * 0.006, 0.05, "bandpass", 1400 + ((i * 53) % 7) * 120, 1100, 0.9 - i * 0.025]),
};

type Note = [freq: number, start: number, dur: number, type?: OscillatorType, vol?: number, slideTo?: number];

const SOUNDS: Record<SfxName, Note[]> = {
  siren: [[740, 0, 0.32, "triangle", 0.28], [560, 0.32, 0.32, "triangle", 0.28], [740, 0.64, 0.32, "triangle", 0.26], [560, 0.96, 0.32, "triangle", 0.24]],
  tap: [[700, 0, 0.05, "sine", 0.5, 900]],
  open: [[440, 0, 0.09, "triangle", 0.45, 660]],
  close: [[520, 0, 0.08, "triangle", 0.4, 360]],
  coin: [[988, 0, 0.09, "sine", 0.6], [1319, 0.08, 0.22, "sine", 0.6]],
  buy: [[660, 0, 0.07, "triangle", 0.5], [880, 0.07, 0.07, "triangle", 0.5], [1319, 0.14, 0.2, "sine", 0.5]],
  perfect: [[880, 0, 0.08, "sine", 0.55], [1320, 0.06, 0.16, "sine", 0.55]],
  good: [[660, 0, 0.12, "sine", 0.5]],
  miss: [[220, 0, 0.16, "sawtooth", 0.3, 150]],
  done: [[523, 0, 0.1, "triangle", 0.5], [659, 0.1, 0.1, "triangle", 0.5], [784, 0.2, 0.22, "triangle", 0.55]],
  arrive: [[1175, 0, 0.25, "sine", 0.35], [1568, 0.12, 0.35, "sine", 0.3]],
  lost: [[400, 0, 0.18, "triangle", 0.45, 300], [300, 0.18, 0.3, "triangle", 0.4, 200]],
  quest: [[523, 0, 0.12, "triangle", 0.55], [659, 0.12, 0.12, "triangle", 0.55], [784, 0.24, 0.12, "triangle", 0.55], [1047, 0.36, 0.4, "triangle", 0.6]],
  blip: [[520, 0, 0.025, "square", 0.12]],
  newday: [[392, 0, 0.25, "sine", 0.45], [523, 0.22, 0.25, "sine", 0.45], [659, 0.44, 0.5, "sine", 0.5]],
  error: [[260, 0, 0.1, "square", 0.25], [200, 0.1, 0.16, "square", 0.25]],
  pour: [[420, 0.05, 0.7, "sine", 0.12, 900]],                                                        // ly đầy dần → tiếng cao dần
  drip: [[1250, 0, 0.05, "sine", 0.35, 700], [1180, 0.2, 0.05, "sine", 0.32, 660], [1300, 0.42, 0.05, "sine", 0.3, 720], [1220, 0.6, 0.05, "sine", 0.28, 680]],
  ice: [[2400, 0, 0.05, "triangle", 0.3, 2000], [3100, 0.07, 0.05, "triangle", 0.28, 2600], [2700, 0.16, 0.06, "triangle", 0.26, 2200], [3400, 0.24, 0.07, "triangle", 0.22, 2900]],
  stir: [[1900, 0, 0.03, "triangle", 0.22], [2100, 0.11, 0.03, "triangle", 0.22], [1900, 0.22, 0.03, "triangle", 0.22], [2100, 0.33, 0.03, "triangle", 0.22], [1950, 0.44, 0.04, "triangle", 0.2]],
  scoop: [],
  grind: [[85, 0, 0.45, "sawtooth", 0.1, 70]],
  shot: [[130, 0, 0.5, "sine", 0.1, 150], [1250, 0.28, 0.04, "sine", 0.18, 700]],
  froth: [],
  crush: [[110, 0, 0.12, "triangle", 0.3, 70], [100, 0.2, 0.12, "triangle", 0.25, 65]],
  seal: [[190, 0, 0.14, "sine", 0.5, 85], [950, 0.13, 0.03, "square", 0.12], [1320, 0.22, 0.2, "sine", 0.3]],
  tamp: [[125, 0, 0.1, "sine", 0.55, 70]],
  clink: [[2200, 0, 0.14, "sine", 0.3, 2100], [3300, 0.01, 0.1, "sine", 0.18]],
  latch: [[720, 0, 0.025, "square", 0.14], [520, 0.05, 0.04, "square", 0.12]],
  squeeze: [[520, 0.02, 0.12, "sine", 0.12, 380]],
  steam: [],
  step: [],
  clap: [],
};

/** 0.102.1: mặc định ("interactive") máy phải dựng âm thanh thành khối rất nhỏ, thức dậy liên tục; "balanced" trễ thêm chút xíu mà đỡ hao pin. */
const AUDIO_OPTS: AudioContextOptions = { latencyHint: "balanced" };

/** 0.102.1: chỉ gửi lệnh đổi mức khi mức thật sự đổi. Trước đây gọi mỗi khung hình, hàng đợi lệnh trong AudioParam dài ra mãi theo thời gian chơi. */
const sent = new WeakMap<AudioParam, number>();
export function glide(p: AudioParam, v: number, ctx: BaseAudioContext, tc: number): boolean {
  const old = sent.get(p);
  if (old !== undefined && (old === v || (v !== 0 && Math.abs(old - v) < Math.abs(v) * 0.01))) return false;
  sent.set(p, v);
  p.setTargetAtTime(v, ctx.currentTime, tc);
  return true;
}

export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private hissBuf: AudioBuffer | null = null;
  private rainLevel = 0;
  /** Âm lượng 0–1 (Boot gắn với Cài đặt). */
  volume: () => number = () => 0.8;
  /** Nhật ký các âm đã phát — cho test. */
  readonly log: string[] = [];

  /** AudioContext dùng chung cho nhạc nền và giọng nhân vật (null khi chưa được phép phát). */
  get context(): AudioContext | null { return this.ctx; }

  /** Trình duyệt chỉ cho phát âm sau thao tác đầu tiên của người chơi → gọi trong sự kiện chạm. */
  unlock(): void {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC(AUDIO_OPTS);
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
      }
      // iOS: thoát ra màn hình đa nhiệm rồi quay lại, AudioContext nằm ở trạng thái "interrupted" (không phải "suspended") → cũng phải gọi resume
      if (this.ctx.state !== "running") this.wake(true);
    } catch { /* thiết bị không hỗ trợ âm thanh → bỏ qua */ }
  }

  /** Các bộ phát khác (nhạc nền, âm môi trường) dựng lại dây nối khi AudioContext bị thay mới. */
  readonly onRebuild: (() => void)[] = [];
  /** Số lần đã gọi thức dậy / đã phải tạo lại AudioContext (cho test và chẩn đoán). */
  wakes = 0;
  rebuilds = 0;
  private wakeTimer = 0;
  /**
   * Gọi lại âm thanh sau khi ứng dụng bị đưa xuống nền (0.33.1).
   * gesture = đang trong một thao tác chạm: nếu resume() không được thì tạo lại AudioContext mới.
   */
  wake(gesture = false): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.wakes++;
    try {
      if (ctx.state === "closed") { if (gesture) this.rebuild(); return; }
      if (ctx.state !== "running") {
        void ctx.resume().catch(() => { /* chờ lần chạm kế tiếp */ });
        if (gesture && !this.wakeTimer) this.wakeTimer = window.setTimeout(() => { this.wakeTimer = 0; if (this.ctx === ctx && ctx.state !== "running") this.rebuild(); }, 700);
      }
    } catch { /* bỏ qua */ }
  }
  private rebuild(): void {
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const old = this.ctx;
      this.ctx = new AC(AUDIO_OPTS);
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.rebuilds++;
      for (const fn of this.onRebuild) fn();
      if (old && old.state !== "closed") old.close().catch(() => {});
    } catch { /* bỏ qua */ }
  }

  play(name: SfxName): void {
    const v = this.volume();
    this.log.push(v > 0 ? name : "muted:" + name);
    if (this.log.length > 200) this.log.shift();
    const ctx = this.ctx;
    if (v <= 0 || !ctx || !this.master || ctx.state !== "running") return;
    const t0 = ctx.currentTime + 0.005;
    for (const [freq, start, dur, type = "sine", vol = 0.5, slide] of SOUNDS[name]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t0 + start);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + start + dur);
      g.gain.setValueAtTime(0.0001, t0 + start);
      g.gain.exponentialRampToValueAtTime(vol * v * 0.5, t0 + start + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
      o.connect(g).connect(this.master);
      o.start(t0 + start);
      o.stop(t0 + start + dur + 0.02);
    }
    const hiss = HISS[name];
    if (!hiss) return;
    if (!this.hissBuf) {
      this.hissBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = this.hissBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    for (const [start, dur, type, f0, f1, vol] of hiss) {
      const s = ctx.createBufferSource();
      s.buffer = this.hissBuf;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(f0, t0 + start);
      f.frequency.linearRampToValueAtTime(f1, t0 + start + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0 + start);
      g.gain.exponentialRampToValueAtTime(vol * v * 0.35, t0 + start + Math.min(0.03, dur / 3));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + dur);
      s.connect(f).connect(g).connect(this.master);
      s.start(t0 + start, Math.random() * 0.4, dur + 0.03);
    }
  }

  /** Tiếng mưa nền (nhiễu trắng lọc) theo cường độ mưa 0–1. */
  setRain(level: number): void {
    const v = this.volume();
    const want = level * v;
    if (Math.abs(want - this.rainLevel) < 0.01) return;
    this.rainLevel = want;
    const ctx = this.ctx;
    if (!ctx || !this.master || ctx.state !== "running") return;
    if (!this.rainGain) {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 2400;
      f.Q.value = 0.5;
      this.rainGain = ctx.createGain();
      this.rainGain.gain.value = 0;
      src.connect(f).connect(this.rainGain).connect(this.master);
      src.start();
    }
    glide(this.rainGain.gain, want * 0.12, ctx, 0.6);
  }
}

/** Tiếng động hợp với một bước pha chế (theo chữ trong tên bước). */
export function brewSound(label: string): SfxName {
  const l = label.toLowerCase();
  if (/đá|lắc/.test(l)) return "ice";
  if (/khuấy|đánh/.test(l)) return "stir";
  if (/nhỏ giọt/.test(l)) return "drip";
  if (/vắt|mứt/.test(l)) return "squeeze";
  if (/hâm|nóng|sôi/.test(l)) return /rót/.test(l) ? "pour" : "steam";
  if (/rót|pha trà|sữa/.test(l)) return "pour";
  return "scoop";            // cho cà phê vào phin, thêm đường, bột cacao…
}

/** Dùng chung toàn game. */
export const sfx = new Sfx();
