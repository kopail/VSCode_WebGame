
const ChessMain = {

    cpuThinking: false,
    gameOver: false,
    initialized: false,

    initialize() {
        if (this.initialized) return;

        ChessBoard.initialize();
        ChessUI.initialize();

        ChessUI.clearSelection();

        this.cpuThinking = false;
        this.gameOver = false;
        this.initialized = true;

        this.update();
    },

    update() {
        const s = ChessBoard.getState();

        const status = ChessRules.status(s);

        this.gameOver = status.done;

        ChessUI.showTurn(s);
        ChessUI.showStatus(status.text);
        ChessUI.showHistory(ChessBoard.getMoves());
        ChessUI.render(s);
    },

    handleClick(index) {
        if (this.gameOver || this.cpuThinking) return;

        const s = ChessBoard.getState();

        if (!s || s.turn !== 1) return;

        const piece = s.board[index];

        // 自分の駒を選択・変更
        if (ChessRules.side(piece) === 1) {
            if (ChessUI.selected === index) {
                ChessUI.clearSelection();
            } else {
                ChessUI.selected = index;
                ChessUI.legalMoves =
                    ChessBoard.getLegalMoves(index);
            }

            this.updateBoardOnly();
            return;
        }

        // 選択中の駒がない場合
        if (ChessUI.selected === -1) return;

        // 選択した駒から移動できる候補を検索
        const candidates = ChessUI.legalMoves.filter(
            move =>
                move.from === ChessUI.selected &&
                move.to === index
        );

        if (candidates.length === 0) {
            ChessUI.clearSelection();
            this.updateBoardOnly();
            return;
        }

        // ポーンの成り
        if (candidates.length > 1) {
            ChessUI.showPromotion(promotion => {
                const move = candidates.find(
                    m => m.promotion === promotion
                );

                if (move) {
                    this.playerMove(move);
                }
            });

            return;
        }

        this.playerMove(candidates[0]);
    },

    updateBoardOnly() {
        ChessUI.render(ChessBoard.getState());
    },

    playerMove(move) {
        if (this.gameOver || this.cpuThinking) return;

        const success = ChessBoard.play(move);

        if (!success) {
            console.error("プレイヤーの移動に失敗しました。", move);
            return;
        }

        ChessUI.clearSelection();
        ChessUI.hidePromotion();

        this.update();

        // キングを取った場合はここで終了
        if (this.gameOver) return;

        this.cpuTurn();
    },

    cpuTurn() {
        if (this.gameOver) return;

        this.cpuThinking = true;
        ChessUI.showStatus("CPUが考えています...");

        setTimeout(() => {
            if (this.gameOver) {
                this.cpuThinking = false;
                return;
            }

            const s = ChessBoard.getState();

            if (!s || s.turn !== -1) {
                this.cpuThinking = false;
                this.update();
                return;
            }

            const move = ChessAI.getBestMove(s);

            if (move) {
                ChessBoard.play(move);
            }

            this.cpuThinking = false;

            ChessUI.clearSelection();

            this.update();
        }, 300);
    },

    undo() {
        if (this.cpuThinking) return;

        if (ChessBoard.getMoves().length === 0) return;

        ChessUI.hidePromotion();
        ChessUI.clearSelection();

        // ChessBoard側で最大2手を戻す
        ChessBoard.undo();

        this.cpuThinking = false;

        this.update();
    },

    restart() {
        ChessUI.hidePromotion();
        ChessUI.clearSelection();

        ChessBoard.restart();

        this.cpuThinking = false;
        this.gameOver = false;

        this.update();
    }

};

window.addEventListener("DOMContentLoaded", () => {
    ChessMain.initialize();
});
