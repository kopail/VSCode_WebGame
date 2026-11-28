
class ShogiBoard {
    constructor() {
        this.reset();
    }

    reset() {
        this.board = Shogi.initialBoard();
        this.hands = Shogi.initialHands();
        this.turn = 1;
        this.lastMove = null;
        this.gameOver = false;
    }

    isInside(x, y) {
        return Shogi.inBounds(x, y);
    }

    getPiece(x, y) {
        if (!this.isInside(x, y)) return null;
        return this.board[y][x];
    }

    isPathClear(fromX, fromY, toX, toY) {
        const dx = Math.sign(toX - fromX);
        const dy = Math.sign(toY - fromY);

        let x = fromX + dx;
        let y = fromY + dy;

        while (x !== toX || y !== toY) {
            if (this.board[y][x]) return false;
            x += dx;
            y += dy;
        }

        return true;
    }

    getPseudoMoves(x, y) {
        const piece = this.getPiece(x, y);
        if (!piece) return [];

        const directions = Shogi.getDirections(piece);
        const moves = [];

        for (const [dx, dy] of directions.steps) {
            const nx = x + dx;
            const ny = y + dy;

            if (!this.isInside(nx, ny)) continue;

            const target = this.getPiece(nx, ny);

            if (!target || target.owner !== piece.owner) {
                moves.push({ x: nx, y: ny });
            }
        }

        for (const [dx, dy] of directions.slides) {
            let nx = x + dx;
            let ny = y + dy;

            while (this.isInside(nx, ny)) {
                const target = this.getPiece(nx, ny);

                if (target && target.owner === piece.owner) break;

                moves.push({ x: nx, y: ny });

                if (target) break;

                nx += dx;
                ny += dy;
            }
        }

        return moves;
    }

    isInCheck(owner) {
        let king = null;

        for (let y = 0; y < 9; y++) {
            for (let x = 0; x < 9; x++) {
                const piece = this.board[y][x];

                if (piece && piece.owner === owner && piece.type === "K") {
                    king = { x, y };
                }
            }
        }

        if (!king) return true;

        const enemy = owner === 1 ? 2 : 1;

        for (let y = 0; y < 9; y++) {
            for (let x = 0; x < 9; x++) {
                const piece = this.board[y][x];

                if (!piece || piece.owner !== enemy) continue;

                if (this.getPseudoMoves(x, y).some(
                    move => move.x === king.x && move.y === king.y
                )) {
                    return true;
                }
            }
        }

        return false;
    }

    simulateMove(fromX, fromY, toX, toY, promote = false) {
        const copy = new ShogiBoard();
        copy.board = Shogi.cloneBoard(this.board);
        copy.hands = Shogi.cloneHands(this.hands);
        copy.turn = this.turn;

        const piece = copy.board[fromY][fromX];
        const target = copy.board[toY][toX];

        copy.board[toY][toX] = {
            ...piece,
            promoted: piece.promoted || promote
        };

        copy.board[fromY][fromX] = null;

        if (target) {
            copy.hands[piece.owner][target.type] =
                (copy.hands[piece.owner][target.type] || 0) + 1;
        }

        return copy;
    }

    getLegalMoves(x, y) {
        const piece = this.getPiece(x, y);

        if (!piece || piece.owner !== this.turn) return [];

        return this.getPseudoMoves(x, y).filter(move => {
            const copy = this.simulateMove(x, y, move.x, move.y);
            return !copy.isInCheck(piece.owner);
        });
    }

    hasPawnInFile(x, owner) {
        for (let y = 0; y < 9; y++) {
            const piece = this.board[y][x];

            if (piece && piece.owner === owner &&
                piece.type === "P" && !piece.promoted) {
                return true;
            }
        }

        return false;
    }

    canDrop(type, x, y, owner) {
        if (!this.isInside(x, y)) return false;
        if (this.board[y][x]) return false;
        if (!this.hands[owner][type]) return false;

        if (type === "P" && this.hasPawnInFile(x, owner)) {
            return false;
        }

        if (type === "P" || type === "L") {
            if (owner === 1 && y === 0) return false;
            if (owner === 2 && y === 8) return false;
        }

        if (type === "N") {
            if (owner === 1 && y <= 1) return false;
            if (owner === 2 && y >= 7) return false;
        }

        const copy = new ShogiBoard();
        copy.board = Shogi.cloneBoard(this.board);
        copy.hands = Shogi.cloneHands(this.hands);

        copy.board[y][x] = Shogi.createPiece(type, owner);
        copy.hands[owner][type]--;

        return !copy.isInCheck(owner);
    }

    getAllLegalActions(owner) {
        const actions = [];

        for (let y = 0; y < 9; y++) {
            for (let x = 0; x < 9; x++) {
                const piece = this.board[y][x];

                if (!piece || piece.owner !== owner) continue;

                for (const move of this.getLegalMovesForOwner(x, y, owner)) {
                    const promote = Shogi.canPromote(
                        piece, y, move.y
                    );

                    actions.push({
                        fromX: x,
                        fromY: y,
                        toX: move.x,
                        toY: move.y,
                        promote: promote &&
                            Shogi.mustPromote(piece, move.y)
                    });

                    if (promote && !Shogi.mustPromote(piece, move.y)) {
                        actions.push({
                            fromX: x,
                            fromY: y,
                            toX: move.x,
                            toY: move.y,
                            promote: true
                        });
                    }
                }
            }
        }

        for (const type of Object.keys(this.hands[owner])) {
            if (!this.hands[owner][type]) continue;

            for (let y = 0; y < 9; y++) {
                for (let x = 0; x < 9; x++) {
                    if (this.canDrop(type, x, y, owner)) {
                        actions.push({
                            drop: type,
                            toX: x,
                            toY: y
                        });
                    }
                }
            }
        }

        return actions;
    }

    getLegalMovesForOwner(x, y, owner) {
        const piece = this.getPiece(x, y);
        if (!piece || piece.owner !== owner) return [];

        return this.getPseudoMoves(x, y).filter(move => {
            const copy = this.simulateMove(x, y, move.x, move.y);
            return !copy.isInCheck(owner);
        });
    }

    move(fromX, fromY, toX, toY, promote = false) {
        if (this.gameOver) return false;

        const piece = this.getPiece(fromX, fromY);

        if (!piece || piece.owner !== this.turn) return false;

        const legal = this.getLegalMoves(fromX, fromY).some(
            move => move.x === toX && move.y === toY
        );

        if (!legal) return false;

        if (promote && !Shogi.canPromote(piece, fromY, toY)) {
            return false;
        }

        if (Shogi.mustPromote(piece, toY)) {
            promote = true;
        }

        const target = this.board[toY][toX];

        if (target && target.type === "K") {
            this.gameOver = true;
        }

        if (target) {
            this.hands[this.turn][target.type] =
                (this.hands[this.turn][target.type] || 0) + 1;
        }

        this.board[toY][toX] = {
            ...piece,
            promoted: piece.promoted || promote
        };

        this.board[fromY][fromX] = null;

        this.lastMove = { x: toX, y: toY };
        this.turn = this.turn === 1 ? 2 : 1;

        return true;
    }

    drop(type, x, y) {
        if (this.gameOver) return false;
        if (!this.canDrop(type, x, y, this.turn)) return false;

        this.board[y][x] = Shogi.createPiece(type, this.turn);
        this.hands[this.turn][type]--;

        this.lastMove = { x, y };
        this.turn = this.turn === 1 ? 2 : 1;

        return true;
    }

    isCheckmate(owner) {
        return this.isInCheck(owner) &&
            this.getAllLegalActions(owner).length === 0;
    }
}