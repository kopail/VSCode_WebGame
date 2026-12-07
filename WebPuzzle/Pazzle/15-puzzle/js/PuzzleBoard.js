
const PuzzleBoard = {

    // 盤面のサイズ
    SIZE: 4,

    // 盤面データ
    board: [],

    // 初期盤面
    initialBoard: [],

    // 初期化
    initialize() {

        this.board = [];

        for (let i = 1; i <= 15; i++) {
            this.board.push(i);
        }

        // 最後は空白
        this.board.push(0);

        this.initialBoard = [...this.board];

    },

    // 空白の位置を取得
    getEmptyIndex() {

        return this.board.indexOf(0);

    },

    // 盤面を完成状態にする
    setCompletedBoard() {

        this.board = [];

        for (let i = 1; i <= 15; i++) {
            this.board.push(i);
        }

        this.board.push(0);

    },

    // 完成判定
    isCompleted() {

        for (let i = 0; i < 15; i++) {

            if (this.board[i] !== i + 1) {
                return false;
            }

        }

        return this.board[15] === 0;

    }

};