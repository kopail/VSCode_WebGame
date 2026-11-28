
const ChessAI = {

    DEPTH: 2,

    values: {
        p: 100,
        n: 320,
        b: 330,
        r: 500,
        q: 900,
        k: 20000
    },

    evaluate(s) {

        let score = 0;

        for (let i = 0; i < 128; i++) {

            if (!ChessRules.on(i)) continue;

            const piece = s.board[i];

            if (piece === ".") continue;

            const value = this.values[piece.toLowerCase()];

            const color = ChessRules.side(piece);

            const row = i >> 4;
            const col = i & 7;

            // 中央に近いほど少し評価を上げる
            const center =
                7 - (Math.abs(3.5 - row) +
                     Math.abs(3.5 - col));

            let bonus = 0;

            if (piece.toLowerCase() === "p") {
                bonus = color === 1
                    ? (6 - row) * 5
                    : (row - 1) * 5;
            }

            if (
                ["n", "b"].includes(piece.toLowerCase())
            ) {
                bonus = center * 5;
            }

            if (piece.toLowerCase() === "k") {
                bonus = -center * 2;
            }

            score += color * (value + bonus);

        }

        return score * s.turn;
    },

    moveOrder(s, moves) {

        return moves.slice().sort((a, b) => {

            const value = move => {

                let score = 0;

                const target = s.board[move.to];

                if (target !== ".") {

                    score +=
                        10 * this.values[target.toLowerCase()] -
                        this.values[s.board[move.from].toLowerCase()];

                }

                if (move.flag === "ep") {
                    score += 100;
                }

                if (move.promotion) {
                    score += 800;
                }

                return score;

            };

            return value(b) - value(a);

        });

    },

    minimax(s, depth, alpha, beta) {

        const moves = ChessRules.legal(s);

        if (moves.length === 0) {

            if (ChessRules.isCheck(s)) {
                return -100000 - depth;
            }

            return 0;

        }

        if (s.halfmove >= 100) return 0;

        if (depth === 0) {
            return this.evaluate(s);
        }

        const ordered = this.moveOrder(s, moves);

        let best = -Infinity;

        for (const move of ordered) {

            const next = ChessRules.apply(s, move);

            const score = -this.minimax(
                next,
                depth - 1,
                -beta,
                -alpha
            );

            best = Math.max(best, score);

            alpha = Math.max(alpha, score);

            if (alpha >= beta) break;

        }

        return best;

    },

    getBestMove(s) {

        const moves = ChessRules.legal(s);

        if (moves.length === 0) return null;

        const ordered = this.moveOrder(s, moves);

        let bestMove = null;
        let bestScore = -Infinity;

        let alpha = -Infinity;
        const beta = Infinity;

        for (const move of ordered) {

            const next = ChessRules.apply(s, move);

            const score = -this.minimax(
                next,
                this.DEPTH - 1,
                -beta,
                -alpha
            );

            if (score > bestScore) {

                bestScore = score;
                bestMove = move;

            }

            alpha = Math.max(alpha, score);

        }

        return bestMove;

    }

};
