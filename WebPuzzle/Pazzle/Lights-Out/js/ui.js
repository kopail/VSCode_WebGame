
const LightsUI = {

    elements: {},

    // 画面の初期設定
    initialize() {

        this.elements = {

            board: document.getElementById("gameBoard"),

            moveCount: document.getElementById("moveCount"),

            lightCount: document.getElementById("lightCount"),

            message: document.getElementById("message"),

            resetButton: document.getElementById("resetButton")

        };

        // リセットボタン
        this.elements.resetButton.addEventListener(
            "click",
            () => {
                LightsGame.initialize();
            }
        );

        this.createBoard();

    },

    // 25個のパネルを生成
    createBoard() {

        this.elements.board.innerHTML = "";

        for (let i = 0; i < 25; i++) {

            const button = document.createElement("button");

            button.className = "light off";

            button.type = "button";

            button.setAttribute(
                "aria-label",
                `パネル ${i + 1}`
            );

            button.addEventListener("click", () => {

                LightsGame.clickLight(i);

            });

            this.elements.board.appendChild(button);

        }

    },

    // 画面を更新
    update() {

        const buttons =
            this.elements.board.querySelectorAll(".light");

        LightsBoard.cells.forEach((isOn, index) => {

            buttons[index].classList.toggle("on", isOn);

            buttons[index].classList.toggle("off", !isOn);

            buttons[index].setAttribute(
                "aria-pressed",
                String(isOn)
            );

        });

        this.elements.moveCount.textContent =
            LightsGame.moveCount;

        this.elements.lightCount.textContent =
            LightsBoard.getLightCount();

    },

    // メッセージ表示
    setMessage(message, isClear) {

        this.elements.message.textContent = message;

        this.elements.message.classList.toggle(
            "clear",
            isClear
        );

    }

};