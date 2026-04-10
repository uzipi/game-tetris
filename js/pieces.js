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
// 难度1: 基础5种, 难度2-3: +L/J, 难度4+: 全部7种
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
    } else if (difficulty <= 3) {
        availablePieces = PIECES_BY_DIFFICULTY[2];
    } else {
        // 难度4+: 全部7种方块
        availablePieces = ['I', 'O', 'T', 'S', 'Z', 'L', 'J'];
    }

    const type = availablePieces[Math.floor(Math.random() * availablePieces.length)];
    const piece = new Piece(type);

    // 设置初始位置（居中靠上）
    const centerX = Math.floor((10 - piece.shape[0].length) / 2);
    piece.x = centerX;
    piece.y = 0;

    return piece;
}

export { TETROMINOES, PIECES_BY_DIFFICULTY };