/**
 * 游戏入口
 * 初始化游戏、连接各模块
 */

import { Game } from './game.js';
import { UI } from './ui.js';
import { InputHandler } from './input.js';
import { storage } from './storage.js';

class TetrisApp {
    constructor() {
        this.ui = new UI();
        this.game = new Game();
        this.input = new InputHandler(this.game);

        this.setupCallbacks();
    }

    setupCallbacks() {
        // 模式选择
        this.ui.onModeSelect = (mode, difficulty) => {
            this.startGame(mode, difficulty);
        };

        // 游戏回调
        this.game.onGameOver = (score, isNewRecord, mode, extra) => {
            this.ui.showGameOver(score, isNewRecord, mode, extra);
            this.ui.updateHighScoresDisplay();
        };

        this.game.onUpdateUI = () => {
            this.updateGameUI();
        };

        // 暂停/继续
        this.ui.onPause = () => {
            this.game.togglePause();
            this.ui.setPauseButton(this.game.state === 'paused');
        };

        // 重新开始
        this.ui.onRestart = () => {
            this.game.cleanup();
            this.startGame(this.game.mode, this.game.difficulty);
        };

        // 退出
        this.ui.onQuit = () => {
            this.game.cleanup();
            this.ui.showScreen('menu');
            this.ui.updateHighScoresDisplay();
        };

        // 再玩一次
        this.ui.onReplay = () => {
            this.ui.showScreen('game');
            this.startGame(this.game.mode, this.game.difficulty);
        };

        // 菜单按钮
        document.querySelector('[data-action="menu"]')?.addEventListener('click', () => {
            this.ui.showScreen('menu');
            this.ui.updateHighScoresDisplay();
        });
    }

    startGame(mode, difficulty) {
        this.ui.showScreen('game');
        this.game.start(mode, difficulty);
        this.updateGameUI();
    }

    updateGameUI() {
        const info = this.game.getGameInfo();
        this.ui.updateGameInfo(
            info.score,
            info.level,
            this.game.mode,
            {
                lives: info.lives,
                time: info.time,
                lines: info.lines,
                target: info.target
            }
        );
        this.ui.setPauseButton(this.game.state === 'paused');
    }
}

// 启动游戏
const app = new TetrisApp();