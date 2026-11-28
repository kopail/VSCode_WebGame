
"use strict";

class OthelloBoard {

    constructor() {

        this.size = 8;

        this.EMPTY = 0;
        this.BLACK = 1;
        this.WHITE = 2;

        this.board = [];

        this.directions = [
            [-1, -1], [-1, 0], [-1, 1],
            [0, -1],           [0, 1],
            [1, -1],  [1, 0],  [1, 1]
        ];

        this.reset();

    }

    // 初期盤面
    reset() {

        this.board = [];

        for (let y = 0; y < this.size; y++) {

            this.board[y] = [];

            for (let x = 0; x < this.size; x++) {

                this.board[y][x] = this.EMPTY;

            }

        }

        this.board[3][3] = this.WHITE;
        this.board[3][4] = this.BLACK;
        this.board[4][3] = this.BLACK;
        this.board[4][4] = this.WHITE;

    }

    // 相手の色
    getOpponent(player) {

        return player === this.BLACK
            ? this.WHITE
            : this.BLACK;

    }

    // 座標が盤面内か
    isInside(y, x) {

        return (
            y >= 0 &&
            y < this.size &&
            x >= 0 &&
            x < this.size
        );

    }

    // その方向に挟める石を取得
    getFlips(y, x, player) {

        if (!this.isInside(y, x)) {
            return [];
        }

        if (this.board[y][x] !== this.EMPTY) {
            return [];
        }

        const opponent = this.getOpponent(player);

        const allFlips = [];

        for (const [dy, dx] of this.directions) {

            let ny = y + dy;
            let nx = x + dx;

            const flips = [];

            while (
                this.isInside(ny, nx) &&
                this.board[ny][nx] === opponent
            ) {

                flips.push([ny, nx]);

                ny += dy;
                nx += dx;

            }

            if (
                flips.length > 0 &&
                this.isInside(ny, nx) &&
                this.board[ny][nx] === player
            ) {

                allFlips.push(...flips);

            }

        }

        return allFlips;

    }

    // 合法手かどうか
    isValidMove(y, x, player) {

        return this.getFlips(y, x, player).length > 0;

    }

    // 合法手一覧
    getValidMoves(player) {

        const moves = [];

        for (let y = 0; y < this.size; y++) {

            for (let x = 0; x < this.size; x++) {

                if (this.isValidMove(y, x, player)) {

                    moves.push({
                        y: y,
                        x: x
                    });

                }

            }

        }

        return moves;

    }

    // 石を置く
    placeStone(y, x, player) {

        const flips = this.getFlips(y, x, player);

        if (flips.length === 0) {
            return false;
        }

        this.board[y][x] = player;

        for (const [fy, fx] of flips) {

            this.board[fy][fx] = player;

        }

        return true;

    }

    // 石の数を取得
    getScore() {

        let black = 0;
        let white = 0;

        for (let y = 0; y < this.size; y++) {

            for (let x = 0; x < this.size; x++) {

                if (this.board[y][x] === this.BLACK) {
                    black++;
                }

                if (this.board[y][x] === this.WHITE) {
                    white++;
                }

            }

        }

        return {
            black: black,
            white: white
        };

    }

    // 盤面が終了したか
    isGameOver() {

        return (
            this.getValidMoves(this.BLACK).length === 0 &&
            this.getValidMoves(this.WHITE).length === 0
        );

    }

    // 勝者を取得
    getWinner() {

        const score = this.getScore();

        if (score.black > score.white) {
            return this.BLACK;
        }

        if (score.white > score.black) {
            return this.WHITE;
        }

        return 0;

    }

}