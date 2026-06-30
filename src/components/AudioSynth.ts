/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioSynth {
  private ctx: AudioContext | null = null;
  private source: AudioWorkletNode | ScriptProcessorNode | null = null;
  private gainNode: GainNode | null = null;
  private currentType: 'none' | 'pink' | 'brown' | 'rain' = 'none';

  public start(type: 'pink' | 'brown' | 'rain') {
    this.stop();

    try {
      // Create audio context
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      
      this.ctx = new AudioContextClass();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime(0.15, this.ctx.currentTime); // Low soothing volume
      this.gainNode.connect(this.ctx.destination);

      const bufferSize = 4096;
      this.currentType = type;

      if (type === 'pink') {
        // Pink noise filter parameters
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        this.source = this.ctx.createScriptProcessor(bufferSize, 1, 1);
        this.source.onaudioprocess = (e) => {
          const output = e.outputBuffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
            output[i] *= 0.11; // rescue scale
            b6 = white * 0.115926;
          }
        };
      } else if (type === 'brown') {
        // Brown noise (integration of white noise)
        let lastOut = 0.0;
        this.source = this.ctx.createScriptProcessor(bufferSize, 1, 1);
        this.source.onaudioprocess = (e) => {
          const output = e.outputBuffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            output[i] = (lastOut + (0.02 * white)) / 1.02;
            lastOut = output[i];
            output[i] *= 3.5; // brown noise compensation
          }
        };
      } else if (type === 'rain') {
        // Rain is brown noise with high frequency 'patter' crackles
        let lastOut = 0.0;
        this.source = this.ctx.createScriptProcessor(bufferSize, 1, 1);
        this.source.onaudioprocess = (e) => {
          const output = e.outputBuffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            // Base rumble
            const brown = (lastOut + (0.015 * white)) / 1.015;
            lastOut = brown;

            // Crackles (occasional rain drop patter)
            let crackle = 0;
            if (Math.random() > 0.995) {
              crackle = (Math.random() * 2 - 1) * 0.4;
            }

            output[i] = (brown * 3.0) + (crackle * 0.12);
          }
        };
      }

      if (this.source && this.gainNode) {
        this.source.connect(this.gainNode);
      }
    } catch (err) {
      console.error('Failed to initialize AudioSynth:', err);
    }
  }

  public setVolume(volume: number) {
    if (this.gainNode && this.ctx) {
      // Clamp between 0 and 1
      const clamped = Math.max(0, Math.min(1, volume));
      this.gainNode.gain.setValueAtTime(clamped * 0.3, this.ctx.currentTime);
    }
  }

  public stop() {
    this.currentType = 'none';
    if (this.source) {
      try {
        this.source.disconnect();
      } catch (e) {}
      this.source = null;
    }
    if (this.gainNode) {
      try {
        this.gainNode.disconnect();
      } catch (e) {}
      this.gainNode = null;
    }
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch (e) {}
      this.ctx = null;
    }
  }

  public getActiveType() {
    return this.currentType;
  }
}

export const synth = new AudioSynth();
