/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioEngine {
  private ctx: AudioContext | null = null;
  private isMusicMuted: boolean = false;
  private isSoundMuted: boolean = false;
  private bgmStarted: boolean = false;
  
  // Custom Separate Volumes (0 to 100)
  private musicVolume: number = 80;
  private soundVolume: number = 80;
  
  // Background Ambient Nature Nodes
  private noiseBuffer: AudioBuffer | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private waterSource: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private waterFilter: BiquadFilterNode | null = null;
  private windLFO: OscillatorNode | null = null;
  private waterLFO: OscillatorNode | null = null;
  private windGain: GainNode | null = null;
  private waterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  
  // Master Chain Nodes
  private masterCompressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  
  // Timers and Tracking
  private birdTimer: any = null;
  private lastClickTime: number = 0;
  private lastSelectTime: number = 0;

  constructor() {
    try {
      const savedMusicMuted = localStorage.getItem('water_sort_music_muted');
      this.isMusicMuted = savedMusicMuted === 'true';

      const savedSoundMuted = localStorage.getItem('water_sort_sound_muted');
      this.isSoundMuted = savedSoundMuted === 'true';

      const savedMusicVol = localStorage.getItem('water_sort_music_volume');
      if (savedMusicVol !== null) {
        this.musicVolume = Math.max(0, Math.min(100, Number(savedMusicVol)));
      } else {
        this.musicVolume = 80;
      }

      const savedSoundVol = localStorage.getItem('water_sort_sound_volume');
      if (savedSoundVol !== null) {
        this.soundVolume = Math.max(0, Math.min(100, Number(savedSoundVol)));
      } else {
        this.soundVolume = 80;
      }
    } catch (e) {
      console.warn('AudioEngine localStorage load error:', e);
    }
  }

  private init() {
    if (!this.ctx) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          
          // Master Gain Node for general gameplay balance
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);

          // Dynamics Compressor to act as a soft-limiter (absolutely prevents digital clipping or "ger ger" noise)
          this.masterCompressor = this.ctx.createDynamicsCompressor();
          this.masterCompressor.threshold.setValueAtTime(-10, this.ctx.currentTime);
          this.masterCompressor.knee.setValueAtTime(24, this.ctx.currentTime);
          this.masterCompressor.ratio.setValueAtTime(10, this.ctx.currentTime);
          this.masterCompressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
          this.masterCompressor.release.setValueAtTime(0.08, this.ctx.currentTime);

          // Connection chain: Sources -> masterGain -> masterCompressor -> Destination
          this.masterGain.connect(this.masterCompressor);
          this.masterCompressor.connect(this.ctx.destination);

          // Generate a high-quality 4-second white noise buffer for continuous ambient nature generation
          const sampleRate = this.ctx.sampleRate;
          const bufferSize = sampleRate * 4;
          this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
          const channelData = this.noiseBuffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            channelData[i] = Math.random() * 2 - 1;
          }
        }
      } catch (e) {
        console.warn('AudioContext initialization failed:', e);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        this.ctx.resume();
      } catch (e) {
        console.warn('AudioContext resume failed:', e);
      }
    }
  }

  public setMusicMute(muted: boolean) {
    this.isMusicMuted = muted;
    try {
      localStorage.setItem('water_sort_music_muted', String(muted));
    } catch (e) {}
    if (muted) {
      this.stopBGM();
    } else {
      this.startBGM();
    }
  }

  public setSoundMute(muted: boolean) {
    this.isSoundMuted = muted;
    try {
      localStorage.setItem('water_sort_sound_muted', String(muted));
    } catch (e) {}
  }

  public getMusicMute() {
    return this.isMusicMuted;
  }

  public getSoundMute() {
    return this.isSoundMuted;
  }

  // Separate Music Volume controller (0-100)
  public setMusicVolume(volume: number) {
    this.musicVolume = Math.max(0, Math.min(100, volume));
    try {
      localStorage.setItem('water_sort_music_volume', String(this.musicVolume));
    } catch (e) {}
    
    // Dynamically adjust ongoing BGM volume
    if (this.bgmGain && this.ctx) {
      const targetGain = (this.musicVolume / 100) * 0.30;
      this.bgmGain.gain.setValueAtTime(targetGain, this.ctx.currentTime);
    }
  }

  public getMusicVolume() {
    return this.musicVolume;
  }

  // Separate Sound Effects Volume controller (0-100)
  public setSoundVolume(volume: number) {
    this.soundVolume = Math.max(0, Math.min(100, volume));
    try {
      localStorage.setItem('water_sort_sound_volume', String(this.soundVolume));
    } catch (e) {}
  }

  public getSoundVolume() {
    return this.soundVolume;
  }

  // Cute high-pitched nature bird chirps played periodically to enrich the atmosphere
  private playBirdChirp() {
    if (this.isMusicMuted || !this.ctx || this.ctx.state === 'suspended') return;
    try {
      const now = this.ctx.currentTime;
      // Randomize the number of chirps (2 or 3 quick chirps)
      const chirpCount = Math.floor(Math.random() * 2) + 2;
      
      let delay = 0;
      for (let i = 0; i < chirpCount; i++) {
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sine';
        
        // Base bird frequency (high, sweet, natural)
        const baseFreq = 2800 + Math.random() * 600; 
        const startTime = now + delay;
        const duration = 0.08 + Math.random() * 0.04;

        osc.frequency.setValueAtTime(baseFreq, startTime);
        // Rapid sweet pitch sweep upwards and downwards (chirp pattern)
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.4, startTime + duration * 0.45);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.95, startTime + duration);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(6000, startTime);

        gainNode.gain.setValueAtTime(0, startTime);
        // Very soft, distant volume that respects BOTH BGM volume slider and general atmosphere limits
        const chirpVolume = (0.015 + Math.random() * 0.015) * (this.musicVolume / 100);
        gainNode.gain.linearRampToValueAtTime(chirpVolume, startTime + duration * 0.15);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(filter);
        filter.connect(gainNode);

        if (this.bgmGain) {
          gainNode.connect(this.bgmGain);
        } else if (this.masterGain) {
          gainNode.connect(this.masterGain);
        } else {
          gainNode.connect(this.ctx.destination);
        }

        osc.start(startTime);
        osc.stop(startTime + duration + 0.1);

        delay += duration + 0.06; // Delay for next chirp in the burst
      }
    } catch (e) {
      console.warn('Bird chirp synthesis error:', e);
    }
  }

  public startBGM() {
    if (this.isMusicMuted) {
      this.stopBGM();
      return;
    }
    
    try {
      this.init();
      if (!this.ctx || !this.noiseBuffer) return;

      if (this.bgmStarted) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch((e) => console.warn(e));
        }
        return;
      }
      this.bgmStarted = true;

      const now = this.ctx.currentTime;

      // Create BGM global gain node if not already present
      if (!this.bgmGain) {
        this.bgmGain = this.ctx.createGain();
        if (this.masterGain) {
          this.bgmGain.connect(this.masterGain);
        } else {
          this.bgmGain.connect(this.ctx.destination);
        }
      }
      
      // Set music volume strictly to 30% scale multiplied by the Music Volume Slider value
      this.bgmGain.gain.setValueAtTime((this.musicVolume / 100) * 0.30, now);

      // --- 1. FOREST BREEZE SYNTHESIS ---
      // Looping white noise source
      this.windSource = this.ctx.createBufferSource();
      this.windSource.buffer = this.noiseBuffer;
      this.windSource.loop = true;

      // Low-pass filter to block highs and create a warm, rumbling wind feel
      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'lowpass';
      this.windFilter.frequency.setValueAtTime(180, now);
      this.windFilter.Q.setValueAtTime(0.7, now);

      // Slow LFO to modulate the wind speed/depth organically
      this.windLFO = this.ctx.createOscillator();
      this.windLFO.type = 'sine';
      this.windLFO.frequency.setValueAtTime(0.04, now); // Ultra-slow oscillation (25s cycle)

      const windLFOGain = this.ctx.createGain();
      windLFOGain.gain.setValueAtTime(80, now); // Modulate cutoff frequency by +/- 80Hz

      // Connect LFO modulation: LFO -> LFO Gain -> Filter Cutoff
      this.windLFO.connect(windLFOGain);
      windLFOGain.connect(this.windFilter.frequency);

      this.windGain = this.ctx.createGain();
      this.windGain.gain.setValueAtTime(0, now);
      // Fade in wind gently to prevent audio clicks on start
      this.windGain.gain.linearRampToValueAtTime(0.24, now + 1.5);

      this.windSource.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.bgmGain);

      // --- 2. GENTLE FLOWING RIVER / WATERFALL AMBIENCE ---
      this.waterSource = this.ctx.createBufferSource();
      this.waterSource.buffer = this.noiseBuffer;
      this.waterSource.loop = true;

      // Band-pass filter to isolate the liquid bubbling splash frequencies
      this.waterFilter = this.ctx.createBiquadFilter();
      this.waterFilter.type = 'bandpass';
      this.waterFilter.frequency.setValueAtTime(380, now);
      this.waterFilter.Q.setValueAtTime(1.2, now);

      // Medium-slow LFO to simulate water rushing and rolling over rocks
      this.waterLFO = this.ctx.createOscillator();
      this.waterLFO.type = 'sine';
      this.waterLFO.frequency.setValueAtTime(0.12, now); // 8.3s cycle

      const waterLFOGain = this.ctx.createGain();
      waterLFOGain.gain.setValueAtTime(120, now); // Modulate cutoff by +/- 120Hz

      this.waterLFO.connect(waterLFOGain);
      waterLFOGain.connect(this.waterFilter.frequency);

      this.waterGain = this.ctx.createGain();
      this.waterGain.gain.setValueAtTime(0, now);
      // Fade in water ambience gently
      this.waterGain.gain.linearRampToValueAtTime(0.18, now + 2.0);

      this.waterSource.connect(this.waterFilter);
      this.waterFilter.connect(this.waterGain);
      this.waterGain.connect(this.bgmGain);

      // Start all synthesized ambient elements
      this.windSource.start(now);
      this.windLFO.start(now);
      this.waterSource.start(now);
      this.waterLFO.start(now);

      // --- 3. PERIODIC NATURE BIRD SINGING ---
      if (this.birdTimer) {
        clearInterval(this.birdTimer);
      }
      this.birdTimer = setInterval(() => {
        // Trigger sweet birds randomly every 7 to 14 seconds
        if (Math.random() < 0.75) {
          this.playBirdChirp();
        }
      }, 7000);

    } catch (err) {
      console.warn('Failed to start ambient nature music:', err);
    }
  }

  public stopBGM() {
    this.bgmStarted = false;
    
    if (this.birdTimer) {
      clearInterval(this.birdTimer);
      this.birdTimer = null;
    }

    // Safely stop and release wind nodes
    if (this.windSource) {
      try { this.windSource.stop(); } catch (e) {}
      this.windSource.disconnect();
      this.windSource = null;
    }
    if (this.windLFO) {
      try { this.windLFO.stop(); } catch (e) {}
      this.windLFO.disconnect();
      this.windLFO = null;
    }
    if (this.windFilter) {
      this.windFilter.disconnect();
      this.windFilter = null;
    }
    if (this.windGain) {
      this.windGain.disconnect();
      this.windGain = null;
    }

    // Safely stop and release water nodes
    if (this.waterSource) {
      try { this.waterSource.stop(); } catch (e) {}
      this.waterSource.disconnect();
      this.waterSource = null;
    }
    if (this.waterLFO) {
      try { this.waterLFO.stop(); } catch (e) {}
      this.waterLFO.disconnect();
      this.waterLFO = null;
    }
    if (this.waterFilter) {
      this.waterFilter.disconnect();
      this.waterFilter = null;
    }
    if (this.waterGain) {
      this.waterGain.disconnect();
      this.waterGain = null;
    }

    // Reset bgm gain
    if (this.bgmGain) {
      try {
        if (this.ctx) {
          this.bgmGain.gain.setValueAtTime(0, this.ctx.currentTime);
        } else {
          this.bgmGain.gain.value = 0;
        }
      } catch (err) {
        this.bgmGain.gain.value = 0;
      }
    }
  }

  // Clean, realistic natural water pouring sound.
  // Combines a splashy filtered noise stream with warm bubbling frequencies that sweep upward to simulate the container filling.
  public startPour() {
    if (this.isSoundMuted) return null;
    try {
      this.init();
      if (!this.ctx || !this.noiseBuffer) return null;

      const now = this.ctx.currentTime;
      const volMultiplier = this.soundVolume / 100;

      // 1. Splash Stream (soft bandpass-filtered noise)
      const splashSource = this.ctx.createBufferSource();
      splashSource.buffer = this.noiseBuffer;
      splashSource.loop = true;

      const splashFilter = this.ctx.createBiquadFilter();
      splashFilter.type = 'bandpass';
      splashFilter.frequency.setValueAtTime(950, now);
      splashFilter.Q.setValueAtTime(2.0, now);

      const splashGain = this.ctx.createGain();
      splashGain.gain.setValueAtTime(0, now);
      splashGain.gain.linearRampToValueAtTime(0.04 * volMultiplier, now + 0.05); // Smooth 50ms fade-in to prevent click on start

      splashSource.connect(splashFilter);
      splashFilter.connect(splashGain);
      if (this.masterGain) {
        splashGain.connect(this.masterGain);
      } else {
        splashGain.connect(this.ctx.destination);
      }

      splashSource.start(now);

      // 2. Liquid Bubble Resonance loop (warm bubbles sweeping up pitch)
      let bubbleCount = 0;
      const bubbleInterval = setInterval(() => {
        if (!this.ctx || this.isSoundMuted) return;
        try {
          const t = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gainNode = this.ctx.createGain();
          const filterNode = this.ctx.createBiquadFilter();

          osc.type = 'sine';
          
          // Gracious upward frequency sweep that tracks container filling over time
          const baseBubbleFreq = 260 + Math.min(bubbleCount * 2.8, 140) + Math.random() * 40;
          osc.frequency.setValueAtTime(baseBubbleFreq, t);
          osc.frequency.exponentialRampToValueAtTime(baseBubbleFreq * 1.35, t + 0.05);

          filterNode.type = 'lowpass';
          filterNode.frequency.setValueAtTime(650, t);

          // Soft attack/decay envelope to prevent transient clicks
          gainNode.gain.setValueAtTime(0, t);
          gainNode.gain.linearRampToValueAtTime(0.14 * volMultiplier, t + 0.003);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);

          osc.connect(filterNode);
          filterNode.connect(gainNode);
          
          if (this.masterGain) {
            gainNode.connect(this.masterGain);
          } else {
            gainNode.connect(this.ctx.destination);
          }

          osc.start(t);
          osc.stop(t + 0.06);

          bubbleCount++;

          // Deep occasional secondary bubble sound
          if (Math.random() < 0.40) {
            const osc2 = this.ctx.createOscillator();
            const gainNode2 = this.ctx.createGain();
            const filterNode2 = this.ctx.createBiquadFilter();

            osc2.type = 'sine';
            const deepFreq = 140 + Math.min(bubbleCount * 1.5, 70) + Math.random() * 30;
            osc2.frequency.setValueAtTime(deepFreq, t);
            osc2.frequency.linearRampToValueAtTime(deepFreq * 1.20, t + 0.045);

            filterNode2.type = 'lowpass';
            filterNode2.frequency.setValueAtTime(320, t);

            // Soft attack/decay envelope for secondary bubble
            gainNode2.gain.setValueAtTime(0, t);
            gainNode2.gain.linearRampToValueAtTime(0.08 * volMultiplier, t + 0.003);
            gainNode2.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);

            osc2.connect(filterNode2);
            filterNode2.connect(gainNode2);
            if (this.masterGain) {
              gainNode2.connect(this.masterGain);
            } else {
              gainNode2.connect(this.ctx.destination);
            }

            osc2.start(t);
            osc2.stop(t + 0.05);
          }
        } catch (err) {
          // Fallback protection for single bubble failures
        }
      }, 70);

      return {
        stop: () => {
          clearInterval(bubbleInterval);
          try {
            if (this.ctx) {
              const stopTime = this.ctx.currentTime + 0.05; // 50ms smooth fade-out
              splashGain.gain.setValueAtTime(splashGain.gain.value, this.ctx.currentTime);
              splashGain.gain.linearRampToValueAtTime(0, stopTime);
              splashSource.stop(stopTime);
            } else {
              splashSource.stop();
            }
          } catch (e) {}
        }
      };
    } catch (e) {
      console.warn('Audio startPour error:', e);
      return null;
    }
  }

  // Realistic glass "kacha" tap sound
  // Plays only once per tap with lockout tracking to prevent overlapping/duplicate playback.
  public playSelect() {
    if (this.isSoundMuted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      // Absolutely lock out duplicate tap playbacks within 60ms
      if (now - this.lastSelectTime < 0.06) return;
      this.lastSelectTime = now;

      const volMultiplier = this.soundVolume / 100;

      // Beautiful clean, warm, soft glass tap sound using damped sine oscillators (no noise buffer to avoid clicks/pops)
      const frequencies = [880, 1320, 1760];
      frequencies.forEach((freq, index) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        // Soft, elegant resonance volume levels
        const maxVol = (index === 0 ? 0.05 : index === 1 ? 0.025 : 0.012) * volMultiplier;
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(maxVol, now + 0.002); // 2ms ultra-fast attack to prevent crackling clicks
        
        const decayTime = index === 0 ? 0.08 : index === 1 ? 0.05 : 0.03;
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + decayTime);

        osc.connect(gainNode);
        if (this.masterGain) {
          gainNode.connect(this.masterGain);
        } else {
          gainNode.connect(this.ctx.destination);
        }

        osc.start(now);
        osc.stop(now + decayTime + 0.01);
      });
    } catch (e) {
      console.warn('Audio playSelect error:', e);
    }
  }

  public playClick() {
    if (this.isSoundMuted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      // Completely prevent dual click feedback within 45ms to avoid overlapping double clicks
      if (now - this.lastClickTime < 0.045) return;
      this.lastClickTime = now;

      const volMultiplier = this.soundVolume / 100;

      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(130, now + 0.03);

      gainNode.gain.setValueAtTime(0.12 * volMultiplier, now);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

      osc.connect(gainNode);
      if (this.masterGain) {
        gainNode.connect(this.masterGain);
      } else {
        gainNode.connect(this.ctx.destination);
      }

      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {
      console.warn('Audio playClick error:', e);
    }
  }

  public playInvalid() {
    if (this.isSoundMuted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const volMultiplier = this.soundVolume / 100;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(170, now);
      osc.frequency.linearRampToValueAtTime(90, now + 0.14);

      gain.gain.setValueAtTime(0.13 * volMultiplier, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

      osc.connect(gain);
      if (this.masterGain) {
        gain.connect(this.masterGain);
      } else {
        gain.connect(this.ctx.destination);
      }

      osc.start(now);
      osc.stop(now + 0.17);
    } catch (e) {
      console.warn('Audio playInvalid error:', e);
    }
  }

  public playLose() {
    if (this.isSoundMuted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const volMultiplier = this.soundVolume / 100;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(293.66, now); // D4
      osc1.frequency.linearRampToValueAtTime(196.00, now + 0.40); // G3

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(220.00, now); // A3
      osc2.frequency.linearRampToValueAtTime(146.83, now + 0.40); // D3

      gain.gain.setValueAtTime(0.12 * volMultiplier, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

      osc1.connect(gain);
      osc2.connect(gain);
      if (this.masterGain) {
        gain.connect(this.masterGain);
      } else {
        gain.connect(this.ctx.destination);
      }

      osc1.start(now);
      osc2.start(now);

      osc1.stop(now + 0.45);
      osc2.stop(now + 0.45);
    } catch (e) {
      console.warn('Audio playLose error:', e);
    }
  }

  public playWin() {
    if (this.isSoundMuted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const volMultiplier = this.soundVolume / 100;

      // Sparkling ascending pentatonic scale chimes for victory celebration
      const notes = [392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50]; // G4, A4, C5, D5, E5, G5, A5, C6
      
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        const startTime = now + idx * 0.05; // Snappy, clean delay offsets

        osc.frequency.setValueAtTime(freq, startTime);
        
        gain.gain.setValueAtTime(0, startTime);
        // Win sound volume is reduced by exactly 25% (0.045 instead of 0.06) as requested, scaled by volume slider
        gain.gain.linearRampToValueAtTime(0.045 * volMultiplier, startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.35);

        osc.connect(gain);
        if (this.masterGain) {
          gain.connect(this.masterGain);
        } else {
          gain.connect(this.ctx.destination);
        }

        osc.start(startTime);
        osc.stop(startTime + 0.4);
      });
    } catch (e) {
      console.warn('Audio playWin error:', e);
    }
  }

  public playLevelComplete() {
    if (this.isSoundMuted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const volMultiplier = this.soundVolume / 100;

      // Harmonious, soft major 9th swell for elegant level completion
      const chords = [261.63, 329.63, 392.00, 493.88, 587.33]; // C4, E4, G4, B4, D5

      chords.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        const startDelay = idx * 0.06;
        const startTime = now + startDelay;

        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0, startTime);
        // Soft, calming swell
        gain.gain.linearRampToValueAtTime(0.045 * volMultiplier, startTime + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.8);

        osc.connect(gain);
        if (this.masterGain) {
          gain.connect(this.masterGain);
        } else {
          gain.connect(this.ctx.destination);
        }

        osc.start(startTime);
        osc.stop(startTime + 0.9);
      });
    } catch (e) {
      console.warn('Audio playLevelComplete error:', e);
    }
  }

  public playCelebration() {
    if (this.isSoundMuted) return;
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const volMultiplier = this.soundVolume / 100;
      
      // Magical fast jackpot cascade chimes (used on big milestones and rewards)
      const chimeNotes = [261.63, 311.13, 329.63, 392.00, 440.00, 523.25, 587.33, 622.25, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51, 1567.98, 1760.00];
      chimeNotes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const noteTime = now + idx * 0.04;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, noteTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.05, noteTime + 0.06);

        gain.gain.setValueAtTime(0, noteTime);
        gain.gain.linearRampToValueAtTime(0.09 * volMultiplier, noteTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.35);

        osc.connect(gain);
        if (this.masterGain) {
          gain.connect(this.masterGain);
        } else {
          gain.connect(this.ctx.destination);
        }

        osc.start(noteTime);
        osc.stop(noteTime + 0.4);
      });

      // Quick coin plonk sounds
      const coinOffsets = [0.0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
      coinOffsets.forEach((delay) => {
        if (!this.ctx) return;
        const time = now + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        const startFreq = 950 + Math.random() * 500;
        osc.frequency.setValueAtTime(startFreq, time);
        osc.frequency.setValueAtTime(startFreq * 1.3, time + 0.02);

        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.08 * volMultiplier, time + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);

        osc.connect(gain);
        if (this.masterGain) {
          gain.connect(this.masterGain);
        } else {
          gain.connect(this.ctx.destination);
        }

        osc.start(time);
        osc.stop(time + 0.2);
      });
    } catch (e) {
      console.warn('Audio playCelebration error:', e);
    }
  }
}

export const audio = new AudioEngine();
