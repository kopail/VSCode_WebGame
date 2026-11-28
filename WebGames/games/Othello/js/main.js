
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const boardElement = document.getElementById("board");

    const blackScoreElement =
        document.getElementById("blackScore");

    const whiteScoreElement =
        document.getElementById("whiteScore");

    const turnMessageElement =
        document.getElementById("turnMessage");

    const resultMessageElement =
        document.getElementById("resultMessage");

    const newGameButton =
        document.getElementById("newGameButton");

    const board = new OthelloBoard();

    const cpu = new OthelloCPU();

    let currentPlayer = board.BLACK;

    let gameEnded = false;

    let cpuThinking = false;

    // 初期化
    function newGame() {

        board.reset();

        currentPlayer = board.BLACK;

        gameEnded = false;

        cpuThinking = false;

        resultMessageElement.textContent = "";

        render();

    }

    // 盤面描画
    function render() {

        boardElement.innerHTML = "";

        const validMoves =
            board.getValidMoves(currentPlayer);

        for (let y = 0; y < 8; y++) {

            for (let x = 0; x < 8; x++) {

                const cell = document.createElement("div");

                cell.className = "cell";

                const value = board.board[y][x];

                if (value === board.BLACK) {

                    const stone = document.createElement("div");

                    stone.className = "stone-piece black";

                    cell.appendChild(stone);

                } else if (value === board.WHITE) {

                    const stone = document.createElement("div");

                    stone.className = "stone-piece white";

                    cell.appendChild(stone);

                } else if (
                    !gameEnded &&
                    !cpuThinking &&
                    currentPlayer === board.BLACK &&
                    validMoves.some(
                        move => move.y === y && move.x === x
                    )
                ) {

                    const marker = document.createElement("div");

                    marker.className = "legal-marker";

                    cell.appendChild(marker);

                }

                cell.addEventListener("click", () => {

                    handlePlayerMove(y, x);

                });

                boardElement.appendChild(cell);

            }

        }

        updateScore();

        updateMessage();

    }

    // スコア更新
    function updateScore() {

        const score = board.getScore();

        blackScoreElement.textContent = score.black;

        whiteScoreElement.textContent = score.white;

    }

    // メッセージ更新
    function updateMessage() {

        if (gameEnded) {

            turnMessageElement.textContent = "対局終了";

            return;

        }

        turnMessageElement.textContent =
            currentPlayer === board.BLACK
                ? "あなたの番です（黒）"
                : "CPUの番です（白）";

    }

    // プレイヤーの着手
    function handlePlayerMove(y, x) {

        if (
            gameEnded ||
            cpuThinking ||
            currentPlayer !== board.BLACK
        ) {

            return;

        }

        if (!board.placeStone(y, x, board.BLACK)) {

            return;

        }

        currentPlayer = board.WHITE;

        proceedGame();

    }

    // ゲーム進行
    function proceedGame() {

        if (board.isGameOver()) {

            finishGame();

            render();

            return;

        }

        // CPUが打てない場合
        if (
            currentPlayer === board.WHITE &&
            board.getValidMoves(board.WHITE).length === 0
        ) {

            currentPlayer = board.BLACK;

            render();

            if (
                board.getValidMoves(board.BLACK).length === 0
            ) {

                finishGame();

            }

            return;

        }

        // プレイヤーが打てない場合
        if (
            currentPlayer === board.BLACK &&
            board.getValidMoves(board.BLACK).length === 0
        ) {

            currentPlayer = board.WHITE;

            render();

            setTimeout(cpuTurn, 500);

            return;

        }

        render();

        if (currentPlayer === board.WHITE) {

            setTimeout(cpuTurn, 500);

        }

    }

    // CPUのターン
    function cpuTurn() {

        if (gameEnded) {
            return;
        }

        const moves = board.getValidMoves(board.WHITE);

        if (moves.length === 0) {

            currentPlayer = board.BLACK;

            proceedGame();

            return;

        }

        cpuThinking = true;

        render();

        const move = cpu.selectMove(board, board.WHITE);

        if (move !== null) {

            board.placeStone(
                move.y,
                move.x,
                board.WHITE
            );

        }

        cpuThinking = false;

        currentPlayer = board.BLACK;

        proceedGame();

    }

    // 終了処理
    function finishGame() {

        gameEnded = true;

        const score = board.getScore();

        const winner = board.getWinner();

        if (winner === board.BLACK) {

            resultMessageElement.textContent =
                "あなたの勝利です！";

        } else if (winner === board.WHITE) {

            resultMessageElement.textContent =
                "CPUの勝利です！";

        } else {

            resultMessageElement.textContent =
                "引き分けです！";

        }

        resultMessageElement.textContent +=
            ` 黒 ${score.black} - 白 ${score.white}`;

    }

    // 新しいゲーム
    newGameButton.addEventListener("click", newGame);

    // 起動
    newGame();

});