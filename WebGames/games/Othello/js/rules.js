
import {
    SIZE,
    EMPTY
} from "./board.js";

// 8方向
const DIRECTIONS = [
    [-1, -1],
    [-1,  0],
    [-1,  1],
    [ 0, -1],
    [ 0,  1],
    [ 1, -1],
    [ 1,  0],
    [ 1,  1]
];

// 相手の色を取得
export function getOpponent(color) {

    return color === 1 ? 2 : 1;
}

// 盤面の範囲内か判定
function isInside(row, col) {

    return (
        row >= 0 &&
        row < SIZE &&
        col >= 0 &&
        col < SIZE
    );
}

// 指定位置で反転できる石を取得
export function getFlips(board, row, col, color) {

    if (!isInside(row, col)) {
        return [];
    }

    if (board[row][col] !== EMPTY) {
        return [];
    }

    const opponent = getOpponent(color);

    const flips = [];

    // 8方向を調べる
    for (const [dr, dc] of DIRECTIONS) {

        let r = row + dr;
        let c = col + dc;

        const temporary = [];

        // 相手の石が続く間、進む
        while (
            isInside(r, c) &&
            board[r][c] === opponent
        ) {

            temporary.push({
                row: r,
                col: c
            });

            r += dr;
            c += dc;
        }

        // 最後が自分の石なら反転可能
        if (
            temporary.length > 0 &&
            isInside(r, c) &&
            board[r][c] === color
        ) {

            flips.push(...temporary);
        }
    }

    return flips;
}

// 合法手をすべて取得
export function getLegalMoves(board, color) {

    const moves = [];

    for (let row = 0; row < SIZE; row++) {

        for (let col = 0; col < SIZE; col++) {

            const flips = getFlips(
                board,
                row,
                col,
                color
            );

            if (flips.length > 0) {

                moves.push({
                    row,
                    col,
                    flips
                });
            }
        }
    }

    return moves;
}

// 石を置いて反転させる
export function applyMove(board, move, color) {

    const newBoard = board.map(
        row => [...row]
    );

    newBoard[move.row][move.col] = color;

    // 挟んだ石を反転
    for (const position of move.flips) {

        newBoard[position.row][position.col] = color;
    }

    return newBoard;
}
