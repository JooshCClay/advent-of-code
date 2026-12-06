console.clear();

const INPUT = document.querySelector("pre").innerText.trim().split("\n");

const connections1 = new Map();
for (const line of INPUT) {
    const splitA = line.split("-");
    const splitB = splitA[1].split(",");
    const key = parseInt(splitA[0]);
    const vals = connections1.getOrInsert(key, new Set());
    for (const val of splitB) {
        const intVal = parseInt(val);
        vals.add(intVal);
        const subVals = connections1.getOrInsert(intVal, new Set());
        subVals.add(key);
    }
}
const connections2 = new Map();
for (const [key, vals] of connections1) {
    connections2.set(key, new Set(vals));
}

let nonce = true;

function stripOuter(conns) {
    const outerSet = new Set();
    for (const [key, vals] of conns) {
        if (vals.size < 4) {
            outerSet.add(key);
        }
    }
    for (const [key, vals] of conns) {
        if (outerSet.has(key)) {
            conns.delete(key);
        }
        for (const val of vals) {
            if (outerSet.has(val)) vals.delete(val);
        }
    }
    if (nonce) {
        nonce = false;
        console.log(outerSet.size); // Grid is 41x41
    }
}

while (connections1.size > 1) {
    stripOuter(connections1);
}
console.log("Part 1 answer:", [...connections1.keys()][0]);



// Construct 8 possible grids, then we'll just test which one fits and find 2026
const grids = [];
const corners = new Set();
for (const [key, vals] of connections2) {
    if (vals.size === 2) corners.add(key);
}

for (const cornerKey of corners) {
    for (const xVal of connections2.get(cornerKey)) {
        const doneSet = new Set();

        const thisGrid = [];

        let currentCorner = cornerKey;
        let currentX = xVal;
        let thisRow = [currentCorner];
        doneSet.add(currentCorner);
        thisGrid.push(thisRow);

        let nextCorner = [...connections2.get(currentCorner).difference(doneSet).difference(new Set([currentX]))][0];
        let nextX = [...connections2.get(currentX).intersection(connections2.get(nextCorner))][0];
        let nextRowSet = new Set([nextCorner]);
        let nextRowQueue = [nextCorner];

        while (true) {
            let nextCurrentX = currentX;
            while (nextCurrentX != undefined) {
                doneSet.add(nextCurrentX);
                thisRow.push(nextCurrentX);

                const queue = nextRowQueue;
                nextRowQueue = [];
                for (const queuedNextRowVal of queue) {
                    for (const reachableVal of connections2.get(queuedNextRowVal)) {
                        if (!nextRowSet.has(reachableVal)) {
                            nextRowSet.add(reachableVal);
                            nextRowQueue.push(reachableVal);
                        }
                    }
                }

                let foundNew = false;
                for (const xOption of connections2.get(nextCurrentX)) {
                    if (!nextRowSet.has(xOption) && !doneSet.has(xOption)) {
                        foundNew = true;
                        nextCurrentX = xOption;
                        break;
                    }
                }
                if (!foundNew) {
                    nextCurrentX = undefined;
                }
            }

            currentCorner = [...connections2.get(currentCorner).difference(doneSet)][0];
            if (currentCorner == undefined) {
                break;
            }
            currentX = [...connections2.get(currentX).difference(doneSet)][0];
            thisRow = [currentCorner];
            doneSet.add(currentCorner);
            thisGrid.push(thisRow);

            nextCorner = [...connections2.get(currentCorner).difference(doneSet).difference(new Set([currentX]))][0];
            if (nextCorner) {
                nextX = [...connections2.get(currentX).intersection(connections2.get(nextCorner))][0];
                nextRowSet = new Set([nextCorner]);
                nextRowQueue = [nextCorner];
            } else {
                nextX = -1;
                nextRowSet = new Set();
                nextRowQueue = [];
            }
        }
        
        grids.push(thisGrid);
    }
}

console.log(grids);

// I think the coordinates are meant to just be relative? This is *very* unclear...
for (let gIndex = 0; gIndex < grids.length; gIndex++) {
    const grid = grids[gIndex];
    console.log(`\nGrid option #${gIndex}:`);
    for (let y = 0; y < grid.length; y++) {
        const row = grid[y];
        for (let x = 0; x < row.length; x++) {
            const val = row[x];
            if (val === 1 || val === 2 || val === 3 || val === 2026) {
                console.log(`${val}: (${x}, ${y})`);
            }
        }
    }
}

// Just did this part manually. For my input, the offsets were 20,26, and grid index 2 had the right orientation.
console.log("Part 2 answer:", "TODO");
