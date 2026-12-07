
const SudokuUI = {

    selectedRow: -1,
    selectedCol: -1,

    gameFinished: false,

    elements: {},

    // 初期化
    initialize() {

        this.elements = {

            board: document.getElementById("sudokuBoard"),

            status: document.getElementById("statusMessage"),

            erase: document.getElementById("eraseButton"),

            check: document.getElementById("checkButton"),

            giveUp: document.getElementById("giveUpButton"),

            newGame: document.getElementById("newGameButton"),

            numbers: document.querySelectorAll(".number-button")

        };

        // 盤面クリック
        this.elements.board.addEventListener("click", event => {

            const cell = event.target.closest(".sudoku-cell");

            if (!cell) return;

            this.selectCell(
                Number(cell.dataset.row),
                Number(cell.dataset.col)
            );

        });

        // 数字ボタン
        this.elements.numbers.forEach(button => {

            button.addEventListener("click", () => {

                const number = Number(button.dataset.number);

                this.inputNumber(number);

            });

        });

        // 消去
        this.elements.erase.addEventListener("click", () => {

            this.eraseNumber();

        });

        // 答え合わせ
        this.elements.check.addEventListener("click", () => {

            this.checkAnswer();

        });

        // ギブアップ
        this.elements.giveUp.addEventListener("click", () => {

            this.giveUp();

        });

        // 新しい問題
        this.elements.newGame.addEventListener("click", () => {

            SudokuMain.newGame();

        });

        // キーボード操作
        document.addEventListener("keydown", event => {

            if (this.gameFinished) return;

            if (event.key >= "1" && event.key <= "9") {

                this.inputNumber(Number(event.key));

            } else if (
                event.key === "Backspace" ||
                event.key === "Delete"
            ) {

                this.eraseNumber();

            } else if (
                [
                    "ArrowUp",
                    "ArrowDown",
                    "ArrowLeft",
                    "ArrowRight"
                ].includes(event.key)
            ) {

                event.preventDefault();

                this.moveSelection(event.key);

            }

        });

    },

    // 盤面を表示
    render() {

        const board = this.elements.board;

        board.innerHTML = "";

        const conflicts = SudokuBoard.getConflicts();

        const selectedNumber =
            this.selectedRow >= 0
                ? SudokuBoard.getNumber(
                    this.selectedRow,
                    this.selectedCol
                )
                : 0;

        for (let row = 0; row < 9; row++) {

            for (let col = 0; col < 9; col++) {

                const cell = document.createElement("div");

                const number = SudokuBoard.getNumber(row, col);

                cell.className = "sudoku-cell";

                cell.dataset.row = row;
                cell.dataset.col = col;

                cell.textContent = number === 0 ? "" : number;

                // 最初からある数字
                if (SudokuBoard.isFixed(row, col)) {

                    cell.classList.add("fixed");

                }

                // 選択中のマス
                if (
                    row === this.selectedRow &&
                    col === this.selectedCol
                ) {

                    cell.classList.add("selected");

                }

                // 同じ行・列・3×3ブロック
                if (
                    this.selectedRow >= 0 &&
                    (
                        row === this.selectedRow ||
                        col === this.selectedCol ||
                        (
                            Math.floor(row / 3) ===
                            Math.floor(this.selectedRow / 3) &&
                            Math.floor(col / 3) ===
                            Math.floor(this.selectedCol / 3)
                        )
                    )
                ) {

                    cell.classList.add("related");

                }

                // 同じ数字
                if (
                    selectedNumber !== 0 &&
                    number === selectedNumber
                ) {

                    cell.classList.add("same-number");

                }

                // 重複している数字
                if (conflicts.has(row * 9 + col)) {

                    cell.classList.add("error");

                }

                board.appendChild(cell);

            }

        }

    },

    // マス選択
    selectCell(row, col) {

        if (this.gameFinished) return;

        this.selectedRow = row;
        this.selectedCol = col;

        this.render();

    },

    // 数字入力
    inputNumber(number) {

        if (this.gameFinished) return;

        if (this.selectedRow < 0) {

            this.setStatus(
                "数字を入力するマスを選択してください。"
            );

            return;

        }

        const result = SudokuBoard.setNumber(
            this.selectedRow,
            this.selectedCol,
            number
        );

        if (!result) {

            this.setStatus(
                "最初からある数字は変更できません。"
            );

            return;

        }

        this.update();

    },

    // 数字消去
    eraseNumber() {

        if (this.gameFinished) return;

        if (this.selectedRow < 0) {

            this.setStatus(
                "消去するマスを選択してください。"
            );

            return;

        }

        const result = SudokuBoard.eraseNumber(
            this.selectedRow,
            this.selectedCol
        );

        if (!result) {

            this.setStatus(
                "最初からある数字は消去できません。"
            );

            return;

        }

        this.update();

    },

    // 画面更新
    update() {

        this.render();

        // 完成判定
        if (SudokuBoard.isComplete()) {

            this.gameFinished = true;

            this.setStatus(
                "正解です！数独クリア！"
            );

            return;

        }

        const conflicts = SudokuBoard.getConflicts();

        if (conflicts.size > 0) {

            this.setStatus(
                "数字が重複しています。"
            );

        } else {

            this.setStatus(
                "順調です。その調子で進めましょう！"
            );

        }

    },

    // 答え合わせ
    checkAnswer() {

        if (this.gameFinished) return;

        const conflicts = SudokuBoard.getConflicts();

        if (conflicts.size > 0) {

            this.setStatus(
                "数字が重複しています。確認してください。"
            );

            this.render();

            return;

        }

        if (!SudokuBoard.isFull()) {

            this.setStatus(
                "まだ空いているマスがあります。"
            );

            return;

        }

        if (SudokuBoard.isComplete()) {

            this.gameFinished = true;

            this.setStatus(
                "正解です！数独クリア！"
            );

        } else {

            this.setStatus(
                "間違っている数字があります。"
            );

        }

        this.render();

    },

    // ギブアップ
    giveUp() {

        if (this.gameFinished) return;

        // 正解を現在の盤面にコピー
        SudokuBoard.current =
            SudokuGenerator.copyBoard(
                SudokuBoard.solution
            );

        // ゲーム終了
        this.gameFinished = true;

        // 盤面を更新
        this.render();

        // メッセージ表示
        this.setStatus(
            "ギブアップ！正解を表示しました。"
        );

    },

    // 矢印キーで選択位置を移動
    moveSelection(key) {

        if (this.gameFinished) return;

        if (this.selectedRow < 0) {

            this.selectCell(0, 0);

            return;

        }

        let row = this.selectedRow;
        let col = this.selectedCol;

        switch (key) {

            case "ArrowUp":

                row = (row + 8) % 9;

                break;

            case "ArrowDown":

                row = (row + 1) % 9;

                break;

            case "ArrowLeft":

                col = (col + 8) % 9;

                break;

            case "ArrowRight":

                col = (col + 1) % 9;

                break;

        }

        this.selectCell(row, col);

    },

    // メッセージ表示
    setStatus(message) {

        this.elements.status.textContent = message;

    },

    // 新しいゲームの準備
    reset() {

        this.selectedRow = -1;
        this.selectedCol = -1;

        this.gameFinished = false;

        this.setStatus(
            "新しい問題です。頑張ってください！"
        );

        this.render();

    }

};