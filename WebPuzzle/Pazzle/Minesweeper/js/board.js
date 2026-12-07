const MinesweeperBoard = {

    rows: 0,
    cols: 0,
    mineTotal: 0,

    cells: [],

    // 盤面生成
    initialize(rows, cols, mines, safeRow = -1, safeCol = -1) {

        this.rows = rows;
        this.cols = cols;
        this.mineTotal = mines;

        // マスの初期化
        this.cells = [];

        for (let r = 0; r < rows; r++) {

            const row = [];

            for (let c = 0; c < cols; c++) {

                row.push({

                    mine: false,
                    revealed: false,
                    flagged: false,
                    adjacentMines: 0

                });

            }

            this.cells.push(row);

        }

        // 地雷の配置候補
        const positions = [];

        for (let r = 0; r < rows; r++) {

            for (let c = 0; c < cols; c++) {

                // 最初に開くマスには地雷を置かない
                if (r === safeRow && c === safeCol) {
                    continue;
                }

                positions.push({
                    row: r,
                    col: c
                });

            }

        }

        // 配置候補をシャッフル
        for (let i = positions.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [positions[i], positions[j]] =
                [positions[j], positions[i]];

        }

        // 地雷を配置
        for (let i = 0; i < mines; i++) {

            const position = positions[i];

            this.cells[position.row][position.col].mine = true;

        }

        // 周囲の地雷数を計算
        this.calculateNumbers();

    },

    // 周囲の地雷数を計算
    calculateNumbers() {

        for (let r = 0; r < this.rows; r++) {

            for (let c = 0; c < this.cols; c++) {

                const cell = this.cells[r][c];

                if (cell.mine) {
                    continue;
                }

                let count = 0;

                for (const [dr, dc] of GameConfig.directions) {

                    const nr = r + dr;
                    const nc = c + dc;

                    if (!this.isInside(nr, nc)) {
                        continue;
                    }

                    if (this.cells[nr][nc].mine) {
                        count++;
                    }

                }

                cell.adjacentMines = count;

            }

        }

    },

    // 盤面内か確認
    isInside(row, col) {

        return (
            row >= 0 &&
            row < this.rows &&
            col >= 0 &&
            col < this.cols
        );

    },

    // マス取得
    getCell(row, col) {

        if (!this.isInside(row, col)) {
            return null;
        }

        return this.cells[row][col];

    }

};