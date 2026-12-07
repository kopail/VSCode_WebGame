
const SudokuMain = {

    // 初期化
    initialize() {

        SudokuUI.initialize();

        this.newGame();

    },

    // 新しい問題を作成
    newGame() {

        SudokuUI.setStatus("問題を生成しています...");

        // ランダムな問題と正解を生成
        const result = SudokuGenerator.createPuzzle();

        // 盤面を初期化
        SudokuBoard.initialize(
            result.puzzle,
            result.solution
        );

        // 画面をリセット
        SudokuUI.reset();

    }

};

// ページ読み込み完了後に開始
window.addEventListener("DOMContentLoaded", () => {

    SudokuMain.initialize();

});
