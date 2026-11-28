
const ChessBoard = {

    state: null,
    history: [],
    moves: [],

    initialize() {
        this.state = ChessRules.createInitial();
        this.history = [ChessRules.clone(this.state)];
        this.moves = [];
    },

    getState() {
        return this.state;
    },

    getHistory() {
        return this.history;
    },

    getMoves() {
        return this.moves;
    },

    play(move) {
        if (!this.state || !move) return false;

        const legal = ChessRules.legal(this.state);

        const found = legal.find(m =>
            m.from === move.from &&
            m.to === move.to &&
            (m.promotion || "") === (move.promotion || "")
        );

        if (!found) return false;

        const previousTurn = this.state.turn;

        const notation = ChessRules.notation(
            this.state,
            found
        );

        this.state = ChessRules.apply(
            this.state,
            found
        );

        this.history.push(
            ChessRules.clone(this.state)
        );

        this.moves.push({
            color: previousTurn === 1 ? "白" : "黒",
            notation: notation
        });

        return true;
    },

    undo() {
        if (this.history.length <= 1) return false;

        // 通常はプレイヤーとCPUの2手を戻す
        const count = Math.min(2, this.moves.length);

        this.history.splice(
            this.history.length - count,
            count
        );

        this.moves.splice(
            this.moves.length - count,
            count
        );

        this.state = ChessRules.clone(
            this.history[this.history.length - 1]
        );

        return true;
    },

    restart() {
        this.initialize();
    },

    getLegalMoves(from) {
        if (!this.state) return [];

        return ChessRules.legal(this.state).filter(
            move => move.from === from
        );
    }

};
