
const MinesweeperGame = {

    gameOver: false,
    gameStarted: false,

    // 最初のクリックを安全にする
    firstClickProtection: true,

    remainingMines: 0,
    revealedCount: 0,

    timer: 0,
    timerInterval: null,

    // ゲーム開始
    initialize(difficulty) {

        this.stopTimer();

        const settings =
            GameConfig.difficulties[difficulty];

        // 新しい盤面を生成
        MinesweeperBoard.initialize(
            settings.rows,
            settings.cols,
            settings.mines
        );

        this.gameOver = false;
        this.gameStarted = false;

        this.firstClickProtection = true;

        this.remainingMines = settings.mines;
        this.revealedCount = 0;

        this.timer = 0;

        MinesweeperUI.updateInfo();

        MinesweeperUI.updateMessage(
            "マスをクリックしてゲーム開始！"
        );

        MinesweeperUI.updateFace("🙂");

        MinesweeperUI.renderBoard();

    },

    // リトライ
    // 同じ地雷配置で最初からやり直す
    retry() {

        this.stopTimer();

        this.gameOver = false;
        this.gameStarted = false;

        // 同じ地雷配置を使用する
        this.firstClickProtection = false;

        this.remainingMines =
            MinesweeperBoard.mineTotal;

        this.revealedCount = 0;

        this.timer = 0;

        // マスの状態を初期化
        for (let r = 0; r < MinesweeperBoard.rows; r++) {

            for (let c = 0; c < MinesweeperBoard.cols; c++) {

                const cell =
                    MinesweeperBoard.cells[r][c];

                cell.revealed = false;
                cell.flagged = false;

            }

        }

        MinesweeperUI.updateInfo();

        MinesweeperUI.updateMessage(
            "同じ盤面で再挑戦！"
        );

        MinesweeperUI.updateFace("🙂");

        MinesweeperUI.renderBoard();

    },

    // リセット
    // 新しい地雷配置でゲームを開始する
    reset() {

        const difficulty =
            document.getElementById("difficulty").value;

        this.initialize(difficulty);

    },

    // タイマー開始
    startTimer() {

        if (this.gameStarted) {
            return;
        }

        this.gameStarted = true;

        this.timerInterval = setInterval(() => {

            this.timer++;

            MinesweeperUI.updateInfo();

        }, 1000);

    },

    // タイマー停止
    stopTimer() {

        if (this.timerInterval !== null) {

            clearInterval(this.timerInterval);

            this.timerInterval = null;

        }

    },

    // マスを開く
    reveal(row, col) {

        if (this.gameOver) {
            return;
        }

        const cell =
            MinesweeperBoard.getCell(row, col);

        if (!cell) {
            return;
        }

        if (cell.revealed || cell.flagged) {
            return;
        }

        // 最初のクリック時だけ安全な盤面を生成
        if (this.firstClickProtection) {

            MinesweeperBoard.initialize(
                MinesweeperBoard.rows,
                MinesweeperBoard.cols,
                MinesweeperBoard.mineTotal,
                row,
                col
            );

            this.firstClickProtection = false;

        }

        this.startTimer();

        const target =
            MinesweeperBoard.getCell(row, col);

        // 地雷を踏んだ場合
        if (target.mine) {

            target.revealed = true;

            this.loseGame();

            return;

        }

        // 通常のマスを開く
        this.openArea(row, col);

        MinesweeperUI.renderBoard();

        MinesweeperUI.updateInfo();

        this.checkWin();

    },

    // マスを開く
    openArea(row, col) {

        const cell =
            MinesweeperBoard.getCell(row, col);

        if (!cell || cell.revealed || cell.flagged) {
            return;
        }

        if (cell.mine) {
            return;
        }

        cell.revealed = true;

        this.revealedCount++;

        // 数字がある場合は終了
        if (cell.adjacentMines !== 0) {
            return;
        }

        // 周囲8方向を確認
        for (const [dr, dc] of GameConfig.directions) {

            const nr = row + dr;
            const nc = col + dc;

            if (!MinesweeperBoard.isInside(nr, nc)) {
                continue;
            }

            const nextCell =
                MinesweeperBoard.getCell(nr, nc);

            if (
                !nextCell.revealed &&
                !nextCell.flagged &&
                !nextCell.mine
            ) {

                this.openArea(nr, nc);

            }

        }

    },

    // 旗の設置・解除
    toggleFlag(row, col) {

        if (this.gameOver) {
            return;
        }

        const cell =
            MinesweeperBoard.getCell(row, col);

        if (!cell || cell.revealed) {
            return;
        }

        if (!cell.flagged) {

            if (this.remainingMines <= 0) {
                return;
            }

            cell.flagged = true;

            this.remainingMines--;

        } else {

            cell.flagged = false;

            this.remainingMines++;

        }

        MinesweeperUI.renderBoard();

        MinesweeperUI.updateInfo();

    },

    // 勝利判定
    checkWin() {

        const totalCells =
            MinesweeperBoard.rows *
            MinesweeperBoard.cols;

        const safeCells =
            totalCells - MinesweeperBoard.mineTotal;

        if (this.revealedCount === safeCells) {

            this.gameOver = true;

            this.stopTimer();

            MinesweeperUI.updateMessage(
                "🎉 ゲームクリア！おめでとうございます！"
            );

            MinesweeperUI.updateFace("😎");

        }

    },

    // 敗北処理
    loseGame() {

        this.gameOver = true;

        this.stopTimer();

        // すべての地雷を表示
        for (let r = 0; r < MinesweeperBoard.rows; r++) {

            for (let c = 0; c < MinesweeperBoard.cols; c++) {

                const cell =
                    MinesweeperBoard.cells[r][c];

                if (cell.mine) {
                    cell.revealed = true;
                }

            }

        }

        MinesweeperUI.renderBoard();

        MinesweeperUI.updateMessage(
            "💥 地雷を踏みました！ゲームオーバー！"
        );

        MinesweeperUI.updateFace("😵");

    }

};