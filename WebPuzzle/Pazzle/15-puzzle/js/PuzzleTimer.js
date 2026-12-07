
const PuzzleTimer = {

    seconds: 0,

    interval: null,

    // タイマー開始
    start() {

        if (this.interval !== null) {
            return;
        }

        this.interval = setInterval(() => {

            this.seconds++;

            PuzzleUI.updateTimer();

        }, 1000);

    },

    // タイマー停止
    stop() {

        if (this.interval !== null) {

            clearInterval(this.interval);

            this.interval = null;

        }

    },

    // リセット
    reset() {

        this.stop();

        this.seconds = 0;

        PuzzleUI.updateTimer();

    },

    // 時間表示
    getTime() {

        const minutes =
            Math.floor(this.seconds / 60);

        const seconds =
            this.seconds % 60;

        return (
            String(minutes).padStart(2, "0") +
            ":" +
            String(seconds).padStart(2, "0")
        );

    }

};