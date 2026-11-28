
class MancalaGame {

    constructor() {
        this.initialize();
    }

    // ゲーム初期化
    initialize() {

        this.board = new Array(14).fill(0);

        // プレイヤー側
        for (let i = 0; i <= 5; i++) {
            this.board[i] = 4;
        }

        // CPU側
        for (let i = 7; i <= 12; i++) {
            this.board[i] = 4;
        }

        this.currentTurn = "player";
        this.gameOver = false;
    }

    // 指定した側の穴を取得
    getLegalMoves(side) {

        const start = side === "player" ? 0 : 7;
        const end = side === "player" ? 5 : 12;

        const moves = [];

        for (let i = start; i <= end; i++) {

            if (this.board[i] > 0) {
                moves.push(i);
            }
        }

        return moves;
    }

    // 相手側のゴールを飛ばす
    getNextPosition(position, side) {

        position = (position + 1) % 14;

        // プレイヤーはCPUのゴール13を飛ばす
        if (side === "player" && position === 13) {
            position = 0;
        }

        // CPUはプレイヤーのゴール6を飛ばす
        if (side === "cpu" && position === 6) {
            position = 7;
        }

        return position;
    }

    // 石を移動
    makeMove(position, side) {

        if (this.gameOver) {
            return { valid: false };
        }

        if (this.currentTurn !== side) {
            return { valid: false };
        }

        const legalMoves = this.getLegalMoves(side);

        if (!legalMoves.includes(position)) {
            return { valid: false };
        }

        // 選択した穴の石を取り出す
        let stones = this.board[position];

        this.board[position] = 0;

        let currentPosition = position;

        // 石を1個ずつ配る
        while (stones > 0) {

            currentPosition =
                this.getNextPosition(currentPosition, side);

            this.board[currentPosition]++;

            stones--;
        }

        // 最後の石が入った場所
        const lastPosition = currentPosition;

        let captured = false;

        // 自分側の穴か判定
        const isOwnHole =
            side === "player"
                ? lastPosition >= 0 && lastPosition <= 5
                : lastPosition >= 7 && lastPosition <= 12;

        // 空穴捕獲
        if (
            isOwnHole &&
            this.board[lastPosition] === 1
        ) {

            const oppositePosition = 12 - lastPosition;

            if (this.board[oppositePosition] > 0) {

                const capturedStones =
                    this.board[oppositePosition] + 1;

                this.board[side === "player" ? 6 : 13]
                    += capturedStones;

                this.board[oppositePosition] = 0;
                this.board[lastPosition] = 0;

                captured = true;
            }
        }

        // ゴールに最後の石が入ったか
        const goalPosition =
            side === "player" ? 6 : 13;

        const extraTurn = lastPosition === goalPosition;

        // 連続手番でなければ交代
        if (!extraTurn) {
            this.currentTurn =
                side === "player" ? "cpu" : "player";
        }

        // ゲーム終了判定
        this.checkGameOver();

        return {
            valid: true,
            lastPosition: lastPosition,
            extraTurn: extraTurn && !this.gameOver,
            captured: captured,
            gameOver: this.gameOver
        };
    }

    // ゲーム終了判定
    checkGameOver() {

        const playerEmpty =
            this.board.slice(0, 6).every(stone => stone === 0);

        const cpuEmpty =
            this.board.slice(7, 13).every(stone => stone === 0);

        if (playerEmpty || cpuEmpty) {

            // 残りの石をプレイヤーのゴールへ
            for (let i = 0; i <= 5; i++) {

                this.board[6] += this.board[i];
                this.board[i] = 0;
            }

            // 残りの石をCPUのゴールへ
            for (let i = 7; i <= 12; i++) {

                this.board[13] += this.board[i];
                this.board[i] = 0;
            }

            this.gameOver = true;
        }
    }

    // ゲーム状態を複製
    clone() {

        const copy = new MancalaGame();

        copy.board = [...this.board];
        copy.currentTurn = this.currentTurn;
        copy.gameOver = this.gameOver;

        return copy;
    }

    // 勝敗判定
    getWinner() {

        if (!this.gameOver) {
            return null;
        }

        if (this.board[6] > this.board[13]) {
            return "player";
        }

        if (this.board[6] < this.board[13]) {
            return "cpu";
        }

        return "draw";
    }

}
