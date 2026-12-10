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
for (let rowIndex = 0; rowIndex < BOARD.length; rowIndex++) {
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

function getPosStr(rowIndex, colIndex) {
    return `${rowIndex},${colIndex}`;
}

const PATH_MAP = new Map();
const PATH_SET = new Set();

function mergePaths(rowIndex, colIndex, pathA, pathB) {
    const mergePos = getPosStr(rowIndex, colIndex);
    if (
        mergePos === pathA.startPos && mergePos === pathB.startPos
        || mergePos === pathA.startPos && mergePos === pathB.endPos
        || mergePos === pathA.endPos && mergePos === pathB.startPos
        || mergePos === pathA.endPos && mergePos === pathB.endPos
    ) {
        PATH_SET.delete(pathB);
        for (const posB of pathB.posSet) {
            pathA.posSet.add(posB);
            PATH_MAP.set(posB, pathA);
        }
        pathB.posSet.clear();
        if (pathA.startPos === pathB.startPos) {
            pathA.startPos = pathB.endPos; // Accidentally wrote these assignments as comparisons at first.
        } else if (pathA.startPos === pathB.endPos) {
            pathA.startPos = pathB.startPos;
        } else if (pathA.endPos === pathB.startPos) {
            pathA.endPos = pathB.endPos;
        } else if (pathA.endPos === pathB.endPos) {
            pathA.endPos = pathB.startPos;
        } else {
            console.error("Merging two paths which somehow don't overlap at the merge position...");
            debugger;
        }

        if (BOARD[rowIndex][colIndex] === ".") positionQueue.push([rowIndex, colIndex]);
        return true;
    } else {
        return false;
    }
}

for (let rowIndex = 0; rowIndex < BOARD.length; rowIndex++) {
    const boardRow = BOARD[rowIndex];
    for (let colIndex = 0; colIndex < boardRow.length; colIndex++) {
        const pos = getPosStr(rowIndex, colIndex);
        const boardChar = boardRow[colIndex];
        let path = PATH_MAP.get(pos);

        // Note that I'm skipping checks that one-step indices are still in bounds, because based on connectivity rules they should always be.
        if (!path && boardChar !== "#") {
            path = { posSet: new Set([pos]), startPos: pos, endPos: pos };
            PATH_MAP.set(pos, path);
            PATH_SET.add(path);
        }

        if (path) {
            if (CONNECTS_UP.has(boardChar)) {
                const nPos = getPosStr(rowIndex - 1, colIndex);
                if (!path.posSet.has(nPos)) {
                    path.posSet.add(nPos);
                    if (pos === path.startPos) {
                        path.startPos = nPos;
                    } else if (pos === path.endPos) {
                        path.endPos = nPos;
                    }
                    const nPath = PATH_MAP.get(nPos);
                    if (nPath) {
                        mergePaths(rowIndex - 1, colIndex, nPath, path);
                        path = nPath;
                    } else {
                        PATH_MAP.set(nPos, path);
                    }
                }
            }
            if (CONNECTS_DOWN.has(boardChar)) {
                const sPos = getPosStr(rowIndex + 1, colIndex);
                if (!path.posSet.has(sPos)) {
                    path.posSet.add(sPos);
                    if (pos === path.startPos) {
                        path.startPos = sPos;
                    } else if (pos === path.endPos) {
                        path.endPos = sPos;
                    }
                    const sPath = PATH_MAP.get(sPos);
                    if (sPath) {
                        mergePaths(rowIndex + 1, colIndex, sPath, path);
                        path = sPath;
                    } else {
                        PATH_MAP.set(sPos, path);
                    }
                }
            }
            if (CONNECTS_LEFT.has(boardChar)) {
                const wPos = getPosStr(rowIndex, colIndex - 1);
                if (!path.posSet.has(wPos)) {
                    path.posSet.add(wPos);
                    if (pos === path.startPos) {
                        path.startPos = wPos;
                    } else if (pos === path.endPos) {
                        path.endPos = wPos;
                    }
                    const wPath = PATH_MAP.get(wPos);
                    if (wPath) {
                        mergePaths(rowIndex, colIndex - 1, wPath, path);
                        path = wPath;
                    } else {
                        PATH_MAP.set(wPos, path);
                    }
                }
            }
            if (CONNECTS_RIGHT.has(boardChar)) {
                const ePos = getPosStr(rowIndex, colIndex + 1);
                if (!path.posSet.has(ePos)) {
                    path.posSet.add(ePos);
                    if (pos === path.startPos) {
                        path.startPos = ePos;
                    } else if (pos === path.endPos) {
                        path.endPos = ePos;
                    }
                    const ePath = PATH_MAP.get(ePos);
                    if (ePath) {
                        mergePaths(rowIndex, colIndex + 1, ePath, path);
                        path = ePath;
                    } else {
                        PATH_MAP.set(ePos, path);
                    }
                }
            }
        }
    }
}

const debugSet = null; QUANTUM_BOARD[0][0];

let iterationAllowance = 100000;
let doNotClosePaths = true;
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

        const pos = getPosStr(rowIndex, colIndex);
        const nPos = getPosStr(rowIndex - 1, colIndex);
        const sPos = getPosStr(rowIndex + 1, colIndex);
        const wPos = getPosStr(rowIndex, colIndex - 1);
        const ePos = getPosStr(rowIndex, colIndex + 1);

        let path = PATH_MAP.get(pos);
        const nPath = PATH_MAP.get(nPos);
        const sPath = PATH_MAP.get(sPos);
        const wPath = PATH_MAP.get(wPos);
        const ePath = PATH_MAP.get(ePos);

        // If this can connect in a direction but doing so would close this path on itself, this cannot connect in that direction.
        //  (This is ignored once a complete path has been constructed.)
        if (doNotClosePaths && path && (pos === path.startPos || pos === path.endPos)) {
            if (path.posSet.size !== 2) {
                // For a while, had the logic on these slightly wrong. They were checking for same-path neighbors,
                //  but ANY same-path neighbor, not just the other end. They also disregarded cases of paths with only 2 elements,
                //  in which the elements MUST connect.
                if ((nPos === path.startPos || nPos === path.endPos) && CONNECTS_UP.difference(possibilities).size !== CONNECTS_UP.size) {
                    for (const impossibility of CONNECTS_UP) {
                        possibilities.delete(impossibility);
                    }
                }
                if ((sPos === path.startPos || sPos === path.endPos) && CONNECTS_DOWN.difference(possibilities).size !== CONNECTS_DOWN.size) {
                    for (const impossibility of CONNECTS_DOWN) {
                        possibilities.delete(impossibility);
                    }
                }
                if ((wPos === path.startPos || wPos === path.endPos) && CONNECTS_LEFT.difference(possibilities).size !== CONNECTS_LEFT.size) {
                    for (const impossibility of CONNECTS_LEFT) {
                        possibilities.delete(impossibility);
                    }
                }
                if ((ePos === path.startPos || ePos === path.endPos) && CONNECTS_RIGHT.difference(possibilities).size !== CONNECTS_RIGHT.size) {
                    for (const impossibility of CONNECTS_RIGHT) {
                        possibilities.delete(impossibility);
                    }
                }
            } else {
                // ...But if this path only has 2 elements (its ends), then those must connect together.
                if ((nPos === path.startPos || nPos === path.endPos)) {
                    for (const impossibility of possibilities.difference(CONNECTS_UP)) {
                        possibilities.delete(impossibility);
                    }
                    for (const impossibility of nCharSet.difference(CONNECTS_DOWN)) {
                        nCharSet.delete(impossibility);
                    }
                }
                if ((sPos === path.startPos || sPos === path.endPos)) {
                    for (const impossibility of possibilities.difference(CONNECTS_DOWN)) {
                        possibilities.delete(impossibility);
                    }
                    for (const impossibility of sCharSet.difference(CONNECTS_UP)) {
                        sCharSet.delete(impossibility);
                    }
                }
                if ((wPos === path.startPos || wPos === path.endPos)) {
                    for (const impossibility of possibilities.difference(CONNECTS_LEFT)) {
                        possibilities.delete(impossibility);
                    }
                    for (const impossibility of wCharSet.difference(CONNECTS_RIGHT)) {
                        wCharSet.delete(impossibility);
                    }
                }
                if ((ePos === path.startPos || ePos === path.endPos)) {
                    for (const impossibility of possibilities.difference(CONNECTS_RIGHT)) {
                        possibilities.delete(impossibility);
                    }
                    for (const impossibility of eCharSet.difference(CONNECTS_LEFT)) {
                        eCharSet.delete(impossibility);
                    }
                }
            }
        }

        if (possibilities.size <= 1) {
            let char = "#";
            for (const possibility of possibilities) {
                char = possibility;
            }
            if (char === "#") {
                if (PATH_SET.size === 1) {
                    const [startRowStr, startColStr] = [...PATH_SET][0].startPos.split(",");
                    const [endRowStr, endColStr] = [...PATH_SET][0].endPos.split(",");
                    positionQueue.push([parseInt(startRowStr), parseInt(startColStr)]);
                    positionQueue.push([parseInt(endRowStr), parseInt(endColStr)]);
                    doNotClosePaths = false;
                    for (const [rowIndex, colIndex] of positionQueue) {
                        const char = BOARD[rowIndex]?.[colIndex];
                        if (char === ".") {
                            const possibilities = QUANTUM_BOARD[rowIndex][colIndex];
                            possibilities.add("|");
                            possibilities.add("-");
                            possibilities.add("F");
                            possibilities.add("7");
                            possibilities.add("L");
                            possibilities.add("J");
                        }
                    }
                    continue;
                } else {
                    console.error(`Possible error: Would fill in "#" for position (${rowIndex},${colIndex})! (This should only happen when a complete path has been formed.)`);
                    continue;
                }
            } else {
                boardRow[colIndex] = char;

                // I neglected to extend the current path based on the new character, so some paths weren't getting merged. :/
                if ((pos === path.startPos || pos === path.endPos) && CONNECTS_UP.has(char) && !path.posSet.has(nPos)) {
                    path.posSet.add(nPos);
                    if (pos === path.startPos) {
                        path.startPos = nPos;
                    } else if (pos === path.endPos) {
                        path.endPos = nPos;
                    }
                }
                if ((pos === path.startPos || pos === path.endPos) && CONNECTS_DOWN.has(char) && !path.posSet.has(sPos)) {
                    path.posSet.add(sPos);
                    if (pos === path.startPos) {
                        path.startPos = sPos;
                    } else if (pos === path.endPos) {
                        path.endPos = sPos;
                    }
                }
                if ((pos === path.startPos || pos === path.endPos) && CONNECTS_LEFT.has(char) && !path.posSet.has(wPos)) {
                    path.posSet.add(wPos);
                    if (pos === path.startPos) {
                        path.startPos = wPos;
                    } else if (pos === path.endPos) {
                        path.endPos = wPos;
                    }
                }
                if ((pos === path.startPos || pos === path.endPos) && CONNECTS_RIGHT.has(char) && !path.posSet.has(ePos)) {
                    path.posSet.add(ePos);
                    if (pos === path.startPos) {
                        path.startPos = ePos;
                    } else if (pos === path.endPos) {
                        path.endPos = ePos;
                    }
                }
            }

            // I neglected to queue the end of a path merge, so results from merges weren't always being used...
            function queuePathEnd() {
                const otherPos = pos === path.startPos ? path.endPos : path.startPos;
                const [rowStr, colStr] = otherPos.split(",");
                positionQueue.push([parseInt(rowStr), parseInt(colStr)]);
            }
            if (CONNECTS_UP.has(char) && nPath && path !== nPath) {
                if (pos === path.startPos) {
                    path.startPos = nPos;
                } else if (pos === path.endPos) {
                    path.endPos = nPos;
                }
                mergePaths(rowIndex - 1, colIndex, nPath, path);
                path = nPath;
                queuePathEnd();
            }
            if (CONNECTS_DOWN.has(char) && sPath && path !== sPath) {
                if (pos === path.startPos) {
                    path.startPos = sPos;
                } else if (pos === path.endPos) {
                    path.endPos = sPos;
                }
                mergePaths(rowIndex + 1, colIndex, sPath, path);
                path = sPath;
                queuePathEnd();
            }
            if (CONNECTS_LEFT.has(char) && wPath && path !== wPath) {
                if (pos === path.startPos) {
                    path.startPos = wPos;
                } else if (pos === path.endPos) {
                    path.endPos = wPos;
                }
                mergePaths(rowIndex, colIndex - 1, wPath, path);
                path = wPath;
                queuePathEnd();
            }
            if (CONNECTS_RIGHT.has(char) && ePath && path !== ePath) {
                if (pos === path.startPos) {
                    path.startPos = ePos;
                } else if (pos === path.endPos) {
                    path.endPos = ePos;
                }
                mergePaths(rowIndex, colIndex + 1, ePath, path);
                path = ePath;
                queuePathEnd();
            }

            positionQueue.push([rowIndex - 1, colIndex]);
            positionQueue.push([rowIndex + 1, colIndex]);
            positionQueue.push([rowIndex, colIndex - 1]);
            positionQueue.push([rowIndex, colIndex + 1]);
        } else {
            if (nCharSet.size !== nCharSetSize) positionQueue.push([rowIndex - 1, colIndex]);
            if (sCharSet.size !== sCharSetSize) positionQueue.push([rowIndex + 1, colIndex]);
            if (wCharSet.size !== wCharSetSize) positionQueue.push([rowIndex, colIndex - 1]);
            if (eCharSet.size !== eCharSetSize) positionQueue.push([rowIndex, colIndex + 1]); // I had a typo here for a while, subtracting 1 instead of adding 1. ;_;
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

// console.log(BOARD);



// (Debug)
if (false) {
    const pathEnds = [];
    for (const path of PATH_SET) {
        pathEnds.push(`${path.startPos} <-> ${path.endPos}`);
        pathEnds.push(`${path.endPos} <-> ${path.startPos}`);
    }
    pathEnds.sort((a, b) => parseInt(a) - parseInt(b));
    for (const pathEnd of pathEnds) {
        console.log(pathEnd);
    }

    let boardStr = "";
    for (const row of BOARD) {
        for (const char of row) {
            boardStr += char;
        }
        boardStr += "\n";
    }
    console.log(boardStr.trim());
}
