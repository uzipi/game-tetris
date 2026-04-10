/**
 * UI系统
 * 负责界面切换、菜单、设置等UI逻辑
 */

import { storage } from './storage.js';

export class UI {
    constructor() {
        this.screens = {
            menu: document.getElementById('menu-screen'),
            game: document.getElementById('game-screen'),
            gameover: document.getElementById('gameover-screen')
        };

        this.currentScreen = 'menu';
        this.initThemeSelector();
        this.initDifficultySlider();
        this.initMenuButtons();
        this.initGameButtons();
        this.updateHighScoresDisplay();
        this.applySettings();
    }

    /**
     * 切换屏幕
     */
    showScreen(screenName) {
        Object.values(this.screens).forEach(s => s.classList.remove('active'));
        this.screens[screenName].classList.add('active');
        this.currentScreen = screenName;
    }

    /**
     * 初始化主题选择器
     */
    initThemeSelector() {
        const themeBtns = document.querySelectorAll('.theme-btn');
        themeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.dataset.theme;
                this.setTheme(theme);
                storage.setSetting('theme', theme);

                themeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    }

    /**
     * 设置主题
     */
    setTheme(theme) {
        const link = document.getElementById('theme-link');
        link.href = `css/themes/${theme}.css`;
    }

    /**
     * 初始化难度滑块
     */
    initDifficultySlider() {
        const slider = document.getElementById('difficulty-slider');
        const valueDisplay = document.getElementById('difficulty-value');

        slider.addEventListener('input', () => {
            valueDisplay.textContent = slider.value;
            storage.setSetting('difficulty', parseInt(slider.value));
        });
    }

    /**
     * 初始化菜单按钮
     */
    initMenuButtons() {
        const buttons = document.querySelectorAll('#menu-screen .menu-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                if (this.onModeSelect) {
                    this.onModeSelect(action, parseInt(document.getElementById('difficulty-slider').value));
                }
            });
        });
    }

    /**
     * 初始化游戏按钮
     */
    initGameButtons() {
        document.getElementById('pause-btn').addEventListener('click', () => {
            if (this.onPause) this.onPause();
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
            if (this.onRestart) this.onRestart();
        });

        document.getElementById('quit-btn').addEventListener('click', () => {
            if (this.onQuit) this.onQuit();
        });
    }

    /**
     * 更新最高分显示
     */
    updateHighScoresDisplay() {
        const scores = storage.getAllHighScores();
        const listEl = document.getElementById('scores-list');

        let html = '';
        if (scores.classic) {
            html += `<p>经典: ${scores.classic.score}</p>`;
        }
        if (scores.endless) {
            html += `<p>无尽: ${scores.endless.score}</p>`;
        }
        if (scores.levels) {
            html += `<p>关卡: ${scores.levels.score} (Lv.${scores.levels.level})</p>`;
        }

        if (!html) {
            html = '<p>暂无记录</p>';
        }

        listEl.innerHTML = html;
    }

    /**
     * 应用保存的设置
     */
    applySettings() {
        const settings = storage.getAllSettings();

        // 应用主题
        this.setTheme(settings.theme || 'minimalist');
        const themeBtns = document.querySelectorAll('.theme-btn');
        themeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === settings.theme);
        });

        // 应用难度
        const difficulty = settings.difficulty || 5;
        document.getElementById('difficulty-slider').value = difficulty;
        document.getElementById('difficulty-value').textContent = difficulty;
    }

    /**
     * 更新游戏信息显示
     */
    updateGameInfo(score, level, mode, extra = {}) {
        document.getElementById('score').textContent = score;
        document.getElementById('level').textContent = level;

        // 模式特定显示
        const modeBoxes = {
            classic: document.querySelector('.mode-classic'),
            endless: document.querySelector('.mode-endless'),
            levels: document.querySelector('.mode-levels')
        };

        Object.values(modeBoxes).forEach(el => el.style.display = 'none');

        if (mode === 'classic' && modeBoxes.classic) {
            modeBoxes.classic.style.display = 'block';
            document.getElementById('lives').textContent = extra.lives || 3;
        } else if (mode === 'endless' && modeBoxes.endless) {
            modeBoxes.endless.style.display = 'block';
            document.getElementById('time').textContent = this.formatTime(extra.time || 0);
        } else if (mode === 'levels' && modeBoxes.levels) {
            modeBoxes.levels.style.display = 'block';
            document.getElementById('target').textContent = `${extra.lines || 0}/${extra.target || 10}`;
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

    /**
     * 显示游戏结束界面
     */
    showGameOver(score, isNewRecord, mode, extra = {}) {
        this.showScreen('gameover');
        document.getElementById('final-score').textContent = score;

        const recordEl = document.getElementById('new-record');
        if (isNewRecord) {
            recordEl.classList.remove('hidden');
        } else {
            recordEl.classList.add('hidden');
        }

        const titleEl = document.getElementById('gameover-title');
        if (mode === 'levels' && extra.levelUp) {
            titleEl.textContent = '关卡通过!';
        } else {
            titleEl.textContent = '游戏结束';
        }

        // 更新结算按钮
        const replayBtn = document.querySelector('[data-action="replay"]');
        if (replayBtn) {
            replayBtn.onclick = () => {
                if (this.onReplay) this.onReplay();
            };
        }
    }

    /**
     * 设置暂停按钮文字
     */
    setPauseButton(isPaused) {
        document.getElementById('pause-btn').textContent = isPaused ? '继续' : '暂停';
    }
}
