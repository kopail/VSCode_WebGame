
const ChessRules = {

    directions: {
        n: [-33, -31, -18, -14, 14, 18, 31, 33],
        b: [-17, -15, 15, 17],
        r: [-16, -1, 1, 16],
        q: [-17, -15, 15, 17, -16, -1, 1, 16],
        k: [-17, -16, -15, -1, 1, 15, 16, 17]
    },

    glyph: {
        K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
        k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟"
    },

    on(i) {
        return i >= 0 && i < 128 && !(i & 0x88);
    },

    side(p) {
        if (!p || p === ".") return 0;
        return p === p.toUpperCase() ? 1 : -1;
    },

    square(i) {
        return "abcdefgh"[i & 7] + (8 - (i >> 4));
    },

    index(s) {
        return (8 - Number(s[1])) * 16 + "abcdefgh".indexOf(s[0]);
    },

    createInitial() {
        const board = Array(128).fill(".");

        const rows = [
            "rnbqkbnr",
            "pppppppp",
            "........",
            "........",
            "........",
            "........",
            "PPPPPPPP",
            "RNBQKBNR"
        ];

        rows.forEach((row, r) => {
            for (let c = 0; c < 8; c++) {
                board[r * 16 + c] = row[c];
            }
        });

        return {
            board: board,
            turn: 1,
            castling: 15,
            ep: -1,
            halfmove: 0,
            fullmove: 1
        };
    },

    clone(s) {
        return {
            board: s.board.slice(),
            turn: s.turn,
            castling: s.castling,
            ep: s.ep,
            halfmove: s.halfmove,
            fullmove: s.fullmove
        };
    },

    findKing(s, color) {
        return s.board.indexOf(color === 1 ? "K" : "k");
    },

    isAttacked(s, target, byColor) {
        if (target < 0) return false;

        const b = s.board;

        for (let f = 0; f < 128; f++) {
            if (!this.on(f)) continue;

            const piece = b[f];
            if (this.side(piece) !== byColor) continue;

            const p = piece.toLowerCase();

            if (p === "p") {
                const d = -16 * byColor;

                if (target === f + d - 1 || target === f + d + 1) {
                    return true;
                }

                continue;
            }

            const dirs = this.directions[p];

            for (const d of dirs) {
                for (let t = f + d; this.on(t); t += d) {
                    if (t === target) return true;

                    if (b[t] !== "." || p === "n" || p === "k") {
                        break;
                    }
                }
            }
        }

        return false;
    },

    isCheck(s, color = s.turn) {
        const king = this.findKing(s, color);

        if (king === -1) return false;

        return this.isAttacked(s, king, -color);
    },

    apply(s, move) {
        const n = this.clone(s);
        const b = n.board;

        const f = move.from;
        const t = move.to;

        const piece = b[f];
        const captured = b[t];

        b[f] = ".";

        if (move.flag === "ep") {
            b[t + 16 * s.turn] = ".";
        }

        b[t] = move.promotion
            ? (s.turn === 1
                ? move.promotion.toUpperCase()
                : move.promotion)
            : piece;

        if (move.flag === "castle") {
            const rookFrom = t > f ? f + 3 : f - 4;
            const rookTo = t > f ? f + 1 : f - 1;

            b[rookTo] = b[rookFrom];
            b[rookFrom] = ".";
        }

        const rookBits = {
            119: 1,
            112: 2,
            7: 4,
            0: 8
        };

        if (piece === "K") n.castling &= ~3;
        if (piece === "k") n.castling &= ~12;

        if (piece.toLowerCase() === "r") {
            n.castling &= ~(rookBits[f] || 0);
        }

        if (captured.toLowerCase() === "r") {
            n.castling &= ~(rookBits[t] || 0);
        }

        n.ep = -1;

        if (piece.toLowerCase() === "p" && Math.abs(t - f) === 32) {
            n.ep = (f + t) / 2;
        }

        if (
            piece.toLowerCase() === "p" ||
            captured !== "." ||
            move.flag === "ep"
        ) {
            n.halfmove = 0;
        } else {
            n.halfmove++;
        }

        if (s.turn === -1) n.fullmove++;

        n.turn = -s.turn;

        return n;
    },

    pseudo(s) {
        const moves = [];
        const b = s.board;

        const add = (f, t, flag = "") => {
            const piece = b[f].toLowerCase();

            if (
                piece === "p" &&
                ((t >> 4) === 0 || (t >> 4) === 7)
            ) {
                for (const p of ["q", "r", "b", "n"]) {
                    moves.push({
                        from: f,
                        to: t,
                        promotion: p,
                        flag: flag
                    });
                }
            } else {
                moves.push({
                    from: f,
                    to: t,
                    promotion: "",
                    flag: flag
                });
            }
        };

        for (let f = 0; f < 128; f++) {
            if (!this.on(f)) continue;
            if (this.side(b[f]) !== s.turn) continue;

            const p = b[f].toLowerCase();

            if (p === "p") {
                const t = f - 16 * s.turn;

                if (this.on(t) && b[t] === ".") {
                    add(f, t);

                    const u = t - 16 * s.turn;

                    if (
                        (f >> 4) === (s.turn === 1 ? 6 : 1) &&
                        this.on(u) &&
                        b[u] === "."
                    ) {
                        add(f, u);
                    }
                }

                for (const d of [-1, 1]) {
                    const u = t + d;

                    if (!this.on(u)) continue;

                    if (this.side(b[u]) === -s.turn) {
                        add(f, u);
                    } else if (
                        u === s.ep &&
                        b[u] === "." &&
                        b[u + 16 * s.turn] === (s.turn === 1 ? "p" : "P")
                    ) {
                        add(f, u, "ep");
                    }
                }

                continue;
            }

            for (const d of this.directions[p]) {
                for (let t = f + d; this.on(t); t += d) {
                    if (this.side(b[t]) === s.turn) break;

                    // 相手のキングも捕獲可能
                    add(f, t);

                    if (
                        b[t] !== "." ||
                        p === "n" ||
                        p === "k"
                    ) {
                        break;
                    }
                }
            }

            // キャスリング
            if (p === "k") {
                const home = s.turn === 1 ? 116 : 4;
                const rook = s.turn === 1 ? "R" : "r";
                const bits = s.turn === 1 ? [1, 2] : [4, 8];

                if (f === home && !this.isCheck(s)) {
                    if (
                        (s.castling & bits[0]) &&
                        b[f + 3] === rook &&
                        b[f + 1] === "." &&
                        b[f + 2] === "." &&
                        !this.isAttacked(s, f + 1, -s.turn) &&
                        !this.isAttacked(s, f + 2, -s.turn)
                    ) {
                        add(f, f + 2, "castle");
                    }

                    if (
                        (s.castling & bits[1]) &&
                        b[f - 4] === rook &&
                        b[f - 1] === "." &&
                        b[f - 2] === "." &&
                        b[f - 3] === "." &&
                        !this.isAttacked(s, f - 1, -s.turn) &&
                        !this.isAttacked(s, f - 2, -s.turn)
                    ) {
                        add(f, f - 2, "castle");
                    }
                }
            }
        }

        return moves;
    },

    legal(s) {
        // キングが既に取られている場合は移動できない
        if (
            this.findKing(s, 1) === -1 ||
            this.findKing(s, -1) === -1
        ) {
            return [];
        }

        return this.pseudo(s).filter(move => {
            const next = this.apply(s, move);

            // 自分のキングが攻撃されていない手だけ許可
            return !this.isCheck(next, s.turn);
        });
    },

    status(s) {
        const whiteKing = this.findKing(s, 1);
        const blackKing = this.findKing(s, -1);

        if (whiteKing === -1) {
            return {
                done: true,
                text: "あなたのキングが取られました。CPUの勝利です！"
            };
        }

        if (blackKing === -1) {
            return {
                done: true,
                text: "CPUのキングを取りました！あなたの勝利です！"
            };
        }

        const moves = this.legal(s);

        if (moves.length === 0) {
            if (this.isCheck(s)) {
                return {
                    done: true,
                    text: s.turn === 1
                        ? "チェックメイト！CPUの勝利です"
                        : "チェックメイト！あなたの勝利です"
                };
            }

            return {
                done: true,
                text: "ステイルメイト！引き分けです"
            };
        }

        if (s.halfmove >= 100) {
            return {
                done: true,
                text: "50手ルールによる引き分けです"
            };
        }

        return {
            done: false,
            text: this.isCheck(s) ? "チェック！" : "対局中"
        };
    },

    notation(s, move) {
        const p = s.board[move.from].toUpperCase();

        if (move.flag === "castle") {
            return move.to > move.from ? "O-O" : "O-O-O";
        }

        const capture =
            s.board[move.to] !== "." ||
            move.flag === "ep";

        let text = p === "P" ? "" : p;

        if (p === "P" && capture) {
            text = this.square(move.from)[0];
        }

        text += capture ? "x" : "";
        text += this.square(move.to);

        if (move.promotion) {
            text += "=" + move.promotion.toUpperCase();
        }

        const next = this.apply(s, move);

        // キング捕獲直後はチェック判定をしない
        if (
            this.findKing(next, 1) !== -1 &&
            this.findKing(next, -1) !== -1 &&
            this.isCheck(next)
        ) {
            text += this.legal(next).length === 0 ? "#" : "+";
        }

        return text;
    }

};
