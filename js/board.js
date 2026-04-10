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
