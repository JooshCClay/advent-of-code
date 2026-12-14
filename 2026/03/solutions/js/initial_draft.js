console.clear();

const MAP = document.querySelector("pre").innerText.trim().split("\n");

// I've never actually done a problem of this type before, so how can I try and do this to begin with?
// 
// I could enumerate every pair of same-row trees, then search up and down the rows for ones that would complete a square.
// Oh wait, squares! We're doing squares, not rectangles! That *vastly* simplifies the search space (but I fear for Part 2...).
// So then yes, enumerating every pair of same-row trees would require only 2 checks each to see if they complete a square.
//  This approach would double-count squares, so actually we only need to check one direction per same-row pair.
//  There might be a better approach, but this seems very reasonable, so I'll go ahead and solve it with this and think more on it later.

// Generate sets and arrays of indices where there are trees in each row so we only have to enumerate the rows themselves once: 
const TREE_LOCATIONS = [];
for (const row of MAP) {
    const locationsArr = [];
    const locationsSet = new Set();
    for (let index = 0; index < row.length; index++) {
        if (row[index] === "#") {
            locationsArr.push(index);
            locationsSet.add(index);
        }
    }
    TREE_LOCATIONS.push({ arr: locationsArr, set: locationsSet });
}

let squareCount = 0;
for (let topRowIndex = 0; topRowIndex < TREE_LOCATIONS.length; topRowIndex++) {
    const rowArr = TREE_LOCATIONS[topRowIndex].arr;
    leftIndexLoop: for (let arrLeftIndex = 0; arrLeftIndex < rowArr.length - 1; arrLeftIndex++) {
        const treeLeftRowIndex = rowArr[arrLeftIndex];
        for (let arrRightIndex = arrLeftIndex + 1; arrRightIndex < rowArr.length; arrRightIndex++) {
            const treeRightRowIndex = rowArr[arrRightIndex];
            const squareLength = treeRightRowIndex - treeLeftRowIndex;
            const bottomRowIndex = squareLength + topRowIndex;
            if (bottomRowIndex < TREE_LOCATIONS.length) {
                const bottomRowSet = TREE_LOCATIONS[bottomRowIndex].set;
                // First time writing this, I accidentally used arrLeftIndex and arrRightIndex rather than the tree indices.
                if (bottomRowSet.has(treeLeftRowIndex) && bottomRowSet.has(treeRightRowIndex)) {
                    squareCount++;
                }
            } else {
                continue leftIndexLoop;
            }
        }
    }
}
console.log("Part 1 answer:", squareCount);



// Hm so this is somehow both better and worse than I thought it'd be (I'd expected it to be rectangles rather than just squares).
// I think the same pre-preparation will work, it's just we have to enumerate more possibilities.
// To me, based on how I've handled grid-aligned squares, I'd prefer to enumerate all trees
//  East and Southeast (not purely South) of each enumeration point. I'll call my enumeration point A,
//  and each pair tree point B. Points C and D continue clockwise: 

// A.B.
// ....
// D.C.
// ....

// .A..
// ...B
// D...
// ..C.

// ..A.
// D...
// ...B
// .C..

// Actually, I can make this enumeration a little easier if I strictly search for rotated trees.
// Part 1's currently doing the special case of non-rotated trees, so I'll just add their totals!

let rotatedSquareCount = 0;
for (let rowAIndex = 0; rowAIndex < TREE_LOCATIONS.length; rowAIndex++) {
    const rowArrA = TREE_LOCATIONS[rowAIndex].arr;
    for (let arrAIndex = 0; arrAIndex < rowArrA.length /* First time writing this, I forgot to remove the -1. */; arrAIndex++) {
        const treeARowIndex = rowArrA[arrAIndex];

        // Strictly doing rotated squares, our point A can't be in the outermost columns.
        if (treeARowIndex <= 0 || treeARowIndex >= MAP[rowAIndex].length - 1) {
            continue;
        }

        downLoop: for (let downLength = 1; downLength + rowAIndex < TREE_LOCATIONS.length && treeARowIndex - downLength >= 0; downLength++) {
            // Can probably do a binary search here for an Eastward tree, but it won't do much, so for now let's enumerate the whole row.
            const rowArrB = TREE_LOCATIONS[downLength + rowAIndex].arr;
            for (let rowBIndex = 0; rowBIndex < rowArrB.length; rowBIndex++) {
                const treeBRowIndex = rowArrB[rowBIndex];

                // Point B must be Eastward of point A.
                if (treeBRowIndex > treeARowIndex) {
                    const overLength = treeBRowIndex - treeARowIndex;
                    const rowCIndex = overLength + downLength + rowAIndex;
                    if (rowCIndex < TREE_LOCATIONS.length) {
                        if (TREE_LOCATIONS[rowCIndex].set.has(treeBRowIndex - downLength)) {
                            const rowDIndex = overLength + rowAIndex;
                            if (TREE_LOCATIONS[rowDIndex].set.has(treeARowIndex - downLength /* First time writing this, I erroneously subtracted overLength instead. */)) {
                                rotatedSquareCount++;
                            }
                        }
                    } else {
                        continue downLoop;
                    }
                }
            }
        }
    }
}
console.log("Part 2 answer:", rotatedSquareCount + squareCount);
