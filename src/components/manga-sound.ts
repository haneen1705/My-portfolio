import { MANGA_EFFECTS, type MangaEffect } from "@/data/manga";

/* Music and sound effects for the hidden manga. Every file is optional: the
   manga plays the same without sound. */

const MUSIC = ["sneak", "soft"] as const;
type Music = (typeof MUSIC)[number];
type Name = Music | MangaEffect;

/** Loudness of each sound (0 to 1), so nothing jumps out over the music. */
const LEVEL: Record<Name, number> = {
  sneak: 0.4,
  soft: 0.32,
  peek: 0.5,
  slam: 0.4,
  pop: 0.35,
  yowl1: 0.6,
  yowl2: 0.6,
  yowl3: 0.5,
  shing: 0.4,
  brawl: 0.55,
  bonk: 0.7,
  piano: 0.55,
  meow1: 0.45,
  meow2: 0.45,
  meow3: 0.45,
  purr: 0.6,
  flirty: 0.4,
  slurp: 0.5,
};
// Never hold the manga back longer than this for its sound.
const MAX_WAIT = 4000;

export class MangaSound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private buffers = new Map<Name, AudioBuffer>();
  private track: { source: AudioBufferSourceNode; gain: GainNode } | null =
    null;
  /** Asked for while the browser was still holding the sound back. */
  private waiting: Music | null = null;
  private muted = false;

  /** Always resolves, with or without sound. */
  async load() {
    if (typeof AudioContext === "undefined") return;
    const ctx = (this.ctx = new AudioContext());
    this.master = ctx.createGain();
    this.master.connect(ctx.destination);
    this.wake();
    const files = [...MUSIC, ...MANGA_EFFECTS].map(async (name) => {
      try {
        const file = await fetch(`/assets/manga/sound/${name}.m4a`);
        if (!file.ok) return;
        const data = await file.arrayBuffer();
        this.buffers.set(name, await ctx.decodeAudioData(data));
      } catch {
        // This one stays silent.
      }
    });
    await Promise.race([
      Promise.all(files),
      new Promise((resolve) => setTimeout(resolve, MAX_WAIT)),
    ]);
  }

  /** Browsers only allow sound after the visitor has tapped or typed. */
  wake() {
    const { ctx } = this;
    if (!ctx || ctx.state !== "suspended" || document.hidden) return;
    ctx.resume().then(
      () => {
        if (this.waiting) this.music(this.waiting);
      },
      () => {},
    );
  }

  private start(name: Name) {
    const { ctx, master } = this;
    const buffer = this.buffers.get(name);
    if (!ctx || !master || !buffer) return null;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = LEVEL[name];
    source.connect(gain).connect(master);
    source.start();
    return { source, gain };
  }

  play(name: MangaEffect) {
    // While held back, effects would pile up and all sound at once later.
    if (this.ctx?.state === "running") this.start(name);
  }

  music(part: Music | "stop") {
    this.waiting = null;
    this.track?.source.stop();
    this.track = null;
    if (part === "stop") return;
    if (this.ctx?.state === "running") this.track = this.start(part);
    else this.waiting = part;
  }

  mute(muted: boolean) {
    this.muted = muted;
    this.fade(muted ? 0 : 1, 0.08);
  }

  fadeOut() {
    if (!this.muted) this.fade(0, 0.14);
  }

  private fade(level: number, ease: number) {
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(level, this.ctx.currentTime, ease);
    }
  }

  hush(hidden: boolean) {
    if (hidden) void this.ctx?.suspend().catch(() => {});
    else this.wake();
  }

  close() {
    void this.ctx?.close().catch(() => {});
    this.ctx = null;
  }
}
