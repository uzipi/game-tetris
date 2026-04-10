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
