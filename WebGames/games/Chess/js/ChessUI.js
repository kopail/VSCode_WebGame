
const ChessUI = {

    selected: -1,
    legalMoves: [],
    promotionCallback: null,
    elements: {},

    initialize() {
        this.elements = {
            board: document.getElementById("chessBoard"),
            turn: document.getElementById("turnText"),
            status: document.getElementById("statusText"),
            history: document.getElementById("historyList"),
            promotion: document.getElementById("promotionArea"),
            undo: document.getElementById("undoButton"),
            restart: document.getElementById("restartButton")
        };

        if (!this.elements.board) {
            console.error("chessBoard が見つかりません。HTMLのIDを確認してください。");
            return;
        }

        // 盤面クリック
        this.elements.board.addEventListener("click", e => {
            const square = e.target.closest(".square");

            if (!square) return;

            const index = Number(square.dataset.index);

            if (!Number.isInteger(index)) return;

            ChessMain.handleClick(index);
        });

        if (this.elements.restart) {
            this.elements.restart.addEventListener(
                "click",
                () => ChessMain.restart()
            );
        }

        if (this.elements.undo) {
            this.elements.undo.addEventListener(
                "click",
                () => ChessMain.undo()
            );
        }

        document.querySelectorAll(
            "#promotionArea button"
        ).forEach(button => {
            button.addEventListener("click", () => {
                const piece = button.dataset.piece;

                if (this.promotionCallback) {
                    const callback = this.promotionCallback;

                    this.promotionCallback = null;
                    this.hidePromotion();

                    callback(piece);
                }
            });
        });

        this.hidePromotion();
    },

    render(s) {
        const board = this.elements.board;

        if (!board || !s) return;

        let html = "";

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const index = row * 16 + col;
                const piece = s.board[index];
                const glyph = ChessRules.glyph[piece];

                const hasPiece =
                    piece !== "." &&
                    glyph !== undefined;

                const isLight = (row + col) % 2 === 0;

                let className = "square ";
                className += isLight ? "light" : "dark";

                if (this.selected === index) {
                    className += " selected";
                }

                const canMove = this.legalMoves.some(
                    move => move.to === index
                );

                if (canMove) {
                    if (!hasPiece) {
                        className += " legal-target";
                    } else if (ChessRules.side(piece) === -s.turn) {
                        className += " capture-target";
                    }
                }

                let pieceHTML = "";

                if (hasPiece) {
                    const pieceClass =
                        ChessRules.side(piece) === 1
                            ? "white-piece"
                            : "black-piece";

                    pieceHTML =
                        `<span class="piece ${pieceClass}">${glyph}</span>`;
                }

                html += `
                    <button
                        type="button"
                        class="${className}"
                        data-index="${index}"
                        aria-label="${ChessRules.square(index)}"
                    >${pieceHTML}</button>
                `;
            }
        }

        board.innerHTML = html;
    },

    clearSelection() {
        this.selected = -1;
        this.legalMoves = [];
    },

    showTurn(s) {
        if (!this.elements.turn) return;

        this.elements.turn.textContent =
            s.turn === 1
                ? "あなたのターン（白）"
                : "CPUのターン（黒）";
    },

    showStatus(message) {
        if (!this.elements.status) return;

        this.elements.status.textContent = message;
    },

    showHistory(moves) {
        const history = this.elements.history;

        if (!history) return;

        history.innerHTML = "";

        moves.forEach((move, index) => {
            const li = document.createElement("li");

            const moveNumber = Math.floor(index / 2) + 1;

            li.textContent =
                `${moveNumber}. ${move.color}: ${move.notation}`;

            history.appendChild(li);
        });
    },

    showPromotion(callback) {
        this.promotionCallback = callback;

        if (this.elements.promotion) {
            this.elements.promotion.style.display = "block";
        }
    },

    hidePromotion() {
        if (this.elements.promotion) {
            this.elements.promotion.style.display = "none";
        }
    }

};
