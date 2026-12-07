const GameConfig = {

    difficulties: {

        beginner: {
            rows: 9,
            cols: 9,
            mines: 10
        },

        intermediate: {
            rows: 16,
            cols: 16,
            mines: 40
        },

        advanced: {
            rows: 16,
            cols: 30,
            mines: 99
        }

    },

    // 周囲8方向
    directions: [

        [-1, -1],
        [-1, 0],
        [-1, 1],

        [0, -1],
        [0, 1],

        [1, -1],
        [1, 0],
        [1, 1]

    ]

};