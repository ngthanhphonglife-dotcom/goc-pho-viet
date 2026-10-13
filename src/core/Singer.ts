import { sfx } from "./Sfx";

/**
 * 0.43: tiếng hát của Lan trên sân khấu nhỏ — giai điệu ngũ cung tự soạn, tổng hợp trực tiếp bằng Web Audio
 * (giọng "la la" có rung, đàn gảy đệm), không dùng file âm thanh hay bài hát nào có sẵn.
 * level 0–1: to nhỏ theo khoảng cách từ khung nhìn tới sân khấu; 0 = im.
 */
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
/** [nốt, số phách] — 0 = nghỉ. Hai câu, mỗi câu 16 phách. */
const SONG: [number, number][] = [
  [64, 1], [67, 1], [69, 1], [67, 1], [64, 1], [62, 1], [60, 2], [62, 1], [64, 1], [67, 1], [69, 1], [72, 1.5], [69, 0.5], [67, 2],
  [69, 1], [72, 1], [74, 1], [72, 1], [69, 1], [67, 1], [64, 2], [62, 1], [64, 1], [67, 1], [64, 1], [62, 1], [60, 0.5], [62, 0.5], [60, 2],
  [0, 2],
];
/** Hợp âm đệm theo từng 4 phách (nốt gốc + hai nốt trên). */
const CHORDS = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59], [48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 55], [48, 55, 60]];
const BPM = 92;

export class Singer {
  /** Âm lượng 0–1 (Boot gắn với Cài đặt › Âm nhạc). */
  volume: () => number = () => 0.8;
  /** Gọi khi hát xong một lượt bài (để vỗ tay). */
  onSongEnd: () => void = () => {};
  private level = 0;
  private gain: GainNode | null = null;
  private ctx: AudioContext | null = null;
  private idx = 0;
  private beat = 0;
  private nextTime = 0;
  /** Số nốt đã hát — cho test. */
  sung = 0;

  get singing(): boolean { return this.level > 0.01; }

  /** Gọi mỗi khung hình. */
  update(level: number): void {
    this.level = Math.max(0, Math.min(1, level));
    const ctx = sfx.context;
    if (!ctx || ctx.state !== "running") return;
    if (ctx !== this.ctx) { this.ctx = ctx; this.gain = null; }
    if (!this.gain) { this.gain = ctx.createGain(); this.gain.gain.value = 0; this.gain.connect(ctx.destination); }
    const want = this.level * this.volume() * 0.32;
    this.gain.gain.setTargetAtTime(want, ctx.currentTime, 0.4);
    if (this.level <= 0.01) { this.idx = 0; this.beat = 0; this.nextTime = 0; return; }
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.05;
    const spb = 60 / BPM;
    while (this.nextTime < ctx.currentTime + 0.4) {
      const [n, beats] = SONG[this.idx];
      const dur = beats * spb;
      if (n) this.voice(ctx, midi(n), this.nextTime, dur);
      // đàn đệm mỗi 2 phách
      for (let b = Math.ceil(this.beat / 2) * 2; b < this.beat + beats; b += 2) this.strum(ctx, CHORDS[Math.floor(b / 4) % CHORDS.length], this.nextTime + (b - this.beat) * spb);
      this.nextTime += dur; this.beat += beats; this.idx++;
      if (this.idx >= SONG.length) { this.idx = 0; this.beat = 0; this.onSongEnd(); }
    }
  }

  /** Giọng hát: hai dao động lệch nhẹ + rung giọng + lọc dải cho ra âm "a". */
  private voice(ctx: AudioContext, f: number, t: number, dur: number): void {
    const g = ctx.createGain(), bp = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    bp.type = "bandpass"; bp.frequency.value = 1100; bp.Q.value = 0.9;
    lfo.frequency.value = 5.4; lg.gain.value = f * 0.012;
    lfo.connect(lg);
    for (const [type, mul, vol] of [["triangle", 1, 0.7], ["sine", 2, 0.25]] as [OscillatorType, number, number][]) {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f * mul * 0.985, t); o.frequency.linearRampToValueAtTime(f * mul, t + 0.08);   // trượt nhẹ vào nốt
      lg.connect(o.frequency);
      og.gain.value = vol;
      o.connect(og).connect(bp);
      o.start(t); o.stop(t + dur + 0.1);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9, t + 0.06);
    g.gain.setTargetAtTime(0.6, t + 0.1, 0.2);
    g.gain.setTargetAtTime(0.0001, t + Math.max(0.12, dur - 0.08), 0.05);
    bp.connect(g).connect(this.gain!);
    lfo.start(t); lfo.stop(t + dur + 0.1);
    this.sung++;
  }

  /** Đàn gảy: ba nốt rải nhanh, tắt dần. */
  private strum(ctx: AudioContext, notes: number[], t: number): void {
    notes.forEach((n, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), at = t + i * 0.03;
      o.type = "triangle"; o.frequency.value = midi(n);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.22, at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
      o.connect(g).connect(this.gain!);
      o.start(at); o.stop(at + 0.95);
    });
  }
}

export const singer = new Singer();
