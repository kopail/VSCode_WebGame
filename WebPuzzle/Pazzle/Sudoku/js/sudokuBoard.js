
const SudokuBoard = {

    puzzle: [],
    solution: [],
    current: [],
    fixed: [],

    // 初期化
    initialize(puzzle, solution) {

        this.puzzle = SudokuGenerator.copyBoard(puzzle);

        this.solution = SudokuGenerator.copyBoard(solution);

        this.current = SudokuGenerator.copyBoard(puzzle);

        this.fixed = puzzle.map(row =>
            row.map(number => number !== 0)
        );

    },

    // 数字を入力
    setNumber(row, col, number) {

        if (this.fixed[row][col]) {
            return false;
        }

        if (number < 1 || number > 9) {
            return false;
        }

        this.current[row][col] = number;

        return true;
    },

    // 数字を消去
    eraseNumber(row, col) {

        if (this.fixed[row][col]) {
            return false;
        }

        this.current[row][col] = 0;

        return true;
    },

    // 空きマスか確認
    isEmpty(row, col) {

        return this.current[row][col] === 0;

    },

    // 固定マスか確認
    isFixed(row, col) {

        return this.fixed[row][col];

    },

    // 現在の数字を取得
    getNumber(row, col) {

        return this.current[row][col];

    },

    // 正解か確認
    isCorrect(row, col) {

        return this.current[row][col] ===
            this.solution[row][col];

    },

    // 重複しているマスを取得
    getConflicts() {

        const conflicts = new Set();

        // 重複したマスを登録
        const addConflict = (r1, c1, r2, c2) => {

            conflicts.add(r1 * 9 + c1);
            conflicts.add(r2 * 9 + c2);

        };

        // 横方向の重複チェック
        for (let row = 0; row < 9; row++) {

            for (let col1 = 0; col1 < 9; col1++) {

                const number = this.current[row][col1];

                if (number === 0) continue;

                for (let col2 = col1 + 1; col2 < 9; col2++) {

                    if (this.current[row][col2] === number) {

                        addConflict(row, col1, row, col2);

                    }

                }

            }

        }

        // 縦方向の重複チェック
        for (let col = 0; col < 9; col++) {

            for (let row1 = 0; row1 < 9; row1++) {

                const number = this.current[row1][col];

                if (number === 0) continue;

                for (let row2 = row1 + 1; row2 < 9; row2++) {

                    if (this.current[row2][col] === number) {

                        addConflict(row1, col, row2, col);

                    }

                }

            }

        }

        // 3×3ブロックの重複チェック
        for (let blockRow = 0; blockRow < 3; blockRow++) {

            for (let blockCol = 0; blockCol < 3; blockCol++) {

                // 3×3の範囲だけを調べる
                for (let r1 = 0; r1 < 3; r1++) {

                    for (let c1 = 0; c1 < 3; c1++) {

                        const row1 = blockRow * 3 + r1;
                        const col1 = blockCol * 3 + c1;

                        const number = this.current[row1][col1];

                        if (number === 0) continue;

                        // 同じブロック内の後続マスと比較
                        for (let r2 = 0; r2 < 3; r2++) {

                            for (let c2 = 0; c2 < 3; c2++) {

                                const row2 = blockRow * 3 + r2;
                                const col2 = blockCol * 3 + c2;

                                const index1 = row1 * 9 + col1;
                                const index2 = row2 * 9 + col2;

                                // 同じマスや比較済みのマスは除外
                                if (index2 <= index1) continue;

                                if (this.current[row2][col2] === number) {

                                    addConflict(
                                        row1,
                                        col1,
                                        row2,
                                        col2
                                    );

                                }

                            }

                        }

                    }

                }

            }

        }

        return conflicts;

    },

    // 全てのマスが埋まっているか
    isFull() {

        return this.current.every(row =>
            row.every(number => number !== 0)
        );

    },

    // 完成判定
    isComplete() {

        if (!this.isFull()) {
            return false;
        }

        const conflicts = this.getConflicts();

        if (conflicts.size > 0) {
            return false;
        }

        for (let row = 0; row < 9; row++) {

            for (let col = 0; col < 9; col++) {

                if (!this.isCorrect(row, col)) {
                    return false;
                }

            }

        }

        return true;

    }

};