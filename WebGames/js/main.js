
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const manager = new GameManager();

    const menuScreen = document.getElementById("menuScreen");
    const gameScreen = document.getElementById("gameScreen");

    const gameFrame = document.getElementById("gameFrame");

    const currentGameTitle =
        document.getElementById("currentGameTitle");

    const backButton =
        document.getElementById("backButton");

    const fullscreenButton =
        document.getElementById("fullscreenButton");

    // ゲーム開始ボタン
    document.querySelectorAll("[data-game]").forEach(button => {

        button.addEventListener("click", () => {

            const gameId = button.dataset.game;

            startGame(gameId);

        });

    });

    // ゲーム起動処理
    function startGame(gameId) {

        const game = manager.launch(gameId);

        if (!game) {
            return;
        }

        currentGameTitle.textContent = game.name;

        gameFrame.src = game.path;

        menuScreen.hidden = true;

        gameScreen.hidden = false;

    }

    // メニューに戻る
    function backToMenu() {

        gameFrame.src = "about:blank";

        gameScreen.hidden = true;

        menuScreen.hidden = false;

        currentGameTitle.textContent = "ゲーム";

    }

    backButton.addEventListener("click", backToMenu);

    // 全画面表示
    fullscreenButton.addEventListener("click", () => {

        const container =
            document.querySelector(".game-container");

        if (!document.fullscreenElement) {

            if (container.requestFullscreen) {

                container.requestFullscreen();

            }

        } else {

            if (document.exitFullscreen) {

                document.exitFullscreen();

            }

        }

    });

});
