/* The sounds of the ZAD store. Nothing loads or plays before start(), which
   must be called from a tap or a key press (browsers require it). */

const BEDS = ["market", "wheels", "checkout"] as const;
const SHOTS = ["add1", "add2"] as const;
type Bed = (typeof BEDS)[number];

export class StoreSound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private beds = new Map<Bed, GainNode>();
  private shots = new Map<string, AudioBuffer>();
  private levels: Record<Bed, number> = { market: 0.4, wheels: 0, checkout: 0 };
  private count = 0;
  private closed = false;
  muted = false;

  start() {
    if (this.muted || this.closed) return;
    if (this.ctx) {
      void this.ctx.resume().catch(() => {});
      return;
    }
    if (typeof AudioContext === "undefined") return;
    const ctx = (this.ctx = new AudioContext());
    const master = (this.master = ctx.createGain());
    master.connect(ctx.destination);
    void ctx.resume().catch(() => {});
    for (const name of BEDS) {
      void this.load(name).then((buffer) => {
        if (!buffer || this.closed) return;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        gain.connect(master);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(gain);
        source.start();
        this.beds.set(name, gain);
        this.level(name, this.levels[name], 0.6);
      });
    }
    for (const name of SHOTS) {
      void this.load(name).then((buffer) => buffer && this.shots.set(name, buffer));
    }
  }

  private async load(name: string) {
    try {
      const file = await fetch(`/assets/zad/sound/${name}.m4a`);
      if (!file.ok || !this.ctx) return null;
      return await this.ctx.decodeAudioData(await file.arrayBuffer());
    } catch {
      return null; // The page works the same without sound.
    }
  }

  /** Fades one of the running sounds to a loudness (0 to 1). */
  level(name: Bed, value: number, ease = 0.25) {
    this.levels[name] = value;
    const gain = this.beds.get(name);
    if (gain && this.ctx) gain.gain.setTargetAtTime(value, this.ctx.currentTime, ease);
  }

  /** The rustle of a packet dropping into the cart. */
  drop() {
    const buffer = this.shots.get(SHOTS[this.count++ % SHOTS.length]);
    if (!buffer || !this.ctx || !this.master || this.muted) return;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.8;
    source.connect(gain).connect(this.master);
    source.start();
  }

  mute(muted: boolean) {
    this.muted = muted;
    if (!muted) this.start();
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.12);
  }

  /** Silent while the tab is in the background. */
  hush(hidden: boolean) {
    if (!this.ctx) return;
    void (hidden ? this.ctx.suspend() : this.ctx.resume()).catch(() => {});
  }

  close() {
    this.closed = true;
    void this.ctx?.close().catch(() => {});
    this.ctx = null;
  }
}
