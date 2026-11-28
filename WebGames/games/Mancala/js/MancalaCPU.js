
class MancalaCPU {

    constructor() {

        // 探索する深さ
        this.maxDepth = 5;

    }

    // CPUが次に選ぶ穴を決定
    chooseMove(game) {

        const moves = game.getLegalMoves("cpu");

        if (moves.length === 0) {
            return -1;
        }

        let bestMove = moves[0];
        let bestScore = -Infinity;

        let alpha = -Infinity;
        let beta = Infinity;

        for (const move of moves) {

            const nextGame = game.clone();

            nextGame.makeMove(move, "cpu");

            const score = this.minimax(
                nextGame,
                this.maxDepth - 1,
                alpha,
                beta
            );

            if (score > bestScore) {

                bestScore = score;
                bestMove = move;
            }

            alpha = Math.max(alpha, bestScore);
        }

        return bestMove;
    }

    // ミニマックス法 + αβ枝刈り
    minimax(game, depth, alpha, beta) {

        // 終了状態または探索終了
        if (game.gameOver || depth === 0) {

            return this.evaluate(game);
        }

        const side = game.currentTurn;

        const moves = game.getLegalMoves(side);

        if (moves.length === 0) {

            return this.evaluate(game);
        }

        // CPUは最大化
        if (side === "cpu") {

            let maxScore = -Infinity;

            for (const move of moves) {

                const nextGame = game.clone();

                nextGame.makeMove(move, side);

                const score = this.minimax(
                    nextGame,
                    depth - 1,
                    alpha,
                    beta
                );

                maxScore = Math.max(maxScore, score);

                alpha = Math.max(alpha, maxScore);

                // αβ枝刈り
                if (beta <= alpha) {
                    break;
                }
            }

            return maxScore;
        }

        // プレイヤーは最小化
        else {

            let minScore = Infinity;

            for (const move of moves) {

                const nextGame = game.clone();

                nextGame.makeMove(move, side);

                const score = this.minimax(
                    nextGame,
                    depth - 1,
                    alpha,
                    beta
                );

                minScore = Math.min(minScore, score);

                beta = Math.min(beta, minScore);

                // αβ枝刈り
                if (beta <= alpha) {
                    break;
                }
            }

            return minScore;
        }
    }

    // 盤面の評価
    evaluate(game) {

        const board = game.board;

        // ゲーム終了時
        if (game.gameOver) {

            return (board[13] - board[6]) * 100;
        }

        // ゴールの得点差
        const scoreDifference =
            board[13] - board[6];

        // CPU側の穴の石数
        const cpuStones =
            board.slice(7, 13).reduce((a, b) => a + b, 0);

        // プレイヤー側の穴の石数
        const playerStones =
            board.slice(0, 6).reduce((a, b) => a + b, 0);

        const stoneDifference =
            cpuStones - playerStones;

        return (
            scoreDifference * 5 +
            stoneDifference * 0.3
        );
    }

}
