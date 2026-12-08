const files = import.meta.glob<string>('../soundtrack/*.{mp3,ogg,wav,m4a}', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
});
const tracks = Object.keys(files).sort().map(path => files[path]);

export class Soundtrack {
  private readonly player = new Audio();
  private current = -1;
  private remaining: number[] = [];
  private shuffle = false;
  private enabled = false;

  constructor() {
    this.player.preload = 'none';
    this.player.dataset.soundtrack = '';
    document.body.append(this.player);
    this.player.addEventListener('ended', () => {
      this.advance();
      this.play();
    });
  }

  sync(enabled: boolean, volume: number, shuffle: boolean) {
    if (this.shuffle !== shuffle) this.remaining = [];
    this.shuffle = shuffle;
    this.enabled = enabled;
    this.player.volume = volume;
    if (!enabled || volume === 0) {
      this.player.pause();
      return;
    }
    this.play();
  }

  private advance() {
    if (!this.shuffle) {
      this.current = (this.current + 1) % tracks.length;
    } else {
      if (!this.remaining.length) {
        this.remaining = tracks.map((_, index) => index);
        for (let index = this.remaining.length - 1; index > 0; index--) {
          const swap = Math.floor(Math.random() * (index + 1));
          [this.remaining[index], this.remaining[swap]] = [this.remaining[swap], this.remaining[index]];
        }
        if (this.remaining.at(-1) === this.current) {
          [this.remaining[0], this.remaining[tracks.length - 1]] = [this.remaining[tracks.length - 1], this.remaining[0]];
        }
      }
      this.current = this.remaining.pop()!;
    }
    this.player.src = tracks[this.current];
  }

  private play() {
    if (!this.enabled || this.player.volume === 0 || tracks.length === 0) return;
    if (this.current === -1) this.advance();
    void this.player.play().catch(() => {});
  }
}
