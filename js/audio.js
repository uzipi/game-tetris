/**
 * 音效系统
 * 使用 Web Audio API 生成8-bit风格音效
 */

export class AudioManager {
    constructor() {
        this.audioContext = null;
        this.soundEnabled = true;
        this.musicEnabled = true;
        this.bgmOscillator = null;
        this.bgmGain = null;
        this.bgmTimeout = null;
        this.currentBpm = 100;
    }

    /**
     * 初始化音频上下文
     */
    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported:', e);
        }
    }

    /**
     * 确保音频上下文已恢复（用户交互后需要调用）
     */
    async resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }
    }

    /**
     * 播放音效
     */
    play(type) {
        if (!this.soundEnabled || !this.audioContext) return;

        const ctx = this.audioContext;
        const now = ctx.currentTime;

        switch (type) {
            case 'move':
                this.playTone(200, 0.05, 'square', 0.1);
                break;

            case 'rotate':
                this.playTone(300, 0.08, 'square', 0.1);
                break;

            case 'drop':
                this.playTone(150, 0.1, 'square', 0.15);
                break;

            case 'clear':
                this.playTone(500, 0.15, 'square', 0.2);
                setTimeout(() => this.playTone(600, 0.15, 'square', 0.2), 100);
                break;

            case 'tetris':
                this.playTone(400, 0.1, 'square', 0.25);
                setTimeout(() => this.playTone(500, 0.1, 'square', 0.25), 80);
                setTimeout(() => this.playTone(600, 0.1, 'square', 0.25), 160);
                setTimeout(() => this.playTone(800, 0.2, 'square', 0.3), 240);
                break;

            case 'gameover':
                this.playTone(400, 0.3, 'sawtooth', 0.3);
                setTimeout(() => this.playTone(300, 0.3, 'sawtooth', 0.3), 200);
                setTimeout(() => this.playTone(200, 0.5, 'sawtooth', 0.3), 400);
                break;

            case 'pause':
                this.playTone(350, 0.15, 'triangle', 0.2);
                break;

            case 'levelup':
                this.playTone(400, 0.1, 'square', 0.2);
                setTimeout(() => this.playTone(500, 0.1, 'square', 0.2), 100);
                setTimeout(() => this.playTone(600, 0.15, 'square', 0.25), 200);
                break;
        }
    }

    /**
     * 播放单个音调
     */
    playTone(frequency, duration, waveType, volume) {
        if (!this.audioContext) return;

        const ctx = this.audioContext;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = waveType;
        osc.frequency.setValueAtTime(frequency, ctx.currentTime);

        gain.gain.setValueAtTime(volume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + duration);
    }

    /**
     * 设置音效开关
     */
    setSoundEnabled(enabled) {
        this.soundEnabled = enabled;
    }

    /**
     * 设置音乐开关
     */
    setMusicEnabled(enabled) {
        this.musicEnabled = enabled;
        if (!enabled) {
            this.stopBgm();
        }
    }

    /**
     * 根据难度更新BPM
     */
    updateBpmForDifficulty(difficulty) {
        // 难度1=100BPM, 难度10=200BPM
        this.currentBpm = 100 + (difficulty - 1) * (100 / 9);

        if (this.bgmOscillator) {
            // 动态调整BGM速度需要重启
            this.restartBgm();
        }
    }

    /**
     * 启动BGM
     */
    startBgm() {
        if (!this.musicEnabled || !this.audioContext) return;
        this.playBgmLoop();
    }

    /**
     * 停止BGM
     */
    stopBgm() {
        if (this.bgmTimeout) {
            clearTimeout(this.bgmTimeout);
            this.bgmTimeout = null;
        }
        if (this.bgmOscillator) {
            this.bgmOscillator.stop();
            this.bgmOscillator = null;
        }
        if (this.bgmGain) {
            this.bgmGain = null;
        }
    }

    /**
     * 重启BGM
     */
    restartBgm() {
        this.stopBgm();
        this.playBgmLoop();
    }

    /**
     * 播放BGM循环
     */
    playBgmLoop() {
        if (!this.audioContext || !this.musicEnabled) return;

        const ctx = this.audioContext;
        const bpm = this.currentBpm;
        const beatDuration = 60 / bpm;

        // 8-bit风格旋律 (简单的循环)
        const melody = [
            { note: 262, duration: 1 }, // C
            { note: 294, duration: 1 }, // D
            { note: 330, duration: 1 }, // E
            { note: 262, duration: 1 }, // C
            { note: 392, duration: 1 }, // G
            { note: 349, duration: 1 }, // F
            { note: 330, duration: 2 }, // E
            { note: 0, duration: 1 },   // rest
            { note: 294, duration: 1 }, // D
            { note: 330, duration: 1 }, // E
            { note: 349, duration: 1 }, // F
            { note: 294, duration: 1 }, // D
            { note: 262, duration: 2 }, // C
        ];

        const playSequence = (startTime) => {
            if (!this.musicEnabled) return;

            let time = startTime;

            melody.forEach(({ note, duration }) => {
                if (note > 0) {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();

                    osc.type = 'square';
                    osc.frequency.setValueAtTime(note, time);

                    gain.gain.setValueAtTime(0.08, time);
                    gain.gain.exponentialRampToValueAtTime(0.001, time + beatDuration * duration * 0.9);

                    osc.connect(gain);
                    gain.connect(ctx.destination);

                    osc.start(time);
                    osc.stop(time + beatDuration * duration);
                }

                time += beatDuration * duration;
            });

            // 循环
            const totalDuration = melody.reduce((sum, n) => sum + n.duration, 0) * beatDuration;
            this.bgmTimeout = setTimeout(() => playSequence(time), totalDuration * 1000);
        };

        playSequence(ctx.currentTime);
    }
}

// 导出单例
export const audio = new AudioManager();
