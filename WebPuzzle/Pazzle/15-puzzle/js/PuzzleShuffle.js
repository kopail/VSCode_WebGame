
const PuzzleShuffle = {

    // シャッフル
    shuffle() {

        // 完成盤面から開始
        PuzzleBoard.setCompletedBoard();

        let previousEmpty = -1;

        // 1000回移動
        for (let i = 0; i < 1000; i++) {

            const emptyIndex =
                PuzzleBoard.getEmptyIndex();

            const candidates = [];

            const row = Math.floor(emptyIndex / 4);
            const col = emptyIndex % 4;

            // 上
            if (row > 0) {
                candidates.push(emptyIndex - 4);
            }

            // 下
            if (row < 3) {
                candidates.push(emptyIndex + 4);
            }

            // 左
            if (col > 0) {
                candidates.push(emptyIndex - 1);
            }

            // 右
            if (col < 3) {
                candidates.push(emptyIndex + 1);
            }

            // 直前の位置に戻る動きを除外
            let filtered = candidates.filter(
                index => index !== previousEmpty
            );

            if (filtered.length === 0) {
                filtered = candidates;
            }

            const target =
                filtered[
                    Math.floor(Math.random() * filtered.length)
                ];

            // 入れ替え
            [
                PuzzleBoard.board[emptyIndex],
                PuzzleBoard.board[target]
            ] = [
                PuzzleBoard.board[target],
                PuzzleBoard.board[emptyIndex]
            ];

            previousEmpty = emptyIndex;

        }

        // 万が一の完成状態を防止
        if (PuzzleBoard.isCompleted()) {
            this.shuffle();
            return;
        }

        // 初期盤面を保存
        PuzzleBoard.initialBoard = [...PuzzleBoard.board];

    },

    // 初期盤面に戻す
    reset() {

        PuzzleBoard.board =
            [...PuzzleBoard.initialBoard];

    }

};