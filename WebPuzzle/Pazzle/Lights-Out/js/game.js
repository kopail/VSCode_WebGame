
const LightsGame = {

    moveCount: 0,

    gameOver: false,

    // ゲーム開始
    initialize() {

        this.moveCount = 0;
        this.gameOver = false;

        LightsBoard.createRandomPuzzle();

        LightsUI.update();

        LightsUI.setMessage(
            "すべてのライトを消灯させよう！",
            false
        );

    },

    // ライトを押したとき
    clickLight(index) {

        if (this.gameOver) {
            return;
        }

        LightsBoard.toggle(index);

        this.moveCount++;

        this.checkClear();

        LightsUI.update();

    },

    // クリア判定
    checkClear() {

        if (LightsBoard.isClear()) {

            this.gameOver = true;

            LightsUI.setMessage(
                "CLEAR！ おめでとうございます！",
                true
            );

        }

    }

};