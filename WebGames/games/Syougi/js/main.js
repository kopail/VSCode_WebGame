
class ShogiMain {
    constructor() {
        this.game = new ShogiBoard();
        this.ai = new ShogiAI();

        this.message = document.getElementById("message");
        this.turnElement = document.getElementById("turn");

        this.ui = new ShogiUI(
            this.game,
            (x, y) => this.onCellClick(x, y),
            type => this.onHandClick(type)
        );

        this.selected = null;
        this.legalMoves = [];
        this.cpuThinking = false;

        document.getElementById("newGameButton")
            .addEventListener("click", () => this.newGame());

        document.getElementById("cancelButton")
            .addEventListener("click", () => this.cancelSelection());

        this.update();
    }

    // 新しい対局
    newGame() {
        this.game.reset();

        this.selected = null;
        this.legalMoves = [];
        this.cpuThinking = false;

        this.message.textContent = "あなたの番です（先手）";

        this.ui.clearSelection();
        this.update();
    }

    // 選択解除
    cancelSelection() {
        this.selected = null;
        this.legalMoves = [];

        this.ui.clearSelection();
        this.update();
    }

    // 盤面クリック
    onCellClick(x, y) {
        if (
            this.game.gameOver ||
            this.cpuThinking ||
            this.game.turn !== 1
        ) {
            return;
        }

        // ☆ 修正①
        // 持ち駒を選択している場合は、
        // 自分の駒を選択する処理より先に配置を判定する
        if (this.selected && this.selected.drop) {
            const move = this.legalMoves.find(
                m => m.x === x && m.y === y
            );

            if (move) {
                this.executePlayerDrop(x, y);
            }

            return;
        }

        const piece = this.game.getPiece(x, y);

        // 通常の盤上の駒を選択している場合
        if (this.selected) {
            const move = this.legalMoves.find(
                m => m.x === x && m.y === y
            );

            if (move) {
                this.executePlayerMove(x, y);
                return;
            }
        }

        // 自分の駒を選択
        if (piece && piece.owner === 1) {
            this.selected = {
                x: x,
                y: y,
                drop: false
            };

            this.legalMoves =
                this.game.getLegalMoves(x, y);

            this.ui.setSelection(
                this.selected,
                this.legalMoves
            );

            return;
        }

        // 選択解除
        if (this.selected) {
            this.selected = null;
            this.legalMoves = [];

            this.ui.clearSelection();
        }
    }

    // 持ち駒クリック
    onHandClick(type) {
        if (
            this.game.gameOver ||
            this.cpuThinking ||
            this.game.turn !== 1
        ) {
            return;
        }

        // 持ち駒の所持数を確認
        if (!this.game.hands[1][type]) {
            return;
        }

        // 持ち駒を選択
        this.selected = {
            drop: true,
            type: type
        };

        this.legalMoves = [];

        // 配置可能なマスを取得
        for (let y = 0; y < 9; y++) {
            for (let x = 0; x < 9; x++) {
                if (this.game.canDrop(type, x, y, 1)) {
                    this.legalMoves.push({
                        x: x,
                        y: y
                    });
                }
            }
        }

        // 配置可能なマスを表示
        this.ui.setSelection(
            this.selected,
            this.legalMoves
        );
    }

    // 盤上の駒を移動
    executePlayerMove(x, y) {
        if (!this.selected || this.selected.drop) {
            return;
        }

        const from = this.selected;

        const piece = this.game.getPiece(
            from.x,
            from.y
        );

        if (!piece) {
            return;
        }

        let promote = false;

        // 成るかどうかを確認
        if (
            Shogi.canPromote(piece, from.y, y) &&
            !Shogi.mustPromote(piece, y)
        ) {
            promote = window.confirm("成りますか？");
        }

        const success = this.game.move(
            from.x,
            from.y,
            x,
            y,
            promote
        );

        if (!success) {
            return;
        }

        this.selected = null;
        this.legalMoves = [];

        this.afterPlayerMove();
    }

    // 持ち駒を盤面に配置
    executePlayerDrop(x, y) {
        if (!this.selected || !this.selected.drop) {
            return;
        }

        // ☆ 修正②
        // 配置可能なマスかどうかを再確認
        const isLegal = this.legalMoves.some(
            m => m.x === x && m.y === y
        );

        if (!isLegal) {
            return;
        }

        const type = this.selected.type;

        // 持ち駒を配置
        const success = this.game.drop(
            type,
            x,
            y
        );

        if (!success) {
            return;
        }

        // 選択状態を解除
        this.selected = null;
        this.legalMoves = [];

        // 画面更新とCPUの手番へ
        this.afterPlayerMove();
    }

    // プレイヤーの手の後の処理
    afterPlayerMove() {
        this.update();

        if (this.game.gameOver) {
            this.message.textContent = "あなたの勝ちです！";
            return;
        }

        if (this.game.isCheckmate(2)) {
            this.game.gameOver = true;
            this.message.textContent = "あなたの勝ちです！";
            this.update();
            return;
        }

        this.message.textContent = "CPUの考慮中です...";
        this.cpuThinking = true;

        this.update();

        setTimeout(() => {
            this.cpuMove();
        }, 500);
    }

    // CPUの手
    cpuMove() {
        if (this.game.gameOver) {
            return;
        }

        const success = this.ai.play(this.game);

        this.cpuThinking = false;

        if (!success) {
            this.game.gameOver = true;
            this.message.textContent = "あなたの勝ちです！";
            this.update();
            return;
        }

        if (this.game.gameOver) {
            this.message.textContent = "CPUの勝ちです！";
            this.update();
            return;
        }

        if (this.game.isCheckmate(1)) {
            this.game.gameOver = true;
            this.message.textContent = "CPUの勝ちです！";
            this.update();
            return;
        }

        this.message.textContent = "あなたの番です";
        this.update();
    }

    // 画面更新
    update() {
        this.ui.render();

        this.turnElement.textContent =
            "手番：" +
            (this.game.turn === 1 ? "先手" : "後手");
    }
}

// ゲーム開始
document.addEventListener("DOMContentLoaded", () => {
    new ShogiMain();
});
