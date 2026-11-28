
class ShogiUI {
    constructor(board, onCellClick, onHandClick) {
        this.game = board;
        this.onCellClick = onCellClick;
        this.onHandClick = onHandClick;

        this.boardElement = document.getElementById("board");
        this.playerHand = document.getElementById("playerHand");
        this.cpuHand = document.getElementById("cpuHand");

        this.selected = null;
        this.legalMoves = [];
    }

    setSelection(selection, moves) {
        this.selected = selection;
        this.legalMoves = moves || [];
        this.render();
    }

    clearSelection() {
        this.selected = null;
        this.legalMoves = [];
        this.render();
    }

    render() {
        this.renderBoard();
        this.renderHands();
    }

    renderBoard() {
        this.boardElement.innerHTML = "";

        for (let y = 0; y < 9; y++) {
            for (let x = 0; x < 9; x++) {
                const cell = document.createElement("div");
                cell.className = "cell";
                cell.dataset.x = x;
                cell.dataset.y = y;

                const piece = this.game.getPiece(x, y);

                if (piece) {
                    const span = document.createElement("span");
                    span.className = "piece";

                    if (piece.owner === 2) {
                        span.classList.add("enemy");
                    }

                    if (piece.promoted) {
                        span.classList.add("promoted");
                    }

                    span.textContent = Shogi.getPieceName(piece);
                    cell.appendChild(span);
                }

                if (this.selected &&
                    !this.selected.drop &&
                    this.selected.x === x &&
                    this.selected.y === y) {
                    cell.classList.add("selected");
                }

                if (this.legalMoves.some(
                    move => move.x === x && move.y === y
                )) {
                    cell.classList.add("legal");
                }

                if (this.game.lastMove &&
                    this.game.lastMove.x === x &&
                    this.game.lastMove.y === y) {
                    cell.classList.add("last-move");
                }

                cell.addEventListener("click", () => {
                    this.onCellClick(x, y);
                });

                this.boardElement.appendChild(cell);
            }
        }
    }

    renderHands() {
        this.renderHand(this.playerHand, 1);
        this.renderHand(this.cpuHand, 2);
    }

    renderHand(element, owner) {
        element.innerHTML = "";

        const hands = this.game.hands[owner];

        for (const type of Object.keys(hands)) {
            const count = hands[type];

            if (!count || count <= 0) continue;

            const button = document.createElement("button");
            button.className = "hand-piece";
            button.textContent =
                Shogi.PIECES[type] + " × " + count;

            if (this.selected &&
                this.selected.drop &&
                this.selected.type === type &&
                owner === 1) {
                button.classList.add("selected");
            }

            button.addEventListener("click", () => {
                this.onHandClick(type);
            });

            element.appendChild(button);
        }

        if (element.children.length === 0) {
            element.textContent = "なし";
        }
    }
}