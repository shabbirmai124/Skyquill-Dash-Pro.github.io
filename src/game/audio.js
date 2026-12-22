import { storage } from './storage.js';

/**
 * Original procedural Web Audio synthesizer for Skyquill Dash.
 * Generates wind boosts, pentatonic crystal chimes, impact percussion,
 * and an original looping synth soundtrack with zero third-party samples.
 */
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.musicTimer = null;
    this.musicBeat = 0;
    this.isPlayingMusic = false;
    this._jumpNoiseBuffer = null;
    this._hitNoiseBuffer = null;
  }

  init() {
    if (!this.ctx) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this._buildNoiseBuffers();
        }
      } catch (err) {
        console.warn('Web Audio API not supported', err);
      }
    }
  }

  _buildNoiseBuffers() {
    if (!this.ctx) return;
    const jLen = Math.floor(this.ctx.sampleRate * 0.09);
    const jBuf = this.ctx.createBuffer(1, jLen, this.ctx.sampleRate);
    const jData = jBuf.getChannelData(0);
    for (let i = 0; i < jLen; i++) {
      jData[i] = (Math.random() * 2 - 1) * (1 - i / jLen);
    }
    this._jumpNoiseBuffer = jBuf;

    const hLen = Math.floor(this.ctx.sampleRate * 0.14);
    const hBuf = this.ctx.createBuffer(1, hLen, this.ctx.sampleRate);
    const hData = hBuf.getChannelData(0);
    for (let i = 0; i < hLen; i++) {
      hData[i] = Math.random() * 2 - 1;
    }
    this._hitNoiseBuffer = hBuf;
  }

  resume() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playTone(startFreq, endFreq, duration, type = 'triangle', volume = 0.09) {
    if (!storage.data.soundEnabled) return;
    this.resume();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.004, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  // Breezy wind-whoosh + warm harmonic pluck for boosting
  playJump() {
    if (!storage.data.soundEnabled) return;
    this.resume();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const jitter = 0.95 + Math.random() * 0.1;

    if (!this._jumpNoiseBuffer) this._buildNoiseBuffers();
    if (this._jumpNoiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this._jumpNoiseBuffer;
      const band = this.ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.setValueAtTime(900 * jitter, now);
      band.frequency.exponentialRampToValueAtTime(1950 * jitter, now + 0.085);
      band.Q.value = 1.6;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.06, now);
      nGain.gain.exponentialRampToValueAtTime(0.003, now + 0.09);
      noise.connect(band);
      band.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now);
    }

    // Subtle rising sine pluck
    this.playTone(280 * jitter, 495 * jitter, 0.095, 'sine', 0.085);
  }

  // Ascending pentatonic crystal chime
  playScore() {
    if (!storage.data.soundEnabled) return;
    this.resume();
    if (!this.ctx) return;

    const chime = (freq, startTime, dur, vol) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(vol, startTime);
      gain.gain.exponentialRampToValueAtTime(0.003, startTime + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + dur);
    };

    const now = this.ctx.currentTime;
    const scale = 0.98 + Math.random() * 0.04;
    chime(659.25 * scale, now, 0.14, 0.08);
    chime(830.61 * scale, now + 0.055, 0.18, 0.065);
    chime(987.77 * scale, now + 0.11, 0.24, 0.05);
  }

  // Crisp metallic thud on pylon collision
  playHit() {
    if (!storage.data.soundEnabled) return;
    this.resume();
    if (!this.ctx) return;

    if (!this._hitNoiseBuffer) this._buildNoiseBuffers();
    if (this._hitNoiseBuffer) {
      const now = this.ctx.currentTime;
      const source = this.ctx.createBufferSource();
      source.buffer = this._hitNoiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, now);
      filter.frequency.exponentialRampToValueAtTime(90, now + 0.14);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.14);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      source.start(now);
      source.stop(now + 0.14);
    }

    this.playTone(170, 58, 0.16, 'triangle', 0.13);
  }

  playDie() {
    this.playTone(260, 72, 0.38, 'triangle', 0.1);
  }

  playClick() {
    this.playTone(580, 740, 0.04, 'sine', 0.055);
  }

  // Original upbeat pentatonic arpeggio loop
  startMusic() {
    if (this.isPlayingMusic) return;
    this.isPlayingMusic = true;
    this.musicBeat = 0;

    const tick = () => {
      if (!this.isPlayingMusic) return;
      if (!storage.data.musicEnabled) {
        this.musicTimer = setTimeout(tick, 340);
        return;
      }

      this.resume();
      if (this.ctx) {
        const now = this.ctx.currentTime;
        const bass = [146.83, 146.83, 196.0, 164.81, 130.81, 130.81, 174.61, 146.83];
        const bFreq = bass[Math.floor(this.musicBeat / 2) % bass.length];
        if (this.musicBeat % 2 === 0) {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(bFreq, now);
          gain.gain.setValueAtTime(0.045, now);
          gain.gain.exponentialRampToValueAtTime(0.003, now + 0.5);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.5);
        }

        const arp = [293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 329.63, 493.88];
        const aFreq = arp[this.musicBeat % arp.length];
        const aOsc = this.ctx.createOscillator();
        const aGain = this.ctx.createGain();
        aOsc.type = 'triangle';
        aOsc.frequency.setValueAtTime(aFreq, now);
        aGain.gain.setValueAtTime(0.022, now);
        aGain.gain.exponentialRampToValueAtTime(0.002, now + 0.24);
        aOsc.connect(aGain);
        aGain.connect(this.ctx.destination);
        aOsc.start(now);
        aOsc.stop(now + 0.24);
      }

      this.musicBeat += 1;
      this.musicTimer = setTimeout(tick, 340);
    };

    tick();
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  toggleMusic(enabled) {
    if (enabled) this.startMusic();
    else this.stopMusic();
  }
}

export const audio = new AudioEngine();
