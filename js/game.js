/**
 * 游戏核心逻辑
 * 管理游戏状态、主循环
 */

import { Board } from './board.js';
import { getRandomPiece } from './pieces.js';
import { ScoreManager } from './score.js';
import { audio } from './audio.js';
import { storage } from './storage.js';

export class Game {
    constructor() {
        this.board = new Board('game-board', 'next-piece');
        this.scoreManager = new ScoreManager();
        this.currentPiece = null;
        this.state = 'idle'; // idle, playing, paused, gameover
        this.mode = 'classic';
        this.difficulty = 5;
        this.dropInterval = null;
        this.timerInterval = null;
        this.lives = 3;

        // UI回调
        this.onGameOver = null;
        this.onUpdateUI = null;
    }

    /**
     * 开始游戏
     * @param {string} mode - 游戏模式: 'classic', 'endless', 'levels'
     * @param {number} difficulty - 难度等级 1-10
     */
    start(mode, difficulty) {
        this.mode = mode;
        this.difficulty = difficulty;
        this.state = 'playing';

        // 重置游戏状态
        this.board.clear();
        this.scoreManager.reset();
        this.scoreManager.setDifficulty(difficulty);
        this.scoreManager.startTimer();
        this.lives = mode === 'classic' ? 3 : 999;

        // 初始化音频
        audio.init();
        audio.resume();
        audio.setSoundEnabled(storage.getSetting('soundEnabled') !== false);
        audio.setMusicEnabled(storage.getSetting('musicEnabled') !== false);
        audio.updateBpmForDifficulty(difficulty);
        audio.startBgm();

        // 生成第一个方块
        this.spawnPiece();

        // 开始下落计时
        this.startDropTimer();

        // 开始计时器（无尽模式）
        if (mode === 'endless') {
            this.startTimer();
        }
    }

    /**
     * 生成下一个方块
     * @returns {boolean} 是否成功生成
     */
    spawnPiece() {
        // 将当前方块锁定到棋盘
        if (this.currentPiece) {
            this.board.lockPiece(this.currentPiece);
        }

        // 生成新方块
        this.currentPiece = getRandomPiece(this.difficulty);
        this.board.setNextPiece(getRandomPiece(this.difficulty));

        // 检查游戏结束（生成的位置就有碰撞）
        if (this.board.checkCollision(this.currentPiece, 0, 0)) {
            this.gameOver();
            return false;
        }

        return true;
    }

    /**
     * 开始下落计时
     */
    startDropTimer() {
        if (this.dropInterval) {
            clearInterval(this.dropInterval);
        }

        const interval = this.scoreManager.getDropInterval();
        this.dropInterval = setInterval(() => {
            if (this.state === 'playing') {
                this.drop();
            }
        }, interval);
    }

    /**
     * 开始计时（无尽模式计时）
     */
    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }

        this.timerInterval = setInterval(() => {
            if (this.state === 'playing' && this.onUpdateUI) {
                this.onUpdateUI();
            }
        }, 1000);
    }

    /**
     * 下落一行
     */
    drop() {
        if (this.state !== 'playing') return;

        if (!this.board.checkCollision(this.currentPiece, 0, 1)) {
            this.currentPiece.y++;
        } else {
            this.lockAndNext();
        }

        this.render();
    }

    /**
     * 移动方块
     * @param {number} dx - X方向移动
     * @param {number} dy - Y方向移动
     * @returns {boolean} 是否移动成功
     */
    movePiece(dx, dy) {
        if (this.state !== 'playing') return false;

        if (!this.board.checkCollision(this.currentPiece, dx, dy)) {
            this.currentPiece.x += dx;
            this.currentPiece.y += dy;
            this.render();
            return true;
        }
        return false;
    }

    /**
     * 旋转方块（包含墙踢补偿）
     */
    rotatePiece() {
        if (this.state !== 'playing') return;

        const rotated = this.currentPiece.getRotatedShape();

        // 检查旋转后是否有碰撞
        if (!this.board.checkCollision(this.currentPiece, 0, 0, rotated)) {
            this.currentPiece.rotate();
            audio.play('rotate');
            this.render();
        } else {
            // 尝试墙踢（wall kick）
            const kicks = [-1, 1, -2, 2];
            for (const kick of kicks) {
                if (!this.board.checkCollision(this.currentPiece, kick, 0, rotated)) {
                    this.currentPiece.x += kick;
                    this.currentPiece.rotate();
                    audio.play('rotate');
                    this.render();
                    return;
                }
            }
        }
    }

    /**
     * 硬降（直接落到底）
     */
    hardDrop() {
        if (this.state !== 'playing') return;

        while (!this.board.checkCollision(this.currentPiece, 0, 1)) {
            this.currentPiece.y++;
        }

        audio.play('drop');
        this.lockAndNext();
        this.render();
    }

    /**
     * 锁定当前方块并生成下一个
     */
    lockAndNext() {
        this.board.lockPiece(this.currentPiece);

        // 消除行
        const linesCleared = this.board.clearLines();
        if (linesCleared > 0) {
            this.scoreManager.addScore(linesCleared);

            if (linesCleared === 4) {
                audio.play('tetris');
            } else {
                audio.play('clear');
            }

            // 关卡模式检查升级
            if (this.mode === 'levels' && this.scoreManager.checkLevelUp()) {
                this.scoreManager.levelUp();
                audio.play('levelup');
                // 更新下落速度
                this.startDropTimer();
            }
        }

        // 经典模式扣命
        if (this.mode === 'classic' && linesCleared > 0) {
            this.lives--;
            if (this.lives <= 0) {
                this.gameOver();
                return;
            }
        }

        // 生成下一个方块
        this.spawnPiece();
        this.updateUI();
    }

    /**
     * 渲染游戏
     */
    render() {
        this.board.render();
        this.board.renderPiece(this.currentPiece);
        this.board.renderNextPiece(this.board.nextPiece);
    }

    /**
     * 更新UI
     */
    updateUI() {
        if (this.onUpdateUI) {
            this.onUpdateUI();
        }
    }

    /**
     * 切换暂停
     */
    togglePause() {
        if (this.state === 'playing') {
            this.pause();
        } else if (this.state === 'paused') {
            this.resume();
        }
    }

    /**
     * 暂停游戏
     */
    pause() {
        this.state = 'paused';
        audio.stopBgm();
        audio.play('pause');
        if (this.onUpdateUI) this.onUpdateUI();
    }

    /**
     * 恢复游戏
     */
    resume() {
        this.state = 'playing';
        audio.startBgm();
        if (this.onUpdateUI) this.onUpdateUI();
    }

    /**
     * 游戏结束
     */
    gameOver() {
        this.state = 'gameover';
        audio.stopBgm();
        audio.play('gameover');

        this.cleanup();

        // 保存分数
        const score = this.scoreManager.getScore();
        let isNewRecord = false;
        let extra = {};

        if (this.mode === 'classic') {
            isNewRecord = storage.setHighScore('classic', score, { difficulty: this.difficulty });
        } else if (this.mode === 'endless') {
            isNewRecord = storage.setHighScore('endless', score, {
                difficulty: this.difficulty,
                time: this.scoreManager.getElapsedTime()
            });
        } else if (this.mode === 'levels') {
            isNewRecord = storage.setHighScore('levels', score, {
                difficulty: this.difficulty,
                level: this.scoreManager.getLevel()
            });
            extra.levelUp = true;
        }

        if (this.onGameOver) {
            this.onGameOver(score, isNewRecord, this.mode, extra);
        }
    }

    /**
     * 获取游戏信息对象
     * @returns {Object} 游戏信息
     */
    getGameInfo() {
        return {
            score: this.scoreManager.getScore(),
            level: this.scoreManager.getLevel(),
            lines: this.scoreManager.getLines(),
            lives: this.lives,
            time: this.scoreManager.getElapsedTime(),
            target: this.scoreManager.getTargetLines()
        };
    }

    /**
     * 清理计时器
     */
    cleanup() {
        if (this.dropInterval) {
            clearInterval(this.dropInterval);
            this.dropInterval = null;
        }
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        audio.stopBgm();
    }
}
