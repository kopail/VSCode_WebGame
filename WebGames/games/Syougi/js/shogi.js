
class Shogi {
    static EMPTY = null;

    static PIECES = {
        K: "王",
        R: "飛",
        B: "角",
        G: "金",
        S: "銀",
        N: "桂",
        L: "香",
        P: "歩"
    };

    static NAMES = {
        K: "王将",
        R: "飛車",
        B: "角",
        G: "金",
        S: "銀",
        N: "桂馬",
        L: "香車",
        P: "歩兵"
    };

    static PROMOTED = {
        R: "龍",
        B: "馬",
        S: "全",
        N: "圭",
        L: "杏",
        P: "と"
    };

    static PROMOTABLE = ["R", "B", "S", "N", "L", "P"];

    static createPiece(type, owner, promoted = false) {
        return {
            type: type,
            owner: owner,
            promoted: promoted
        };
    }

    static getPieceName(piece) {
        if (!piece) return "";

        if (piece.promoted && this.PROMOTED[piece.type]) {
            return this.PROMOTED[piece.type];
        }

        return this.PIECES[piece.type];
    }

    static initialBoard() {
        const board = Array.from(
            { length: 9 },
            () => Array(9).fill(null)
        );

        const back = ["L", "N", "S", "G", "K", "G", "S", "N", "L"];

        for (let x = 0; x < 9; x++) {
            board[0][x] = this.createPiece(back[x], 2);
            board[2][x] = this.createPiece("P", 2);

            board[6][x] = this.createPiece("P", 1);
            board[8][x] = this.createPiece(back[x], 1);
        }

        board[1][1] = this.createPiece("R", 2);
        board[1][7] = this.createPiece("B", 2);

        board[7][1] = this.createPiece("B", 1);
        board[7][7] = this.createPiece("R", 1);

        return board;
    }

    static initialHands() {
        return {
            1: {},
            2: {}
        };
    }

    static cloneBoard(board) {
        return board.map(row =>
            row.map(piece =>
                piece ? { ...piece } : null
            )
        );
    }

    static cloneHands(hands) {
        return {
            1: { ...hands[1] },
            2: { ...hands[2] }
        };
    }

    static inBounds(x, y) {
        return x >= 0 && x < 9 && y >= 0 && y < 9;
    }

    static getDirections(piece) {
        const f = piece.owner === 1 ? -1 : 1;
        const gold = [
            [0, f], [-1, f], [1, f],
            [-1, 0], [1, 0], [0, -f]
        ];

        if (piece.promoted && ["S", "N", "L", "P"].includes(piece.type)) {
            return { steps: gold, slides: [] };
        }

        switch (piece.type) {
            case "K":
                return {
                    steps: [
                        [-1,-1],[0,-1],[1,-1],
                        [-1,0],[1,0],
                        [-1,1],[0,1],[1,1]
                    ],
                    slides: []
                };

            case "G":
                return { steps: gold, slides: [] };

            case "S":
                return {
                    steps: [[0,f],[-1,f],[1,f],[-1,-f],[1,-f]],
                    slides: []
                };

            case "N":
                return {
                    steps: [[-1,2*f],[1,2*f]],
                    slides: []
                };

            case "L":
                return { steps: [], slides: [[0,f]] };

            case "P":
                return { steps: [[0,f]], slides: [] };

            case "R":
                return {
                    steps: piece.promoted
                        ? [[0,-1],[0,1],[-1,0],[1,0]]
                        : [],
                    slides: [[0,-1],[0,1],[-1,0],[1,0]]
                };

            case "B":
                return {
                    steps: piece.promoted
                        ? [[-1,-1],[1,-1],[-1,1],[1,1]]
                        : [],
                    slides: [[-1,-1],[1,-1],[-1,1],[1,1]]
                };
        }

        return { steps: [], slides: [] };
    }

    static canPromote(piece, fromY, toY) {
        if (!Shogi.PROMOTABLE.includes(piece.type) || piece.promoted) {
            return false;
        }

        return piece.owner === 1
            ? fromY <= 2 || toY <= 2
            : fromY >= 6 || toY >= 6;
    }

    static mustPromote(piece, toY) {
        if (piece.promoted) return false;

        if (piece.type === "P" || piece.type === "L") {
            return piece.owner === 1 ? toY === 0 : toY === 8;
        }

        if (piece.type === "N") {
            return piece.owner === 1 ? toY <= 1 : toY >= 7;
        }

        return false;
    }
}
