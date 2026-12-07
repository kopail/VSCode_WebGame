
const LightsBoard = {

    SIZE: 5,

    cells: [],

    // 盤面を初期化
    initialize() {

        this.cells = [];

        for (let i = 0; i < this.SIZE * this.SIZE; i++) {
            this.cells.push(false);
        }

    },

    // 指定された場所のライトを反転
    toggle(index) {

        const row = Math.floor(index / this.SIZE);
        const col = index % this.SIZE;

        const positions = [
            [row, col],
            [row - 1, col],
            [row + 1, col],
            [row, col - 1],
            [row, col + 1]
        ];

        positions.forEach(([r, c]) => {

            if (
                r >= 0 &&
                r < this.SIZE &&
                c >= 0 &&
                c < this.SIZE
            ) {

                const target = r * this.SIZE + c;

                this.cells[target] = !this.cells[target];

            }

        });

    },

    // 点灯しているライトの数
    getLightCount() {

        return this.cells.filter(cell => cell).length;

    },

    // 全消灯しているか確認
    isClear() {

        return this.getLightCount() === 0;

    },

    // ランダムな問題を生成
    createRandomPuzzle() {

        this.initialize();

        // 解答可能な盤面を作るため、
        // 消灯状態からランダムに操作する
        const count = 15 + Math.floor(Math.random() * 16);

        for (let i = 0; i < count; i++) {

            const index = Math.floor(
                Math.random() * this.cells.length
            );

            this.toggle(index);

        }

        // 最初からクリア状態になることを防止
        if (this.isClear()) {
            this.toggle(Math.floor(Math.random() * 25));
        }

    }

};