

const game = new MancalaGame();
const cpu = new MancalaCPU();

// HTML要素の取得
const cpuHoles = document.getElementById("cpuHoles");
const playerHoles = document.getElementById("playerHoles");

const cpuGoal = document.getElementById("cpuGoal");
const playerGoal = document.getElementById("playerGoal");

const cpuScore = document.getElementById("cpuScore");
const playerScore = document.getElementById("playerScore");

const gameStatus = document.getElementById("gameStatus");
const message = document.getElementById("message");

const newGameButton =
    document.getElementById("newGameButton");

// HTML要素の存在確認
const requiredElements = [
    cpuHoles,
    playerHoles,
    cpuGoal,
    playerGoal,
    cpuScore,
    playerScore,
    gameStatus,
    message,
    newGameButton
];

if (requiredElements.some(element => element === null)) {

    throw new Error(
        "HTML要素が見つかりません。index.htmlのIDを確認してください。"
    );
}

let cpuThinking = false;


// 盤面の描画
function renderBoard() {

    cpuHoles.innerHTML = "";
    playerHoles.innerHTML = "";

    // CPU側（左から12、11、10、9、8、7）
    for (let i = 12; i >= 7; i--) {

        const button = document.createElement("button");

        button.className = "hole";
        button.textContent = game.board[i];

        button.disabled = true;

        button.title = "CPUの穴";

        cpuHoles.appendChild(button);
    }

    // プレイヤー側（左から0、1、2、3、4、5）
    for (let i = 0; i <= 5; i++) {

        const button = document.createElement("button");

        button.className = "hole player-hole";
        button.textContent = game.board[i];

        button.disabled =
            game.currentTurn !== "player" ||
            game.gameOver ||
            cpuThinking ||
            game.board[i] === 0;

        button.title = "穴 " + (i + 1);

        button.addEventListener("click", () => {
            playerMove(i);
        });

        playerHoles.appendChild(button);
    }

    // ゴール表示
    cpuGoal.textContent = game.board[13];
    playerGoal.textContent = game.board[6];

    // 得点表示
    cpuScore.textContent = game.board[13];
    playerScore.textContent = game.board[6];
}

// プレイヤーの行動
function playerMove(position) {

    if (
        game.gameOver ||
        game.currentTurn !== "player" ||
        cpuThinking
    ) {
        return;
    }

    const result = game.makeMove(position, "player");

    if (!result.valid) {
        return;
    }

    renderBoard();

    // ゲーム終了
    if (game.gameOver) {

        finishGame();
        return;
    }

    // 石を獲得した場合
    if (result.captured) {

        message.textContent = "石を獲得しました！";
    }

    // 連続手番
    if (result.extraTurn) {

        gameStatus.textContent = "あなたの連続ターン";
        message.textContent = "もう一度穴を選択できます。";

        renderBoard();
        return;
    }

    // CPUの番
    startCPU();
}

// CPUの行動
function startCPU() {

    if (game.gameOver) {
        return;
    }

    cpuThinking = true;

    gameStatus.textContent = "CPUの思考中...";
    message.textContent = "CPUが次の手を考えています。";

    renderBoard();

    // 約600ミリ秒後にCPUが行動
    setTimeout(() => {

        if (game.gameOver) {
            cpuThinking = false;
            return;
        }

        const position = cpu.chooseMove(game);

        if (position === -1) {
            cpuThinking = false;
            return;
        }

        const result = game.makeMove(position, "cpu");

        if (!result.valid) {
            cpuThinking = false;
            renderBoard();
            return;
        }

        cpuThinking = false;

        renderBoard();

        // ゲーム終了
        if (game.gameOver) {

            finishGame();
            return;
        }

        // CPUの連続手番
        if (result.extraTurn) {

            gameStatus.textContent = "CPUの連続ターン";
            message.textContent = "CPUがもう一度行動します。";

            startCPU();
            return;
        }

        // プレイヤーの番
        gameStatus.textContent = "あなたの番です";
        message.textContent = "穴を選択してください。";

        renderBoard();

    }, 600);
}

// ゲーム終了
function finishGame() {

    cpuThinking = false;

    const winner = game.getWinner();

    if (winner === "player") {

        gameStatus.textContent = "あなたの勝利！";
        message.textContent = "おめでとうございます！";
    }

    else if (winner === "cpu") {

        gameStatus.textContent = "CPUの勝利！";
        message.textContent = "CPUに負けました。";
    }

    else {

        gameStatus.textContent = "引き分け！";
        message.textContent = "両者同じ得点です。";
    }

    renderBoard();
}

// 新しいゲーム
function newGame() {

    game.initialize();

    cpuThinking = false;

    gameStatus.textContent = "あなたの番です";
    message.textContent = "穴を選択してください。";

    renderBoard();
}

// イベント登録
if(newGameButton !== null){
    newGameButton.addEventListener("click", newGame);
} else{
    console.error("新しいゲームボタンが見つかりません。");
}

// 初期表示
renderBoard();
