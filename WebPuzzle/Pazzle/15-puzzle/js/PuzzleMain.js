
const PuzzleMain = {

    moveCount: 0,

    gameOver: false,

    // 初期化
    initialize() {

        // 盤面の初期化
        PuzzleBoard.initialize();

        // シャッフル
        PuzzleShuffle.shuffle();

        // 初期データ
        this.moveCount = 0;

        this.gameOver = false;

        // UIを先に初期化
        PuzzleUI.initialize();

        // タイマーを初期化
        PuzzleTimer.reset();

        // 画面更新
        PuzzleUI.update();

        PuzzleUI.setMessage(
            "数字を移動して1から15まで順番に並べましょう！"
        );

    },

    // シャッフル
    shuffle() {

        PuzzleTimer.reset();

        PuzzleShuffle.shuffle();

        this.moveCount = 0;

        this.gameOver = false;

        PuzzleUI.update();

        PuzzleUI.setMessage(
            "新しい盤面です。頑張ってください！"
        );

    },

    // リセット
    reset() {

        PuzzleTimer.reset();

        PuzzleShuffle.reset();

        this.moveCount = 0;

        this.gameOver = false;

        PuzzleUI.update();

        PuzzleUI.setMessage(
            "最初の盤面に戻しました。"
        );

    }

};

// 起動
window.addEventListener("DOMContentLoaded", () => {

    PuzzleMain.initialize();

});