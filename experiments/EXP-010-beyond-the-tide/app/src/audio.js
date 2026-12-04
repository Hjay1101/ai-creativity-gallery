export class DreamAudio {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
    this.started = false;
  }

  async start() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;
      this.master.connect(this.context.destination);
      this.createAmbience();
    }
    if (this.context.state === 'suspended') await this.context.resume();
    this.started = true;
    return true;
  }

  createAmbience() {
    const ctx = this.context;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.035;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    filter.Q.value = 0.8;
    droneGain.connect(filter).connect(this.master);
    [55, 82.41, 110.7].forEach((frequency, i) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = i === 1 ? 'triangle' : 'sine';
      oscillator.frequency.value = frequency;
      oscillator.detune.value = i * 4 - 3;
      gain.gain.value = i === 2 ? 0.16 : 0.32;
      oscillator.connect(gain).connect(droneGain);
      oscillator.start();
    });

    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.985 + white * 0.015;
      data[i] = last * 2.8;
    }
    const sea = ctx.createBufferSource();
    sea.buffer = buffer;
    sea.loop = true;
    const seaFilter = ctx.createBiquadFilter();
    seaFilter.type = 'bandpass';
    seaFilter.frequency.value = 420;
    seaFilter.Q.value = 0.45;
    const seaGain = ctx.createGain();
    seaGain.gain.value = 0.075;
    sea.connect(seaFilter).connect(seaGain).connect(this.master);
    sea.start();
  }

  tone(frequency, duration = 2, volume = 0.12, delay = 0, type = 'sine') {
    if (!this.context || this.muted) return;
    const ctx = this.context;
    const now = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.995, now + duration);
    filter.type = 'lowpass';
    filter.frequency.value = 2400;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(filter).connect(gain).connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.1);
  }

  pulse() {
    this.tone(174.61, 2.8, 0.08);
    this.tone(261.63, 2.2, 0.045, 0.08);
  }

  awaken(index) {
    const roots = [220, 196, 164.81];
    const root = roots[index] || 220;
    [1, 1.25, 1.5, 2, 2.5].forEach((ratio, i) => this.tone(root * ratio, 4.2 - i * 0.25, 0.09 - i * 0.008, i * 0.16, i % 2 ? 'triangle' : 'sine'));
  }

  blocked() {
    this.tone(123.47, 0.65, 0.035, 0, 'sine');
  }

  ending() {
    [130.81, 164.81, 196, 261.63, 329.63].forEach((note, i) => this.tone(note, 7, 0.065, i * 0.32));
  }

  setMuted(value) {
    this.muted = value;
    if (this.master && this.context) {
      this.master.gain.cancelScheduledValues(this.context.currentTime);
      this.master.gain.setTargetAtTime(value ? 0 : 0.42, this.context.currentTime, 0.08);
    }
    return this.muted;
  }

  toggle() {
    return this.setMuted(!this.muted);
  }
}
