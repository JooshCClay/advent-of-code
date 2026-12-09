console.clear();

const INPUT = document.querySelector("pre").innerText.trim().split("\n");

const BASE_COSTS = {
    "|": 2,
    "-": 3,
    F: 5,
    "7": 7,
    L: 11,
    J: 13,
};

const BOARD = [];

const positionQueue = [];
for (let rowIndex = 0; rowIndex < INPUT.length; rowIndex++) {
    const boardRow = [];
    BOARD.push(boardRow);
    const row = INPUT[rowIndex];
    for (let colIndex = 0; colIndex < row.length; colIndex++) {
        const char = row[colIndex];
        if (char === ".") positionQueue.push([rowIndex, colIndex]);
        boardRow.push(char);
    }
}

while (positionQueue.length > 0) {
    const [rowIndex, colIndex] = positionQueue.shift();
    const boardRow = BOARD[rowIndex];
    if (boardRow[colIndex] === ".") {
        let nChar = rowIndex - 1 >= 0 ? BOARD[rowIndex - 1][colIndex] : "#";
        let sChar = rowIndex + 1 < BOARD.length ? BOARD[rowIndex + 1][colIndex] : "#";
        let wChar = colIndex - 1 >= 0 ? boardRow[colIndex - 1] : "#";
        let eChar = colIndex + 1 < boardRow.length ? boardRow[colIndex + 1] : "#";
        let nwChar = rowIndex - 1 >= 0 && colIndex - 1 >= 0 ? BOARD[rowIndex - 1][colIndex - 1] : "#";
        let neChar = rowIndex - 1 >= 0 && colIndex + 1 < BOARD[rowIndex - 1].length ? BOARD[rowIndex - 1][colIndex + 1] : "#";
        let swChar = rowIndex + 1 < BOARD.length && colIndex - 1 >= 0 ? BOARD[rowIndex + 1][colIndex - 1] : "#";
        let seChar = rowIndex + 1 < BOARD.length && colIndex < BOARD[rowIndex + 1].length ? BOARD[rowIndex + 1][colIndex + 1] : "#";

        const possibilities = new Set(["|", "-", "F", "7", "L", "J"]); // I'm assuming we can't add obstructions...
        switch (nChar) {
            case "#":
            case "-":
            case "L":
            case "J":
                possibilities.delete("|");
                possibilities.delete("L");
                possibilities.delete("J");
                break;
            case "|":
            case "F":
            case "7":
                possibilities.delete("-");
                possibilities.delete("F");
                possibilities.delete("7");
                break;
        }
        switch (sChar) {
            case "#":
            case "-":
            case "F":
            case "7":
                possibilities.delete("|");
                possibilities.delete("F");
                possibilities.delete("7");
                break;
            case "|":
            case "L":
            case "J":
                possibilities.delete("-");
                possibilities.delete("L");
                possibilities.delete("J");
                break;
        }
        switch (wChar) {
            case "#":
            case "|":
            case "7":
            case "J":
                possibilities.delete("-");
                possibilities.delete("7");
                possibilities.delete("J");
                break;
            case "-":
            case "F":
            case "L":
                possibilities.delete("|");
                possibilities.delete("F");
                possibilities.delete("L");
                break;
        }
        switch (eChar) {
            case "#":
            case "|":
            case "F":
            case "L":
                possibilities.delete("-");
                possibilities.delete("F");
                possibilities.delete("L");
                break;
            case "-":
            case "7":
            case "J":
                possibilities.delete("|");
                possibilities.delete("7");
                possibilities.delete("J");
                break;
        }

        if (possibilities.size <= 1) {
            let char = "#";
            for (const possibility of possibilities) {
                char = possibility;
            }
            if (char === "#") {
                console.error(`Possible error: Filling in "#" for position (${rowIndex},${colIndex})!`);
            }
            boardRow[colIndex] = char;

            if (nChar === ".") positionQueue.push([rowIndex - 1, colIndex]);
            if (sChar === ".") positionQueue.push([rowIndex + 1, colIndex]);
            if (wChar === ".") positionQueue.push([rowIndex, colIndex - 1]);
            if (eChar === ".") positionQueue.push([rowIndex, colIndex + 1]);
        }
    }
}

let totalCost = 0;
for (let rowIndex = 0; rowIndex < BOARD.length; rowIndex++) {
    const boardRow = BOARD[rowIndex];
    for (let colIndex = 0; colIndex < boardRow.length; colIndex++) {
        const boardChar = boardRow[colIndex];
        if (boardChar in BASE_COSTS) { // Initially misunderstood to only count new paths.
            totalCost += BASE_COSTS[boardChar] * (1 + rowIndex + 1000*colIndex);
        }
    }
}
console.log("Part 1 answer:", totalCost);



const QUANTUM_BOARD = [];
for (let rowIndex = 0; rowIndex < INPUT.length; rowIndex++) {
    const boardRow = BOARD[rowIndex];
    const qBoardRow = [];
    QUANTUM_BOARD.push(qBoardRow);
    for (let colIndex = 0; colIndex < boardRow.length; colIndex++) {
        const boardChar = boardRow[colIndex];
        qBoardRow.push(boardChar === "." ? new Set(["|", "-", "F", "7", "L", "J"]) : new Set(boardChar === "#" ? [] : [boardChar]));
    }
}

const CONNECTS_DOWN = new Set(["|", "F", "7"]);
const CONNECTS_UP = new Set(["|", "L", "J"]);
const CONNECTS_RIGHT = new Set(["-", "F", "L"]);
const CONNECTS_LEFT = new Set(["-", "7", "J"]);

for (let rowIndex = 0; rowIndex < INPUT.length; rowIndex++) {
    const boardRow = INPUT[rowIndex];
    for (let colIndex = 0; colIndex < boardRow.length; colIndex++) {
        const boardChar = boardRow[colIndex];
        if (boardChar === ".") positionQueue.push([rowIndex, colIndex]);
    }
}

const debugSet = null; QUANTUM_BOARD[2][1];

// TODO - Still need to derive information from the fact given in Part 2...

let iterationAllowance = 10000;
while (positionQueue.length > 0) {
    if (iterationAllowance-- <= 0) {
        debugger;
        console.error("Infinite loop, it seems...");
        break;
    }

    const [rowIndex, colIndex] = positionQueue.shift();
    const boardRow = BOARD[rowIndex];
    const qBoardRow = QUANTUM_BOARD[rowIndex];
    if (rowIndex >= 0 && rowIndex < BOARD.length && colIndex >= 0 && colIndex < boardRow.length && boardRow[colIndex] === ".") {
        const nCharSet = rowIndex - 1 >= 0 ? QUANTUM_BOARD[rowIndex - 1][colIndex] : new Set();
        const nCharSetSize = nCharSet.size;
        const sCharSet = rowIndex + 1 < QUANTUM_BOARD.length ? QUANTUM_BOARD[rowIndex + 1][colIndex] : new Set();
        const sCharSetSize = sCharSet.size;
        const wCharSet = colIndex - 1 >= 0 ? qBoardRow[colIndex - 1] : new Set();
        const wCharSetSize = wCharSet.size;
        const eCharSet = colIndex + 1 < qBoardRow.length ? qBoardRow[colIndex + 1] : new Set();
        const eCharSetSize = eCharSet.size;

        // const nwCharSet = rowIndex - 1 >= 0 && colIndex - 1 >= 0 ? QUANTUM_BOARD[rowIndex - 1][colIndex - 1] : new Set();
        // const neCharSet = rowIndex - 1 >= 0 && colIndex + 1 < QUANTUM_BOARD[rowIndex - 1].length ? QUANTUM_BOARD[rowIndex - 1][colIndex + 1] : new Set();
        // const swCharSet = rowIndex + 1 < QUANTUM_BOARD.length && colIndex - 1 >= 0 ? QUANTUM_BOARD[rowIndex + 1][colIndex - 1] : new Set();
        // const seCharSet = rowIndex + 1 < QUANTUM_BOARD.length && colIndex < QUANTUM_BOARD[rowIndex + 1].length ? QUANTUM_BOARD[rowIndex + 1][colIndex + 1] : new Set();

        const possibilities = qBoardRow[colIndex];

        if (possibilities === debugSet || nCharSet === debugSet || sCharSet === debugSet || wCharSet === debugSet || eCharSet === debugSet) debugger;

        // If a neighbor can only connect in a direction, this can only connect back.
        if (nCharSetSize > 0 && nCharSet.difference(CONNECTS_DOWN).size === 0) {
            for (const impossibility of possibilities.difference(CONNECTS_UP)) {
                possibilities.delete(impossibility);
            }
        }
        if (sCharSetSize > 0 && sCharSet.difference(CONNECTS_UP).size === 0) {
            for (const impossibility of possibilities.difference(CONNECTS_DOWN)) {
                possibilities.delete(impossibility);
            }
        }
        if (wCharSetSize > 0 && wCharSet.difference(CONNECTS_RIGHT).size === 0) {
            for (const impossibility of possibilities.difference(CONNECTS_LEFT)) {
                possibilities.delete(impossibility);
            }
        }
        if (eCharSetSize > 0 && eCharSet.difference(CONNECTS_LEFT).size === 0) {
            for (const impossibility of possibilities.difference(CONNECTS_RIGHT)) {
                possibilities.delete(impossibility);
            }
        }

        // If a neighbor CAN'T connect to this, this can't connect back.
        if (CONNECTS_DOWN.difference(nCharSet).size === CONNECTS_DOWN.size) {
            for (const impossibility of CONNECTS_UP) {
                possibilities.delete(impossibility);
            }
        }
        if (CONNECTS_UP.difference(sCharSet).size === CONNECTS_UP.size) {
            for (const impossibility of CONNECTS_DOWN) {
                possibilities.delete(impossibility);
            }
        }
        if (CONNECTS_RIGHT.difference(wCharSet).size === CONNECTS_RIGHT.size) {
            for (const impossibility of CONNECTS_LEFT) {
                possibilities.delete(impossibility);
            }
        }
        if (CONNECTS_LEFT.difference(eCharSet).size === CONNECTS_LEFT.size) {
            for (const impossibility of CONNECTS_RIGHT) {
                possibilities.delete(impossibility);
            }
        }
        
        // If this can only connect in a direction, that neighbor can only connect back.
        if (possibilities.difference(CONNECTS_UP).size === 0) {
            for (const impossibility of nCharSet.difference(CONNECTS_DOWN)) {
                nCharSet.delete(impossibility);
            }
        }
        if (possibilities.difference(CONNECTS_DOWN).size === 0) {
            for (const impossibility of sCharSet.difference(CONNECTS_UP)) {
                sCharSet.delete(impossibility);
            }
        }
        if (possibilities.difference(CONNECTS_LEFT).size === 0) {
            for (const impossibility of wCharSet.difference(CONNECTS_RIGHT)) {
                wCharSet.delete(impossibility);
            }
        }
        if (possibilities.difference(CONNECTS_RIGHT).size === 0) {
            for (const impossibility of eCharSet.difference(CONNECTS_LEFT)) {
                eCharSet.delete(impossibility);
            }
        }

        // If this CAN'T connect to a neighbor, the neighbor can't connect back.
        if (CONNECTS_UP.difference(possibilities).size === CONNECTS_UP.size) {
            for (const impossibility of CONNECTS_DOWN) {
                nCharSet.delete(impossibility);
            }
        }
        if (CONNECTS_DOWN.difference(possibilities).size === CONNECTS_DOWN.size) {
            for (const impossibility of CONNECTS_UP) {
                sCharSet.delete(impossibility);
            }
        }
        if (CONNECTS_LEFT.difference(possibilities).size === CONNECTS_LEFT.size) {
            for (const impossibility of CONNECTS_RIGHT) {
                wCharSet.delete(impossibility);
            }
        }
        if (CONNECTS_RIGHT.difference(possibilities).size === CONNECTS_RIGHT.size) {
            for (const impossibility of CONNECTS_LEFT) {
                eCharSet.delete(impossibility);
            }
        }

        if (possibilities.size <= 1) {
            let char = "#";
            for (const possibility of possibilities) {
                char = possibility;
            }
            if (char === "#") {
                console.error(`Possible error: Filling in "#" for position (${rowIndex},${colIndex})!`);
            }
            boardRow[colIndex] = char;

            positionQueue.push([rowIndex - 1, colIndex]);
            positionQueue.push([rowIndex + 1, colIndex]);
            positionQueue.push([rowIndex, colIndex - 1]);
            positionQueue.push([rowIndex, colIndex + 1]);
        } else {
            if (nCharSet.size !== nCharSetSize) positionQueue.push([rowIndex - 1, colIndex]);
            if (sCharSet.size !== sCharSetSize) positionQueue.push([rowIndex + 1, colIndex]);
            if (wCharSet.size !== wCharSetSize) positionQueue.push([rowIndex, colIndex - 1]);
            if (eCharSet.size !== eCharSetSize) positionQueue.push([rowIndex, colIndex - 1]);
        }
    }
}

totalCost = 0;
for (let rowIndex = 0; rowIndex < BOARD.length; rowIndex++) {
    const boardRow = BOARD[rowIndex];
    for (let colIndex = 0; colIndex < boardRow.length; colIndex++) {
        const boardChar = boardRow[colIndex];
        if (boardChar in BASE_COSTS) {
            totalCost += BASE_COSTS[boardChar] * (1 + rowIndex + 1000*colIndex);
        } else if (boardChar === ".") {
            console.warn(`Position (${rowIndex},${colIndex}) is still unsolved!`);
        }
    }
}
console.log("Part 2 answer:", totalCost);

console.log(BOARD);
