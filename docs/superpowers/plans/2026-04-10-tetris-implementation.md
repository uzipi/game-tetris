# Tetris Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个完整的俄罗斯方块网页游戏，支持4种主题、3种模式、10级难度、音效系统

**Architecture:** 使用原生JavaScript模块化架构，CSS变量+主题配置实现多主题切换，Web Audio API实现音效，localStorage持久化数据

**Tech Stack:** HTML5 + CSS3 + 原生JavaScript（ES6模块）

---

## File Structure

```
/tetris
├── index.html              # 主入口
├── css/
│   ├── base.css            # 基础布局、CSS变量、通用样式
│   └── themes/
│       ├── minimalist.css   # 简约现代主题
│       ├── neon.css         # 霓虹炫酷主题
│       ├── pixel.css        # 像素复古主题
│       └── glass.css        # 玻璃拟态主题
├── js/
│   ├── main.js             # 游戏入口、初始化
│   ├── game.js             # 游戏核心循环、状态管理
│   ├── board.js            # 棋盘渲染
│   ├── pieces.js           # 方块定义、旋转、碰撞
│   ├── input.js            # 键盘输入处理
│   ├── audio.js            # Web Audio API音效系统
│   ├── score.js            # 计分、难度系统
│   ├── storage.js          # localStorage存档
│   └── ui.js               # UI切换、菜单、设置
└── assets/
    └── audio/              # 音效资源（可留空，用Web Audio生成）
```

---

## Task 1: 项目骨架 + index.html + base.css

**Files:**
- Create: `index.html`
- Create: `css/base.css`

- [ ] **Step 1: 创建 index.html 主入口**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tetris - 俄罗斯方块</title>
    <link rel="stylesheet" href="css/base.css">
    <link rel="stylesheet" href="css/themes/minimalist.css" id="theme-link">
</head>
<body>
    <div id="app">
        <!-- 开始界面 -->
        <div id="menu-screen" class="screen active">
            <h1 class="game-title">TETRIS</h1>
            <div class="menu-buttons">
                <button class="menu-btn" data-action="classic">经典模式</button>
                <button class="menu-btn" data-action="endless">无尽模式</button>
                <button class="menu-btn" data-action="levels">关卡模式</button>
            </div>
            <div class="settings-panel">
                <div class="setting-row">
                    <label>难度: <span id="difficulty-value">5</span></label>
                    <input type="range" id="difficulty-slider" min="1" max="10" value="5">
                </div>
                <div class="setting-row theme-selector">
                    <label>主题:</label>
                    <div class="theme-options">
                        <button class="theme-btn active" data-theme="minimalist" title="简约现代">□</button>
                        <button class="theme-btn" data-theme="neon" title="霓虹炫酷">◐</button>
                        <button class="theme-btn" data-theme="pixel" title="像素复古">▣</button>
                        <button class="theme-btn" data-theme="glass" title="玻璃拟态">◑</button>
                    </div>
                </div>
            </div>
            <div class="high-scores">
                <h3>最高分</h3>
                <div id="scores-list"></div>
            </div>
        </div>

        <!-- 游戏界面 -->
        <div id="game-screen" class="screen">
            <div class="game-container">
                <div class="game-board-wrapper">
                    <canvas id="game-board" width="300" height="600"></canvas>
                </div>
                <div class="game-info">
                    <div class="info-box">
                        <span class="label">下一个</span>
                        <canvas id="next-piece" width="120" height="120"></canvas>
                    </div>
                    <div class="info-box">
                        <span class="label">分数</span>
                        <span id="score">0</span>
                    </div>
                    <div class="info-box">
                        <span class="label">难度</span>
                        <span id="level">1</span>
                    </div>
                    <div class="info-box mode-classic" style="display:none">
                        <span class="label">生命</span>
                        <span id="lives">3</span>
                    </div>
                    <div class="info-box mode-endless" style="display:none">
                        <span class="label">时间</span>
                        <span id="time">0:00</span>
                    </div>
                    <div class="info-box mode-levels" style="display:none">
                        <span class="label">关卡目标</span>
                        <span id="target">10行</span>
                    </div>
                </div>
            </div>
            <div class="game-controls">
                <button id="pause-btn">暂停</button>
                <button id="restart-btn">重新开始</button>
                <button id="quit-btn">退出</button>
            </div>
        </div>

        <!-- 结算界面 -->
        <div id="gameover-screen" class="screen">
            <h2 id="gameover-title">游戏结束</h2>
            <div class="result-box">
                <p>分数: <span id="final-score">0</span></p>
                <p id="new-record" class="hidden">🎉 新纪录!</p>
            </div>
            <div class="gameover-buttons">
                <button class="menu-btn" data-action="replay">再玩一次</button>
                <button class="menu-btn" data-action="menu">返回菜单</button>
            </div>
        </div>
    </div>

    <script type="module" src="js/main.js"></script>
</body>
</html>
```

- [ ] **Step 2: 创建 css/base.css 基础样式**

```css
/* CSS Variables - 主题颜色在这里定义 */
:root {
    /* 游戏区域 */
    --board-bg: #1a1a2e;
    --board-border: #4a4a6a;
    --cell-empty: #16213e;
    --cell-border: #0f3460;

    /* 方块颜色 */
    --color-I: #00f0f0;
    --color-O: #f0f000;
    --color-T: #a000f0;
    --color-S: #00f000;
    --color-Z: #f00000;
    --color-L: #f0a000;
    --color-J: #0000f0;

    /* UI颜色 */
    --bg-primary: #0f0f23;
    --bg-secondary: #1a1a2e;
    --text-primary: #ffffff;
    --text-secondary: #a0a0b0;
    --accent: #e94560;
    --accent-hover: #ff6b8a;

    /* 尺寸 */
    --cell-size: 30px;
    --board-cols: 10;
    --board-rows: 20;
}

/* 基础重置 */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: var(--bg-primary);
    color: var(--text-primary);
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
}

#app {
    width: 100%;
    max-width: 600px;
    padding: 20px;
}

/* 屏幕切换 */
.screen {
    display: none;
}

.screen.active {
    display: block;
}

/* 开始界面 */
.game-title {
    font-size: 4rem;
    text-align: center;
    margin-bottom: 2rem;
    letter-spacing: 0.3em;
}

.menu-buttons {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 2rem;
}

.menu-btn {
    padding: 1rem 2rem;
    font-size: 1.2rem;
    background: var(--accent);
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    transition: background 0.2s;
}

.menu-btn:hover {
    background: var(--accent-hover);
}

/* 设置面板 */
.settings-panel {
    background: var(--bg-secondary);
    padding: 1.5rem;
    border-radius: 12px;
    margin-bottom: 2rem;
}

.setting-row {
    margin-bottom: 1rem;
}

.setting-row label {
    display: block;
    margin-bottom: 0.5rem;
    color: var(--text-secondary);
}

#difficulty-slider {
    width: 100%;
    cursor: pointer;
}

.theme-selector {
    display: flex;
    align-items: center;
    gap: 1rem;
}

.theme-options {
    display: flex;
    gap: 0.5rem;
}

.theme-btn {
    width: 40px;
    height: 40px;
    border: 2px solid var(--board-border);
    border-radius: 8px;
    background: var(--bg-primary);
    cursor: pointer;
    font-size: 1.2rem;
    transition: border-color 0.2s;
}

.theme-btn.active {
    border-color: var(--accent);
}

/* 最高分 */
.high-scores {
    background: var(--bg-secondary);
    padding: 1rem;
    border-radius: 12px;
}

.high-scores h3 {
    margin-bottom: 0.5rem;
    font-size: 1rem;
    color: var(--text-secondary);
}

#scores-list {
    font-size: 0.9rem;
    color: var(--text-secondary);
}

/* 游戏界面 */
.game-container {
    display: flex;
    gap: 1rem;
    justify-content: center;
    margin-bottom: 1rem;
}

.game-board-wrapper {
    border: 3px solid var(--board-border);
    border-radius: 4px;
    background: var(--board-bg);
}

#game-board {
    display: block;
}

.game-info {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.info-box {
    background: var(--bg-secondary);
    padding: 0.8rem;
    border-radius: 8px;
    text-align: center;
}

.info-box .label {
    display: block;
    font-size: 0.8rem;
    color: var(--text-secondary);
    margin-bottom: 0.3rem;
}

#next-piece {
    display: block;
    margin: 0 auto;
}

.game-controls {
    display: flex;
    justify-content: center;
    gap: 1rem;
}

.game-controls button {
    padding: 0.6rem 1.2rem;
    background: var(--bg-secondary);
    color: var(--text-primary);
    border: 1px solid var(--board-border);
    border-radius: 6px;
    cursor: pointer;
    transition: background 0.2s;
}

.game-controls button:hover {
    background: var(--board-border);
}

/* 结算界面 */
.result-box {
    background: var(--bg-secondary);
    padding: 2rem;
    border-radius: 12px;
    text-align: center;
    margin-bottom: 2rem;
}

.result-box p {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
}

#new-record {
    color: #ffd700;
    font-size: 1.2rem;
}

.hidden {
    display: none;
}

.gameover-buttons {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

/* 响应式 */
@media (max-width: 480px) {
    .game-container {
        flex-direction: column;
        align-items: center;
    }

    .game-info {
        flex-direction: row;
        flex-wrap: wrap;
        justify-content: center;
    }

    .info-box {
        min-width: 80px;
    }
}
```

- [ ] **Step 3: 创建目录结构**

Run: `mkdir -p css/themes js assets/audio`

- [ ] **Step 4: 提交**

```bash
git add index.html css/base.css
mkdir -p css/themes js assets/audio
git commit -m "feat: 项目骨架 - index.html + base.css"
```

---

## Task 2: 方块核心逻辑 (pieces.js)

**Files:**
- Create: `js/pieces.js`

- [ ] **Step 1: 创建 js/pieces.js**

```javascript
/**
 * 方块定义与旋转逻辑
 * 每个方块使用4×4矩阵表示
 */

// 方块形状定义（标准俄罗斯方块）
const TETROMINOES = {
    I: {
        shape: [
            [0, 0, 0, 0],
            [1, 1, 1, 1],
            [0, 0, 0, 0],
            [0, 0, 0, 0]
        ],
        color: 'I'
    },
    O: {
        shape: [
            [1, 1],
            [1, 1]
        ],
        color: 'O'
    },
    T: {
        shape: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: 'T'
    },
    S: {
        shape: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ],
        color: 'S'
    },
    Z: {
        shape: [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0]
        ],
        color: 'Z'
    },
    L: {
        shape: [
            [0, 1, 0],
            [0, 1, 0],
            [0, 1, 1]
        ],
        color: 'L'
    },
    J: {
        shape: [
            [0, 1, 0],
            [0, 1, 0],
            [1, 1, 0]
        ],
        color: 'J'
    }
};

// 根据难度解锁方块
const PIECES_BY_DIFFICULTY = {
    1: ['I', 'O', 'T', 'S', 'Z'],
    2: ['I', 'O', 'T', 'S', 'Z', 'L', 'J'],
    3: ['I', 'O', 'T', 'S', 'Z', 'L', 'J']
};

/**
 * 旋转矩阵（90度顺时针）
 */
function rotateMatrix(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const rotated = [];

    for (let col = 0; col < cols; col++) {
        const newRow = [];
        for (let row = rows - 1; row >= 0; row--) {
            newRow.push(matrix[row][col]);
        }
        rotated.push(newRow);
    }

    return rotated;
}

/**
 * 方块类
 */
export class Piece {
    constructor(type) {
        this.type = type;
        this.shape = TETROMINOES[type].shape.map(row => [...row]);
        this.color = TETROMINOES[type].color;
        this.x = 0;
        this.y = 0;
    }

    /**
     * 旋转方块（顺时针）
     */
    rotate() {
        this.shape = rotateMatrix(this.shape);
    }

    /**
     * 获取旋转后的形状（不修改原对象）
     */
    getRotatedShape() {
        return rotateMatrix(this.shape);
    }
}

/**
 * 获取随机方块
 * @param {number} difficulty - 当前难度（1-10）
 * @returns {Piece}
 */
export function getRandomPiece(difficulty) {
    let availablePieces;

    if (difficulty <= 1) {
        availablePieces = PIECES_BY_DIFFICULTY[1];
    } else {
        availablePieces = PIECES_BY_DIFFICULTY[2]; // 2-10都可用全部7种
    }

    const type = availablePieces[Math.floor(Math.random() * availablePieces.length)];
    const piece = new Piece(type);

    // 设置初始位置（居中靠上）
    const centerX = Math.floor((10 - piece.shape[0].length) / 2);
    piece.x = centerX;
    piece.y = 0;

    return piece;
}

export { TETROMINOES };
```

- [ ] **Step 2: 提交**

```bash
git add js/pieces.js
git commit -m "feat: 方块核心逻辑 - pieces.js"
```

---

## Task 3: 棋盘渲染 (board.js)

**Files:**
- Create: `js/board.js`

- [ ] **Step 1: 创建 js/board.js**

```javascript
/**
 * 棋盘渲染模块
 * 负责绘制游戏区域和方块
 */

const COLS = 10;
const ROWS = 20;
const CELL_SIZE = 30;

// 方块颜色映射
const COLORS = {
    I: '#00f0f0',
    O: '#f0f000',
    T: '#a000f0',
    S: '#00f000',
    Z: '#f00000',
    L: '#f0a000',
    J: '#0000f0'
};

export class Board {
    constructor(canvasId, nextCanvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.nextCanvas = document.getElementById(nextCanvasId);
        this.nextCtx = this.nextCanvas.getContext('2d');

        // 游戏板数据（0表示空，其他表示颜色类型）
        this.grid = this.createEmptyGrid();

        // 预览方块
        this.nextPiece = null;
    }

    createEmptyGrid() {
        return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    }

    /**
     * 清空棋盘
     */
    clear() {
        this.grid = this.createEmptyGrid();
    }

    /**
     * 检查碰撞
     * @param {Piece} piece - 方块
     * @param {number} offsetX - X偏移
     * @param {number} offsetY - Y偏移
     * @param {Array} shape - 方块形状（可选，默认用piece.shape）
     */
    checkCollision(piece, offsetX, offsetY, shape = null) {
        const s = shape || piece.shape;

        for (let y = 0; y < s.length; y++) {
            for (let x = 0; x < s[y].length; x++) {
                if (s[y][x]) {
                    const newX = piece.x + x + offsetX;
                    const newY = piece.y + y + offsetY;

                    // 检查边界
                    if (newX < 0 || newX >= COLS || newY >= ROWS) {
                        return true;
                    }

                    // 检查与其他方块碰撞（只检查已落下的）
                    if (newY >= 0 && this.grid[newY][newX]) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    /**
     * 将方块固定到棋盘
     */
    lockPiece(piece) {
        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (piece.shape[y][x]) {
                    const boardY = piece.y + y;
                    const boardX = piece.x + x;

                    if (boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS) {
                        this.grid[boardY][boardX] = piece.color;
                    }
                }
            }
        }
    }

    /**
     * 消除满行
     * @returns {number} 消除的行数
     */
    clearLines() {
        let linesCleared = 0;

        for (let y = ROWS - 1; y >= 0; y--) {
            if (this.grid[y].every(cell => cell !== 0)) {
                // 移除这一行
                this.grid.splice(y, 1);
                // 在顶部添加新行
                this.grid.unshift(Array(COLS).fill(0));
                linesCleared++;
                y++; // 重新检查当前位置
            }
        }

        return linesCleared;
    }

    /**
     * 渲染棋盘
     */
    render() {
        const ctx = this.ctx;

        // 清空画布
        ctx.fillStyle = '#16213e';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制网格线
        ctx.strokeStyle = '#0f3460';
        ctx.lineWidth = 1;

        for (let x = 0; x <= COLS; x++) {
            ctx.beginPath();
            ctx.moveTo(x * CELL_SIZE, 0);
            ctx.lineTo(x * CELL_SIZE, ROWS * CELL_SIZE);
            ctx.stroke();
        }

        for (let y = 0; y <= ROWS; y++) {
            ctx.beginPath();
            ctx.moveTo(0, y * CELL_SIZE);
            ctx.lineTo(COLS * CELL_SIZE, y * CELL_SIZE);
            ctx.stroke();
        }

        // 绘制已固定的方块
        for (let y = 0; y < ROWS; y++) {
            for (let x = 0; x < COLS; x++) {
                if (this.grid[y][x]) {
                    this.drawCell(ctx, x, y, COLORS[this.grid[y][x]]);
                }
            }
        }
    }

    /**
     * 渲染当前下落的方块
     */
    renderPiece(piece) {
        if (!piece) return;

        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (piece.shape[y][x]) {
                    const drawY = piece.y + y;
                    if (drawY >= 0) {
                        this.drawCell(this.ctx, piece.x + x, drawY, COLORS[piece.color]);
                    }
                }
            }
        }
    }

    /**
     * 渲染下一个方块预览
     */
    renderNextPiece(piece) {
        const ctx = this.nextCtx;
        const previewSize = 30;

        // 清空画布
        ctx.fillStyle = '#16213e';
        ctx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);

        if (!piece) return;

        // 计算居中偏移
        const offsetX = (this.nextCanvas.width - piece.shape[0].length * previewSize) / 2;
        const offsetY = (this.nextCanvas.height - piece.shape.length * previewSize) / 2;

        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (piece.shape[y][x]) {
                    const px = offsetX + x * previewSize;
                    const py = offsetY + y * previewSize;

                    ctx.fillStyle = COLORS[piece.color];
                    ctx.fillRect(px, py, previewSize - 2, previewSize - 2);

                    ctx.strokeStyle = '#ffffff44';
                    ctx.strokeRect(px, py, previewSize - 2, previewSize - 2);
                }
            }
        }
    }

    /**
     * 绘制单个格子
     */
    drawCell(ctx, x, y, color) {
        const px = x * CELL_SIZE;
        const py = y * CELL_SIZE;

        ctx.fillStyle = color;
        ctx.fillRect(px + 1, py + 1, CELL_SIZE - 2, CELL_SIZE - 2);

        // 高光效果
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(px + 1, py + 1, CELL_SIZE - 2, 4);

        // 阴影效果
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(px + 1, py + CELL_SIZE - 5, CELL_SIZE - 2, 4);
    }

    /**
     * 获取下一个方块（预览用）
     */
    setNextPiece(piece) {
        this.nextPiece = piece;
    }
}

export { COLS, ROWS, CELL_SIZE, COLORS };
```

- [ ] **Step 2: 提交**

```bash
git add js/board.js
git commit -m "feat: 棋盘渲染 - board.js"
```

---

## Task 4: 输入处理 (input.js)

**Files:**
- Create: `js/input.js`

- [ ] **Step 1: 创建 js/input.js**

```javascript
/**
 * 输入处理模块
 * 负责键盘事件处理
 */

export class InputHandler {
    constructor(game) {
        this.game = game;
        this.keys = {
            left: false,
            right: false,
            down: false
        };
        this.lastKeys = { ...this.keys };

        this.setupListeners();
    }

    setupListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
    }

    handleKeyDown(e) {
        if (this.game.state !== 'playing' && this.game.state !== 'paused') {
            return;
        }

        switch (e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                if (!this.keys.left) {
                    this.game.movePiece(-1, 0);
                }
                this.keys.left = true;
                break;

            case 'ArrowRight':
                e.preventDefault();
                if (!this.keys.right) {
                    this.game.movePiece(1, 0);
                }
                this.keys.right = true;
                break;

            case 'ArrowDown':
                e.preventDefault();
                if (!this.keys.down) {
                    this.game.movePiece(0, 1);
                }
                this.keys.down = true;
                break;

            case 'ArrowUp':
                e.preventDefault();
                this.game.rotatePiece();
                break;

            case ' ':
                e.preventDefault();
                this.game.hardDrop();
                break;

            case 'p':
            case 'P':
            case 'Escape':
                e.preventDefault();
                this.game.togglePause();
                break;
        }
    }

    handleKeyUp(e) {
        switch (e.key) {
            case 'ArrowLeft':
                this.keys.left = false;
                break;
            case 'ArrowRight':
                this.keys.right = false;
                break;
            case 'ArrowDown':
                this.keys.down = false;
                break;
        }
    }

    /**
     * 清理事件监听
     */
    cleanup() {
        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('keyup', this.handleKeyUp);
    }
}
```

- [ ] **Step 2: 提交**

```bash
git add js/input.js
git commit -m "feat: 键盘输入处理 - input.js"
```

---

## Task 5: 计分系统 (score.js)

**Files:**
- Create: `js/score.js`

- [ ] **Step 1: 创建 js/score.js**

```javascript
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
```

- [ ] **Step 2: 提交**

```bash
git add js/score.js
git commit -m "feat: 计分与难度系统 - score.js"
```

---

## Task 6: 存储系统 (storage.js)

**Files:**
- Create: `js/storage.js`

- [ ] **Step 1: 创建 js/storage.js**

```javascript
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
```

- [ ] **Step 2: 提交**

```bash
git add js/storage.js
git commit -m "feat: 本地存储系统 - storage.js"
```

---

## Task 7: 音效系统 (audio.js)

**Files:**
- Create: `js/audio.js`

- [ ] **Step 1: 创建 js/audio.js**

```javascript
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
```

- [ ] **Step 2: 提交**

```bash
git add js/audio.js
git commit -m "feat: Web Audio API音效系统 - audio.js"
```

---

## Task 8: UI系统 (ui.js)

**Files:**
- Create: `js/ui.js`

- [ ] **Step 1: 创建 js/ui.js**

```javascript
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
```

- [ ] **Step 2: 提交**

```bash
git add js/ui.js
git commit -m "feat: UI系统 - ui.js"
```

---

## Task 9: 游戏核心逻辑 (game.js)

**Files:**
- Create: `js/game.js`

- [ ] **Step 1: 创建 js/game.js**

```javascript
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
     * 开始计时器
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
     * 旋转方块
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
            const points = this.scoreManager.addScore(linesCleared);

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

        if (this.dropInterval) {
            clearInterval(this.dropInterval);
        }
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }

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
     * 获取游戏信息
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
     * 清理游戏
     */
    cleanup() {
        if (this.dropInterval) {
            clearInterval(this.dropInterval);
        }
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        audio.stopBgm();
    }
}
```

- [ ] **Step 2: 提交**

```bash
git add js/game.js
git commit -m "feat: 游戏核心逻辑 - game.js"
```

---

## Task 10: 主入口 (main.js)

**Files:**
- Create: `js/main.js`

- [ ] **Step 1: 创建 js/main.js**

```javascript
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
```

- [ ] **Step 2: 提交**

```bash
git add js/main.js
git commit -m "feat: 游戏入口 - main.js"
```

---

## Task 11: 四种主题CSS

**Files:**
- Create: `css/themes/minimalist.css`
- Create: `css/themes/neon.css`
- Create: `css/themes/pixel.css`
- Create: `css/themes/glass.css`

- [ ] **Step 1: 创建 css/themes/minimalist.css（简约现代）**

```css
/* 简约现代主题 */
:root {
    --board-bg: #f5f5f5;
    --board-border: #e0e0e0;
    --cell-empty: #ebebeb;
    --cell-border: #d0d0d0;

    --bg-primary: #ffffff;
    --bg-secondary: #f8f8f8;
    --text-primary: #333333;
    --text-secondary: #888888;
    --accent: #2196f3;
    --accent-hover: #1976d2;
}

/* 深色版本（备用） */
@media (prefers-color-scheme: dark) {
    :root {
        --board-bg: #1e1e1e;
        --board-border: #333333;
        --cell-empty: #2a2a2a;
        --cell-border: #3a3a3a;

        --bg-primary: #121212;
        --bg-secondary: #1e1e1e;
        --text-primary: #ffffff;
        --text-secondary: #aaaaaa;
    }
}
```

- [ ] **Step 2: 创建 css/themes/neon.css（霓虹炫酷）**

```css
/* 霓虹炫酷主题 */
:root {
    --board-bg: #0a0a0f;
    --board-border: #ff00ff;
    --cell-empty: #151520;
    --cell-border: #333;

    --bg-primary: #0a0a0f;
    --bg-secondary: #12121a;
    --text-primary: #ffffff;
    --text-secondary: #aaaacc;
    --accent: #ff00ff;
    --accent-hover: #ff66ff;

    /* 方块发光效果 */
    --glow-I: 0 0 10px #00f0f0, 0 0 20px #00f0f0;
    --glow-O: 0 0 10px #f0f000, 0 0 20px #f0f000;
    --glow-T: 0 0 10px #a000f0, 0 0 20px #a000f0;
    --glow-S: 0 0 10px #00f000, 0 0 20px #00f000;
    --glow-Z: 0 0 10px #f00000, 0 0 20px #f00000;
    --glow-L: 0 0 10px #f0a000, 0 0 20px #f0a000;
    --glow-J: 0 0 10px #0000f0, 0 0 20px #0000f0;
}

body {
    background: linear-gradient(135deg, #0a0a0f 0%, #1a0a2e 100%);
}

.game-title {
    text-shadow: 0 0 10px #ff00ff, 0 0 20px #ff00ff, 0 0 40px #ff00ff;
}

.menu-btn {
    background: linear-gradient(90deg, #ff00ff, #00ffff);
    box-shadow: 0 0 15px #ff00ff88;
}
```

- [ ] **Step 3: 创建 css/themes/pixel.css（像素复古）**

```css
/* 像素复古主题 */
:root {
    --board-bg: #000000;
    --board-border: #555555;
    --cell-empty: #1a1a2e;
    --cell-border: #3a3a5e;

    --bg-primary: #0f0f1a;
    --bg-secondary: #1a1a2e;
    --text-primary: #ffffff;
    --text-secondary: #888899;
    --accent: #ffcc00;
    --accent-hover: #ffdd44;

    /* 像素化方块 */
    --pixel-size: 30px;
}

body {
    image-rendering: pixelated;
    background: repeating-linear-gradient(
        0deg,
        #0f0f1a 0px,
        #0f0f1a 2px,
        #1a1a2e 2px,
        #1a1a2e 4px
    );
}

.game-title {
    font-family: 'Press Start 2P', 'Courier New', monospace;
    letter-spacing: 0.2em;
}

.menu-btn {
    font-family: 'Press Start 2P', 'Courier New', monospace;
    font-size: 0.8rem;
    border: 4px solid #555;
}

#game-board, #next-piece {
    image-rendering: pixelated;
}
```

- [ ] **Step 4: 创建 css/themes/glass.css（玻璃拟态）**

```css
/* 玻璃拟态主题 */
:root {
    --board-bg: rgba(255, 255, 255, 0.1);
    --board-border: rgba(255, 255, 255, 0.2);
    --cell-empty: rgba(255, 255, 255, 0.05);
    --cell-border: rgba(255, 255, 255, 0.1);

    --bg-primary: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    --bg-secondary: rgba(255, 255, 255, 0.15);
    --text-primary: #ffffff;
    --text-secondary: rgba(255, 255, 255, 0.7);
    --accent: rgba(255, 255, 255, 0.3);
    --accent-hover: rgba(255, 255, 255, 0.4);

    backdrop-filter: blur(10px);
}

body {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
}

#app {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(20px);
    border-radius: 24px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

.game-board-wrapper {
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
}

.menu-btn, .info-box, .settings-panel, .high-scores {
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.theme-btn {
    background: rgba(255, 255, 255, 0.1);
    border: 2px solid rgba(255, 255, 255, 0.3);
}
```

- [ ] **Step 5: 提交**

```bash
git add css/themes/*.css
git commit -m "feat: 四种游戏主题 - minimalist, neon, pixel, glass"
```

---

## Task 12: 整合测试

**Files:**
- Modify: `index.html` (确保路径正确)
- Modify: `js/main.js` (检查模块导入)

- [ ] **Step 1: 检查文件完整性**

Run: `find . -name "*.js" -o -name "*.css" -o -name "*.html" | sort`

Expected:
```
./index.html
./css/base.css
./css/themes/glass.css
./css/themes/minimalist.css
./css/themes/neon.css
./css/themes/pixel.css
./js/audio.js
./js/board.js
./js/game.js
./js/input.js
./js/main.js
./js/pieces.js
./js/score.js
./js/storage.js
./js/ui.js
```

- [ ] **Step 2: 启动本地服务器测试**

Run: `cd /Users/cmwang/Projects/game-tetris && python3 -m http.server 8080`

在浏览器打开: `http://localhost:8080`

- [ ] **Step 3: 测试基本功能**

1. 打开页面，确认开始界面显示
2. 选择难度（滑块）
3. 选择主题（4种切换）
4. 点击"经典模式"开始游戏
5. 测试键盘操作（方向键移动/旋转，空格硬降，P暂停）
6. 确认方块能正常下落和消除

- [ ] **Step 4: 提交最终版本**

```bash
git add -A
git commit -m "feat: 完成俄罗斯方块游戏 - 支持4种主题、3种模式、10级难度"
```

---

## 任务完成检查清单

| 任务 | 文件 | 状态 |
|------|------|------|
| 1 | index.html + base.css | ⬜ |
| 2 | pieces.js | ⬜ |
| 3 | board.js | ⬜ |
| 4 | input.js | ⬜ |
| 5 | score.js | ⬜ |
| 6 | storage.js | ⬜ |
| 7 | audio.js | ⬜ |
| 8 | ui.js | ⬜ |
| 9 | game.js | ⬜ |
| 10 | main.js | ⬜ |
| 11 | 4个主题CSS | ⬜ |
| 12 | 整合测试 | ⬜ |
