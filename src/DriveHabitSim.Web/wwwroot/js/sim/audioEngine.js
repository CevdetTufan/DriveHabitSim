export class AudioEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.started = false;
        this.osc1 = null;
        this.osc2 = null;
        this.engineFilter = null;
        this.engineGain = null;
        this.lastBlinkerOn = false;
        this.lastParkBeepMs = 0;
        this.lastCollisionMs = 0;
    }

    ensureStarted() {
        if (this.started || this.muted) return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        try {
            this.ctx = new AudioCtx();
            this.osc1 = this.ctx.createOscillator();
            this.osc2 = this.ctx.createOscillator();
            this.engineFilter = this.ctx.createBiquadFilter();
            this.engineGain = this.ctx.createGain();

            this.osc1.type = "sawtooth";
            this.osc2.type = "triangle";
            this.osc1.frequency.value = 42;
            this.osc2.frequency.value = 84;

            this.engineFilter.type = "lowpass";
            this.engineFilter.frequency.value = 180;
            this.engineGain.gain.value = 0.028;

            this.osc1.connect(this.engineFilter);
            this.osc2.connect(this.engineFilter);
            this.engineFilter.connect(this.engineGain);
            this.engineGain.connect(this.ctx.destination);

            this.osc1.start();
            this.osc2.start();
            this.started = true;
        } catch {
            // Audio blocked until user gesture
        }
    }

    setMuted(muted) {
        this.muted = muted;
        if (this.engineGain && this.ctx) {
            this.engineGain.gain.setTargetAtTime(muted ? 0 : 0.028, this.ctx.currentTime, 0.05);
        }
    }

    update(rpm, throttle, blinkerOn, signalActive, reverseClearanceMeters, nowMs) {
        if (this.muted || !this.started || !this.ctx) return;
        if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {});
        }

        const t = this.ctx.currentTime;
        const baseFreq = 26 + (rpm / 6200) * 115;
        this.osc1.frequency.setTargetAtTime(baseFreq, t, 0.04);
        this.osc2.frequency.setTargetAtTime(baseFreq * 2.01, t, 0.04);
        this.engineFilter.frequency.setTargetAtTime(140 + throttle * 240 + (rpm / 6200) * 280, t, 0.05);
        this.engineGain.gain.setTargetAtTime(0.022 + throttle * 0.026, t, 0.05);

        // Turn signal relay click-clack
        if (signalActive && blinkerOn !== this.lastBlinkerOn) {
            this.playTick(blinkerOn ? 920 : 680, 0.018, 0.03);
        }
        this.lastBlinkerOn = blinkerOn;

        // Reverse parking sensor beep
        if (reverseClearanceMeters !== null && reverseClearanceMeters < 3.6) {
            const interval = Math.max(140, reverseClearanceMeters * 210);
            if (nowMs - this.lastParkBeepMs > interval) {
                this.lastParkBeepMs = nowMs;
                this.playTick(reverseClearanceMeters < 0.9 ? 1650 : 1240, 0.06, 0.045);
            }
        }
    }

    playTick(freq, durationSec, volume) {
        if (this.muted || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + durationSec);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + durationSec + 0.01);
    }

    playHorn() {
        this.ensureStarted();
        if (this.muted || !this.ctx) return;
        [410, 515].forEach((freq) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sawtooth";
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.045, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.24);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.25);
        });
    }

    playCollisionThud(nowMs) {
        this.ensureStarted();
        if (this.muted || !this.ctx) return;
        if (nowMs - this.lastCollisionMs < 400) return;
        this.lastCollisionMs = nowMs;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(110, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(38, this.ctx.currentTime + 0.16);
        gain.gain.setValueAtTime(0.14, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.19);
    }

    playRefuelComplete() {
        this.ensureStarted();
        if (this.muted || !this.ctx) return;
        this.playTick(880, 0.09, 0.05);
        setTimeout(() => this.playTick(1174, 0.14, 0.05), 110);
    }

    dispose() {
        if (this.ctx) {
            this.ctx.close().catch(() => {});
            this.ctx = null;
        }
        this.started = false;
    }
}
