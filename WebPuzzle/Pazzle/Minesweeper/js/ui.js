
const MinesweeperUI = {

    boardElement: null,
    mineCountElement: null,
    timerElement: null,
    messageElement: null,

    resetButton: null,
    retryButton: null,
    faceElement: null,

    // UI初期化
    initialize() {

        this.boardElement =
            document.getElementById("game-board");

        this.mineCountElement =
            document.getElementById("mine-count");

        this.timerElement =
            document.getElementById("timer");

        this.messageElement =
            document.getElementById("message");

        this.resetButton =
            document.getElementById("reset-button");

        this.retryButton =
            document.getElementById("retry-button");

        this.faceElement =
            document.getElementById("game-face");

        // HTML要素の存在確認
        if (
            !this.boardElement ||
            !this.mineCountElement ||
            !this.timerElement ||
            !this.messageElement ||
            !this.resetButton ||
            !this.retryButton ||
            !this.faceElement
        ) {

            console.error("HTML要素が見つかりません。IDを確認してください。");
            return;

        }

        // 左クリック：マスを開く
        this.boardElement.addEventListener("click", (event) => {

            const cell = event.target.closest(".cell");

            if (!cell) {
                return;
            }

            const row = Number(cell.dataset.row);
            const col = Number(cell.dataset.col);

            MinesweeperGame.reveal(row, col);

        });

        // 右クリック：旗の設置・解除
        this.boardElement.addEventListener("contextmenu", (event) => {

            event.preventDefault();

            const cell = event.target.closest(".cell");

            if (!cell) {
                return;
            }

            const row = Number(cell.dataset.row);
            const col = Number(cell.dataset.col);

            MinesweeperGame.toggleFlag(row, col);

        });

        // リトライ
        this.retryButton.addEventListener("click", () => {

            MinesweeperGame.retry();

        });

        // リセット
        this.resetButton.addEventListener("click", () => {

            MinesweeperGame.reset();

        });

        // 難易度変更
        document.getElementById("difficulty")
            .addEventListener("change", () => {

                MinesweeperGame.reset();

            });

    },

    // 盤面描画
    renderBoard() {

        const rows = MinesweeperBoard.rows;
        const cols = MinesweeperBoard.cols;

        // 既存の盤面を削除
        this.boardElement.innerHTML = "";

        // 列数を設定
        this.boardElement.style.gridTemplateColumns =
            `repeat(${cols}, 35px)`;

        // マスを生成
        for (let r = 0; r < rows; r++) {

            for (let c = 0; c < cols; c++) {

                const cell =
                    MinesweeperBoard.getCell(r, c);

                const element =
                    document.createElement("div");

                element.classList.add("cell");

                element.dataset.row = r;
                element.dataset.col = c;

                // 開いているマス
                if (cell.revealed) {

                    element.classList.add("revealed");

                    if (cell.mine) {

                        element.classList.add("mine");

                        element.textContent = "💣";

                    } else if (cell.adjacentMines > 0) {

                        element.textContent =
                            cell.adjacentMines;

                        element.classList.add(
                            `number-${cell.adjacentMines}`
                        );

                    }

                }

                // 旗があるマス
                else if (cell.flagged) {

                    element.classList.add("flagged");

                    element.textContent = "🚩";

                }

                // 盤面に追加
                this.boardElement.appendChild(element);

            }

        }

        console.log("盤面を描画しました:", rows, "×", cols);

    },

    // 残り地雷・時間の更新
    updateInfo() {

        this.mineCountElement.textContent =
            MinesweeperGame.remainingMines;

        this.timerElement.textContent =
            MinesweeperGame.timer;

    },

    // メッセージ更新
    updateMessage(message) {

        this.messageElement.textContent = message;

    },

    // 顔アイコン更新
    updateFace(face) {

        this.faceElement.textContent = face;

    }

};