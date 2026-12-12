import { gsap } from '../lib/gsap';

const SPIN = 3;   // how fast the tape runs while rewind or forward is held

/**
 * The blog's tape: a playhead with weight, the same transport as the live intro (src/intro/tape.ts), here driving a post instead of
 * the greeting. It spins up and slows down instead of jumping, runs at the chosen speed when playing, and moves by hand when the film
 * is dragged. Every frame it tells `frame` where it is; the voice follows it.
 */
export class Tape {
  time = 0;
  rate = 0;
  playing = false;
  held: -1 | 0 | 1 = 0;
  speed = 1;
  private scrubbing = 0;
  private moved = 0;
  private drawn = NaN;
  onEnd: (() => void) | null = null;

  constructor(public duration: number, private frame: (time: number, rate: number) => void, public voice: Voice | null, public spool: Spool | null) {
    gsap.ticker.add(this.tick);
  }

  stop(): void { gsap.ticker.remove(this.tick); this.voice?.stop(); this.spool?.set(0); }
  redraw(): void { this.drawn = NaN; }
  scrubBy(seconds: number): void { this.scrubbing = 0.14; this.moved += seconds; }
  scrubTo(time: number): void { this.scrubBy(time - this.time - this.moved); }

  private tick = (_t: number, ms: number): void => {
    const dt = Math.min(ms / 1000, 0.1), was = this.time;
    if (this.scrubbing > 0) {
      this.scrubbing -= dt;
      this.time += this.moved;
      const hand = Math.max(-2 * SPIN, Math.min(2 * SPIN, this.moved / Math.max(dt, 1e-3)));
      this.rate += (hand - this.rate) * 0.35;
      this.moved = 0;
    } else {
      const target = this.held ? this.held * SPIN : this.playing ? this.speed : 0;
      this.rate += (target - this.rate) * (1 - Math.exp(-dt * 9));
      if (Math.abs(this.rate) < 0.01 && !target) this.rate = 0;
      this.time += this.rate * dt;
      // at steady play the voice is the clock
      const v = this.held || !this.playing || Math.abs(this.rate - this.speed) > 0.02 ? null : this.voice?.position();
      if (v != null && Math.abs(v - this.time) < 0.6) this.time = v;
    }
    this.time = Math.min(this.duration, Math.max(0, this.time));
    if (this.time >= this.duration && this.playing && !this.held) { this.playing = false; this.onEnd?.(); }
    this.voice?.follow(this.time, this.time >= this.duration ? 0 : this.rate, this.speed);
    this.spool?.set(this.held || this.scrubbing > 0 ? Math.abs(this.rate) : 0);
    if (this.time !== was || this.rate !== this.drawn) { this.frame(this.time, this.rate); this.drawn = this.rate; }
  };
}

let ctx: AudioContext | null = null;
/** The blog's own audio clock, started on the reader's first press. */
export const audio = (): AudioContext | null => {
  if (typeof AudioContext === 'undefined') return null;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

/** The whir of the tape spooling, made in the browser: louder and higher the faster it is wound. Silent at normal play. */
export class Spool {
  private gain: GainNode;
  private band: BiquadFilterNode;
  constructor(private c: AudioContext) {
    const noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = noise.getChannelData(0);
    let s = 7;
    for (let i = 0; i < d.length; i++) d[i] = (s = (s * 16807) % 2147483647) / 2147483647 * 2 - 1;
    const src = c.createBufferSource(); src.buffer = noise; src.loop = true;
    this.band = c.createBiquadFilter(); this.band.type = 'bandpass'; this.band.Q.value = 5;
    this.gain = c.createGain(); this.gain.gain.value = 0;
    src.connect(this.band).connect(this.gain).connect(c.destination); src.start();
  }
  set(speed: number): void {
    this.gain.gain.setTargetAtTime(Math.min(0.1, speed * 0.03), this.c.currentTime, 0.05);
    this.band.frequency.setTargetAtTime(300 + speed * 420, this.c.currentTime, 0.05);
  }
}

/**
 * His voice on the tape. Played normally it is the browser's own audio player, so a faster or slower speed keeps his voice natural;
 * wound by hand, held or played backwards it is the decoded recording, turned round when the tape goes back, like a real deck.
 */
export class Voice {
  private el: HTMLAudioElement;
  private buf: AudioBuffer | null = null;
  private back: AudioBuffer | null = null;
  private on: { node: AudioBufferSourceNode; dir: 1 | -1; rate: number; from: number; at: number } | null = null;

  private constructor(src: string, public duration: number) {
    this.el = new Audio(src);
    this.el.preload = 'auto';
    this.el.crossOrigin = 'anonymous';
  }

  /** Loads a recording from its address (or a file picked for a preview). The backwards half is optional: without it, winding is silent. */
  static async load(src: string | File, duration?: number): Promise<Voice> {
    const c = audio();
    const url = typeof src === 'string' ? src : URL.createObjectURL(src);
    const v = new Voice(url, duration ?? 0);
    // phones only let a page start sound inside the press that asked for it: start the player silently now, while this is still that press
    v.el.muted = true;
    void v.el.play().then(() => { v.el.pause(); v.el.muted = false; }, () => { v.el.muted = false; });
    try {
      const data = typeof src === 'string' ? await (await fetch(src)).arrayBuffer() : await src.arrayBuffer();
      if (c) {
        const buf = await c.decodeAudioData(data);
        v.buf = buf;
        v.back = c.createBuffer(buf.numberOfChannels, buf.length, buf.sampleRate);
        for (let ch = 0; ch < buf.numberOfChannels; ch++) v.back.copyToChannel(buf.getChannelData(ch).slice().reverse(), ch);
        v.duration = buf.duration;
      }
    } catch { /* no decoded copy: normal play still works through the player */ }
    if (!v.duration) await new Promise<void>((done) => { v.el.addEventListener('loadedmetadata', () => { v.duration = v.el.duration; done(); }, { once: true }); v.el.addEventListener('error', () => done(), { once: true }); });
    if (!v.duration) throw new Error('unreadable recording');
    return v;
  }

  position(): number | null { return this.el.paused ? null : this.el.currentTime; }

  stop(): void { this.el.pause(); this.drop(); }

  private drop(): void { if (this.on) { try { this.on.node.stop(); } catch { /* already stopped */ } this.on = null; } }
  private where(): number { const o = this.on!; return o.from + o.dir * (ctx!.currentTime - o.at) * o.rate; }

  follow(time: number, rate: number, speed: number): void {
    // steady play: the player, at the chosen speed, with his pitch kept
    if (rate > 0 && Math.abs(rate - speed) < 0.02) {
      this.drop();
      if (this.el.playbackRate !== speed) this.el.playbackRate = speed;
      if (this.el.paused || Math.abs(this.el.currentTime - time) > 0.25) { this.el.currentTime = time; void this.el.play().catch(() => {}); }
      return;
    }
    if (!this.el.paused) this.el.pause();
    if (!this.buf || !this.back || !ctx || Math.abs(rate) < 0.06) { this.drop(); return; }
    const dir = rate > 0 ? 1 : -1, r = Math.min(4, Math.max(0.25, Math.abs(rate)));
    const o = this.on;
    if (o && o.dir === dir && Math.abs(this.where() - time) < 0.12) {
      if (Math.abs(o.rate - r) > 0.03) { o.from = this.where(); o.at = ctx.currentTime; o.rate = r; o.node.playbackRate.value = r; }
      return;
    }
    this.drop();
    const off = dir > 0 ? time : this.duration - time;
    if (off <= 0 || off >= this.duration) return;
    const node = ctx.createBufferSource();
    node.buffer = dir > 0 ? this.buf : this.back;
    node.playbackRate.value = r;
    node.connect(ctx.destination);
    node.start(0, off);
    this.on = { node, dir, rate: r, from: time, at: ctx.currentTime };
  }
}
