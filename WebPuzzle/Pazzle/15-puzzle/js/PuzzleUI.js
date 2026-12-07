
const PuzzleUI = {

    elements: {},

    // 初期化
    initialize() {

        this.elements = {

            board: document.getElementById("puzzleBoard"),

            moveCount: document.getElementById("moveCount"),

            timer: document.getElementById("timer"),

            message: document.getElementById("gameMessage"),

            shuffleButton:
                document.getElementById("shuffleButton"),

            resetButton:
                document.getElementById("resetButton")

        };

        // ボタンイベント
        this.elements.shuffleButton.addEventListener(
            "click",
            () => PuzzleMain.shuffle()
        );

        this.elements.resetButton.addEventListener(
            "click",
            () => PuzzleMain.reset()
        );

        this.update();

    },

    // 盤面更新
    update() {

        const board = this.elements.board;

        board.innerHTML = "";

        PuzzleBoard.board.forEach((number, index) => {

            const tile = document.createElement("div");

            tile.classList.add("puzzle-tile");

            if (number === 0) {

                tile.classList.add("empty");

            } else {

                tile.textContent = number;

                tile.addEventListener("click", () => {

                    PuzzleMove.move(index);

                });

            }

            board.appendChild(tile);

        });

        this.updateMoveCount();

    },

    // 移動回数更新
    updateMoveCount() {

        this.elements.moveCount.textContent =
            PuzzleMain.moveCount;

    },

    // タイマー更新
    updateTimer() {

        this.elements.timer.textContent =
            PuzzleTimer.getTime();

    },

    // クリア表示
    showClearMessage() {

        this.elements.message.textContent =
            "クリア！おめでとうございます！";

    },

    // メッセージ更新
    setMessage(message) {

        this.elements.message.textContent = message;

    }

};