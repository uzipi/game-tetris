/**
 * 计分与难度系统
 */

// 难度配置
const DIFFICULTY_CONFIG = {
    1:  { name: '入门', interval: 1000, score: 100 },
    2:  { name: '简单', interval: 900,  score: 90  },
    3:  { name: '简单+', interval: 800, score: 80  },
    4:  { name: '普通', interval: 700,  score: 70  },
    5:  { name: '普通+', interval: 600,  score: 60  },
    6:  { name: '困难', interval: 500,  score: 50  },
    7:  { name: '困难+', interval: 400,  score: 40  },
    8:  { name: '专家', interval: 300,  score: 30  },
    9:  { name: '专家+', interval: 200,  score: 20  },
    10: { name: '地狱', interval: 100,  score: 10  }
};

// 连击倍率
const COMBO_MULTIPLIERS = {
    1: 1,
    2: 3,
    3: 5,
    4: 8
};

export class ScoreManager {
    constructor() {
        this.reset();
    }

    reset() {
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.startTime = 0;
    }

    /**
     * 设置难度等级
     */
    setDifficulty(level) {
        this.level = Math.max(1, Math.min(10, level));
    }

    /**
     * 获取当前难度配置
     */
    getDifficultyConfig() {
        return DIFFICULTY_CONFIG[this.level];
    }

    /**
     * 获取下落间隔（毫秒）
     */
    getDropInterval() {
        return DIFFICULTY_CONFIG[this.level].interval;
    }

    /**
     * 添加分数
     * @param {number} linesCleared - 消除的行数
     */
    addScore(linesCleared) {
        if (linesCleared === 0) return 0;

        const baseScore = DIFFICULTY_CONFIG[this.level].score;
        const multiplier = COMBO_MULTIPLIERS[linesCleared] || 1;
        const points = baseScore * linesCleared * multiplier;

        this.score += points;
        this.lines += linesCleared;

        return points;
    }

    /**
     * 关卡模式：检查是否过关
     * @returns {boolean}
     */
    checkLevelUp() {
        const targetLines = this.level * 10;
        return this.lines >= targetLines;
    }

    /**
     * 获取本关目标行数（关卡模式）
     */
    getTargetLines() {
        return this.level * 10;
    }

    /**
     * 获取已消除行数
     */
    getLines() {
        return this.lines;
    }

    /**
     * 获取游玩时间（秒）
     */
    getElapsedTime() {
        if (!this.startTime) return 0;
        return Math.floor((Date.now() - this.startTime) / 1000);
    }

    /**
     * 开始计时
     */
    startTimer() {
        this.startTime = Date.now();
    }

    /**
     * 获取分数
     */
    getScore() {
        return this.score;
    }

    /**
     * 获取等级
     */
    getLevel() {
        return this.level;
    }

    /**
     * 升级（关卡模式）
     */
    levelUp() {
        if (this.level < 10) {
            this.level++;
        }
    }

    /**
     * 格式化时间
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
}

export { DIFFICULTY_CONFIG, COMBO_MULTIPLIERS };
