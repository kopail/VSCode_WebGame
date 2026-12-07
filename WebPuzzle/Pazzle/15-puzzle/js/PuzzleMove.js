
const PuzzleMove = {

    // 移動可能か判定
    canMove(index) {

        const emptyIndex = PuzzleBoard.getEmptyIndex();

        const row = Math.floor(index / 4);
        const col = index % 4;

        const emptyRow = Math.floor(emptyIndex / 4);
        const emptyCol = emptyIndex % 4;

        const rowDistance = Math.abs(row - emptyRow);
        const colDistance = Math.abs(col - emptyCol);

        return (
            rowDistance + colDistance === 1
        );

    },

    // 数字を移動
    move(index) {

        if (PuzzleMain.gameOver) {
            return false;
        }

        if (!this.canMove(index)) {
            return false;
        }

        const emptyIndex = PuzzleBoard.getEmptyIndex();

        // 数字を入れ替える
        [
            PuzzleBoard.board[index],
            PuzzleBoard.board[emptyIndex]
        ] = [
            PuzzleBoard.board[emptyIndex],
            PuzzleBoard.board[index]
        ];

        // 移動回数
        PuzzleMain.moveCount++;

        // タイマー開始
        PuzzleTimer.start();

        // 画面更新
        PuzzleUI.update();

        // クリア判定
        if (PuzzleBoard.isCompleted()) {

            PuzzleMain.gameOver = true;

            PuzzleTimer.stop();

            PuzzleUI.showClearMessage();

        }

        return true;

    }

};