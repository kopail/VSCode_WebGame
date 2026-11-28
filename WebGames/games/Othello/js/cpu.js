
"use strict";

class OthelloCPU {

    constructor() {

        this.cornerBonus = 100;
        this.badPositionPenalty = 30;

    }

    // CPUの手を決定
    selectMove(board, player) {

        const moves = board.getValidMoves(player);

        if (moves.length === 0) {
            return null;
        }

        let bestMove = null;
        let bestScore = -Infinity;

        for (const move of moves) {

            const score = this.evaluateMove(
                board,
                move.y,
                move.x
            );

            if (score > bestScore) {

                bestScore = score;
                bestMove = move;

            }

        }

        return bestMove;

    }

    // 着手評価
    evaluateMove(board, y, x) {

        let score = 0;

        const corners = [
            [0, 0],
            [0, 7],
            [7, 0],
            [7, 7]
        ];

        // 角を優先
        for (const [cy, cx] of corners) {

            if (y === cy && x === cx) {

                score += this.cornerBonus;

            }

        }

        // 角の隣を避ける
        const dangerousPositions = [
            [0, 1], [1, 0], [1, 1],
            [0, 6], [1, 6], [1, 7],
            [6, 0], [6, 1], [7, 1],
            [6, 6], [6, 7], [7, 6]
        ];

        for (const [dy, dx] of dangerousPositions) {

            if (y === dy && x === dx) {

                score -= this.badPositionPenalty;

            }

        }

        // 反転できる石の数
        score += board.getFlips(
            y,
            x,
            board.WHITE
        ).length;

        // 角以外の端も少し優先
        if (
            y === 0 ||
            y === 7 ||
            x === 0 ||
            x === 7
        ) {

            score += 5;

        }

        // 同点の場合にランダム性を追加
        score += Math.random();

        return score;

    }

}