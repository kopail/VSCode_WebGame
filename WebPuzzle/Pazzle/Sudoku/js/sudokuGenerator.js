
const SudokuGenerator = {

    SIZE: 9,

    // 配列をランダムに並び替える
    shuffle(array) {

        const result = [...array];

        for (let i = result.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [result[i], result[j]] = [result[j], result[i]];

        }

        return result;
    },

    // 盤面のコピー
    copyBoard(board) {

        return board.map(row => [...row]);

    },

    // 数字を配置できるか確認
    isValid(board, row, col, number) {

        for (let i = 0; i < 9; i++) {

            // 横
            if (board[row][i] === number) {
                return false;
            }

            // 縦
            if (board[i][col] === number) {
                return false;
            }

        }

        // 3×3ブロック
        const startRow = Math.floor(row / 3) * 3;
        const startCol = Math.floor(col / 3) * 3;

        for (let r = startRow; r < startRow + 3; r++) {

            for (let c = startCol; c < startCol + 3; c++) {

                if (board[r][c] === number) {
                    return false;
                }

            }

        }

        return true;
    },

    // 候補数字を取得
    getCandidates(board, row, col) {

        const candidates = [];

        for (let number = 1; number <= 9; number++) {

            if (this.isValid(board, row, col, number)) {
                candidates.push(number);
            }

        }

        return candidates;
    },

    // 最も候補が少ない空きマスを探す
    findBestCell(board) {

        let bestCell = null;
        let bestCandidates = null;

        for (let row = 0; row < 9; row++) {

            for (let col = 0; col < 9; col++) {

                if (board[row][col] !== 0) {
                    continue;
                }

                const candidates = this.getCandidates(
                    board,
                    row,
                    col
                );

                if (candidates.length === 0) {

                    return {
                        row,
                        col,
                        candidates: []
                    };

                }

                if (
                    bestCandidates === null ||
                    candidates.length < bestCandidates.length
                ) {

                    bestCell = { row, col };
                    bestCandidates = candidates;

                }

                if (candidates.length === 1) {

                    return {
                        ...bestCell,
                        candidates: bestCandidates
                    };

                }

            }

        }

        if (bestCell === null) {
            return null;
        }

        return {
            ...bestCell,
            candidates: bestCandidates
        };
    },

    // 数独を解く
    solve(board, randomize = false) {

        const cell = this.findBestCell(board);

        // 空きマスがなければ完成
        if (cell === null) {
            return true;
        }

        if (cell.candidates.length === 0) {
            return false;
        }

        let candidates = cell.candidates;

        if (randomize) {
            candidates = this.shuffle(candidates);
        }

        for (const number of candidates) {

            board[cell.row][cell.col] = number;

            if (this.solve(board, randomize)) {
                return true;
            }

            board[cell.row][cell.col] = 0;

        }

        return false;
    },

    // 解答数を数える
    // limitを超えたら探索を終了
    countSolutions(board, limit = 2) {

        const cell = this.findBestCell(board);

        if (cell === null) {
            return 1;
        }

        if (cell.candidates.length === 0) {
            return 0;
        }

        let count = 0;

        for (const number of cell.candidates) {

            board[cell.row][cell.col] = number;

            count += this.countSolutions(board, limit);

            board[cell.row][cell.col] = 0;

            if (count >= limit) {
                return count;
            }

        }

        return count;
    },

    // 完成した数独を生成
    createSolution() {

        const board = Array.from(
            { length: 9 },
            () => Array(9).fill(0)
        );

        this.solve(board, true);

        return board;
    },

    // 一意解の数独問題を生成
    createPuzzle() {

        // 完成した盤面を作る
        const solution = this.createSolution();

        // 問題用の盤面
        const puzzle = this.copyBoard(solution);

        // 消すマスの順番をランダムにする
        const positions = this.shuffle(
            Array.from({ length: 81 }, (_, i) => i)
        );

        // 目標のヒント数
        const targetClues = 36;

        let clues = 81;

        for (const position of positions) {

            if (clues <= targetClues) {
                break;
            }

            const row = Math.floor(position / 9);
            const col = position % 9;

            const backup = puzzle[row][col];

            // 一時的に数字を消す
            puzzle[row][col] = 0;

            // 解答が一つだけか確認
            const testBoard = this.copyBoard(puzzle);

            const solutions = this.countSolutions(
                testBoard,
                2
            );

            if (solutions !== 1) {

                // 一意解でなくなる場合は戻す
                puzzle[row][col] = backup;

            } else {

                clues--;

            }

        }

        return {
            puzzle,
            solution
        };
    }

};
