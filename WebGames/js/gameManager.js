
"use strict";

class GameManager {

    constructor() {

        this.games = {

            shogi: {
                name: "将棋",
                path: "games/Syougi/index.html"
            },

            othello: {
                name: "オセロ",
                path: "games/Othello/index.html"
            },

            mancala: {
                name: "マンカラ",
                path: "games/Mancala/index.html"
            },

            invader: {
                name: "インベーダー",
                path: "games/placeholder.html?game=invader"
            }

        };

    }

    // ゲーム情報を取得
    getGame(gameId) {

        return this.games[gameId] || null;

    }

    // ゲーム一覧を取得
    getAllGames() {

        return this.games;

    }

    // ゲームを起動
    launch(gameId) {

        const game = this.getGame(gameId);

        if (game === null) {

            alert("指定されたゲームが見つかりません。");

            return null;

        }

        return game;

    }

}
