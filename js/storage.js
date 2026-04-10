/**
 * 本地存储模块
 * 使用 localStorage 保存游戏数据
 */

const STORAGE_KEY = 'tetris_game_data';

export class Storage {
    constructor() {
        this.data = this.load();
    }

    /**
     * 获取默认数据结构
     */
    getDefaultData() {
        return {
            highScores: {
                classic: null,
                endless: null,
                levels: null
            },
            settings: {
                theme: 'minimalist',
                soundEnabled: true,
                musicEnabled: true,
                difficulty: 5
            }
        };
    }

    /**
     * 加载数据
     */
    load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                return { ...this.getDefaultData(), ...JSON.parse(raw) };
            }
        } catch (e) {
            console.warn('Failed to load game data:', e);
        }
        return this.getDefaultData();
    }

    /**
     * 保存数据
     */
    save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        } catch (e) {
            console.warn('Failed to save game data:', e);
        }
    }

    /**
     * 获取最高分
     */
    getHighScore(mode) {
        return this.data.highScores[mode];
    }

    /**
     * 设置最高分
     */
    setHighScore(mode, score, extra = {}) {
        const current = this.data.highScores[mode];
        if (!current || score > current.score) {
            this.data.highScores[mode] = {
                score,
                date: new Date().toISOString(),
                difficulty: extra.difficulty || 1,
                ...extra
            };
            this.save();
            return true; // 新纪录
        }
        return false;
    }

    /**
     * 获取所有最高分
     */
    getAllHighScores() {
        return this.data.highScores;
    }

    /**
     * 获取设置
     */
    getSetting(key) {
        return this.data.settings[key];
    }

    /**
     * 设置设置项
     */
    setSetting(key, value) {
        this.data.settings[key] = value;
        this.save();
    }

    /**
     * 获取所有设置
     */
    getAllSettings() {
        return this.data.settings;
    }
}

// 导出单例
export const storage = new Storage();
