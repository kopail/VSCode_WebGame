
const GameLauncher = {

    currentGame: null,

    // ゲーム起動
    launch(gameName) {

        this.currentGame = gameName;

        const selectScreen =
            document.getElementById("gameSelect");

        const gameScreen =
            document.getElementById("gameScreen");

        const gameFrame =
            document.getElementById("gameFrame");

        // 選択画面を隠す
        selectScreen.classList.add("hidden");

        // ゲーム画面を表示
        gameScreen.classList.remove("hidden");

        // Pazzleディレクトリ内のゲームを読み込む
        gameFrame.src =
            "./Pazzle/" + gameName + "/index.html";

        window.scrollTo(0, 0);
    },

    // 選択画面に戻る
    back() {

        const selectScreen =
            document.getElementById("gameSelect");

        const gameScreen =
            document.getElementById("gameScreen");

        const gameFrame =
            document.getElementById("gameFrame");

        // ゲームを終了
        gameFrame.src = "about:blank";

        // ゲーム画面を隠す
        gameScreen.classList.add("hidden");

        // 選択画面を表示
        selectScreen.classList.remove("hidden");

        this.currentGame = null;

        window.scrollTo(0, 0);
    }
};


// ゲーム起動
function launchGame(gameName) {
    GameLauncher.launch(gameName);
}


// 選択画面に戻る
function backToSelect() {
    GameLauncher.back();
}