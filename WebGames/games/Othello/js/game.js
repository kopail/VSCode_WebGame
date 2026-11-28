
import {
    BLACK,
    WHITE,
    createBoard,
    renderBoard,
    countStones
} from "./board.js";

import {
    getLegalMoves,
    applyMove
} from "./rules.js";

import {
    chooseCpuMove
} from "./cpu.js";

export class OthelloGame {

    constructor() {

        this.board = createBoard();

        // 最初は黒の番
        this.currentPlayer = BLACK;

        this.gameOver = false;
        this.cpuThinking = false;

        this.cpuTimer = null;

        this.statusElement =
            document.getElementById("status");

        this.blackCountElement =
            document.getElementById("blackCount");

        this.whiteCountElement =
            document.getElementById("whiteCount");

        this.resetButton =
            document.getElementById("resetButton");

        // リセットボタン
        this.resetButton.addEventListener(
            "click",
            () => this.reset()
        );

        this.updateDisplay();
    }

    // 画面を更新
    updateDisplay() {

        const counts = countStones(this.board);

        this.blackCountElement.textContent =
            counts.black;

        this.whiteCountElement.textContent =
            counts.white;

        const legalMoves = this.gameOver
            ? []
            : getLegalMoves(
                this.board,
                this.currentPlayer
            );

        const disabled =
            this.gameOver ||
            this.currentPlayer !== BLACK ||
            this.cpuThinking;

        renderBoard(
            this.board,
            legalMoves,
            (row, col) => this.playerMove(row, col),
            disabled
        );
    }

    // プレイヤーの着手
    playerMove(row, col) {

        if (
            this.gameOver ||
            this.currentPlayer !== BLACK ||
            this.cpuThinking
        ) {
            return;
        }

        const legalMoves = getLegalMoves(
            this.board,
            BLACK
        );

        const move = legalMoves.find(
            item =>
                item.row === row &&
                item.col === col
        );

        if (!move) {
            return;
        }

        // 石を置く
        this.board = applyMove(
            this.board,
            move,
            BLACK
        );

        // CPUの番へ
        this.currentPlayer = WHITE;

        this.startTurn();
    }

    // 現在の手番を開始
    startTurn() {

        if (this.gameOver) {
            return;
        }

        const legalMoves = getLegalMoves(
            this.board,
            this.currentPlayer
        );

        // 置ける場所がない場合
        if (legalMoves.length === 0) {

            const opponent = this.currentPlayer === BLACK
                ? WHITE
                : BLACK;

            const opponentMoves = getLegalMoves(
                this.board,
                opponent
            );

            // 両者とも置けない場合は終了
            if (opponentMoves.length === 0) {

                this.finishGame();
                return;
            }

            const passedPlayer = this.currentPlayer;

            this.statusElement.textContent =
                (passedPlayer === BLACK
                    ? "あなた"
                    : "CPU") +
                "は置ける場所がないためパスします";

            // 相手に手番を渡す
            this.currentPlayer = opponent;

            this.updateDisplay();

            if (this.currentPlayer === WHITE) {

                this.scheduleCpuMove();

            } else {

                this.statusElement.textContent =
                    "あなたの番です";
            }

            return;
        }

        // 黒の番
        if (this.currentPlayer === BLACK) {

            this.cpuThinking = false;

            this.statusElement.textContent =
                "あなたの番です";

            this.updateDisplay();

        }

        // 白の番
        else {

            this.statusElement.textContent =
                "CPUが考えています...";

            this.cpuThinking = true;

            this.updateDisplay();

            this.scheduleCpuMove();
        }
    }

    // CPUの処理を少し遅らせる
    scheduleCpuMove() {

        clearTimeout(this.cpuTimer);

        this.cpuTimer = setTimeout(
            () => this.cpuMove(),
            700
        );
    }

    // CPUの着手
    cpuMove() {

        if (
            this.gameOver ||
            this.currentPlayer !== WHITE
        ) {
            return;
        }

        const move = chooseCpuMove(
            this.board,
            WHITE
        );

        if (move === null) {

            this.cpuThinking = false;
            this.startTurn();

            return;
        }

        // CPUが石を置く
        this.board = applyMove(
            this.board,
            move,
            WHITE
        );

        this.cpuThinking = false;

        // プレイヤーの番へ
        this.currentPlayer = BLACK;

        this.startTurn();
    }

    // ゲーム終了
    finishGame() {

        this.gameOver = true;
        this.cpuThinking = false;

        clearTimeout(this.cpuTimer);

        const counts = countStones(this.board);

        let message = "";

        if (counts.black > counts.white) {

            message = "あなたの勝利です！";

        } else if (counts.black < counts.white) {

            message = "CPUの勝利です！";

        } else {

            message = "引き分けです！";
        }

        this.statusElement.textContent =
            "ゲーム終了！ " + message;

        this.updateDisplay();
    }

    // ゲームを最初からやり直す
    reset() {

        clearTimeout(this.cpuTimer);

        this.board = createBoard();

        this.currentPlayer = BLACK;

        this.gameOver = false;
        this.cpuThinking = false;

        this.statusElement.textContent =
            "あなたの番です";

        this.updateDisplay();
    }
}
