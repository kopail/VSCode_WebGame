
class ShogiAI {
    constructor() {
        this.values = {
            K: 10000,
            R: 900,
            B: 800,
            G: 600,
            S: 500,
            N: 350,
            L: 300,
            P: 100
        };
    }

    evaluateAction(board, action) {
        let score = Math.random() * 10;

        if (action.drop) {
            score += this.values[action.drop] * 0.5;
            return score;
        }

        const target = board.getPiece(action.toX, action.toY);

        if (target) {
            score += this.values[target.type] * 2;
        }

        const piece = board.getPiece(action.fromX, action.fromY);

        if (action.promote) {
            score += 250;
        }

        if (piece && piece.type === "P") {
            score += 10;
        }

        if (action.toY >= 3 && action.toY <= 5) {
            score += 5;
        }

        return score;
    }

    chooseMove(board) {
        const actions = board.getAllLegalActions(2);

        if (actions.length === 0) return null;

        actions.sort((a, b) =>
            this.evaluateAction(board, b) -
            this.evaluateAction(board, a)
        );

        return actions[0];
    }

    play(board) {
        const action = this.chooseMove(board);

        if (!action) return false;

        if (action.drop) {
            return board.drop(
                action.drop,
                action.toX,
                action.toY
            );
        }

        return board.move(
            action.fromX,
            action.fromY,
            action.toX,
            action.toY,
            action.promote
        );
    }
}
